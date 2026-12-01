(function () {
  "use strict";
  const hex = (n) => "0x" + n.toString(16);
  const log2 = (x) => Math.log(x) / Math.LN2;
  const round4 = (x) => Math.round(x * 10000) / 10000;

  const headerLab = {
    controls: [
      {
        key: "magic", label: "起始字节", type: "select", value: "elf",
        options: [
          { value: "elf", label: "7f 45 4c 46 (ELF)" },
          { value: "mz", label: "4d 5a (MZ，PE 映像)" },
          { value: "macho64", label: "cf fa ed fe (Mach-O 64)" },
          { value: "macho32", label: "ce fa ed fe (Mach-O 32)" },
          { value: "fat", label: "ca fe ba be（通用二进制）" },
          { value: "coff", label: "64 86 (COFF 机器类型 x86-64)" },
          { value: "text", label: "69 6e 74 20（C 源码文本）" },
        ],
      },
      { key: "size", label: "文件字节大小", type: "range", value: 2152, min: 0, max: 4096, step: 1 },
      { key: "eiclass", label: "ELF EI_CLASS（1 = 32 位，2 = 64 位）", type: "range", value: 2, min: 1, max: 2, step: 1 },
      { key: "eidata", label: "ELF EI_DATA（1 = 小端，2 = 大端）", type: "range", value: 1, min: 1, max: 2, step: 1 },
      { key: "lfanew", label: "PE 头偏移 e_lfanew", type: "range", value: 64, min: 0, max: 4096, step: 4 },
      { key: "optional", label: "COFF 可选头大小 SizeOfOptionalHeader", type: "range", value: 0, min: 0, max: 240, step: 16 },
      { key: "sections", label: "COFF 节数量 NumberOfSections", type: "range", value: 10, min: 0, max: 120, step: 1 },
    ],
    calculate(v) {
      const rows = [];
      const check = (label, ok, detail) => {
        rows.push([label, ok ? "通过" : "失败", detail]);
        return ok;
      };
      let result = null;
      if (!check("至少 4 字节", v.size >= 4, v.size + " 字节")) result = "FormatError: 文件过短";
      else if (v.magic === "elf") {
        if (!check("EI_CLASS 为 2", v.eiclass === 2, "EI_CLASS " + v.eiclass)) result = "FormatError: 仅支持 ELF64";
        else if (!check("EI_DATA 为 1", v.eidata === 1, "EI_DATA " + v.eidata)) result = "FormatError: 仅支持小端序 ELF";
        else if (!check("可容纳 64 字节文件头", v.size >= 64, "需要 64")) result = "FormatError: 文件头被截断";
        else result = "elf64";
      } else if (v.magic === "mz") {
        const end = v.lfanew + 4;
        if (!check("可容纳 e_lfanew 字段", v.size >= 0x40, "需要 0x40 字节")) result = "FormatError: 在 0x3c 处截断";
        else if (!check("PE\\0\\0 位于文件内", end <= v.size, "签名位于 " + hex(v.lfanew) + "，结束于 " + hex(end))) result = "FormatError: 在 " + hex(v.lfanew) + " 处无 PE 签名";
        else result = "pe";
      } else if (v.magic === "macho64") result = check("魔数 0xfeedfacf", true, "小端序字") && "macho64";
      else if (v.magic === "macho32") { check("魔数 0xfeedface", false, "32 位 Mach-O"); result = "FormatError: 不支持 32 位 Mach-O"; }
      else if (v.magic === "fat") { check("fat 文件头", false, "包含多个架构"); result = "FormatError: 通用 Mach-O，请先提取单个架构切片"; }
      else {
        const machine = v.magic === "coff";
        const fits = check("20 字节文件头", v.size >= 20, v.size + " 字节");
        const known = fits && check("machine 位于 COFF_MACHINES", machine, machine ? "0x8664" : "0x6e69");
        const object = known && check("SizeOfOptionalHeader 为 0", v.optional === 0, String(v.optional));
        const count = object && check("1 至 96 个节", v.sections >= 1 && v.sections <= 96, String(v.sections));
        result = count ? "coff" : "FormatError: 未知格式";
      }
      const ok = !String(result).startsWith("FormatError");
      return {
        summary: ok ? "detect_format 返回 \"" + result + "\"。" : result + "。",
        metrics: [
          { label: "结果", value: result },
          { label: "通过检查数", value: rows.filter((r) => r[1] === "通过").length + " / " + rows.length },
        ],
        bars: [{ label: "可用于文件头的字节数", value: Math.min(v.size, 4096), max: 4096 }],
        columns: ["检查项", "结果", "值"],
        rows,
      };
    },
  };

  const entropyLab = {
    controls: [
      { key: "length", label: "区域字节长度", type: "range", value: 768, min: 0, max: 4096, step: 1 },
      { key: "distinct", label: "不同字节值数量", type: "range", value: 120, min: 1, max: 256, step: 1 },
      { key: "share", label: "最常见字节值占比（%）", type: "range", value: 12, min: 0, max: 100, step: 1 },
      { key: "zerofill", label: "零填充节（无文件字节）", type: "checkbox", value: false },
      { key: "alloc", label: "ELF 分配标志 SHF_ALLOC", type: "checkbox", value: true },
      { key: "write", label: "ELF 可写标志 SHF_WRITE", type: "checkbox", value: false },
      { key: "exec", label: "ELF 可执行标志 SHF_EXECINSTR", type: "checkbox", value: true },
    ],
    calculate(v) {
      const k = Math.max(1, Math.round(v.distinct));
      let s = v.share / 100;
      if (k === 1) s = 1;
      s = Math.max(s, 1 / k);
      const rest = k > 1 ? (1 - s) / (k - 1) : 0;
      let h = 0;
      if (s > 0) h += s * log2(1 / s);
      if (rest > 0) h += (k - 1) * rest * log2(1 / rest);
      const fileBytes = v.zerofill ? 0 : v.length;
      const entropy = fileBytes ? round4(h) : 0;
      const perms = v.alloc ? (v.alloc ? "r" : "-") + (v.write ? "w" : "-") + (v.exec ? "x" : "-") : "---";
      const flags = (v.write ? 1 : 0) | (v.alloc ? 2 : 0) | (v.exec ? 4 : 0);
      return {
        summary: "sh_flags " + hex(flags) + " 对应权限 \"" + perms + "\"。这 " + fileBytes + " 个文件字节的熵为每字节 " + entropy + " 比特。",
        metrics: [
          { label: "最常见值概率 p", value: round4(s) },
          { label: "其余各值概率 p", value: round4(rest) },
          { label: "文件大小（file_size）", value: fileBytes },
          { label: "权限（perms）", value: perms },
        ],
        bars: [
          { label: "熵（比特/字节）", value: entropy, max: 8 },
          { label: "上限 log2(不同值数)", value: round4(log2(k)), max: 8 },
        ],
        columns: ["项", "计数", "p", "p log2(1/p)"],
        rows: [
          ["最常见值", 1, round4(s), round4(s > 0 ? s * log2(1 / s) : 0)],
          ["其余值", k - 1, round4(rest), round4(rest > 0 ? rest * log2(1 / rest) : 0)],
        ],
      };
    },
  };

  const BUILTINS = { v: "void", b: "bool", c: "char", a: "signed char", h: "unsigned char", s: "short", t: "unsigned short", i: "int", j: "unsigned int", l: "long", m: "unsigned long", x: "long long", y: "unsigned long long", f: "float", d: "double", e: "long double", w: "wchar_t", z: "..." };

  function demangleTrace(name) {
    const steps = [];
    const subs = [];
    let text = name.startsWith("__Z") ? name.slice(1) : name;
    if (!text.startsWith("_Z")) return { result: null, steps: [["开始", "无 _Z 前缀", "未修饰名称"]], subs };
    text = text.slice(2);
    let pos = 0;
    const peek = (n = 1) => text.slice(pos, pos + n);
    const fail = (why) => { throw new Error(why); };
    const take = (n = 1) => { if (pos + n > text.length) fail("意外结束"); const s = text.slice(pos, pos + n); pos += n; return s; };
    const sourceName = () => {
      const start = pos;
      while (/[0-9]/.test(peek())) pos += 1;
      if (start === pos) fail("预期长度值");
      const length = Number(text.slice(start, pos));
      if (!length || pos + length > text.length) fail("无效源名称");
      const value = take(length);
      steps.push([text.slice(start, pos), "源名称", value]);
      return value;
    };
    const addSub = (parts) => {
      const key = parts.join("::");
      if (!subs.includes(key)) {
        subs.push(key);
        steps.push(["", "记录 " + (subs.length === 1 ? "S_" : "S" + (subs.length - 2).toString(36).toUpperCase() + "_"), key]);
      }
    };
    const substitution = () => {
      const start = pos;
      take();
      if (peek() === "t") { take(); steps.push(["St", "std", "std"]); return ["std"]; }
      let index = 0;
      if (peek() === "_") take();
      else {
        let digits = "";
        while (peek() && peek() !== "_") digits += take();
        take();
        index = parseInt(digits, 36) + 1;
      }
      if (!(index < subs.length)) fail("替换索引越界");
      steps.push([text.slice(start, pos), "替换 " + index, subs[index]]);
      return subs[index].split("::");
    };
    const nested = (isFunction) => {
      take();
      let isConst = false;
      if (peek() === "K") { take(); isConst = true; steps.push(["K", "const 成员", ""]); }
      let parts = [];
      while (peek() !== "E") {
        if (!peek()) fail("未闭合的嵌套名称");
        if (peek() === "S") parts = substitution().slice();
        else if (/[0-9]/.test(peek())) parts.push(sourceName());
        else if (peek() === "C" || peek() === "D") {
          const code = take(2);
          if (!"123".includes(code[1]) || !parts.length) fail("不支持的构造函数形式");
          parts.push((code[0] === "D" ? "~" : "") + parts[parts.length - 1]);
        } else fail("不支持的嵌套组件");
        if (peek() !== "E" || !isFunction) addSub(parts);
      }
      take();
      return { parts, isConst };
    };
    const type = () => {
      const code = peek();
      if (BUILTINS[code]) { take(); steps.push([code, "内置类型", BUILTINS[code]]); return BUILTINS[code]; }
      if ("PROK".includes(code) && code) {
        take();
        const inner = type();
        const out = { P: inner + "*", R: inner + "&", O: inner + "&&", K: inner + " const" }[code];
        steps.push([code, "限定符", out]);
        addSub([out]);
        return out;
      }
      if (code === "N") return nested(false).parts.join("::");
      if (code === "S") {
        const value = substitution();
        if (value.length === 1 && value[0] === "std") { const n = "std::" + sourceName(); addSub([n]); return n; }
        return value.join("::");
      }
      if (/[0-9]/.test(code)) { const n = sourceName(); addSub([n]); return n; }
      fail("不支持的类型编码 " + JSON.stringify(code));
    };
    try {
      let parts;
      let isConst = false;
      if (peek() === "N") ({ parts, isConst } = nested(true));
      else if (peek(2) === "St") { take(2); parts = ["std", sourceName()]; }
      else if (/[0-9]/.test(peek())) parts = [sourceName()];
      else fail("不支持的名称");
      if (pos === text.length) return { result: parts.join("::"), steps, subs };
      let params = [];
      while (pos < text.length) params.push(type());
      if (params.length === 1 && params[0] === "void") params = [];
      return { result: parts.join("::") + "(" + params.join(", ") + ")" + (isConst ? " const" : ""), steps, subs };
    } catch (error) {
      steps.push(["", "停止", error.message]);
      return { result: null, steps, subs };
    }
  }

  const demangleLab = {
    controls: [
      { key: "name", label: "修饰后名称", type: "text", value: "_ZN5tally5resetEPNS_7CounterE" },
      {
        key: "example", label: "或选择预设样例名称", type: "select", value: "typed",
        options: [
          { value: "typed", label: "使用文本输入框内容" },
          { value: "_ZNK5tally7Counter5totalEv", label: "_ZNK5tally7Counter5totalEv" },
          { value: "_ZN5tally5scaleEdi", label: "_ZN5tally5scaleEdi" },
          { value: "_Z1fRKiS_", label: "_Z1fRKiS_" },
          { value: "_Z3fooIiEvT_", label: "_Z3fooIiEvT_（模板，超出支持子集）" },
        ],
      },
    ],
    calculate(v) {
      const name = v.example === "typed" ? String(v.name || "").trim() : v.example;
      const traced = demangleTrace(name);
      return {
        summary: traced.result === null ? "demangle(\"" + name + "\") 返回 None。" : "demangle 返回 \"" + traced.result + "\"。",
        metrics: [
          { label: "已读取词元数", value: traced.steps.length },
          { label: "已记录替换数", value: traced.subs.length },
        ],
        bars: [{ label: "替换表大小", value: traced.subs.length, max: 8 }],
        columns: ["输入", "规则", "值"],
        rows: traced.steps.slice(0, 24),
      };
    },
  };

  const fixupLab = {
    controls: [
      { key: "word", label: "Fixup 字（十六进制）", type: "text", value: "0x001000000000098d" },
      {
        key: "format", label: "指针格式", type: "select", value: "6",
        options: [
          { value: "6", label: "6，DYLD_CHAINED_PTR_64_OFFSET" },
          { value: "2", label: "2，DYLD_CHAINED_PTR_64" },
        ],
      },
      { key: "offset", label: "该字的文件偏移", type: "range", value: 16416, min: 16384, max: 32760, step: 8 },
      { key: "imports", label: "导入表条目数", type: "range", value: 4, min: 0, max: 16, step: 1 },
    ],
    calculate(v) {
      let raw;
      try {
        raw = BigInt(String(v.word).trim());
      } catch (error) {
        return { summary: "请输入十六进制字，例如 0x8010000000000000。", metrics: [], bars: [] };
      }
      if (raw < 0n || raw >= 1n << 64n) return { summary: "Fixup 字必须为 64 位。", metrics: [], bars: [] };
      const bits = (shift, width) => Number((raw >> BigInt(shift)) & ((1n << BigInt(width)) - 1n));
      const bind = bits(63, 1) === 1;
      const next = bits(51, 12);
      const pageEnd = 16384 + 16384 * Math.floor((v.offset - 16384) / 16384) + 16384;
      const nextOffset = next ? v.offset + next * 4 : null;
      const leaves = nextOffset !== null && nextOffset + 8 > pageEnd;
      const rows = [["第 63 位 bind", bits(63, 1), bind ? "bind" : "rebase"], ["第 51 至 62 位 next", next, next ? "+" + next * 4 + " 字节" : "链尾"]];
      let summary;
      const metrics = [{ label: "类型", value: bind ? "bind" : "rebase" }];
      if (bind) {
        const ordinal = bits(0, 24);
        const addend = bits(24, 8);
        rows.push(["第 0 至 23 位 ordinal", ordinal, ordinal < v.imports ? "导入项 " + ordinal : "超出表范围"]);
        rows.push(["第 24 至 31 位 addend", addend, ""]);
        metrics.push({ label: "导入序号", value: ordinal });
        summary = ordinal < v.imports ? "绑定到导入项 " + ordinal + "。" : "FormatError: 绑定序号 " + ordinal + " 超出 " + v.imports + " 个导入项。";
      } else {
        let target = BigInt(bits(0, 36)) | (BigInt(bits(36, 8)) << 56n);
        if (v.format === "6") target += 0x100000000n;
        rows.push(["第 0 至 35 位 target", hex(bits(0, 36)), v.format === "6" ? "虚拟内存偏移，加 0x100000000" : "虚拟内存地址"]);
        rows.push(["第 36 至 43 位 high8", bits(36, 8), "指针高 8 位"]);
        metrics.push({ label: "目标地址", value: "0x" + target.toString(16) });
        summary = "Rebase：dyld 写入 0x" + target.toString(16) + " 加上 slide。";
      }
      if (leaves) summary = "FormatError: 位于 " + hex(nextOffset) + " 的下一个 fixup 超出当前页。";
      metrics.push({ label: "下一偏移", value: nextOffset === null ? "无" : hex(nextOffset) });
      return {
        summary,
        metrics,
        bars: [{ label: "以 4 字节步长计的 next", value: next, max: 4095 }],
        columns: ["字段", "值", "含义"],
        rows,
      };
    },
  };

  const TRUTH = {
    O2: ["0x1000005e8", "0x100000740", "0x100000848", "0x100000868", "0x100000890", "0x1000008b4"],
    O0: ["0x1000005e8", "0x10000075c", "0x1000007d8", "0x100000800", "0x100000878", "0x1000008d0"],
  };
  const METHODS = {
    O2: { table: [0, 1, 2, 3, 4, 5], calls: [1, 2, 3, 4, 5], entry: [0], prologues: [0] },
    O0: { table: [0, 1, 2, 3, 4, 5], calls: [1, 2, 3, 4, 5], entry: [0], prologues: [0, 1, 2, 3, 4, 5] },
  };
  const METHOD_LABELS = {
    table: "LC_FUNCTION_STARTS",
    calls: "调用目标",
    entry: "入口点",
    prologues: "序言扫描",
  };
  const startsLab = {
    controls: [
      { key: "build", label: "构建版本", type: "select", value: "O2", options: [{ value: "O2", label: "-O2（已剥离符号）" }, { value: "O0", label: "-O0（已剥离符号）" }] },
      { key: "table", label: "LC_FUNCTION_STARTS 表", type: "checkbox", value: false },
      { key: "calls", label: "调用目标", type: "checkbox", value: true },
      { key: "entry", label: "入口点", type: "checkbox", value: true },
      { key: "prologues", label: "序言扫描", type: "checkbox", value: true },
      { key: "noise", label: "函数内部的序言误匹配数", type: "range", value: 0, min: 0, max: 6, step: 1 },
    ],
    calculate(v) {
      const methods = METHODS[v.build];
      const found = new Set();
      const rows = [];
      ["table", "calls", "entry", "prologues"].forEach((name) => {
        if (!v[name]) return;
        methods[name].forEach((i) => found.add(i));
        rows.push([METHOD_LABELS[name], methods[name].length, methods[name].map((i) => TRUTH[v.build][i]).join(" ")]);
      });
      const falsePositives = v.prologues ? v.noise : 0;
      if (falsePositives) rows.push(["序言误匹配", falsePositives, "函数内部地址"]);
      const tp = found.size;
      const reported = tp + falsePositives;
      const precision = reported ? round4(tp / reported) : 0;
      const recall = round4(tp / 6);
      return {
        summary: "所选方法并集：检出 " + tp + " / 6 个真实函数起点，" + falsePositives + " 个误报。",
        metrics: [
          { label: "真阳性（TP）", value: tp },
          { label: "假阳性（FP）", value: falsePositives },
          { label: "精确率", value: precision },
          { label: "召回率", value: recall },
        ],
        bars: [
          { label: "精确率", value: precision, max: 1 },
          { label: "召回率", value: recall, max: 1 },
        ],
        columns: ["方法", "检出数", "地址"],
        rows,
      };
    },
  };

  const mapLab = {
    controls: [
      { key: "size", label: "文件字节大小", type: "range", value: 50264, min: 1, max: 65536, step: 1 },
      { key: "cells", label: "单元格数", type: "range", value: 128, min: 1, max: 256, step: 1 },
      { key: "start", label: "节文件偏移（__text）", type: "range", value: 1512, min: 0, max: 65536, step: 8 },
      { key: "length", label: "节文件大小", type: "range", value: 768, min: 0, max: 8192, step: 8 },
    ],
    calculate(v) {
      const cells = Math.min(v.cells, v.size) || 1;
      const sectionEnd = v.start + v.length;
      const rows = [];
      let owned = 0;
      let headers = 0;
      for (let i = 0; i < cells; i += 1) {
        const a = Math.floor((i * v.size) / cells);
        const b = Math.floor(((i + 1) * v.size) / cells);
        const overlap = v.length ? Math.max(0, Math.min(b, sectionEnd) - Math.max(a, v.start)) : 0;
        const region = overlap > 0 ? "__text" : b <= v.start ? "headers" : "段或未映射";
        if (overlap > 0) owned += 1;
        if (region === "headers") headers += 1;
        const near = overlap > 0 || (a < v.start + 1 && b > v.start - 2 * (v.size / cells)) || i < 2;
        if (near && rows.length < 12) rows.push([i, a + " 至 " + b, overlap, region === "headers" ? "文件头（headers）" : region]);
      }
      return {
        summary: "单元格宽度约为 " + Math.round(v.size / cells) + " 字节。该节占据 " + owned + " 个单元格；其前方有 " + headers + " 个文件头单元格。",
        metrics: [
          { label: "绘制单元格数", value: cells },
          { label: "标记为 __text 的单元格", value: owned },
          { label: "标记为文件头的单元格", value: headers },
        ],
        bars: [{ label: "该节所占单元格数", value: owned, max: cells }],
        columns: ["单元格", "字节范围", "重叠字节", "区域"],
        rows,
      };
    },
  };

  const figures = [
    {
      title: "识别格式并解析文件头",
      steps: [
        { label: "读取魔数", detail: "7f 45 4c 46 表示 ELF，MZ 引导至 e_lfanew 处的 PE 签名，cf fa ed fe 表示 Mach-O 64。COFF 目标文件没有魔数，因此由 machine 字段和 SizeOfOptionalHeader 为 0 来判定。" },
        { label: "检查变体", detail: "ELF 需要 EI_CLASS 为 2 且 EI_DATA 为 1。PE 可选文件头需要魔数 0x20b。Mach-O 32 位和通用二进制文件会按指定原因报错失败。" },
        { label: "解析为统一结构", detail: "parse_header 返回格式、架构、类型、入口地址以及原始字段。LC_MAIN 的 entryoff 0x5e8 加上 __TEXT 0x100000000 得到入口 0x1000005e8。" },
      ],
      caption: "每次读取都经过 unpack；当记录越过文件末尾时，unpack 会抛出带有偏移量的 FormatError。",
      lab: headerLab,
    },
    {
      title: "节、段、权限与熵",
      steps: [
        { label: "读取节表", detail: "ELF 为 64 字节节头，COFF 和 PE 为 40 字节条目，Mach-O 则是每个 LC_SEGMENT_64 内的 80 字节 section_64 记录。" },
        { label: "转换权限位", detail: "ELF 使用 SHF_ALLOC、SHF_WRITE 与 SHF_EXECINSTR；COFF 与 PE 使用 MEM_READ、MEM_WRITE 与 MEM_EXECUTE；Mach-O 使用段的 initprot。" },
        { label: "度量文件字节", detail: "熵是各字节值上 p log2(1/p) 的总和，且仅统计文件中的实际字节。NOBITS、未初始化及零填充区域均报告为 0。" },
      ],
      caption: "tally report v3 测得每字节 3.3736 比特。arm64 构建的 __TEXT,__text 测得 5.8595。",
      lab: entropyLab,
    },
    {
      title: "符号、字符串表与名称反修饰",
      steps: [
        { label: "读取记录", detail: "Elf64_Sym 占 24 字节，COFF 符号占 18 字节加辅助记录，nlist_64 占 16 字节。" },
        { label: "解析名称", detail: "每个名称都是字符串表中的偏移量。read_cstring 会拒绝超出表范围的偏移或没有 NUL 结尾的名称。" },
        { label: "对子集进行反修饰", detail: "嵌套名称会记录替换条目 S_、S0_、S1_。_ZN5tally5resetEPNS_7CounterE 还原为 tally::reset(tally::Counter*)。" },
      ],
      caption: "超出文档子集范围的名称将返回 None。反修饰器绝不抛出异常。",
      lab: demangleLab,
    },
    {
      title: "导入、导出、重定位与链式修正",
      steps: [
        { label: "定位修正链", detail: "LC_DYLD_CHAINED_FIXUPS 提供一个文件头、每个段一个起始项以及每页一个页起始项。" },
        { label: "解码每个字", detail: "第 63 位选择 bind 或 rebase。第 51 至 62 位给出以 4 字节步长计的到下一字的间距。零表示链尾。" },
        { label: "命名槽位", detail: "bind 序号索引导入表：库序号、弱符号位与名称偏移。rebase 目标加上 __TEXT 基址即为指针值。" },
      ],
      caption: "位于 0x100004018 处的字 0x8010000000000003 会从 libSystem 绑定 _puts。",
      lab: fixupLab,
    },
    {
      title: "带节信息的字符串与函数起点恢复",
      steps: [
        { label: "运行五种方法", detail: "符号表、LC_FUNCTION_STARTS、序言模式、bl 与 call 目标以及入口点，各自生成一组地址列表。" },
        { label: "取标准答案", detail: "未剥离构建版本的函数符号表即为标准答案：tally 可执行文件共有六个函数起点。" },
        { label: "为每种方法评分", detail: "精确率是正确起点数除以报告起点数；召回率是正确起点数除以全部六个起点。" },
      ],
      caption: "在 -O2 下序言扫描仅找到 6 个中的 1 个，因为其余五个叶函数不会建立栈帧。",
      lab: startsLab,
    },
    {
      title: "JSON 报告、HTML 字节图与构建差异",
      steps: [
        { label: "切分文件", detail: "第 i 个单元格覆盖从 i * size // cells 到 (i + 1) * size // cells，从而使所有单元格恰好覆盖每个字节一次。" },
        { label: "标注每个单元格", detail: "重叠面积最大的节胜出。首个节之前标注为文件头（headers），其后为段（segment），再之后为未映射区域（unmapped）。" },
        { label: "按熵值着色", detail: "不透明度为 0.25 + 0.75 * entropy / 8，因此填充区域颜色较淡而代码区域较亮。" },
      ],
      caption: "-O0 与 -O2 构建版本的差异显示 __TEXT,__text 从 848 字节变为 768 字节，且 main 之后的每个函数地址均发生移动。",
      lab: mapLab,
    },
  ];

  window.AIFSProjectFigures.register("pj-binary-inspector-1", figures[0]);
  window.AIFSProjectFigures.register("pj-binary-inspector-2", figures[1]);
  window.AIFSProjectFigures.register("pj-binary-inspector-3", figures[2]);
  window.AIFSProjectFigures.register("pj-binary-inspector-4", figures[3]);
  window.AIFSProjectFigures.register("pj-binary-inspector-5", figures[4]);
  window.AIFSProjectFigures.register("pj-binary-inspector-6", figures[5]);
})();

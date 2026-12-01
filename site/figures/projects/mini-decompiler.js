(function () {
  "use strict";
  const hex = (n) => (n < 0 ? "-0x" + (-n).toString(16) : "0x" + n.toString(16));
  const REG64 = ["rax", "rcx", "rdx", "rbx", "rsp", "rbp", "rsi", "rdi", "r8", "r9", "r10", "r11", "r12", "r13", "r14", "r15"];
  const REG32 = ["eax", "ecx", "edx", "ebx", "esp", "ebp", "esi", "edi", "r8d", "r9d", "r10d", "r11d", "r12d", "r13d", "r14d", "r15d"];

  function dominatorFacts(nodes, edges, entry) {
    const succ = new Map(nodes.map((n) => [n, []]));
    const pred = new Map(nodes.map((n) => [n, []]));
    edges.forEach(([a, b]) => {
      succ.get(a).push(b);
      pred.get(b).push(a);
    });
    const seen = new Set();
    const post = [];
    const visit = (n) => {
      seen.add(n);
      succ.get(n).forEach((s) => {
        if (!seen.has(s)) visit(s);
      });
      post.push(n);
    };
    visit(entry);
    const order = post.slice().reverse();
    const number = new Map(order.map((n, i) => [n, i]));
    const idom = new Map([[entry, entry]]);
    const intersect = (a, b) => {
      while (a !== b) {
        while (number.get(a) > number.get(b)) a = idom.get(a);
        while (number.get(b) > number.get(a)) b = idom.get(b);
      }
      return a;
    };
    let changed = true;
    let rounds = 0;
    while (changed) {
      changed = false;
      rounds += 1;
      order.slice(1).forEach((n) => {
        const done = pred.get(n).filter((p) => idom.has(p));
        if (!done.length) return;
        let c = done[0];
        done.slice(1).forEach((o) => {
          c = intersect(o, c);
        });
        if (idom.get(n) !== c) {
          idom.set(n, c);
          changed = true;
        }
      });
    }
    const dominates = (d, n) => {
      for (;;) {
        if (n === d) return true;
        const p = idom.get(n);
        if (p === undefined || p === n) return false;
        n = p;
      }
    };
    const df = new Map(order.map((n) => [n, new Set()]));
    order.forEach((n) => {
      const ps = pred.get(n).filter((p) => idom.has(p));
      const root = idom.get(n) === n;
      if (ps.length < 2 && !(root && ps.length)) return;
      ps.forEach((p) => {
        let r = p;
        while (root || r !== idom.get(n)) {
          df.get(r).add(n);
          if (idom.get(r) === r) break;
          r = idom.get(r);
        }
      });
    });
    const back = edges.filter(([a, b]) => idom.has(a) && dominates(b, a));
    return { order, idom, df, back, pred, rounds };
  }

  const elfLab = {
    controls: [
      { key: "base", label: "符号值 S（.rodata 节符号）", type: "range", value: 0, min: 0, max: 64, step: 4 },
      { key: "addend", label: "加数 A", type: "range", value: -4, min: -16, max: 16, step: 1 },
      { key: "field", label: ".text 中的字段偏移 P", type: "range", value: 95, min: 80, max: 120, step: 1 },
      { key: "size", label: "指令末尾减去 P（字段后的字节数）", type: "range", value: 4, min: 4, max: 8, step: 1 },
      { key: "pcrel", label: "PC 相对重定位记录（R_X86_64_PC32）", type: "checkbox", value: true },
    ],
    calculate(v) {
      const end = v.field + v.size;
      const stored = v.pcrel ? v.base + v.addend - v.field : v.base + v.addend;
      const target = v.pcrel ? stored + end : stored;
      return {
        summary: v.pcrel
          ? "链接器写入 S + A - P。处理器将该字段与指令末尾地址相加，因此操作数指向 .rodata+" + hex(target) + "。"
          : "绝对重定位记录写入 S + A。操作数为 .rodata+" + hex(target) + "，不加指令末尾修正。",
        formula: v.pcrel ? "target = S + A + (end - P) = " + v.base + " + (" + v.addend + ") + " + v.size + " = " + target : "target = S + A = " + target,
        metrics: [
          { label: "链接后的字段值", value: stored },
          { label: "指令末尾地址", value: hex(end) },
          { label: ".rodata 中的目标偏移", value: hex(target) },
        ],
        columns: ["物理量", "值"],
        rows: [
          ["P（字段偏移）", hex(v.field)],
          ["指令末尾", hex(end)],
          ["S + A", v.base + v.addend],
          ["解析后的目标", ".rodata+" + hex(target)],
        ],
      };
    },
  };

  const decoderLab = {
    controls: [
      { key: "bytes", label: "指令字节（十六进制）", type: "text", value: "48 69 c0 67 66 66 66" },
    ],
    calculate(v) {
      const parts = String(v.bytes).trim().split(/\s+/).filter(Boolean);
      const bytes = parts.map((p) => parseInt(p, 16));
      if (!bytes.length || bytes.some((b) => !Number.isInteger(b) || b < 0 || b > 255)) {
        return { summary: "请以空格分隔的两位十六进制值输入字节。", metrics: [], rows: [] };
      }
      let i = 0;
      const rows = [];
      const prefixes = [];
      while (i < bytes.length && [0x66, 0x67, 0xf2, 0xf3, 0x2e, 0x3e, 0x26, 0x36, 0x64, 0x65, 0xf0].includes(bytes[i])) {
        prefixes.push(bytes[i]);
        rows.push(["前缀", hex(bytes[i]), bytes[i] === 0x66 ? "16 位操作数大小" : "传统前缀"]);
        i += 1;
      }
      let rex = 0;
      if (i < bytes.length && bytes[i] >= 0x40 && bytes[i] <= 0x4f) {
        rex = bytes[i];
        rows.push(["REX", hex(rex), "W=" + ((rex >> 3) & 1) + " R=" + ((rex >> 2) & 1) + " X=" + ((rex >> 1) & 1) + " B=" + (rex & 1)]);
        i += 1;
      }
      if (i >= bytes.length) return { summary: "字节流在操作码之前结束。解码器会连同地址一起报错。", rows };
      const two = bytes[i] === 0x0f;
      const opcode = two ? [bytes[i], bytes[i + 1]] : [bytes[i]];
      i += opcode.length;
      rows.push(["操作码", opcode.filter((b) => b !== undefined).map((b) => b.toString(16).padStart(2, "0")).join(" "), two ? "双字节映射表" : "单字节映射表"]);
      const width = rex & 8 ? 64 : prefixes.includes(0x66) ? 16 : 32;
      const names = width === 64 ? REG64 : REG32;
      const usesModrm = !(opcode[0] >= 0x50 && opcode[0] <= 0x5f) && ![0xc3, 0x90, 0x99, 0xe8, 0xe9, 0xeb].includes(opcode[0]) && !(opcode[0] >= 0x70 && opcode[0] <= 0x7f);
      let length = i;
      if (usesModrm && i < bytes.length) {
        const m = bytes[i];
        const mod = m >> 6;
        const reg = ((m >> 3) & 7) | (rex & 4 ? 8 : 0);
        let rm = (m & 7) | (rex & 1 ? 8 : 0);
        rows.push(["ModRM", hex(m), "mod=" + mod + " reg=" + reg + " (" + names[reg] + ") rm=" + rm]);
        length += 1;
        if (mod !== 3 && (m & 7) === 4) {
          const sib = bytes[length];
          if (sib === undefined) return { summary: "ModRM 需要 SIB 字节，但输入中缺少该字节。", rows };
          const scale = 1 << (sib >> 6);
          const index = ((sib >> 3) & 7) | (rex & 2 ? 8 : 0);
          const base = (sib & 7) | (rex & 1 ? 8 : 0);
          rows.push(["SIB", hex(sib), "scale=" + scale + " index=" + (index === 4 ? "无" : REG64[index]) + " base=" + REG64[base]]);
          length += 1;
          rm = base;
        }
        const disp = mod === 1 ? 1 : mod === 2 || (mod === 0 && (m & 7) === 5) ? 4 : 0;
        if (disp) {
          rows.push(["位移", "偏移 " + length + " 处占 " + disp + " 字节", mod === 0 && (m & 7) === 5 ? "RIP 相对寻址" : "有符号"]);
          length += disp;
        }
        if (mod === 3) rows.push(["r/m 操作数", names[rm], "寄存器形式"]);
      }
      const immediate = Math.max(0, bytes.length - length);
      if (immediate) rows.push(["立即数", "偏移 " + length + " 处占 " + immediate + " 字节", "小端序"]);
      return {
        summary: "操作数位宽 " + width + " 位。REX.W " + (rex & 8 ? "选择了" : "未选择") + " 64 位寄存器。",
        metrics: [
          { label: "操作数位宽", value: width },
          { label: "立即数之前的字段字节数", value: length },
          { label: "总长度", value: bytes.length },
        ],
        bars: [{ label: "占 15 字节上限的比例", value: Math.min(bytes.length, 15), max: 15 }],
        columns: ["字段", "字节", "含义"],
        rows,
      };
    },
  };

  const graphLab = {
    controls: [
      { key: "back", label: "回边 4 -> 2（循环）", type: "checkbox", value: false },
      { key: "entryLoop", label: "回边 4 -> 1（回到入口的循环）", type: "checkbox", value: false },
      { key: "skip", label: "边 1 -> 4（跳过两个分支）", type: "checkbox", value: false },
    ],
    calculate(v) {
      const edges = [[1, 2], [1, 3], [2, 4], [3, 4], [4, 5]];
      if (v.back) edges.push([4, 2]);
      if (v.entryLoop) edges.push([4, 1]);
      if (v.skip) edges.push([1, 4]);
      const facts = dominatorFacts([1, 2, 3, 4, 5], edges, 1);
      const rows = facts.order.map((n) => [n, facts.idom.get(n), [...facts.df.get(n)].sort().join(", ") || "无", facts.pred.get(n).join(", ") || "无"]);
      return {
        summary: facts.back.length ? "回边：" + facts.back.map((e) => e.join(" -> ")).join(", ") + "。目标基本块支配源基本块，因此每条回边都构成一个自然循环。" : "没有回到支配者的边，因此控制流图中不含循环。",
        metrics: [
          { label: "边数", value: edges.length },
          { label: "回边数", value: facts.back.length },
          { label: "收敛所需轮数", value: facts.rounds },
        ],
        columns: ["基本块", "直接支配者", "支配边界", "前驱"],
        rows,
      };
    },
  };

  const ssaLab = {
    controls: [
      { key: "left", label: "x 在基本块 2（then 分支）中赋值", type: "checkbox", value: true },
      { key: "right", label: "x 在基本块 3（else 分支）中赋值", type: "checkbox", value: false },
      { key: "loop", label: "存在回边 4 -> 1 且 x 在基本块 4 中赋值", type: "checkbox", value: false },
    ],
    calculate(v) {
      const edges = [[1, 2], [1, 3], [2, 4], [3, 4], [4, 5]];
      if (v.loop) edges.push([4, 1]);
      const facts = dominatorFacts([1, 2, 3, 4, 5], edges, 1);
      const defs = [];
      if (v.left) defs.push(2);
      if (v.right) defs.push(3);
      if (v.loop) defs.push(4);
      const phis = new Set();
      const work = defs.slice();
      while (work.length) {
        const n = work.pop();
        facts.df.get(n).forEach((j) => {
          if (phis.has(j)) return;
          phis.add(j);
          if (!defs.includes(j)) work.push(j);
        });
      }
      const rows = [...phis].sort().map((j) => {
        const sources = facts.pred.get(j).map((p) => "来自 " + p);
        if (j === 1) sources.unshift("入口值 x_0");
        return [j, "x = phi(" + sources.join(", ") + ")", sources.length];
      });
      return {
        summary: defs.length ? "基本块 " + defs.join(", ") + " 中的定值通过迭代支配边界到达汇合点。" : "x 从未被赋值，因此每次读取都使用入口值 x_0，无需插入 phi 语句。",
        metrics: [
          { label: "定值位置数", value: defs.length },
          { label: "Phi 语句数", value: phis.size },
        ],
        columns: ["基本块", "phi 语句", "来源数"],
        rows,
      };
    },
  };

  const magicLab = {
    controls: [
      { key: "divisor", label: "除数 d", type: "range", value: 10, min: 2, max: 100, step: 1 },
      { key: "shift", label: "总右移位数 s", type: "range", value: 34, min: 32, max: 40, step: 1 },
      { key: "x", label: "输入 x", type: "number", value: -7, min: -2147483648, max: 2147483647, step: 1 },
    ],
    calculate(v) {
      const s = BigInt(v.shift);
      const d = BigInt(v.divisor);
      const power = 1n << s;
      const m = (power + d - 1n) / d;
      const error = m * d - power;
      const bound = power >> 31n;
      const x = BigInt(v.x);
      const product = x * m;
      const floor = product >= 0n ? product >> s : -((-product + power - 1n) >> s);
      const sign = product < 0n ? 1n : 0n;
      const idiom = floor + sign;
      const c = x / d;
      const fits = m < 1n << 31n;
      const ok = error <= bound && fits;
      return {
        summary: ok ? "m = " + hex(Number(m)) + " 满足误差上界，因此对所有 int 型 x，移位加序列都等价于 x / " + v.divisor + "。" : fits ? "误差 m*d - 2^s 超过了 2^s / 2^31。部分 int 输入会得到错误的商，因此优化趟不能折叠这组参数。" : "m 无法装入有符号 32 位立即数，因此编译器无法用 imul 生成该形式。",
        formula: "m = ceil(2^" + v.shift + " / " + v.divisor + ") = " + m + "\n误差 = m*d - 2^s = " + error + "（上界 " + bound + "）",
        metrics: [
          { label: "乘数 m", value: hex(Number(m)) },
          { label: "惯用序列结果", value: Number(idiom) },
          { label: "C 除法结果", value: Number(c) },
        ],
        bars: [{ label: "误差相对上界的比例", value: Number(error > bound * 4n ? bound * 4n : error), max: Number(bound * 4n || 1n) }],
        columns: ["步骤", "值"],
        rows: [
          ["(long)x * m", product.toString()],
          ["product >> s（向下取整）", floor.toString()],
          ["乘积的符号位", sign.toString()],
          ["商", idiom.toString()],
          ["是否允许折叠", ok ? "是" : "否"],
        ],
      };
    },
  };

  const signatureLab = {
    controls: [
      { key: "rdi", label: "%rdi 在写入前先被读取", type: "checkbox", value: true },
      { key: "rsi", label: "%rsi 在写入前先被读取", type: "checkbox", value: true },
      { key: "rdx", label: "%rdx 在写入前先被读取", type: "checkbox", value: false },
      {
        key: "shape",
        label: "%rdi 的使用方式",
        type: "select",
        value: "offsets",
        options: [
          { value: "scalar", label: "仅参与算术运算" },
          { value: "scaled", label: "作为 (rdi, index, 4) 的基址" },
          { value: "offsets", label: "作为 0(rdi) 和 4(rdi) 的基址" },
        ],
      },
      {
        key: "sign",
        label: "涉及 %esi 的指令",
        type: "select",
        value: "signed",
        options: [
          { value: "none", label: "仅 add 和 mov" },
          { value: "signed", label: "cltd 和 idivl" },
          { value: "compare", label: "先 cmp 后 ja（范围检查）" },
          { value: "unsigned", label: "shrl" },
        ],
      },
    ],
    calculate(v) {
      const order = ["rdi", "rsi", "rdx"];
      const highest = order.reduce((acc, r, i) => (v[r] ? i : acc), -1);
      const params = [];
      for (let i = 0; i <= highest; i += 1) {
        let type = "int";
        let evidence = v[order[i]] ? "写入前先被读取" : "未使用，但读取了更靠后的参数寄存器";
        if (i === 0 && v.rdi && v.shape === "scaled") {
          type = "int *";
          evidence = "按比例缩放的元素访问";
        } else if (i === 0 && v.rdi && v.shape === "offsets") {
          type = "struct f_param_1 *";
          evidence = "常量偏移 0x0、0x4";
        } else if (i === 1) {
          const labels = { none: "无", signed: "有符号", compare: "无符号比较", unsigned: "无符号" };
          evidence = "符号性：" + labels[v.sign];
          if (v.sign === "unsigned") type = "unsigned int";
        }
        params.push([("param_" + (i + 1)), "%" + order[i], type, evidence]);
      }
      const decl = "int f(" + (params.length ? params.map((p) => (p[2].endsWith("*") ? p[2] + p[0] : p[2] + " " + p[0])).join(", ") : "void") + ")";
      return {
        summary: decl,
        metrics: [
          { label: "参数个数", value: params.length },
          { label: "最高参数寄存器", value: highest < 0 ? "无" : "%" + order[highest] },
        ],
        columns: ["名称", "寄存器", "类型", "依据"],
        rows: params,
      };
    },
  };

  const structureLab = {
    controls: [
      {
        key: "join",
        label: "分支块的直接后支配者",
        type: "select",
        value: "fall",
        options: [
          { value: "fall", label: "顺序下落块（fallthrough）" },
          { value: "taken", label: "跳转目标块（taken）" },
          { value: "other", label: "两条分支之后的第三个块" },
          { value: "exit", label: "虚拟出口（两条分支均 return）" },
        ],
      },
      { key: "taken", label: "跳转分支的基本块数", type: "range", value: 1, min: 1, max: 6, step: 1 },
      { key: "fall", label: "顺序分支的基本块数", type: "range", value: 2, min: 1, max: 6, step: 1 },
      { key: "headerExit", label: "循环头包含退出分支", type: "checkbox", value: false },
    ],
    calculate(v) {
      let lines;
      if (v.join === "fall") lines = ["if (cond) {", "  /* 跳转分支：" + v.taken + " 个基本块 */", "}", "/* 汇合点 */"];
      else if (v.join === "taken") lines = ["if (!cond) {", "  /* 顺序分支：" + v.fall + " 个基本块 */", "}", "/* 汇合点 */"];
      else if (v.join === "exit") {
        const smallFirst = v.fall < v.taken;
        lines = ["if (" + (smallFirst ? "!cond" : "cond") + ") {", "  /* " + (smallFirst ? v.fall : v.taken) + " 个基本块，以 return 结束 */", "}", "/* " + (smallFirst ? v.taken : v.fall) + " 个基本块，以 return 结束 */"];
      } else lines = ["if (cond) {", "  /* " + v.taken + " 个基本块 */", "} else {", "  /* " + v.fall + " 个基本块 */", "}", "/* 汇合点 */"];
      const loop = v.headerExit ? ["while (cond) {", "  /* 循环体 */", "}"] : ["do {", "  /* 循环体 */", "} while (cond);"];
      return {
        summary: "该分支结构化为 " + (v.join === "other" ? "if-else" : v.join === "exit" ? "提前返回的 if" : "单个 if") + "。该循环结构化为 " + (v.headerExit ? "while" : "do-while") + "。",
        formula: lines.concat([""], loop).join("\n"),
        metrics: [
          { label: "生成代码行数", value: lines.length + loop.length },
          { label: "goto 语句数", value: 0 },
        ],
      };
    },
  };

  const verifyLab = {
    controls: [
      { key: "scalars", label: "int 参数个数", type: "range", value: 1, min: 0, max: 3, step: 1 },
      { key: "pointer", label: "包含 1 个指针参数", type: "checkbox", value: false },
      { key: "constants", label: "基准值之外的不同比较常量数", type: "range", value: 1, min: 0, max: 4, step: 1 },
      { key: "mismatch", label: "原版本与候选版本存在差异的网格单元数", type: "range", value: 0, min: 0, max: 5, step: 1 },
      { key: "bytes", label: "存在差异的未掩码字节数", type: "range", value: 0, min: 0, max: 8, step: 1 },
      { key: "clang", label: "PATH 中存在 clang", type: "checkbox", value: true },
    ],
    calculate(v) {
      const base = v.pointer ? 6 : 10;
      const perScalar = base + 2 * v.constants;
      const cells = Math.min(400, (v.pointer ? 5 : 1) * Math.pow(perScalar, v.scalars));
      const behaviour = !v.clang ? "未知" : v.mismatch ? "失败" : "通过";
      const bytes = !v.clang ? "未知" : v.bytes ? "存在差异" : "通过";
      const status = behaviour === "失败" ? "失败" : behaviour === "未知" || bytes === "未知" ? "未知" : bytes === "通过" ? "通过" : "仅行为一致";
      return {
        summary: "汇总状态：" + status + "。失败优先于未知，未知优先于通过。",
        metrics: [
          { label: "网格单元数", value: v.clang ? cells : 0 },
          { label: "行为验证支路", value: behaviour },
          { label: "字节验证支路", value: bytes },
        ],
        bars: [{ label: "占 400 上限的网格单元数", value: v.clang ? cells : 0, max: 400 }],
        columns: ["支路", "状态", "原因"],
        rows: [
          ["行为", behaviour, v.clang ? v.mismatch + " 个网格单元结果不一致" : "PATH 中未找到 clang"],
          ["字节", bytes, v.clang ? (v.bytes ? v.bytes + " 个未掩码字节存在差异" : "掩码后的字节完全相等") : "没有重新编译的目标文件"],
        ],
      };
    },
  };

  const figures = [
    ["读取 ELF 可重定位目标文件", "ElfObject, relocation_target", "校验文件头，读取节区、符号与 RELA 重定位记录，并将 PC 相对字段解析为它所指向的偏移位置。", "在 -O1 优化下，band 函数在 0x5f 处有一条加数为 -4 的 R_X86_64_PC32 记录；lea 指令在 0x63 结束，因此跳转表位于 .rodata+0x0。", elfLab],
    ["解码 x86-64 子集指令", "decode, linear_sweep", "依次读取前缀、REX、操作码、ModRM、SIB、位移与立即数，并记录每个字段的位置。", "48 69 c0 67 66 66 66 对应 imulq $0x66666667, %rax, %rax：包含 REX.W、操作码 69、ModRM c0 以及位于偏移 3 的 4 字节立即数。", decoderLab],
    ["恢复控制流", "recursive_descent, ControlFlowGraph", "递归下降沿着跳转目标展开，跳转表会补充多路跳转边，迭代算法则计算出直接支配者与支配边界。", "回边指向支配源基本块的目标块。指向入口块的回边会把入口块放入自身的支配边界。", graphLab],
    ["提升为 IR 并构建 SSA", "lift_instruction, insert_phis, rename", "每条指令都会转换为包含标志位变量的 IR 语句。Phi 语句放置在每个定值位置的迭代支配边界上。", "在 -O1 优化下，fold 函数在循环头 0x80 处会插入四个 phi 语句：esi、rdx、eax 和 flags。", ssaLab],
    ["化简与惯用模式折叠", "magic_divisor, optimize", "将标志位转化为比较表达式，消除复写与死定值，并在误差满足上界时把“乘法-移位-符号修正”序列折叠为除法。", "移位 34 配合 0x66666667 表示除以 10：误差 6 小于上界 8。", magicLab],
    ["恢复函数签名与类型", "collect_params, infer_types, recover_signature", "先读后写的参数寄存器决定了参数个数。内存访问形态给出指针和结构体类型；指令选择给出符号性。", "record 函数读取 0(%rdi) 和 4(%rdi)，因此 param_1 是指向结构体的指针，字段位于偏移 0x0 和 0x4。", signatureLab],
    ["结构化控制流图并生成 C 代码", "Structurer, decompile", "直接后支配者是条件分支的汇合点。先结构化循环，再处理二路分支与多路分支。", "在 -O0 优化下，band 函数会被结构化为包含六个 case 与一个 default 的 switch 语句，且不使用 goto。", structureLab],
    ["验证反编译输出", "mask_relocations, input_grid, verify", "重新编译输出，比对掩码后的字节与引用常量，在两个版本上运行输入网格，并按故障关闭原则汇总状态。", "在 -O1 优化下，每个函数都通过了网格测试；fold 相差两个字节，因此汇总状态为“仅行为一致”。", verifyLab],
  ];

  const config = ([title, contract, mechanism, observe, lab]) => ({
    title,
    steps: [
      { label: "输入契约", detail: contract },
      { label: title, detail: mechanism },
      { label: "观察结果", detail: observe },
    ],
    caption: "在运行阶段测试前，先修改输入并观察计算结果。",
    lab,
  });
  window.AIFSProjectFigures.register("pj-mini-decompiler-1", config(figures[0]));
  window.AIFSProjectFigures.register("pj-mini-decompiler-2", config(figures[1]));
  window.AIFSProjectFigures.register("pj-mini-decompiler-3", config(figures[2]));
  window.AIFSProjectFigures.register("pj-mini-decompiler-4", config(figures[3]));
  window.AIFSProjectFigures.register("pj-mini-decompiler-5", config(figures[4]));
  window.AIFSProjectFigures.register("pj-mini-decompiler-6", config(figures[5]));
  window.AIFSProjectFigures.register("pj-mini-decompiler-7", config(figures[6]));
  window.AIFSProjectFigures.register("pj-mini-decompiler-8", config(figures[7]));
})();

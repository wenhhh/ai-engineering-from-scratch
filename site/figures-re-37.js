/* figures-re-37.js - lesson 37: the reverse engineering field map.
   DATA is the output of python3 code/main.py figure-data in the lesson folder.
   The timeline rows, the stage names, the per-tool terms, and the evidence numbers
   below come from that command; the test suite checks that this copy matches. */
(function () {
  'use strict';

  var LF = window.LF;
  if (!LF) return;

  var el = LF.el;
  var svgEl = LF.svgEl;
  var INK = 'var(--ink,#1a1a1a)';
  var MUTE = 'var(--ink-mute,#7a7a78)';
  var BP = 'var(--blueprint,#3553ff)';
  var SURF = 'var(--bg-surface,#f3f1e8)';
  var RULE = 'var(--rule-soft,rgba(26,26,26,0.16))';
  var WARN = 'var(--warn,#b8870f)';
  var MONO = 'var(--font-mono,monospace)';

  var DATA = {"timeline":[{"year":1973,"label":"Hollander (Stanford) and Housel (Purdue) write the first decompilation theses","family":"research","tool":null},{"year":1977,"label":"adb tutorial at Bell Labs; the debugger ships with UNIX V7 in 1979","family":"debugger","tool":null},{"year":1981,"label":"DEBUG with an 8086 disassembler ships in PC-DOS 1.00","family":"debugger","tool":null},{"year":1986,"label":"GDB enters distribution","family":"debugger","tool":null},{"year":1988,"label":"Sourcer commenting disassembler; first GNU binutils snapshots","family":"disassembler","tool":null},{"year":1991,"label":"IDA 0.1 released as shareware on 20 May","family":"disassembler","tool":"ida"},{"year":1994,"label":"Cifuentes, Reverse Compilation Techniques; the dcc decompiler","family":"decompiler","tool":null},{"year":1997,"label":"REC, Reverse Engineering Compiler 1.1","family":"decompiler","tool":null},{"year":2002,"label":"Boomerang open-source decompiler, first code","family":"decompiler","tool":null},{"year":2004,"label":"Flake, Structural Comparison of Executable Objects; BinDiff goes on sale","family":"diffing","tool":null},{"year":2006,"label":"radare starts as a forensic hex editor","family":"disassembler","tool":"radare2"},{"year":2007,"label":"Hex-Rays Decompiler 1.0; Van Emmerik, SSA for decompilation","family":"decompiler","tool":"ida"},{"year":2009,"label":"radare2 r2-0.1, the modular rewrite, LGPL-3.0","family":"framework","tool":"radare2"},{"year":2010,"label":"LLDB announced as an LLVM subproject","family":"debugger","tool":null},{"year":2011,"label":"BAP (CAV); Google acquires zynamics; Hopper appears","family":"framework","tool":null},{"year":2012,"label":"Compiler Explorer starts","family":"compiler-side","tool":null},{"year":2013,"label":"angr first line of code; Phoenix decompiler (USENIX Security)","family":"framework","tool":"angr"},{"year":2015,"label":"DREAM, No More Gotos (NDSS)","family":"research","tool":null},{"year":2015,"label":"Vector 35 founded; Binary Ninja prototype","family":"disassembler","tool":"binja"},{"year":2015,"label":"angr released publicly under BSD-2-Clause","family":"framework","tool":"angr"},{"year":2016,"label":"Binary Ninja on sale with LLIL and a Python API","family":"disassembler","tool":"binja"},{"year":2016,"label":"BinDiff free of charge; angr SoK paper (IEEE S&P)","family":"diffing","tool":null},{"year":2017,"label":"Cutter 1.0, a Qt GUI for radare2","family":"disassembler","tool":"radare2"},{"year":2017,"label":"IDA 7.0 native 64-bit; Binary Ninja MLIL","family":"disassembler","tool":"ida"},{"year":2018,"label":"Guilfanov, Decompiler internals: microcode (Recon)","family":"decompiler","tool":"ida"},{"year":2019,"label":"Ghidra 9.0 released by NSA under Apache-2.0","family":"decompiler","tool":"ghidra"},{"year":2019,"label":"angr 8.19.2.4 adds a preliminary decompiler","family":"decompiler","tool":"angr"},{"year":2020,"label":"Binary Ninja 2.0 with the HLIL decompiler","family":"decompiler","tool":"binja"},{"year":2020,"label":"Rizin announced as a fork of radare2; the Cutter team joins","family":"framework","tool":"rizin"},{"year":2021,"label":"IDA Freeware 7.6 with a cloud x64 decompiler","family":"decompiler","tool":"ida"},{"year":2021,"label":"Cutter 2.0 on rizin; iaito continues for radare2","family":"disassembler","tool":"rizin"},{"year":2023,"label":"BinDiff 8 open-sourced under Apache-2.0","family":"diffing","tool":null},{"year":2024,"label":"SAILR becomes the default angr structurer (USENIX Security)","family":"research","tool":"angr"},{"year":2024,"label":"Binary Ninja 4.0 with the Free edition; IDA 9.0 with idalib","family":"disassembler","tool":"binja"},{"year":2025,"label":"Ghidra 12.0","family":"decompiler","tool":"ghidra"},{"year":2025,"label":"Binary Ninja 5.0; DecompileBench (ACL Findings)","family":"research","tool":"binja"},{"year":2026,"label":"Ghidra 12.1.4 (21 Sep)","family":"decompiler","tool":"ghidra"},{"year":2026,"label":"radare2 6.2.4 (5 Oct)","family":"framework","tool":"radare2"},{"year":2026,"label":"rizin 0.9.1 and Cutter 2.5.0 (June)","family":"framework","tool":"rizin"},{"year":2026,"label":"Binary Ninja 6.0 Krypton (3 Sep)","family":"disassembler","tool":"binja"},{"year":2026,"label":"IDA 9.4 (13 Jul)","family":"disassembler","tool":"ida"},{"year":2026,"label":"angr 10.0.3 (10 Oct)","family":"framework","tool":"angr"},{"year":2026,"label":"LLM decompiler studies: readability metrics; recompile more, preserve less","family":"research","tool":null}],"stages":[{"id":"loader","label":"Loader","what":"Parse the container, map sections, read symbols and relocations."},{"id":"disassembly","label":"Disassembly","what":"Decode bytes into instructions and decide where code starts."},{"id":"cfg","label":"CFG recovery","what":"Cut instructions into basic blocks and add the edges."},{"id":"lifting","label":"Lifting","what":"Translate each instruction into a machine-independent form."},{"id":"ssa","label":"SSA","what":"Give every definition one name so each use points at one definition."},{"id":"dataflow","label":"Data flow and types","what":"Propagate constants, remove dead code, recover arguments, variables, and types."},{"id":"structuring","label":"Structuring","what":"Turn the graph back into if, while, and switch, with goto for the rest."},{"id":"emission","label":"Emission","what":"Print the result as C-like text with names and casts."}],"tools":[{"id":"ghidra","label":"Ghidra","maker":"NSA","version":"12.1.4","licence":"Apache-2.0","ran":true},{"id":"binja","label":"Binary Ninja","maker":"Vector 35","version":"6.0","licence":"commercial, Free edition","ran":false},{"id":"ida","label":"IDA / Hex-Rays","maker":"Hex-Rays","version":"9.4","licence":"commercial, IDA Free","ran":false},{"id":"radare2","label":"radare2","maker":"radareorg","version":"6.2.4","licence":"LGPL-3.0","ran":true},{"id":"rizin","label":"rizin","maker":"rizinorg","version":"0.9.1","licence":"LGPL-3.0","ran":true},{"id":"angr","label":"angr","maker":"UCSB SecLab, ASU SEFCOM","version":"10.0.3","licence":"BSD-2-Clause","ran":true}],"terms":{"loader":{"ghidra":"ElfLoader, MachoLoader, PeLoader; .ldefs picks the language","binja":"BinaryView, BinaryViewType","ida":"Loader module (LDSC)","radare2":"RBin (rabin2)","rizin":"RzBin (rz-bin)","angr":"CLE (cle.Loader, main_object)"},"disassembly":{"ghidra":"Disassembler; SLEIGH .slaspec to .sla; Disassemble Entry Points, Function Start Search","binja":"Architecture plugin; Recursive Descent, then linear sweep phases","ida":"Processor module (ana.cpp, emu.cpp, out.cpp); autoanalysis queues; FLIRT","radare2":"RArch plugin to RAnalOp; aa, aaa, af","rizin":"RzAnalysis plugin; aa, aaa, af","angr":"Capstone blocks; CFGFast function start search"},"cfg":{"ghidra":"Generate Basic Blocks and the CFG; BlockGraph; Decompiler Switch Analysis","binja":"Function, BasicBlock; CFG Analysis phase","ida":"mbl_graph_t, ready at MMAT_LOCOPT","radare2":"afb, agf, aab","rizin":"afb, agf, aab (Nucleus)","angr":"CFGFast, CFGEmulated; kb.functions; IRSB"},"lifting":{"ghidra":"Generate Raw P-code; Varnodes in ram, register, const, unique","binja":"Lifted IL to LLIL to Mapped MLIL to MLIL","ida":"microcode (minsn_t, mop_t); MMAT_GENERATED","radare2":"ESIL (asm.esil, ae)","rizin":"RzIL (aoi, aez)","angr":"VEX (pyvex.lift, IRSB), then AIL"},"ssa":{"ghidra":"Heritage, ActionHeritage; MULTIEQUAL, INDIRECT","binja":"LLIL SSA, MLIL SSA, HLIL SSA; HLIL_VAR_PHI","ida":"no named SSA; use-def data flow in MMAT_GLBOPT1 to 3","radare2":"none; ESIL is built for emulation","rizin":"none; RzIL is built for emulation","angr":"_stage_transform_to_ssa_level0 and level1; SeqNodeDephication"},"dataflow":{"ghidra":"ActionDeadCode, ActionInferTypes, Rule pool; prototype from .cspec","binja":"MLIL constant propagation, variables and types; analyzeReturns","ida":"Transform microcode; MMAT_CALLS, MMAT_GLBOPT, MMAT_LVARS; TIL","radare2":"afv, afc, aaft; ESIL emulation","rizin":"afv, afc, aft","angr":"CallingConventionAnalysis, VariableRecoveryFast, Typehoon"},"structuring":{"ghidra":"CollapseStructure; BlockIf, BlockWhileDo, BlockSwitch, BlockGoto","binja":"HLIL_IF, HLIL_WHILE, HLIL_SWITCH; AST at root","ida":"Generate ctree; structural analysis; goto regions","radare2":"pdc (ESIL plus pseudo); pdd (r2dec); pdg (r2ghidra)","rizin":"pdg (rz-ghidra); jsdec","angr":"RegionIdentifier; RecursiveStructurer with SAILRStructurer"},"emission":{"ghidra":"Emit Final C Tokens; PrintC, ActionNameVars, ActionSetCasts","binja":"HLIL rendering; Pseudo C, Pseudo Rust, Pseudo Python","ida":"Beautify ctree; Print ctree; cfunc_t","radare2":"text of pdc, pdd, pdg","rizin":"pdg text","angr":"CStructuredCodeGenerator; codegen.text"}},"evidence":{"radare2":{"o1Blocks":[3,3,5,4],"o0GradeBlocks":3,"o0GradeEdges":2,"trapLookupInstructions":6,"inventedFunctions":0},"rizin":{"o1Blocks":[3,3,5,4],"o0GradeBlocks":8,"o0GradeEdges":11,"trapLookupInstructions":6,"inventedFunctions":0},"angr":{"o1Blocks":[3,3,5,4],"o0GradeBlocks":8,"o0GradeEdges":7,"trapLookupInstructions":8,"inventedFunctions":9},"ghidra":{"o1Blocks":[3,3,5,4],"o0GradeBlocks":9,"o0GradeEdges":12,"trapLookupInstructions":6,"inventedFunctions":0}}};

  var FAMILY_ZH = {
    research: '学术研究',
    debugger: '调试器',
    disassembler: '反汇编器',
    decompiler: '反编译器',
    framework: '分析框架',
    diffing: '二进制比对',
    'compiler-side': '编译器侧工具'
  };
  var LICENCE_ZH = {
    'commercial, Free edition': '商业版（含免费版）',
    'commercial, IDA Free': '商业版（含 IDA Free）'
  };
  var STAGE_ZH = {
    loader: { label: '加载器（Loader）', what: '解析容器格式，映射节区，读取符号与重定位。' },
    disassembly: { label: '反汇编（Disassembly）', what: '将字节解码为指令，并判定代码起始位置。' },
    cfg: { label: '控制流图恢复（CFG）', what: '将指令切分为基本块，并建立控制流边。' },
    lifting: { label: '指令提升（Lifting）', what: '将各条机器指令翻译为与架构无关的中间表示。' },
    ssa: { label: '静态单赋值（SSA）', what: '为每次定值赋予唯一名称，使每次使用指向唯一定义。' },
    dataflow: { label: '数据流与类型恢复', what: '常量传播、死代码消除，恢复参数、变量与类型。' },
    structuring: { label: '控制流结构化', what: '将图还原为 if、while、switch 等结构，其余保留 goto。' },
    emission: { label: '代码输出（Emission）', what: '输出带变量名与类型转换的类 C 伪代码文本。' }
  };
  var TIMELINE_ZH = {
    'Hollander (Stanford) and Housel (Purdue) write the first decompilation theses': 'Hollander（斯坦福）与 Housel（普渡）完成最早的反编译学位论文',
    'adb tutorial at Bell Labs; the debugger ships with UNIX V7 in 1979': '贝尔实验室发布 adb 教程；该调试器于 1979 年随 UNIX V7 发行',
    'DEBUG with an 8086 disassembler ships in PC-DOS 1.00': '内置 8086 反汇编器的 DEBUG 随 PC-DOS 1.00 发布',
    'GDB enters distribution': 'GDB 开始对外发行',
    'Sourcer commenting disassembler; first GNU binutils snapshots': 'Sourcer 注释反汇编器面世；GNU binutils 首批快照发布',
    'IDA 0.1 released as shareware on 20 May': '5 月 20 日 IDA 0.1 作为共享软件发布',
    'Cifuentes, Reverse Compilation Techniques; the dcc decompiler': 'Cifuentes 发表《Reverse Compilation Techniques》及 dcc 反编译器',
    'REC, Reverse Engineering Compiler 1.1': 'REC（Reverse Engineering Compiler）1.1 发布',
    'Boomerang open-source decompiler, first code': '开源反编译器 Boomerang 公开首批代码',
    'Flake, Structural Comparison of Executable Objects; BinDiff goes on sale': 'Flake 发表可执行文件结构比对论文；BinDiff 商业发布',
    'radare starts as a forensic hex editor': 'radare 起步于取证十六进制编辑器',
    'Hex-Rays Decompiler 1.0; Van Emmerik, SSA for decompilation': 'Hex-Rays Decompiler 1.0 发布；Van Emmerik 提出用于反编译的 SSA',
    'radare2 r2-0.1, the modular rewrite, LGPL-3.0': 'radare2 r2-0.1 模块化重写版本以 LGPL-3.0 发布',
    'LLDB announced as an LLVM subproject': 'LLDB 宣布作为 LLVM 子项目启动',
    'BAP (CAV); Google acquires zynamics; Hopper appears': 'BAP 发表（CAV）；Google 收购 zynamics；Hopper 问世',
    'Compiler Explorer starts': 'Compiler Explorer 网站启动',
    'angr first line of code; Phoenix decompiler (USENIX Security)': 'angr 写下第一行代码；Phoenix 反编译器发表（USENIX Security）',
    'DREAM, No More Gotos (NDSS)': 'DREAM 发表《No More Gotos》（NDSS）',
    'Vector 35 founded; Binary Ninja prototype': 'Vector 35 成立；Binary Ninja 原型诞生',
    'angr released publicly under BSD-2-Clause': 'angr 以 BSD-2-Clause 协议公开发布',
    'Binary Ninja on sale with LLIL and a Python API': 'Binary Ninja 发售，提供 LLIL 与 Python API',
    'BinDiff free of charge; angr SoK paper (IEEE S&P)': 'BinDiff 转为免费；angr 综述论文发表（IEEE S&P）',
    'Cutter 1.0, a Qt GUI for radare2': '基于 Qt 的 radare2 图形界面 Cutter 1.0 发布',
    'IDA 7.0 native 64-bit; Binary Ninja MLIL': 'IDA 7.0 原生支持 64 位；Binary Ninja 引入 MLIL',
    'Guilfanov, Decompiler internals: microcode (Recon)': 'Guilfanov 发表反编译器内部原理：microcode（Recon）',
    'Ghidra 9.0 released by NSA under Apache-2.0': 'NSA 以 Apache-2.0 协议开源发布 Ghidra 9.0',
    'angr 8.19.2.4 adds a preliminary decompiler': 'angr 8.19.2.4 新增初步反编译器',
    'Binary Ninja 2.0 with the HLIL decompiler': 'Binary Ninja 2.0 发布，内置 HLIL 反编译器',
    'Rizin announced as a fork of radare2; the Cutter team joins': 'Rizin 宣布从 radare2 分叉；Cutter 团队加入',
    'IDA Freeware 7.6 with a cloud x64 decompiler': 'IDA Freeware 7.6 附带云端 x64 反编译器',
    'Cutter 2.0 on rizin; iaito continues for radare2': 'Cutter 2.0 转向 rizin；iaito 继续服务 radare2',
    'BinDiff 8 open-sourced under Apache-2.0': 'BinDiff 8 以 Apache-2.0 协议开源',
    'SAILR becomes the default angr structurer (USENIX Security)': 'SAILR 成为 angr 默认结构化器（USENIX Security）',
    'Binary Ninja 4.0 with the Free edition; IDA 9.0 with idalib': 'Binary Ninja 4.0 推出免费版；IDA 9.0 引入 idalib',
    'Ghidra 12.0': 'Ghidra 12.0 发布',
    'Binary Ninja 5.0; DecompileBench (ACL Findings)': 'Binary Ninja 5.0 发布；DecompileBench 发表（ACL Findings）',
    'Ghidra 12.1.4 (21 Sep)': 'Ghidra 12.1.4（9 月 21 日）',
    'radare2 6.2.4 (5 Oct)': 'radare2 6.2.4（10 月 5 日）',
    'rizin 0.9.1 and Cutter 2.5.0 (June)': 'rizin 0.9.1 与 Cutter 2.5.0（6 月）',
    'Binary Ninja 6.0 Krypton (3 Sep)': 'Binary Ninja 6.0 Krypton（9 月 3 日）',
    'IDA 9.4 (13 Jul)': 'IDA 9.4（7 月 13 日）',
    'angr 10.0.3 (10 Oct)': 'angr 10.0.3（10 月 10 日）',
    'LLM decompiler studies: readability metrics; recompile more, preserve less': 'LLM 反编译研究：聚焦可读性指标；更多重编译、较少语义等价保留'
  };
  var TERM_ZH = {
    'ElfLoader, MachoLoader, PeLoader; .ldefs picks the language': 'ElfLoader、MachoLoader、PeLoader；由 .ldefs 选择处理器语言',
    'Loader module (LDSC)': '加载器模块（LDSC）',
    'Disassembler; SLEIGH .slaspec to .sla; Disassemble Entry Points, Function Start Search': 'Disassembler；SLEIGH .slaspec 编译为 .sla；反汇编入口点、函数起始搜索',
    'Architecture plugin; Recursive Descent, then linear sweep phases': '架构插件；先递归下降，再线性扫描阶段',
    'Processor module (ana.cpp, emu.cpp, out.cpp); autoanalysis queues; FLIRT': '处理器模块（ana.cpp、emu.cpp、out.cpp）；自动分析队列；FLIRT',
    'RArch plugin to RAnalOp; aa, aaa, af': 'RArch 插件生成 RAnalOp；aa、aaa、af',
    'RzAnalysis plugin; aa, aaa, af': 'RzAnalysis 插件；aa、aaa、af',
    'Capstone blocks; CFGFast function start search': 'Capstone 基本块；CFGFast 函数起始搜索',
    'Generate Basic Blocks and the CFG; BlockGraph; Decompiler Switch Analysis': '生成基本块与 CFG；BlockGraph；反编译器 Switch 分析',
    'Function, BasicBlock; CFG Analysis phase': 'Function、BasicBlock；CFG 分析阶段',
    'mbl_graph_t, ready at MMAT_LOCOPT': 'mbl_graph_t，于 MMAT_LOCOPT 阶段就绪',
    'Generate Raw P-code; Varnodes in ram, register, const, unique': '生成原始 P-code；位于 ram、register、const、unique 空间的 Varnode',
    'Lifted IL to LLIL to Mapped MLIL to MLIL': 'Lifted IL → LLIL → Mapped MLIL → MLIL',
    'no named SSA; use-def data flow in MMAT_GLBOPT1 to 3': '无显式命名 SSA；MMAT_GLBOPT1~3 中的定值-使用数据流',
    'none; ESIL is built for emulation': '无；ESIL 为仿真执行而设计',
    'none; RzIL is built for emulation': '无；RzIL 为仿真执行而设计',
    'VEX (pyvex.lift, IRSB), then AIL': 'VEX（pyvex.lift、IRSB），随后转为 AIL',
    'ActionDeadCode, ActionInferTypes, Rule pool; prototype from .cspec': 'ActionDeadCode、ActionInferTypes、Rule 规则池；原型来自 .cspec',
    'MLIL constant propagation, variables and types; analyzeReturns': 'MLIL 常量传播、变量与类型分析；analyzeReturns',
    'Transform microcode; MMAT_CALLS, MMAT_GLBOPT, MMAT_LVARS; TIL': '变换 microcode；MMAT_CALLS、MMAT_GLBOPT、MMAT_LVARS；TIL',
    'afv, afc, aaft; ESIL emulation': 'afv、afc、aaft；ESIL 仿真',
    'CollapseStructure; BlockIf, BlockWhileDo, BlockSwitch, BlockGoto': 'CollapseStructure；BlockIf、BlockWhileDo、BlockSwitch、BlockGoto',
    'HLIL_IF, HLIL_WHILE, HLIL_SWITCH; AST at root': 'HLIL_IF、HLIL_WHILE、HLIL_SWITCH；根节点 AST',
    'Generate ctree; structural analysis; goto regions': '生成 ctree；结构分析；goto 区域',
    'pdc (ESIL plus pseudo); pdd (r2dec); pdg (r2ghidra)': 'pdc（ESIL 伪代码）；pdd（r2dec）；pdg（r2ghidra）',
    'RegionIdentifier; RecursiveStructurer with SAILRStructurer': 'RegionIdentifier；带 SAILRStructurer 的 RecursiveStructurer',
    'Emit Final C Tokens; PrintC, ActionNameVars, ActionSetCasts': '输出最终 C 词元；PrintC、ActionNameVars、ActionSetCasts',
    'HLIL rendering; Pseudo C, Pseudo Rust, Pseudo Python': 'HLIL 渲染；伪 C、伪 Rust、伪 Python',
    'Beautify ctree; Print ctree; cfunc_t': '美化 ctree；打印 ctree；cfunc_t',
    'text of pdc, pdd, pdg': 'pdc、pdd、pdg 输出文本',
    'pdg text': 'pdg 输出文本'
  };
  function trTimeline(entry) { return TIMELINE_ZH[entry.label] || entry.label; }
  function trFamily(family) { return FAMILY_ZH[family] || family; }
  function trStage(stage) { return STAGE_ZH[stage.id] || stage; }
  function trTerm(stageId, toolId) {
    var raw = DATA.terms[stageId][toolId];
    return TERM_ZH[raw] || raw;
  }

  var W = 520;
  var AXIS_Y = 118;
  var LEFT = 22;
  var RIGHT = 14;
  var YEAR_MIN = 1970;
  var YEAR_MAX = 2030;
  var DOT = 5;
  var STACK = 12;
  var FAMILY_GLYPH = {
    research: 'circle',
    debugger: 'square',
    disassembler: 'square',
    decompiler: 'diamond',
    framework: 'triangle',
    diffing: 'circle',
    'compiler-side': 'circle'
  };

  function ensureStyles() {
    if (document.getElementById('re37-styles')) return;
    var style = document.createElement('style');
    style.id = 're37-styles';
    style.textContent = [
      '.re37 *{box-sizing:border-box}',
      '.re37__note{margin:0 0 12px!important;color:var(--ink-soft,#555)!important;font-family:var(--font-body,serif)!important;font-size:.96rem!important;line-height:1.55!important;text-align:left!important}',
      '.re37__group-label{font-family:var(--font-mono,monospace);font-size:.72rem;letter-spacing:.1em;text-transform:uppercase;color:var(--ink-mute,#777);margin:12px 0 6px}',
      '.re37__row{display:flex;flex-wrap:wrap;gap:8px}',
      '.re37 button{min-height:40px;padding:8px 12px;border:1px solid var(--rule-soft,#ddd);background:var(--bg,#fafaf5);color:var(--ink,#1a1a1a);font-family:var(--font-mono,monospace);font-size:.76rem;line-height:1.35;cursor:pointer;transition:transform 150ms cubic-bezier(.23,1,.32,1),border-color 180ms ease,background-color 180ms ease}',
      '.re37 button:active{transform:scale(.96)}',
      '.re37 button:focus-visible{outline:2px solid var(--blueprint,#3553ff);outline-offset:2px}',
      '.re37 button[aria-pressed="true"]{border-color:var(--blueprint,#3553ff);background:var(--blueprint,#3553ff);color:var(--bg,#fafaf5)}',
      '.re37 button[data-ran="false"]{border-style:dashed}',
      '.re37__scroll{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--rule-soft,#ddd);background:var(--bg,#fafaf5)}',
      '.re37__scroll svg{display:block;min-width:500px;width:100%;height:auto}',
      '.re37__current{margin-top:10px;min-height:2.6em;font-family:var(--font-mono,monospace);font-size:.78rem;line-height:1.5;color:var(--ink-soft,#555);white-space:pre-wrap;word-break:break-word}',
      '.re37__verdict{margin-top:8px;padding:10px 12px;border:1px solid var(--blueprint,#3553ff);font-family:var(--font-mono,monospace);font-size:.8rem;line-height:1.5;color:var(--ink,#1a1a1a);background:var(--blueprint-tint,rgba(53,83,255,.08))}',
      '.re37__verdict[data-tone="warn"]{border-color:var(--warn,#b8870f)}',
      '.re37__grid-wrap{overflow-x:auto;-webkit-overflow-scrolling:touch;border:1px solid var(--rule-soft,#ddd);background:var(--bg,#fafaf5)}',
      '.re37__grid{border-collapse:collapse;width:100%;min-width:760px;font-family:var(--font-mono,monospace);font-size:.72rem;line-height:1.4}',
      '.re37__grid th,.re37__grid td{border:1px solid var(--rule-soft,#ddd);padding:6px 7px;text-align:left;vertical-align:top;color:var(--ink,#1a1a1a)}',
      '.re37__grid th{background:var(--bg-surface,#f3f1e8);font-weight:600}',
      '.re37__grid th button{min-height:0;padding:4px 6px;width:100%;text-align:left;border-color:transparent;background:transparent}',
      '.re37__grid th button[aria-pressed="true"]{border-color:var(--blueprint,#3553ff);background:var(--blueprint,#3553ff)}',
      '.re37__stage{width:150px;background:var(--bg-surface,#f3f1e8);position:relative}',
      '.re37__stage small{display:block;color:var(--ink-mute,#777);font-weight:400;margin-top:3px}',
      '.re37__stage .re37__step{display:inline-block;width:18px;height:18px;line-height:18px;text-align:center;border-radius:50%;background:var(--ink,#1a1a1a);color:var(--bg,#fafaf5);font-size:.66rem;margin-right:6px}',
      '.re37__grid td.re37__cell{cursor:pointer;color:var(--ink-soft,#555)}',
      '.re37__grid td.re37__cell:hover,.re37__grid td.re37__cell:focus-visible{outline:2px solid var(--blueprint,#3553ff);outline-offset:-2px}',
      '.re37__grid .is-selected{background:var(--blueprint-tint,rgba(53,83,255,.08));color:var(--ink,#1a1a1a)}',
      '.re37__grid th.is-selected{background:var(--blueprint,#3553ff);color:var(--bg,#fafaf5)}',
      '.re37__grid th.is-selected button{color:var(--bg,#fafaf5)}',
      '.re37__grid .is-dim{opacity:.55}',
      '.re37 .re37__dot{cursor:pointer;transition:fill 150ms ease,stroke 150ms ease}',
      '.re37 .re37__dot:focus{outline:none}',
      '.re37 .re37__dot:focus-visible circle,.re37 .re37__dot:focus-visible rect,.re37 .re37__dot:focus-visible path{stroke:var(--ink,#1a1a1a);stroke-width:2}',
      '@media (hover:hover) and (pointer:fine){.re37 button:hover{border-color:var(--blueprint,#3553ff)}}',
      '@media (max-width:640px){.re37__row--tools{display:grid;grid-template-columns:1fr 1fr}.re37 button{font-size:.78rem}}',
      '@media (prefers-reduced-motion:reduce){.re37 button,.re37 .re37__dot{transition:none!important}.re37 button:active{transform:none!important}}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function text(x, y, s, fill, anchor, size) {
    return svgEl('text', {
      x: x, y: y, 'text-anchor': anchor || 'start', 'font-family': MONO,
      'font-size': String(size || 11.5), fill: fill || INK
    }, [document.createTextNode(s)]);
  }

  function yearX(year) {
    return LEFT + (year - YEAR_MIN) / (YEAR_MAX - YEAR_MIN) * (W - LEFT - RIGHT);
  }

  function toolById(id) {
    var i;
    for (i = 0; i < DATA.tools.length; i++) if (DATA.tools[i].id === id) return DATA.tools[i];
    return null;
  }

  function stackTimeline() {
    var perYear = {};
    var placed = [];
    var i;
    for (i = 0; i < DATA.timeline.length; i++) {
      var entry = DATA.timeline[i];
      var level = perYear[entry.year] || 0;
      perYear[entry.year] = level + 1;
      placed.push({ entry: entry, index: i, level: level });
    }
    var maxLevel = 0;
    var year;
    for (year in perYear) if (Object.prototype.hasOwnProperty.call(perYear, year) && perYear[year] - 1 > maxLevel) maxLevel = perYear[year] - 1;
    return { placed: placed, maxLevel: maxLevel };
  }

  var STACKED = stackTimeline();
  var SVG_H = AXIS_Y + 34;

  function glyph(kind, cx, cy, fill, stroke) {
    var attrs = { fill: fill, stroke: stroke, 'stroke-width': '1' };
    if (kind === 'square') {
      attrs.x = cx - DOT; attrs.y = cy - DOT; attrs.width = DOT * 2; attrs.height = DOT * 2;
      return svgEl('rect', attrs);
    }
    if (kind === 'diamond') {
      attrs.d = 'M' + cx + ' ' + (cy - DOT - 1) + 'L' + (cx + DOT + 1) + ' ' + cy + 'L' + cx + ' ' + (cy + DOT + 1) + 'L' + (cx - DOT - 1) + ' ' + cy + 'z';
      return svgEl('path', attrs);
    }
    if (kind === 'triangle') {
      attrs.d = 'M' + cx + ' ' + (cy - DOT - 1) + 'L' + (cx + DOT + 1) + ' ' + (cy + DOT) + 'L' + (cx - DOT - 1) + ' ' + (cy + DOT) + 'z';
      return svgEl('path', attrs);
    }
    attrs.cx = cx; attrs.cy = cy; attrs.r = DOT;
    return svgEl('circle', attrs);
  }

  function fieldMap(host) {
    ensureStyles();
    var state = { tool: null, event: null, stage: null };
    var titleId = LF.uid('lf-re37-title');
    var descId = LF.uid('lf-re37-desc');
    var svg = svgEl('svg', { viewBox: '0 0 ' + W + ' ' + SVG_H, role: 'img', 'aria-labelledby': titleId + ' ' + descId });
    var current = el('div', { class: 're37__current' });
    var verdict = el('div', { class: 're37__verdict', role: 'status', 'aria-live': 'polite', 'aria-atomic': 'true' });
    var toolButtons = [];
    var headerCells = {};
    var bodyCells = [];
    var table = el('table', { class: 're37__grid' });

    function selectTool(id) {
      state.tool = state.tool === id ? null : id;
      state.event = null;
      render();
    }

    function eventText(entry) {
      var tool = entry.tool ? toolById(entry.tool) : null;
      return entry.year + '  ' + trTimeline(entry) + '  [' + trFamily(entry.family) + (tool ? '，' + tool.label : '') + ']';
    }

    function drawTimeline() {
      var i;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      svg.appendChild(svgEl('title', { id: titleId }, [document.createTextNode('1973 至 2026 年逆向工程工具与论文时间线')]));
      svg.appendChild(svgEl('desc', { id: descId }, [document.createTextNode('共 ' + DATA.timeline.length + ' 个带年份事件。方形代表反汇编器与调试器，菱形代表反编译器，三角形代表分析框架，圆形代表学术研究、二进制比对与编译器侧工具。')]));
      svg.appendChild(svgEl('line', { x1: LEFT, y1: AXIS_Y, x2: W - RIGHT, y2: AXIS_Y, stroke: INK, 'stroke-width': '1' }));
      var year;
      for (year = YEAR_MIN; year <= YEAR_MAX; year += 10) {
        var x = yearX(year);
        svg.appendChild(svgEl('line', { x1: x, y1: AXIS_Y - 4, x2: x, y2: AXIS_Y + 4, stroke: INK, 'stroke-width': '1' }));
        svg.appendChild(text(x, AXIS_Y + 18, String(year), MUTE, 'middle', 11));
      }
      for (year = YEAR_MIN; year <= YEAR_MAX; year += 1) {
        if (year % 10 === 0) continue;
        svg.appendChild(svgEl('line', { x1: yearX(year), y1: AXIS_Y - 2, x2: yearX(year), y2: AXIS_Y + 2, stroke: RULE, 'stroke-width': '1' }));
      }
      for (i = 0; i < STACKED.placed.length; i++) {
        var item = STACKED.placed[i];
        var entry = item.entry;
        var cx = yearX(entry.year);
        var cy = AXIS_Y - 10 - item.level * STACK;
        var selectedTool = state.tool !== null && entry.tool === state.tool;
        var selectedEvent = state.event === item.index;
        var fill = SURF;
        var stroke = MUTE;
        if (selectedTool) { fill = BP; stroke = BP; }
        if (selectedEvent) { fill = selectedTool ? BP : INK; stroke = INK; }
        if (state.tool !== null && !selectedTool && !selectedEvent) { fill = SURF; stroke = RULE; }
        var g = svgEl('g', { class: 're37__dot', role: 'button', tabindex: '0', 'aria-label': eventText(entry), 'data-index': String(item.index) });
        g.appendChild(glyph(FAMILY_GLYPH[entry.family] || 'circle', cx, cy, fill, stroke));
        g.appendChild(svgEl('title', {}, [document.createTextNode(eventText(entry))]));
        g.addEventListener('click', onDot);
        g.addEventListener('keydown', onDotKey);
        svg.appendChild(g);
      }
      svg.appendChild(text(LEFT, 12, '每个年份事件对应一个标记，同年多个事件纵向堆叠', MUTE, 'start', 11));
    }

    function onDot(event) {
      var index = Number(event.currentTarget.getAttribute('data-index'));
      state.event = state.event === index ? null : index;
      state.stage = null;
      render();
    }

    function onDotKey(event) {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onDot(event);
      }
    }

    function buildTable() {
      var head = el('thead');
      var headRow = el('tr');
      headRow.appendChild(el('th', { class: 're37__stage', scope: 'col' }, ['阶段']));
      DATA.tools.forEach(function (tool) {
        var button = el('button', { type: 'button', 'aria-pressed': 'false', 'data-ran': tool.ran ? 'true' : 'false' }, [tool.label]);
        button.addEventListener('click', function () { selectTool(tool.id); });
        var th = el('th', { scope: 'col' }, [button]);
        headerCells[tool.id] = { th: th, button: button };
        headRow.appendChild(th);
      });
      head.appendChild(headRow);
      table.appendChild(head);
      var body = el('tbody');
      DATA.stages.forEach(function (stage, position) {
        var sZh = trStage(stage);
        var row = el('tr');
        var stageCell = el('th', { class: 're37__stage', scope: 'row' }, [
          el('span', { class: 're37__step' }, [String(position + 1)]),
          sZh.label,
          el('small', {}, [sZh.what])
        ]);
        row.appendChild(stageCell);
        DATA.tools.forEach(function (tool) {
          var cell = el('td', { class: 're37__cell', tabindex: '0', 'data-tool': tool.id, 'data-stage': stage.id }, [trTerm(stage.id, tool.id)]);
          cell.addEventListener('click', function () { state.tool = tool.id; state.stage = stage.id; state.event = null; render(); });
          cell.addEventListener('keydown', function (event) {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); state.tool = tool.id; state.stage = stage.id; state.event = null; render(); }
          });
          bodyCells.push({ cell: cell, tool: tool.id, stage: stage.id });
          row.appendChild(cell);
        });
        body.appendChild(row);
      });
      table.appendChild(body);
    }

    function evidenceText(tool) {
      var e = DATA.evidence[tool.id];
      var licence = LICENCE_ZH[tool.licence] || tool.licence;
      if (!tool.ran || !e) return tool.label + ' ' + tool.version + '，' + licence + '。本课未实际运行，表中术语来自其官方文档。';
      var parts = [tool.label + ' ' + tool.version + '，' + licence + '，已在夹具上实测'];
      parts.push('ledger -O1 基本块数：' + e.o1Blocks.join('/'));
      parts.push('-O0 下的 grade：' + e.o0GradeBlocks + ' 个基本块，' + e.o0GradeEdges + ' 条边');
      parts.push('sweep-trap 中的查找指令数：' + e.trapLookupInstructions + ' 条');
      parts.push('无符号却凭空构造的函数数：' + e.inventedFunctions);
      return parts.join('；') + '。';
    }

    function render() {
      var i;
      drawTimeline();
      for (i = 0; i < toolButtons.length; i++) toolButtons[i].button.setAttribute('aria-pressed', toolButtons[i].id === state.tool ? 'true' : 'false');
      var id;
      for (id in headerCells) {
        if (!Object.prototype.hasOwnProperty.call(headerCells, id)) continue;
        headerCells[id].button.setAttribute('aria-pressed', id === state.tool ? 'true' : 'false');
        headerCells[id].th.className = id === state.tool ? 'is-selected' : (state.tool !== null ? 'is-dim' : '');
      }
      for (i = 0; i < bodyCells.length; i++) {
        var item = bodyCells[i];
        var cls = 're37__cell';
        if (state.tool !== null && item.tool === state.tool) cls += ' is-selected';
        else if (state.tool !== null) cls += ' is-dim';
        item.cell.className = cls;
      }
      if (state.event !== null) {
        current.textContent = eventText(DATA.timeline[state.event]);
      } else if (state.tool !== null && state.stage !== null) {
        var stage = null;
        for (i = 0; i < DATA.stages.length; i++) if (DATA.stages[i].id === state.stage) stage = DATA.stages[i];
        var sZh = trStage(stage);
        current.textContent = sZh.label + '：' + sZh.what + '\n' + toolById(state.tool).label + ' 对应术语：' + trTerm(state.stage, state.tool);
      } else if (state.tool !== null) {
        var count = 0;
        for (i = 0; i < DATA.timeline.length; i++) if (DATA.timeline[i].tool === state.tool) count++;
        current.textContent = toolById(state.tool).label + '：时间线上共有 ' + count + ' 个相关年份事件，并在流水线表格中占一列。点击任意单元格可查看该阶段说明与对应术语。';
      } else {
        current.textContent = '点击工具可高亮其对应列与时间线标记；点击时间线标记可查看事件；点击表格单元格可查看该工具在该阶段使用的术语。';
      }
      var tool = state.tool !== null ? toolById(state.tool) : null;
      if (tool) {
        verdict.textContent = evidenceText(tool);
        verdict.setAttribute('data-tone', tool.ran ? 'pass' : 'warn');
      } else {
        var ran = 0;
        for (i = 0; i < DATA.tools.length; i++) if (DATA.tools[i].ran) ran++;
        verdict.textContent = '共 ' + DATA.timeline.length + ' 个年份事件、' + DATA.stages.length + ' 个流水线阶段、' + DATA.tools.length + ' 款工具。其中 ' + ran + ' 款在课程夹具上实际运行过；其余 ' + (DATA.tools.length - ran) + ' 款的术语整理自官方文档。';
        verdict.setAttribute('data-tone', 'pass');
      }
    }

    var toolRow = el('div', { class: 're37__row re37__row--tools', role: 'group', 'aria-label': '工具' });
    DATA.tools.forEach(function (tool) {
      var button = el('button', { type: 'button', 'aria-pressed': 'false', 'data-ran': tool.ran ? 'true' : 'false' }, [tool.label + (tool.ran ? '' : '（仅文档）')]);
      button.addEventListener('click', function () { selectTool(tool.id); });
      toolButtons.push({ id: tool.id, button: button });
      toolRow.appendChild(button);
    });
    var clearButton = el('button', { type: 'button' }, ['清除选择']);
    clearButton.addEventListener('click', function () { state.tool = null; state.event = null; state.stage = null; render(); });
    toolRow.appendChild(clearButton);

    buildTable();

    host.appendChild(el('div', { class: 'lf re37' }, [
      el('div', { class: 'lf-head' }, [el('span', { class: 'lf-label' }, ['逆向工程领域全景图（The Field Map）']), el('span', {}, ['1973 至 2026 年，8 个阶段，6 款工具'])]),
      el('div', { class: 'lf-body' }, [
        el('p', { class: 're37__note' }, ['上方条带展示该领域的发展历史，每个标记代表一个带年份事件。下方表格展示从加载器到输出 C 代码的反编译流水线：每行对应一个阶段，每列对应一款工具，每个单元格显示该工具对该阶段的命名。选择一款工具即可高亮其列与时间线标记。']),
        el('div', { class: 're37__group-label' }, ['工具']),
        toolRow,
        el('div', { class: 're37__group-label' }, ['时间线']),
        el('div', { class: 're37__scroll' }, [svg]),
        el('div', { class: 're37__group-label' }, ['流水线']),
        el('div', { class: 're37__grid-wrap' }, [table]),
        current,
        verdict
      ]),
      el('div', { class: 'lf-cap' }, ['蓝色标记与蓝色列归属于当前选中的工具。虚线按钮表示本课未实际运行该工具。底部证据行报告 code/main.py 中的测试套件在课程夹具上对该工具实测的结果：-O1 下 ledger 的基本块数、-O0 下 grade 的跳转表、sweep-trap 中的数据字节，以及无符号时凭空构造的函数数量。'])
    ]));
    render();
  }

  LF.register({ 're-37-field-map': fieldMap });
})();

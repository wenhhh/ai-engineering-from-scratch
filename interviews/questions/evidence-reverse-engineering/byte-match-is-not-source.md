---
id: byte-match-is-not-source
title: 同样 46 字节和重定位，常量表却出错
card: evidence-reverse-engineering
kind: design
level: 3
roles: [agentic-ai-engineer, ai-evaluation-reliability-engineer, applied-ai-engineer]
rounds: [system-design, design-review]
tags: [reverse-engineering, rebuild, relocation-masking, byte-comparison, proof]
minutes: 10
lessons: [phases/13-tools-and-protocols/36-rebuild-and-prove-equal]
manuals: [reverse-engineering-101#s-a-proof-harness-outside-rea, reverse-engineering-101#s-compare-and-compare-functions]
practice: []
cheatsheet: [reverse-engineering]
related: [evidence-reverse-engineering/listing-before-pseudocode, evidence-reverse-engineering/addend-0x10-table-0x14]
updated: 2026-11-03
---

请设计重建等价证明的第二条路径：使用产生原文件的编译器与编译选项重新编译每个候选实现，再与原函数逐项比对。桌上共有八个候选实现，其中包括一对源码写法不同但逻辑等价的 `percent_change` 重建、一个代码长度同为 46 字节且重定位形态相同但 `case 10` 返回 3 的 `grade` 候选，以及几个重定位加数与原文件不同的候选。请说明比对在每一步检查什么、分别会拦住哪个候选，以及最终通过究竟证明了什么。

## Short answer

按顺序执行三步校验：先将双方所有重定位字段的字节置零掩码再比对机器码；接着按偏移量、类型与目标节比对重定位记录，但不比对加数，因为原文件写的是 `.rodata+0x10` 而候选文件写的是 `.rodata-0x4`，这只是表在节内位置不同而非函数逻辑不同；最后读取每条重定位所指向的数据字节（此处为五个 4 字节字）并逐一比对。常量错误的那版候选会顺利通过前两步，只在第三步被 `1, 2, 3, 4, 4` 对 `1, 2, 3, 4, 3` 的差异拦下。通过校验只证明该编译器在这组编译选项下从候选代码生成了完全相同的机器码与引用数据，并不能证明候选源码就是原始源码文本，因为两份文本不同的 `percent_change` 重建会编译出完全相同的 16 个字节。

## Full answer

### 每个候选在何处被拦下

| 候选 | 大小 | 掩码后字节 | 重定位记录 | 常量表 | 状态 |
|---|---|---|---|---|---|
| `percent_change_mul_first` | 16 对 16 | 相等 | 无 | 无 | 通过 |
| `percent_change_split` | 16 对 16 | 相等 | 无 | 无 | 通过 |
| `percent_change_wide` | 16 对 26 | 大小不同 | 无 | 无 | 失败 |
| `percent_change_div_first` | 16 对 18 | 大小不同 | 无 | 无 | 失败 |
| `grade_switch` | 46 对 46 | 相等 | 形态相同 | 相等 | 通过 |
| `grade_table` | 46 对 46 | 相等 | 形态相同 | 相等 | 通过 |
| `grade_thresholds` | 46 对 39 | 大小不同 | 1 对 0 | 无 | 失败 |
| `grade_case10_wrong` | 46 对 46 | 相等 | 形态相同 | 不同 | 失败 |

大小仅仅是一个诊断信息，绝不能当作验收依据：另一个有记载的重建项目曾遇到过长度完全匹配、内部却有数百字节不同的候选实现。

### 为什么字段已经是零还要做掩码

在 RELA 目标文件中，加数存放在重定位记录里，双方指令中的四个占位字节本身都是零，因此直接比对字节也会通过，哪怕两条重定位指向完全不同的地方。坚持执行掩码能使同一套逻辑同时兼容 REL 目标文件与 Mach-O（后者将加数直接嵌在指令字段中）。双方加数之所以不同，是因为原目标文件在 `.rodata` 中位于 switch 表之前还放了另一张表，而候选目标文件中没有。

### 为什么必须读取常量表

这一步源于另一个重建项目中记录在案的漏洞：当时的比对工具把目标地址回填进了重定位字段并只比较指令字节，却从未核对目标地址里的数据，结果在审计 1,548 处浮点引用之前，源码字面量 `0.0` 一直被误判为与目标字面量 `128.0` 完全一致。常量错误的那个候选就是本测试夹具中对该缺陷的复现，而读取常量表正是对应的审计手段。表项数量为五个是从反汇编列表中读出的：一条与 4 比较并配合无符号跳转的指令允许索引 0 到 4，随后的加载指令按每个索引读取 4 字节。

### 工具自带的比对功能能看到什么

分析工具自带的比对器在八个维度上按行对比服务端返回的文本，而其汇编维度带有两条固定局限：对原样服务端文本进行比对而不做地址或自动生成符号名的归一化，且汇编属于不透明的服务端文本，无法执行重定位归一化。汇编维度显示 `unchanged` 只表示同一引擎输出的文本相同，显示 `changed` 只表示文本不同，两者都不是关于底层字节的断言。同一段代码放在不同地址就会在文本对比中报 `changed`。真正的字节级证明正是工具留给你自己完成的部分。

## Follow-ups

- **Level 3:** 为什么在匹配两条重定位记录时要忽略加数（addend）？ Expected: 加数编码的是表在该目标文件 `.rodata` 中的存放位置，这取决于目标文件里还打包了什么其他数据，而不取决于函数本身做什么。
- **Level 3:** 工具比对结果中的汇编维度显示为 changed，这能说明两个函数的字节不同吗？ Expected: 不能；那只是带绝对地址的文本差异对比，即使把可重定位目标文件和它自己链接后的镜像对比也会显示为 changed。
- **Level 4:** 两份源码文本不同的候选都通过了全部字节校验，你证明了什么？ Expected: 只能证明该编译器把两者折叠成了相同的机器码与引用数据，不能证明其中某一份就是原始源码；有符号整数溢出属于未定义行为，这使得编译器可以合并两次乘法。
- **Level 4:** 某候选同时通过了字节与常量校验，行为等价性就完全确定了吗？ Expected: 在同一体系结构下是的，因为指令码与引用数据完全相等；但触发陷阱的网格单元仍取决于运行该网格的宿主机，因此证明记录中需明确标注运行环境。

## Wrong answers

- "大小相等就说明函数相等。" 大小只是初步诊断指标；长度完全一致的候选仍可能存在数百字节的差异。
- "字节匹配成功就还原出了原始源码。" 不同的源码文本可以编译成完全相同的字节；匹配结果只是针对特定编译器与特定编译选项的声明。
- "工具的比对报告显示 unchanged，所以字节一定一致。" 工具对比的是带有地址的反编译文本，这一点在它自己的局限性说明中已写明。

## Taught in

[重建证明课程](../../../phases/13-tools-and-protocols/36-rebuild-and-prove-equal/)实现了重定位掩码、记录比对与常量表读取，[测试框架章节](../../../manuals/reverse-engineering-101/sections/7-2-a-proof-harness-outside-rea.md)记录了这八个候选案例，而[函数对比章节](../../../manuals/reverse-engineering-101/sections/5-5-compare-and-compare-functions.md)指明了汇编文本对比的局限性。

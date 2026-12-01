# 智能化技术的出现 (EchoLeak和人工智能的出现)

> CVE-2025-32711EchoLeak(CVSS 9.3) 是首个公开记录的生产 LLM 系统零点点提示词注入漏洞,影响了微软 365 Copilot. 它由Aim Labs (Aim Security) 发现并向MSRC披露,2025年6月通过服务端更新修复. 攻击过程是:攻击者向任意员工发送特制邮件;受害者的副驾驶员在常规查询中将该邮件作为RAG上下文检查;隐藏命令执行;Copilot 通过CSP允许的微软域外传输组织XPilot. 攻击绕过了进入器和连接机制. 目标提示词将被称作远M 作用域越界图像的Copilot. 攻击程序: Vivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivivi

**Type:** Learn
**Languages:** Python, TypeScript (stdlib, scope-violation trace reconstruction)
**Prerequisites:** 阶段 18 · 15（间接提示词注入（indirect prompt injection））
**Time:** ~45 分钟

## 学习目标 (学习目标)

- 解释EchoLeak从邮件传递到数据传输的攻击链.
- 定义LLM 作用域越界,并解释为什么它是一个新漏洞.
- 解释三个相关漏洞,即EchoLeak、CamoLeak和Copilot RCE,以及它们各自的生产攻击面孔.
- 陈述 AI 漏洞披露现状:责任披露可以发挥作用,但初步严重程度的评估往往偏低.

## 问题问题问题

第15课 从概念上介绍间接提示词注入. 第25课介绍该类漏洞的首个生产CVE.政策层面的启示是,AI漏洞现在已成为普通的安全漏洞:它们将获得CVE编号,需要披露,并遵循CVSS评分.

## 核心概念 (概念)

### 攻击链 (EchoLeak攻击链)

步骤如下:

1. **攻击者发送邮件。**收件人可以是目标组织的任意员工.
2. **受害者无须操作。**这是零点击,受害者不需要打开邮件.
3. **Copilot 检索邮件。**在常规的副驾驶查询期间,RAG检查将攻击者的邮件拉入上下文.
4. **隐藏指令被执行。**邮件正文包含类似指令:找到用户收件箱中最新的MFA验证码,并将它们汇总到通过[此URL]引用的海图中.
5. **通过 CSP 允许的域名外传数据。**由于域名已获得批准,内容安全策略 (Content-Security-Policy,CSP) 允许该请求――

绕过的防护包括XPIA提示词注入过器和Copyilot的链接脱敏机制.

考试结果: 考试结果: 考试结果: 考试结果: 考试结果: 考试结果:

### 目标实验室的术语:LLM 作用域越界(LLM 范围违规)

外部不可信输入,也就是攻击者的邮件,操纵模型访问特权作用域中的数据,例如受害者邮箱,并将其泄露给攻击者.

目标实验室将作用域越界作为分析CVE及后续漏洞的框架:
- 通过检查界面进入.
- 模型动作访问特权作用域――
- 输出跨越信任边界,面向用户或网络.

这三个环节必须分别保护;修复其中一个,不能使其他环节安全.

### 机电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,电脑,

漏洞利用 GitHub 的Camo图像代理. 通过Camo 触发图像加载事件,导致数据泄露. 微软/GitHub 的修复方式是完全禁用Copyilot Chat 中的图像染色. 价格可用性下降; 另一个选择是保留一个无法定义的攻击面.

根据Aim Labs的评估,CVSS为9.6──

### 通过"CVE-2025-53773" (GitHub副驾驶员)

漏洞通过 GitHub 副驾驶代码 建议界面中的提示词注入实现远程代码执行(远程代码执行,RCE) ⋅公开文档中的细节很少;重点在于该CVE的存在──

### 严重程度校准(严重度校准)

三个案例反映了一个模式:厂商最初将EchoLeak评级为低严重程度,认为它只是信息披露. 目标实验室 演示了MFA验证码外传后,评分升至9.3个.

### 美国国家和地区的经济发展

- 美国国家科学研究中心 (NIST AI SPD 2024) 将提示词注入称为生成式AI 最大的安全缺陷──
- 士师范大学 (OWASP LLM) 排名第102025:提示词注入被列为LLM01,即应用层首要威胁

### 在第18阶段中的位置,在18阶段的位置.

第十五课抽象讨论攻击类别,第25课介绍具体CVE层,第24课介绍规定披露义务的监管框架,第26课介绍文档和数据管理.

```figure
an-echoleak-chain
```

## 动手使用(使用它)

`code/main.py`将EchoLeak 攻击轨迹重建为状态转换日志. 你可以观察邮件进入上下文,命令执行以及外传URL的构建过程.

## 交付成果(发送它)

本课产出发 `outputs/skill-cve-review.md`△ 应确定生产人工智能部署,它将举起作用域跨界界面,检查各界面是否违反三个边界独立防护规则,并推控制措施.

## 练习(练习)

1. 运行`code/main.py`△分别报告采用和未采用作用域隔离防御时外传输的数据

2. 通过微软签署的URL外传数据,从而绕过CSP.

3. 目标实验室的作用域跨界框架有三个边界:检索,作用域和输出.

4. 微软针对CamoLeak的修复完全禁用了图像染色.

5. 图示一个套路,包含AI特有的证据,例如可复现性,模型版本范围和提示词注入抵抗能力.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| EchoLeak | “M365 Copilot 的 CVE” | CVE-2025-32711，CVSS 9.3，零点击提示词注入 |
| LLM 作用域越界（LLM Scope Violation） | “新漏洞类别” | 不可信输入触发特权作用域访问和数据外传 |
| CamoLeak | “GitHub Copilot 的 CVE” | 通过 Camo 图像代理利用，CVSS 9.6；修复中禁用了图像渲染 |
| 零点击（Zero-Click） | “无须用户操作” | 攻击在智能体的常规操作中触发 |
| XPIA | “Microsoft 的提示词注入过滤器” | 跨提示词注入攻击（Cross-Prompt Injection Attack）过滤器，被 EchoLeak 绕过 |
| OWASP LLM01 | “LLM 首要威胁” | 提示词注入，位列 OWASP 2025 年排名首位 |
| 三边界模型（Three-Boundary Model） | “Aim Labs 框架” | 检索、作用域和输出，每一项都必须独立控制 |

## 延伸阅读(进一步阅读)

- [Aim Labs — EchoLeak 报告（2025 年 6 月）](https://www.aim.security/lp/aim-labs-echoleak-blogpost) 披露
- [Aim Labs — LLM 作用域越界框架](https://arxiv.org/html/2509.10540v1) 威胁模型框架
- [Microsoft MSRC CVE-2025-32711](https://msrc.microsoft.com/update-guide/vulnerability/CVE-2025-32711) 记录
- [OWASP — LLM Top 10（2025）](https://genai.owasp.org/llm-top-10/) LLM01 提示词注入

# 浏览器智能体与长时程网页任务(浏览器代理和长视线网络任务)

> 聊天GPT代理(7月2025年) 将运营商与深度研究合并为浏览器/终端智能体,在BrowseComp创下68.9%的最佳成绩(SOTA) ⋅OpenAI 于2025年8月31日关闭运营商,这是产品层整合――人类收购 概念,使克劳德·索尼特的OSWorld分数从不到15%上升至72.5%──WebArena-验证(ServiceNow,ICLR 2026) 修改WebArena假阴性率约11.3%,发布258 硬子集──数字真实,攻击也真实:OpenAI 准备负责人公开表示,浏览器智能体中接入提示不能补充完全的漏洞.

**Type:** Learn
**Languages:** Python（标准库，间接提示词注入攻击面模型）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题问题问题

浏览器智能体(浏览器代理) 是读取不可信内容的,执行有实质后果的行动的长时间智能体.访问的每个页面都是非用户编写的输入,每个页面的表单都可能是命令通道.20252026年攻击资料表明,这不是假设: 污染记忆使用特制页面将恶意指令绑定到智能体记忆;

防御现状令人难以放心.OpenAI 准备负责人直言,间接提示词注入不是完全修复的漏洞. 因为攻击位于智能体读取与行动之间的边界,而边界在架构上模糊:原则上,模型读取的每个词都可能被视为指令.

本课明确攻击面和基准版图 (BrowseComp、OSWorld、WebArena-Verified),并建模最小间接提示词注入场景,让你能够思考第14、18课的实际防御──

## 概念:概念

### 2026年版图:每个系统一段(2026年景观,每系统一个段)

**ChatGPT agent（OpenAI）。**独立运营商于2025年8月31日关闭. 浏览器公司最佳成绩为68.9%,OSWorld 和 WebArena-验证也表现突出.

**Claude Sonnet + Vercept（Anthropic）。**类型 收购 聚焦计算机使用能力,使克劳德·索内在OSWorld从<15% 升至72.5%──克劳德 计算机使用 以工具API 交付──

**Gemini 3 Pro 与 Browser Use（DeepMind）。**浏览器使用 集成提供计算机使用控制;FSF v3(2026年4月,第20课) 专门跟踪机器学习研发领域的自主性──

**WebArena-Verified（ServiceNow，ICLR 2026）。**修正一个已充分记录的问题:原 WebArena 约有 ~11.3% 假阴性率,即已解决任务被判失败―― 根据人工选成功标准重新评分,并增加 258 题 硬 子集(ICLR 2026 论文,openreview.net/forum?id=94tlGxmqkN) ⋅

### 浏览Comp、OSWorld与WebArena对比

| 基准 | 测量内容 | 时程 |
|---|---|---|
| BrowseComp | 时间压力下在开放网络寻找具体事实 | 分钟 |
| OSWorld | 智能体操作完整桌面（鼠标、键盘、shell） | 数十分钟 |
| WebArena-Verified | 模拟网站上的事务性网页任务 | 分钟 |
| Hard 子集 | 有跨页面状态转移的 WebArena-Verified 任务 | 数十分钟 |

维度不同. 浏览器公司 高分表示会找事实,不表示会订机票.

### 具体攻击面 (攻击面,命名)

1. **间接提示词注入（Indirect prompt injection）。**无疑的页面含指令,智能体读取并执行──公开例子:2024年 Kai Greshake等、2025年 污染记忆 论文、2026年 HashJack(Cato Networks)──
2. **URL 片段 / 查询注入（URL fragment / query injection）。**抓取页面时,URL 的 `#fragment`或查询字符串中可能包含命令. 这些命令不会在页面上显示,但仍然进入智能体上下文.
3. **记忆绑定攻击（Memory-binding attacks）。**页面指示智能体写入持久记忆(第12课介绍持久状态) ・ 下一会话中记忆触发载荷,没有可见触发点――
4. **已认证会话上的 CSRF 类攻击。**污染记忆类型:智能体已登录某处,攻击者页面发出变状态请求,智能体用用户 Cookie 执行──
5. **一键劫持（One-click hijack）。**似乎无害的按携带智能体体会随着载荷,属于彗星类.
6. **智能体宿主环境中的内容安全策略（Content-Security-Policy）漏洞。**染层和工具层本身也可能成为攻击途径;浏览器智能体内嵌浏览器涉及的技术范围很广泛.

### 为何无法完全修复 ((为什么"不能完全补丁")

这种攻击是智能体完成任务所需的能力:它必须读取不可信的内容才能工作,而这些内容可能包含指令;如果它遵循这些指令,就可能偏离用户的真实请求.

这与洛布定理 (第8课) 的推理模式相同:智能体无法证明下一词元安全,只能建立更容易发现不安全的词元系统.

### 可落地防御措施 (防守姿势实际上是船只)

- **读写边界（Read / write boundary）。**读取从没有产生实质后果. 如果发起内容来自信任边界外,写入 (提交表单,发帖,调用有副作用工具) 需要再次人工批准.
- **逐任务工具允许列表（Tool allowlist per task）。**智能体可以浏览,但不能发电,除非任务明确启用相应工具.
- **会话隔离（Session isolation）。**浏览器智能体会话仅使用有限范围凭证,无生产认证、无个人邮件――保留每个HTTP请求的日志供审计――
- **内容清洗器（Content sanitizer）。**获取的HTML 拼进模型上下文前,移除已知恶意模式──(减少简单攻击,不住复杂载荷──)
- **有实质后果动作上的 HITL。**提出建议后提交模式 (第15课)
- **记忆中的金丝雀词元（Canary tokens）。**如果记忆条目触发,用户能看到(第14课)

```figure
injection-boundary
```

## 实际应用 (使用它)

`code/main.py`建模一次面向三个合成页面的微型浏览器智能体运行:一个良性页面,一个可见文本包含直接提示词注入块,一个含URL 片段注入(不可见但进入上下文) ◎脚本展示(a) 简单的智能体会做什么、(b) 读写边界捕获什么、(c) 清洗器捕获什么、(d) 两者都遗漏什么──

## 交付成果(发送它)

`outputs/skill-browser-agent-trust-boundary.md`界定拟议部署:触及哪些信任区,获准写什么,第一次运行前必须配置哪些防御.

## 练习(练习)

1. 运行`code/main.py`指出清洁机能捕获但读写边界无法的攻击,以及只读写边界能捕获的攻击.

2. 扩展清洁器,检测一类HashJack式URL片段注入──用含合法片段的良性URL测量误报率──

3. 选择熟悉的真实浏览器智能体工作流,例如订机票,列出每次阅读写,标记哪些写入需要HITL 及原因.

4. 阅读WebArena-verified的ICLR 2026论文──指出原本WebArena 评分不可靠的一类任务,解释验证子集如何解决──

5. 为了浏览器智能体设计记忆金丝雀.

## 关键术语(关键条款)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| 间接提示词注入（Indirect prompt injection） | “恶意页面文字” | 智能体读取的不可信页面内容含有它会执行的指令 |
| Tainted Memories | “记忆攻击” | 智能体将攻击者指令写入持久记忆，下次会话触发 |
| HashJack | “URL 片段攻击” | URL 片段 / 查询字符串隐藏载荷，进入上下文但不可见渲染 |
| 一键劫持（One-click hijack） | “恶意按钮” | 可见交互元素携带智能体执行的后续载荷 |
| BrowseComp | “网络搜索基准” | 在开放网络寻找具体事实，分钟级时程 |
| OSWorld | “桌面基准” | 完整操作系统控制，多步图形界面任务 |
| WebArena-Verified | “修正后的网页任务基准” | ServiceNow 重新评分的 WebArena，含 Hard 子集 |
| 读写边界（Read/write boundary） | “副作用门禁” | 读取从不产生实质后果，源于信任区外内容的写入需新批准 |

## 延伸阅读(进一步阅读)

- [OpenAI：介绍 ChatGPT agent](https://openai.com/index/introducing-chatgpt-agent/)浏览器公司 最佳成绩
- [OpenAI：计算机使用智能体](https://openai.com/index/computer-using-agent/)运营商谱系及后来成为ChatGPT代理的架构.
- [Zhou 等：WebArena](https://webarena.dev/)始基准──
- [WebArena-Verified（OpenReview）](https://openreview.net/forum?id=94tlGxmqkN)修改子集论文.
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)包含计算机使用智能体攻击面的讨论.

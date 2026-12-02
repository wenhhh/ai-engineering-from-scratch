# 浏览器智能体与长时程网页任务(Browser Agents and Long-Horizon Web Tasks)

> ChatGPT đại lý(7 tháng 5 năm 2025) sẽ điều hành cùng nghiên cứu sâu hợp并为浏览器/终端智能体,创下 68.9% trong BrowseComp 创下SOTA) OpenAI 于 2025 年 8 月 31 日关闭 Operator,这是产品层整合――Anthropic 收购 Vercept,使 Claude Sonnet's OSWorld 分数从不到15%上升至72.5%──WebArena-Verified(ServiceNow,ICLR 2026) sửa đổi WebArena 约11.3% tỷ lệ âm tính giả, phát hành 258  Hard 子集──数字真实,攻击也真实:OpenAI 准备负责人公开表示,浏览器智能体中接提示 不能补充完整的漏洞──Tao

**Type:** Learn
**Languages:** Python（标准库，间接提示词注入攻击面模型）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission modes），阶段 15 · 01（长时程智能体，Long-horizon agents）
**Time:** ~45 分钟

## 问题(Vấn đề)

浏览器智能体(Browser agent) là đọc nội dung không thể tin được, thực hiện có hậu quả thực tế. Mỗi trang truy cập đều là nhập từ người dùng không sử dụng, mỗi trang có thể là một lệnh đi qua.

防御现状令人安心. OpenAI 准备度负责人直言,间接提示词注入不是完全修补的漏洞──因为 tấn công nằm ở biên giới giữa đọc và hành động của một cơ thể thông minh, và biên giới đó bị mờ trong cấu trúc: về nguyên tắc, mỗi từ được mô hình đọc đều có thể được coi là hướng dẫn.

本课明确攻击面和基准版图 (BrowseComp、OSWorld、WebArena-Verified),并建模最小间接提示词注入场景,让你能思考第14、18 课的实际防御──

## 概念(The Concept)

### 2026 年版图:每个系统一段(Tình cảnh 2026 trong một đoạn mỗi hệ thống)

**ChatGPT agent（OpenAI）。**2025 年 7 月推出,合并运营商(浏览) với Deep Research(多小时研究) ――独立运营商 于 2025 年 8 月 31 日关闭──BrowseComp đạt kết quả tốt nhất là 68.9%, OSWorld 和 WebArena-Verified 也表现突出──

**Claude Sonnet + Vercept（Anthropic）。**Anthropic  mua Vercept 聚焦计算机使用能力,使 Claude Sonnet 在 OSWorld từ <15% 升至 72.5%──Claude Computer Use 以工具 API 交付──

**Gemini 3 Pro 与 Browser Use（DeepMind）。**Sử dụng trình duyệt 集成 cung cấp kiểm soát sử dụng máy tính; FSF v3(2026 年 4 月,第 20 课) chuyên theo dõi tính tự chủ trong lĩnh vực nghiên cứu và phát triển máy tính.

**WebArena-Verified（ServiceNow，ICLR 2026）。**修正一个已充分记录的问题:原 WebArena 约有 ~11.3% 假阴性率,即已解决任务被判失败──Verified 按人工选成功标准重新评分,并增加 258题 Hard 子集(ICLR 2026 论文,openreview.net/forum?id=94tlGxmqkN)

### BrowseComp、OSWorld và WebArena đối với

| 基准 | 测量内容 | 时程 |
|---|---|---|
| BrowseComp | 时间压力下在开放网络寻找具体事实 | 分钟 |
| OSWorld | 智能体操作完整桌面（鼠标、键盘、shell） | 数十分钟 |
| WebArena-Verified | 模拟网站上的事务性网页任务 | 分钟 |
| Hard 子集 | 有跨页面状态转移的 WebArena-Verified 任务 | 数十分钟 |

维度不同──BrowseComp 高分表示会找事实,不表示会订机票──OSWorld 更接近能否在我的桌面工作,WebArena-Verified 更接近能否完成流程──

### 具体攻击面(Bộ tấn công, tên)

1. **间接提示词注入（Indirect prompt injection）。**Không thể tin nổi trang có chứa chỉ thị,智能体读取并执行──公开例子:2024 年 Kai Greshake 等、2025 年 污染记忆 论文、2026 年 HashJack(Cato Networks)。
2. **URL 片段 / 查询注入（URL fragment / query injection）。**抓取页面时,URL của `#fragment`Hoặc truy vấn trong string có thể chứa các lệnh. Những lệnh này sẽ không hiển thị trên trang, nhưng vẫn sẽ vào trên nội dung của các thông minh.
3. **记忆绑定攻击（Memory-binding attacks）。**页面指示智能体写入持久记忆(第 12 课介绍持久状态) ・・・ 下一会话中记忆触发载荷,没有可见触发点──
4. **已认证会话上的 CSRF 类攻击。**类: Smart Body đã đăng nhập ở đâu đó, trang tấn công xuất phát yêu cầu thay đổi trạng thái, Smart Body sử dụng người dùng Cookie 执行。
5. **一键劫持（One-click hijack）。**Có vẻ như không có hại, nó thuộc về loại sao chổi.
6. **智能体宿主环境中的内容安全策略（Content-Security-Policy）漏洞。**Các lớp và lớp công cụ cũng có thể trở thành một phương tiện tấn công; các kỹ thuật liên quan đến các trình duyệt có phạm vi rộng lớn.

### Tại sao không hoàn toàn sửa chữa

Những cuộc tấn công này được sử dụng, chính là khả năng cần thiết của một cơ thể thông minh để hoàn thành nhiệm vụ: nó phải đọc nội dung không thể tin được để làm việc, và nội dung này có thể chứa các chỉ thị; nếu nó tuân theo các chỉ thị này, nó có thể bị lệch khỏi yêu cầu thực sự của người dùng.

Đây là mô hình suy luận giống với Lob 定理 (第 8 课): Smart body không thể chứng minh được sự an toàn của các từ, chỉ có thể xây dựng một hệ thống dễ dàng hơn để phát hiện được các từ không an toàn.

### 可落地的防御措施 (các biện pháp phòng thủ thực sự được thực hiện)

- **读写边界（Read / write boundary）。**读取从不产生实质后果―― Nếu phát triển nội dung để tự tin任边界外,写入(提交表单、发帖、调用有副作用工具) cần một lần mới được phê duyệt nhân tạo。
- **逐任务工具允许列表（Tool allowlist per task）。**智能体可以浏览,但不能发电汇,除非任务明确启用相应工具.
- **会话隔离（Session isolation）。**浏览器智能体会话 chỉ sử dụng giới hạn phạm vi bằng chứng, không có giấy chứng nhận sản xuất, không có thư cá nhân.
- **内容清洗器（Content sanitizer）。**获取的HTML 拼进模型上下文前,移除已知恶意模式──(减少简单攻击,不住复杂载荷──)
- **有实质后果动作上的 HITL。**先提案后提交模式 (第 15 课)
- **记忆中的金丝雀词元（Canary tokens）。**Nếu nhớ条目触发, người dùng có thể thấy (第 14 课)

```figure
injection-boundary
```

## 实际应用( Sử dụng nó)

`code/main.py`建模一次面向三个合成页面的微型浏览器智能体运行:一个良性页面,一个可见文本包含直接提示词注入块,一个含URL 片段注入(不可见但进入上下文) 脚本展示(a) đơn giản智能体会做什么、(b)读写边界捕获什么、(c) máy rửa bắt gì、(d) cả hai đều bỏ qua gì。

## 交付成果(Ship It)

`outputs/skill-browser-agent-trust-boundary.md`界定拟议部署:触及哪些信任区、获准写什么、第一次运行前必须配置哪些防御──

## 练习(Các bài tập)

1. 运行 `code/main.py` chỉ ra rằng máy lọc có thể bắt được các cuộc tấn công mà không thể đọc được biên giới, cũng như chỉ có những cuộc tấn công mà chỉ có thể đọc được biên giới.

2. 扩展清洗器,检测一类 HashJack 式 URL 片段注入──用含合法片段的良性 URL 测量误报率──

3. 选择熟悉的真实浏览器智能体工作流,例如订机票,列出每次读写,标记哪些写入需要 HITL 及原因──

4. 阅读 WebArena-Verified's ICLR 2026 论文──指出原 WebArena 评分不可靠的一类任务,解释 Verified 子集如何解决──

5. Để trình duyệt thiết kế trí tuệ trí nhớ... Có gì?

## 关键术语(Key Terms)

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

## 延伸阅读(Vì tiếp tục đọc)

- [OpenAI：介绍 ChatGPT agent](https://openai.com/index/introducing-chatgpt-agent/):合并 Operator 与深度研究;BrowseComp 最佳成绩──
- [OpenAI：计算机使用智能体](https://openai.com/index/computer-using-agent/):Operator 谱系及后来成为ChatGPT đại lý 架构──
- [Zhou 等：WebArena](https://webarena.dev/):原始基准──
- [WebArena-Verified（OpenReview）](https://openreview.net/forum?id=94tlGxmqkN):ICLR 2026 修正子集论文──
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy):包含计算机使用智能体攻击面的讨论

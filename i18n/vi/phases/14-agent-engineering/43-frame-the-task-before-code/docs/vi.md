# Trong智能体写代码前界定任务 (Phát nhiệm vụ trước khi đại lý viết mã)

> 编程智能体能快速实现清晰任务,也能快速实现含糊任务──速度相同,成本不同──

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 31、36 课
**Time:** 约 60 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Trong biên tập trước sẽ yêu cầu chuyển thành có giới hạn của nhiệm vụ khung (Task Framework)
- 区分仓库事实、假设与待遇问题──
- 定义 cho phép đường đi 禁止 đường đi và chứng nhận chấp nhận
- 判断 đã có đủ thông tin tình báo, chúng ta có thể bắt đầu làm việc.

## 代价高昂的失败 (The Expensive Failure)

添加重复邮箱保护 nghe có vẻ cụ thể, thực sự không có  唯一属于API,领域服务还是数据库?

Có khả năng thông minh thể hiện với những lựa chọn có vẻ hợp lý để lấp đầy khoảng trống. Đây là tình huống nguy hiểm: thực hiện có thể hoàn thiện, qua thử nghiệm, nhưng vẫn không phù hợp với hệ thống.

Do đó, đơn vị đầu tiên của lập trình không phải là biên tập, mà là có cơ cấu nhiệm vụ của kho chứng minh.

## 任务框架 (Tạm dịch: Quát trình nhiệm vụ)

Có một khung sử dụng bao gồm sáu đoạn:

| 字段 | 问题 |
|---|---|
| 目标（Goal） | 哪种可观察行为必须改变？ |
| 仓库事实（Repository Facts） | 你在代码、测试、配置或历史中验证了什么？ |
| 允许路径（Allowed Paths） | 变更可以落在哪里？ |
| 禁止路径（Forbidden Paths） | 哪些内容必须保持不动？ |
| 验收证据（Acceptance Evidence） | 哪些命令或观察能够证明目标？ |
| 未知项（Unknowns） | 哪些决定仍需证据或人工判断？ |

Thực tế cần chứng minh. API sử dụng 409 chỉ có thể chỉ ra các thử nghiệm hoặc xử lý hiện có.

```mermaid
flowchart LR
  R[请求] --> I[检查仓库]
  I --> F[有证据的事实]
  F --> B[有边界的任务框架]
  B --> D{未知项阻碍设计?}
  D -->|是| Q[询问或调查]
  D -->|否| P[规划变更]
```

## 侦察就是寻找约束 (Tình thức là tìm kiếm những hạn chế)

Không cần phải đọc toàn bộ kho, nhưng nên tìm thấy các phần liên quan đến sự thay đổi này:

1. Quan hệ và cách sử dụng
2. Cần gần nhất hiện có thử nghiệm.
3. Công khai hợp đồng hoặc quy trình hình thức
4. 管理该路径的项目目标命令──
5. 构建与验证命令──
6. 揭示本地模式的相似已完成变更──

Khi mỗi quyết định được đưa ra có bằng chứng hỗ trợ, đã được xác định rõ ràng, hoặc đã được đặt ra để giải quyết các vấn đề chưa rõ ràng, bạn có thể ngừng điều tra.

## 未知项不是失败 (Những điều không biết không phải là thất bại)

Các mục tiêu chưa biết là một lỗ hổng thông tin đã được xác định và đưa vào quản lý; giả định là trong trường hợp chưa được xác minh, trực tiếp thay thế lỗ hổng này để lấp đầy câu trả lời.

Đối với mỗi loại không biết:

- **可发现（Discoverable）：**库存或运行中的系统能够回答──
- **可决定（Decidable）：**任务契约授权智能体选择──
- **需人工（Human）：**选择会改变产品行为、成本、风险或公开兼容性──
- **延期（Deferred）：**选择在当前切片外,应纳入非目标──

智能体应继续解决可发现和授权的未知项目―― đối với nhu cầu về việc tạo ra những việc chưa biết, nên được chọn để được chôn vào mã trước tạm dừng――

## 实现前定义验收(Tình dụng chấp nhận trước khi thực hiện)

Trước viết chứng minh chương trình, viết lại bổ sung.

- 聚焦单元或集成测试命令;
- 指定视口与预期状态的浏览器操作流程;
- 网络请求与确切响应契约;
- Phân tích hiệu suất của 带值;
- 确认未改动无关文件的范围检查──

测试通过不是证据计划──应指明权威测试及其支持的主张──

## 动手实现(Construit It)

实验创建 `TaskFrame`,验证其边界与证据,并写入 `outputs/task-frame.md`

Trong sổ sách học tập:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Sử dụng bốn cách phá vỡ ví dụ: xóa mục tiêu, xóa một chứng cứ thực tế, để cho phép và cấm các đường chồng lên, xóa lệnh chấp nhận, các thiết bị chấp nhận nên từ chối mỗi khung vì nhiều lý do khác nhau.

## Trong thực tế kho trong sử dụng (Use It in a Real Repository)

要求智能体编辑前:

1. Hãy viết mục tiêu thành hành vi, chứ không phải là chuyển đổi tài liệu.
2. 记录两三项带确实证据的事实――
3. 指定最小允许路径集合──
4. 明确写出禁止事项.
5. 写出能关闭任务的命令或观察.
6. 列出尚无充分依据作出的决定──

框架应能放进一屏. Nếu không放下, nhiệm vụ có thể chứa nhiều thay đổi có thể được chứng minh độc lập.

## 练习(Các bài tập)

1. Để thực sự xác định sai lầm trong kho của mình, nhưng không đưa ra giải pháp.
2. 找出框架 thực tế là một chủ đề giả thuyết, thay thế bằng chứng.
3. Thêm một câu trả lời cần phải được tạo ra và câu trả lời sẽ thay đổi những điều chưa được biết về công ước.
4. Để một đường dẫn rộng cho phép phân chia thành tập hợp an toàn tối thiểu.
5. Trong chứng nhận nhận, bạn có thể tham gia các chứng chỉ.

## 延伸阅读(Vì tiếp tục đọc)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), thảo luận về cách để đạt được các mục tiêu thực tế nhất định với các ràng buộc liên tục phát triển.
- [Yang 等：SWE-agent，智能体与计算机接口实现自动化软件工程（SWE-agent: Agent-Computer Interfaces Enable Automated Software Engineering）](https://arxiv.org/abs/2405.15793), cung cấp bằng chứng cho các giao diện xung quanh các bộ phận thông minh lập trình sẽ thay đổi hiệu quả của nó.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/task-frame.md`Đó là một phần của bài học tiếp theo, trong đó khung sẽ trở thành một kế hoạch thực hiện có bằng chứng.

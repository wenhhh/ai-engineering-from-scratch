# 构建有证据支的执行计划(Xây dựng một kế hoạch thực hiện dựa trên bằng chứng)

> 计划 không phải là một kế hoạch chờ đợi đẹp hơn, mà là một biểu đồ phụ thuộc: mỗi thay đổi có lý do, mỗi kết thúc có bằng chứng hoàn thành.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 43 课
**Time:** 约 65 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Việc chuyển đổi khung nhiệm vụ thành các công việc có bằng chứng hoàn thành và dựa trên.
- Sử dụng phụ thuộc chứ không phải kể lại
- 编辑前检测 thiếu sót thực tế, không biết sự phụ thuộc và vòng đường.
- 区分可同时运行与必须等待的步骤──

## 智能体计划为何失败 (Tại sao kế hoạch của đại lý thất bại)

薄弱计划只是用未来时重复请求:

1. 更新API.
2. 添加测试──
3. 更新文档――

Danh sách này không giải thích điều gì, tại sao nên sửa đổi các tài liệu này, những hợp đồng nào phải thay đổi trước, cũng không giải thích những công việc nào có thể được phát triển.

Một kế hoạch đáng tin cậy cần phải xác định năm điều cho mỗi dự án:

| 承诺 | 用途 |
|---|---|
| 标识符（Identifier） | 依赖与交接中的稳定引用 |
| 变更（Change） | 最小行为或契约变更 |
| 依据（Evidence） | 支持变更的仓库事实 |
| 依赖（Dependencies） | 必须先成立的工作 |
| 证明（Proof） | 关闭工作项的确切检查 |

## 先规划契约,再规划实现 (định ý trước khi thực hiện hợp đồng)

Khi nhiều phần phụ thuộc vào cùng một hành vi, nên xác định hành vi này. Như vậy, thử nghiệm, thực hiện, tài liệu và tập hợp có thể chia sẻ một hiệp ước, tránh các phiên bản xung đột lẫn nhau.

```mermaid
flowchart LR
  C[契约] --> I[实现]
  C --> D[文档]
  I --> G[集成关卡]
  D --> G
```

图 trình bày an ninh并发: Hiệp ước được xác định sau, thực hiện cùng với tài liệu có thể tiến hành, tập hợp chờ đợi cả hai.

## 证据改变计划(Cách chứng thay đổi kế hoạch)

仓库证据不是装饰,应能改变工作:

-  có các chức năng hỗ trợ hiện tại làm cho các mô hình mới trong kế hoạch không còn cần thiết nữa
- 兼容性测试迫使计划增加迁移步骤──
- 部署约束使数据模式 (Sự thay đổi) phải di chuyển sang nhiệm vụ khác.
- Public Response Type Change thực hiện theo thứ tự của tài liệu.

Nếu bằng chứng không thể thay đổi kế hoạch, nó có thể không phải là cơ sở của quyết định này.

## 为中断设计(Tạo ra để gián đoạn)

编程智能体会话会意外结束――可恢复计划的工作项足够小,让另一次会话能判断:

- 哪项已完成;
- 哪项证明已运行;
- 哪些产品改变了;
- 哪些依赖现已解除阻塞;
- Nên là gì?

Đừng chỉ trong hộp chọn trong trò chuyện. Hãy đặt kế hoạch bên cạnh.

## 计划验证(Tác dụng kế hoạch)

Trong trường hợp sau đây, trong kế hoạch từ chối trước khi thực hiện:

- 标识符重复
- 工作项没有依据;
- 工作项没有完成证明;
- Tùy vào các công việc không rõ ràng;
- 图中存在环路;
- Trước khi giải quyết bất ổn liên quan, đã thực hiện động tác không thể đảo ngược đầu tiên.

Trước 5 điều là kiểm tra cơ khí.

## 动手实现(Construit It)

`code/main.py`Đối với các dự án xây dựng, chứng nhận bằng chứng, sử dụng拓排序计算执行波次(Execution Waves),并写入 `outputs/evidence-plan.json`

运行:

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Example produces three waves. Đầu tiên, chúng ta xác định một hiệp ước, sau đó thực hiện cùng với tài liệu, cuối cùng vận hành tập hợp các quan hệ.

## Với lập trình thông minh cùng sử dụng (Use It with a Coding Agent)

让智能体在修改文件前产出计划──审查 ba điều:

1. Mỗi hành vi và hành vi có chứng cứ khoán.
2. Mỗi công việc đều có một chứng minh hoàn thành rõ ràng.
3. Việc làm sẽ tốn kém hoặc không thể đảo ngược được kéo dài cho đến khi sự không chắc chắn phụ thuộc vào nó được giải quyết.

批准 là kế hoạch, chứ không phải là lời hứa trong tâm trí.

## 练习(Các bài tập)

1. 添加一个需要人工明确批准的迁移工作.
2. 创建环路,并解释其背后隐藏的产品分歧──
3. 拆分一个包含两条证明命令的工作项.
4. Thêm một có thể được vận hành trong lần thứ hai, và không liên quan đến hai phần hiện tại của công việc.
5. sẽ lập kế hoạch 染 cho Markdown, đồng thời giữ JSON cho thực tế nguồn gốc.

## 延伸阅读(Vì tiếp tục đọc)

- [Nuseibeh 与 Easterbrook：需求工程路线图（Requirements Engineering: A Roadmap）](https://www.cs.toronto.edu/~sme/papers/2000/ICSE2000.pdf), thảo luận về các mục tiêu, quy định, đồng thuận và sự phát triển.
- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), thảo luận xung quanh việc giải quyết rủi ro chứ không phải phát triển các sắp xếp theo thứ tự không cố định.

## 保留产物 (Những gì bạn giữ)

Bảo trì`outputs/evidence-plan.json`Nó sẽ trở thành một hiệp ước của các nhà quản lý trong next class.

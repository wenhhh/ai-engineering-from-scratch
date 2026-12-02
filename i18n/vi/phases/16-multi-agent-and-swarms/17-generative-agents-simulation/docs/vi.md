# 生成式智能体与涌现模拟 (Generative Agents and Emergent Simulation)

> Park 等 2023 年(UIST '23,arXiv:2304.03442) dùng ba phần xây dựng 25 智能体沙箱 **Smallville**- Có thể là:**记忆流（Memory stream）**là ngôn ngữ Nhật Bản,**反思（Reflection）**là một bộ phận cao cấp của bộ nhớ thông minh,**计划（Plan）**Trước tiên sắp xếp hành vi cấp ngày tái phân tích. Kết quả là sự xuất hiện của cuộc họp tình nhân: chỉ cho một thể năng thông minh  muốn tổ chức cuộc họp tình nhân  mục tiêu ban đầu, không còn sắp xếp kịch bản, mời truyền thông  ngày được phối hợp, cuộc họp cuối cùng xảy ra; 24 thể năng thông minh còn lại bắt đầu không biết gì về nó.

**Type:** Learn + Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** Phase 16 · 04 原语模型（Primitive Model）, Phase 16 · 13 共享记忆（Shared Memory）
**Time:** ~75 分钟

## 问题(vấn đề)

Nhiều hệ thống thông minh là một nhóm kịch bản nghiêm ngặt: lập kế hoạch, lập trình viên, đánh giá viên. Nó phù hợp với nhiệm vụ rõ ràng, nhưng không thể nắm bắt các hệ thống thông minh có trí nhớ, ưu tiên, hành vi không được viết xuất hiện khi mở thế giới. Nghiên cứu, mô phỏng xã hội và ngày càng nhiều trò chơi AI cần người sau đó.

Smallville kiến trúc là cơ sở của hướng này. Trước năm 2023, mô hình tốt nhất cũng chỉ là người theo dõi kịch bản tầng thấp; sau đó, nó trở thành mô hình cố định được tạo ra bởi một thế giới mở. Năm 2026, mô hình xây dựng được sử dụng ba thành phần của nó, hoặc giải thích rõ ràng tại sao không cần thiết.

## 概念(Concept)

### 三个组件 (Tất cả ba thành phần)

**记忆流（Memory stream）。**观察、行动、反思、计划的仅添日志──每条含时间、类型、自然语言描述及派生元数据:**近因性（Recency）****重要性（Importance）**(智能体自评 1-10)**相关性（Relevance）**(Với tương tự như hiện tại)

```
[2026-02-14 09:12:03] observation: Isabella Rodriguez 问我是否喜欢爵士乐
[2026-02-14 09:14:22] reflection:   我喜欢长时间谈论音乐
[2026-02-14 10:05:00] plan:         今晚参加 Isabella 的情人节派对
```

检索结合三项分数:`score = w_recency * e^(-decay * age) + w_importance * importance + w_relevance * cos_sim`✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿ ✿

**反思（Reflection）。**定期(每 N 条记忆或重要事件时) từ kỷ niệm gần đây tạo ra một tổng hợp cao cấp。反思写回流, giống như các kỷ niệm khác có thể được kiểm tra, từ đó hình thành理解, tức niềm tin lâu dài của cấu trúc。

**计划（Plan）。**Bản thân lên xuống phân hủy. Trước, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch lớn hơn, kế hoạch của các ngành công nghiệp, kế hoạch của các ngành công nghiệp, kế hoạch và kế hoạch của công cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng cộng

### 三者为何都重要:消融(Tại sao cả ba đều quan trọng, trừu tượng)

Park 等分别移除观察、反思、计划进行消融, mỗi lần đều làm giảm khả năng tin tưởng):

- Không có**观察**,错过上下文, dựa trên hành động niềm tin quá khứ.
- Không có**反思**, không thể hình thành niềm tin cao cấp, giao tiếp浅薄.
- Không có**计划**, hành vi trở thành tiếng ồn phản ứng, mục tiêu tiêu tiêu diệt.

Khi được chuẩn bị, độ tin cậy cao nhất của người đánh giá con người; loại bỏ bất kỳ thành phố nào sẽ tạo ra sự suy giảm đáng kể.

### 情人节涌现 (Tình hình ngày Valentine)

给伊莎贝拉罗德里格斯 初始目标:2月14日下午5点在霍布斯咖啡馆 举办情人节聚会──剩余24个没有这个目标──在模拟几天内:

1. Isabella 计划包含邀请别人──
2. Mỗi người được mời vào trong dòng nhớ hàng xóm để trở thành quan sát.
3. Ước tính của người hàng xóm Isabella đang tổ chức cuộc họp 
4. 邻居计划加入2月14日 tham gia聚会──
5. Lần này, người hàng xóm nói với người hàng xóm khác, mời không cần trung tâm phối hợp và truyền bá.
6. 2 月 14 日下午 5 点, một số người thông minh tập trung tại Hobbs Cafe.

Đây là sự nổi lên của ý nghĩa kỹ thuật: hành vi tổ chức cấp hệ thống từ sự tham dự và giao tiếp địa phương của sự lập kế hoạch cá nhân, không có người tổ chức trung tâm.

### 已记录故障(Các chế độ thất bại được ghi nhận)

Park等明确记录:

- **空间规范错误（Spatial norm errors）。**进入已关闭商店"",同时使用单人卫生间"",在非用餐室吃饭"", mô hình không thể chỉ dựa trên môi trường xác định quy tắc vật lý xã hội".""
- **记忆溢出。**Độ sâu của việc tìm kiếm làm tăng chi phí tìm kiếm.
- **反思幻觉。**反思可能编造记忆流中不存在的关系──缓解:提示词包含来源记忆 ID,检索时验证──

Những vấn đề liên quan đến sản xuất, bất kỳ 2026 năm mô hình đều thừa kế những thất bại mô hình.

### 三组件实现规则(Thứ thành phần quy tắc thực hiện)

1. **记忆仅追加。**Từ không sửa đổi条目, sửa chữa cho mới条目.
2. **重要性评分便宜。**写入时调用 LLM 评 1-10 分,缓存结果──
3. **检索排序，不硬过滤。**综合分前 k 条, không cần phải bỏ rơi trên bài viết dưới đây của cứng过──
4. **定期反思。**Không xử lý sự quan trọng của ký ức và vượt quá giá trị của nó (ví dụ như 150)
5. **计划可修改。**Sự đối nghịch mới quan sát và kế hoạch, chỉ tái tạo thành phần bị ảnh hưởng, không viết lại toàn bộ kế hoạch.

### Smallville  ngoài thành phố  ngoài thành phố  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố Smallville  ngoài thành phố

20242026 年后续文献扩展架构:

- **政策/市场研究的多智能体社会模拟。**Smallville 式群体模拟用户对功能的反应,比A/B 测试快,但确度有争议.
- **游戏 NPC AI。**Sử dụng Smallville 智能体 产生涌现剧情而不是脚本任务──
- **生成式智能体评估基准。**Chỉ số từ nhiệm vụ xác thực tỷ lệ biến thành đáng tin cậy + 长时间行为连贯性──

Các cấu trúc này là tham khảo.

### Đối với nhiều ý nghĩa của kỹ thuật đa thông minh (Tại sao điều này quan trọng đối với kỹ thuật đa đại lý)

Smallville  chứng minh các thành phần đúng khi, nhiều tài năng nổi lên có thể có được chi phí thấp.**涌现社会行为**Hệ thống sản xuất sử dụng cấu trúc này, cần**严格任务执行**Hệ thống sử dụng 阶段前面的监督者/角色/原语模式──

```figure
a5-memory-reflection
```

## 动手实现(Construit It)

`code/main.py`Sử dụng Python và script thông minh để thực hiện ba thành phần, không có thực LLM, giảm thiểu sự hiện diện

- `MemoryStream`: chỉ thêm日志, theo gần tính/ tầm quan trọng/ liên quan kiểm tra.
- `reflect(stream)`: đối với quan trọng gần đây của ký ức
- `plan(agent_state)`: dựa trên tín ngưỡng hiện tại của ngày cấp và giờ cấp kế hoạch.
- 场景:5 个智能体,智能体 1 初始目标下午5 点办聚会──模拟时间步进,邀请传播、智能体聚集──

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

预期逐时间步轨迹──最后至少5 trong số3 个把聚会写进计划,并到聚会地点聚集──单个初始目标无需编排者即产生协调到达──

## 实际应用( Sử dụng nó)

`outputs/skill-simulation-designer.md`设计生成式模拟: số lượng các thể năng thông minh, mô hình nhớ, phản chiếu, quy hoạch, thời gian, đánh giá

## 交付成果(Ship It)

生产模拟规则:

- **记忆就是数据库。**规模化用真存储 (true stock database),内存标准库 chỉ được sử dụng cho kiểu nguyên liệu
- **记录检索轨迹。**Mỗi hành động ghi chép thúc đẩy nó trước k 条 ký ức, đó là khả năng调试.
- **为各智能体设词元预算。**Mỗi bước thời gian của kiểm tra + phản hồi +  kế hoạch là $O(k)$次 LLM 调用──N 智能体 × T 时间步 × 每步调用数可远超预算──
- **定期压缩记忆。**Đối với quan trọng thấp, các mục tiêu được rút ngắn và cắt ngắn.
- 显式**检测空间/社会规范违规**, cấu trúc sẽ không học được những quy tắc này.

## 练习(Các bài tập)

1. 运行 `code/main.py`, xác nhận ít nhất 3 cuộc họp... tăng lên 10 cuộc họp, vẫn còn tồn tại?
2. 移除反思步骤, hành vi thế nào?对应 Park 2023 消融发现──
3. 引入竞争目标下午5点 Klaus 想作研究报告,智能体分流还是某目标主导?由何决定?
4. 增加空间约束:Hobbs Cafe 最多容纳 4 个. Có thể xử lý tốt người lao động, hay tái lập 单人卫生间故障?
5. 阅读 Park等(arXiv:2304.03442) 第6节涌现实验, tìm một hành vi không thể tái hiện được, cần tăng cường thành phần nào?

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 记忆流（Memory stream） | “智能体日记” | 观察、行动、反思、计划的仅追加日志。 |
| 近因性（Recency） | “记忆多新” | 按时间指数衰减评分。 |
| 重要性（Importance） | “多在意” | 写入时自评 1-10 并缓存。 |
| 相关性（Relevance） | “与当前查询多相关” | 基于嵌入的余弦相似度。 |
| 反思（Reflection） | “高阶信念” | 近期记忆的综合，重新作为记忆摄入。 |
| 计划（Plan） | “日/小时/行动分解” | 自顶向下计划树，观察矛盾时可修订。 |
| Smallville | “Park 2023 沙箱” | 产生情人节涌现的 25 智能体模拟。 |
| 行为可信度（Believability） | “质量指标” | 人类评估行为是否像可信智能体的评分。 |

## 延伸阅读(Vì tiếp tục đọc)

- [Park 等：生成式智能体，人类行为交互模拟（Generative Agents: Interactive Simulacra of Human Behavior）](https://arxiv.org/abs/2304.03442): Reference架构
- [UIST '23 论文页面（paper page）](https://dl.acm.org/doi/10.1145/3586183.3606763): xuất bản thông tin
- [Smallville 代码发布（code release）](https://github.com/joonspk-research/generative_agents)Python 参考实现
- [Hayes-Roth 1985：控制的黑板架构（A Blackboard Architecture for Control）](https://www.sciencedirect.com/science/article/abs/pii/0004370285900639): cấu trúc ký ức trí tuệ

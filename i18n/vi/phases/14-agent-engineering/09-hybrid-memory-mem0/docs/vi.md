# 混合记忆:向量 + 图 + KV(Hybrid Memory: Vector + Graph + KV)

> 混合记忆 (tạm dịch: 混合记忆) 并行运行三种存储:向量用于语义相似度,键值 (KV) 用于快速事实查询,图用于实体关系推理,再由评分层在检索时融合结果――这是广泛使用的生产外部记忆模式;Mem0(Chhikara 等人,2025) là một trong những thực hiện tham khảo之一――

**Type:** Build
**Languages:** Python (stdlib), TypeScript
**Prerequisites:** 阶段 14 · 07（MemGPT）、阶段 14 · 08（Letta 记忆块，Letta Blocks）
**Time:** ~75 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 解释 tại sao một bộ nhớ đơn lẻ, dù chỉ là khối lượng, chỉ có hình ảnh hay chỉ có KV, không đủ để đáp ứng nhu cầu bộ nhớ thông minh.
- Nói ra ba loại kho lưu trữ đồng hành của Mem0, cũng như mục tiêu tối ưu hóa mỗi loại.
- Mô tả Mem0 của sự kết hợp đánh giá: liên quan, tầm quan trọng, gần hạn, và tại sao nó là tăng cường và không phải là cấu trúc cấp bậc.
- Sử dụng tiêu chuẩn để thực hiện hệ thống trí nhớ lưu trữ,`add()`写入全部三种储存,`search()`Kết quả kết hợp

## 问题(Vấn đề)

Mỗi loại lưu trữ chỉ phù hợp với một trong ba loại truy vấn:

- **语义相似度（Semantic similarity）**Tuần trước chúng tôi đã thảo luận về những vấn đề chuyển động của các cơ thể thông minh?
- **事实查询（Fact lookup）** User phone number is what?KV 占优,向量浪费资源,图则过于复杂──
- **关系推理（Relationship reasoning）**: Những khách hàng chia sẻ cùng một thực thể tính toán?图占优,向量和KV 无法回答

生产智能体会发出这三类查询在同一会话中.`add`- Không.`search`接接后连接三者, tái hợp chúng với hàm đánh giá

## 概念(The Concept)

### 三种存储并行(Ba cửa hàng song song)

Mem0(arXiv:2504.19413,2025 年 4 月) thực hiện `add(text, user_id, metadata)`时:

1. Từ văn bản rút ra thực tế ứng cử viên, đây là một bước được thúc đẩy bởi LLM.
2. Để viết từng sự thật vào kho lưu trữ, sử dụng嵌入 (嵌入)
3. Để viết mỗi sự thật vào KV  lưu trữ,以 (user_id, fact_type, entity)$O(1)$查询:
4. Để đưa mọi sự thực tế vào lưu trữ hình ảnh kiểu chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ chữ

执行 `search(query, user_id)`时:

1. Nền lưu trữ lượng theo độ tương tự của các ký tự được chuyển sang trên cùng.
2. KV 存储按从查询推导出的 (user_id, type, entity) 键返回直接命中──
3. 图库返回 từ thực thể truy vấn có thể đạt được
4. 评分层融合三者──

### 融合评分(Score kết hợp)

```
score = w_relevance * relevance(q, record)
      + w_importance * importance(record)
      + w_recency * recency(record)
```

- **相关性（Relevance）**:向量余弦相似度、KV 精确匹配、图路径权重──
- **重要性（Importance）**: viết vào khi nhận biết hoặc thông qua học nhận. Có những điều quan trọng hơn, ví dụ: danh tính, nhận thức, chính sách.
- **近期性（Recency）**: Theo thời gian ghi chép hoặc đọc trên, chỉ số giảm đi.

权重按产品调整──聊天智能体提高 `w_recency`, 合规智能体提高 `w_importance`,检索智能体提高 `w_relevance`

### Mem0g và thời gian suy nghĩ

Mem0g 增加冲突检测器──新事实与已有边缘矛盾时,已有边缘被标记为无效,但不删除──时态查询,例如用户三月份居住在哪个城市?,遍历指定时间有效的子图──

Đây là hành vi quy định của Letta 失效处理模式.

### 基准测试数字(Tài số chuẩn)

Mem0 论文报告了以下结果(2025):

- **LoCoMo**(长对话记忆): 91.6
- **LongMemEval**(长时程情景记忆): 93.4
- **BEAM 1M**(1M 词元记忆基准): 64.1

Đối với các cơ sở, bao gồm cả toàn bộ trên dưới đây 128k LLM, lưu trữ khối lượng quạt bằng phẳng KV, đều rơi sau 10 có lẽ. Chỉ dựa vào cơ sở chưa đủ để quyết định loại hình, hình thức vận hành chỉ là một cơ sở; nhưng những con số này cho thấy, lợi ích của việc kết hợp thiết kế không phải là những sai lầm nhỏ gọn.

### 作用域分类(Taxonomy phạm vi)

Mem0 按作用域划分记忆:

- **用户记忆（User memory）**:跨会话持久化,以 `user_id`Vì thế.
- **会话记忆（Session memory）**: trong một đường dài duy trì tồn tại.
- **智能体记忆（Agent memory）**: trạng thái của mỗi thí dụ của một cơ thể thông minh

Mỗi lần viết vào chọn một lĩnh vực vai trò. Tìm kiếm có thể qua lĩnh vực vai trò. Tìm kiếm, đặt các lĩnh vực vai trò.

### Đây là một mô hình sẽ xuất hiện sai lầm ở đâu

- **嵌入偏移（Embedding drift）。**Trước 100 lần truy vấn dường như là kết quả khối lượng chính xác, sẽ tăng và giảm theo các yếu tố ngôn ngữ.
- **KV 结构定义无序扩张（KV schema creep）。** `(user_id, type, entity)`Có vẻ đơn giản, nhưng mỗi đội đều thêm vào của riêng mình.`type`后就不再如此──每季审计类型集合──
- **图膨胀（Graph explosion）。**Một máy thu âm có tiếng ồn mỗi tin gia tăng 50 条边缘 限制 mỗi lần `add`Ưu điểm của bài viết, bỏ rơi

```figure
ae-memory-fusion
```

## 动手实现(Construit It)

`code/main.py`Sử dụng tiêu chuẩn để thực hiện 3 chế độ lưu trữ:

- `VectorStore`:以简单词元重叠相似度 thay vì嵌入──
- `KVStore`-`(user_id, fact_type, entity)`Vì vậy, chúng tôi đã làm việc rất tốt.
- `GraphStore`:带类型的边 (chủ đề, mối quan hệ, đối tượng, hợp lệ)
- `Mem0`:顶层门面(Facade),提供 `add()``search()`、 kết hợp đánh giá và kiểm tra lĩnh vực tác dụng nhận thức
- Một ví dụ về một số người dùng, một số cuộc trò chuyện.

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出展示三条独立召回路径和融合后的顶-k---调整 `main()`顶部的评分权重,观察排序变化──

## 实际应用( Sử dụng nó)

- **Mem0（Apache 2.0）**: có thể sử dụng để sản xuất: ■ dùng Postgres + Qdrant + Neo4j tự quản, hoặc sử dụng quản lý
- **Letta**: lõi, kỷ niệm, tập tin ba tầng; có thể tự mang theo khối lượng và mô hình hậu kết.
- **Zep**: thương mại thay thế, chứa thời gian tình hình kiến thức
- **自定义构建（Custom builds）**: thích hợp với tình huống cần kiểm soát chính xác máy kéo, chẳng hạn như quy định, hoặc cần kiểm soát sự kết hợp trọng lượng, chẳng hạn như gần đây chủ yếu là tiếng thông minh.

## 交付成果(Ship It)

`outputs/skill-hybrid-memory.md`生成三存储记忆骨架,接好融合评分器,作用域分类和时态失效处理

## 练习(Các bài tập)

1. Sử dụng mô hình thực sự nhúng để thay thế các đồ chơi với chiều giống như, ví dụ như chuyển đổi câu  Ollama  OpenAI nhúng.
2. 添加时态查询:`search(query, as_of=timestamp)` chỉ quay lại  thời gian hoặc hồ sơ đã có hiệu lực trước đây  loại lưu trữ cần được thay đổi nhiều nhất?
3. 实现冲突检测器:传入事实与图边矛盾时,使旧边失效并记录两者──使用用户居住在柏林 -> 用户居住在里斯本测试──
4. 扩展融合评分器,加入 `user_feedback`维度, tức là đối với kiểm tra ghi điểm赞. Làm thế nào để ngăn chặn các lỗ hổng, ví dụ như một cơ thể thông minh chỉ quay lại ghi đã thích?
5. 阅读 Mem0 文档(`docs.mem0.ai`将玩具实现迁移到 `mem0`客户端调用, sử dụng cùng 20 条测试查询比较检索质量。

## 关键术语(Key Terms)

| 术语（Term） | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 混合记忆（Hybrid memory） | “向量加图加 KV” | 并行写入三种存储，检索时融合 |
| 事实抽取（Fact extraction） | “记忆摄入” | 用 LLM 将文本分解为 (entity, relation, fact) 元组 |
| 融合评分（Fusion scoring） | “相关性排序” | 相关性、重要性、近期性的加权和 |
| 作用域（Scope） | “记忆命名空间” | user / session / agent，决定谁能看到什么 |
| Mem0g | “记忆图” | 带时态有效性的类型化边，用于关系查询 |
| 时态失效（Temporal invalidation） | “软删除” | 将被反驳的边标记为无效，绝不删除 |
| 嵌入偏移（Embedding drift） | “检索腐化” | 向量质量随语料增长而退化，应定期重新嵌入 |

## 延伸阅读(Vì tiếp tục đọc)

- [Chhikara 等人，Mem0（arXiv:2504.19413）](https://arxiv.org/abs/2504.19413):原始论文──
- [Mem0 文档（Docs）](https://docs.mem0.ai/platform/overview): sản xuất API、SDK、托管云。
- [Packer 等人，MemGPT（arXiv:2310.08560）](https://arxiv.org/abs/2310.08560):虚拟上下文前身──
- [Letta，记忆块博客（Memory Blocks）](https://www.letta.com/blog/memory-blocks):同源的三层设计──

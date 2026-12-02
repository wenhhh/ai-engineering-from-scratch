# 带线性预热的余弦学习率(Cosine LR với Linear Warmup)

> Kiến thức học là một quyết định quan trọng chỉ theo hàm mất. AdamW  kết hợp suy giảm dây còn lại với dự đoán tuyến tính, là một dự định mặc định của mô hình ngôn ngữ hiện đại: sử dụng bước hiệu quả nhỏ hơn trong 1000 lần mới yếu ban đầu, tăng lên lên mức đỉnh định vị, tái tinh chỉnh giảm trở lại gần 0.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- 实现接入线性预热 (Linear warmup) 加余弦学习率调度的 AdamW 优化器──
- 计算任意步骤的精确调度值, tránh các hoạt động giữa các浮点漂移──
- Lập trình L2 范数与学习率并列记录, làm cho tình trạng sức khỏe tập luyện có thể quan sát được.
- sẽ điều chỉnh màu sắc thành văn bản có thể đọc được, và xuất ra bất kỳ công cụ nào có thể đọc được CSV.

## 问题(Vấn đề)

Đầu tiên 1000 lần tập luyện update波动最大── trọng lượng vẫn gần bắt đầu, giai đoạn 2 trong hoạt động của máy tối ưu hóa (Bây giờ thứ hai) ước tính chưa ổn định, thang độ là lớn và ồn ào nhiều── Nếu lúc này tỷ lệ học tập đã đạt đến đỉnh điểm, mô hình sẽ được phát tán trực tiếp, hoặc rơi vào một nền tảng mất mát không thể thoát khỏi── hai loại sửa chữa trưởng thành là cắt độ (Phase 19 第 45 课) và từ giá trị nhỏ bắt đầu tăng dần tỷ lệ học tập.

带预热的余弦调度有三个区域――从零步到 `warmup_steps`, tỷ lệ học tập từ 0线性 lên đến định vị đỉnh `lr_max` Từ `warmup_steps`Đến`total_steps`, dọc theo phần trên của đường dây`lr_max`衰减至 `lr_min``total_steps`后固定在 `lr_min`, làm cho việc sắp xếp sai lầm 运行超步的训练器不会静默脱调度.

 xây dựng khó điểm là điều chỉnh dễ xuất hiện một sai lầm bị phân định (Off-by-one)                                                                                                                                                                                                                                                  

## 概念(The Concept)

```mermaid
flowchart TD
  Step[训练步骤] --> Branch{步骤状态}
  Branch -- step <= warmup --> Linear[从 0 线性升至 lr_max]
  Branch -- warmup < step <= total --> Cosine[从 lr_max 余弦衰减至 lr_min]
  Branch -- step > total --> Floor[固定在 lr_min]
  Linear --> Apply[AdamW.step]
  Cosine --> Apply
  Floor --> Apply
  Apply --> GradNorm[计算梯度 L2 范数]
  GradNorm --> Log[步骤日志行]
  Log --> Plot[文本图 + CSV]
```

### 预热公式(Tình thức làm nóng)

Khi đó`step`位于 `[0, warmup_steps]`且 `warmup_steps > 0`时, tỷ lệ học tập`lr_max * step / warmup_steps`❖ Tình hình trở lại`warmup_steps = 0`视为无预热:零步直接从 `lr_max`开始,立即进入余弦衰减──有些测试框架传入 `warmup_steps = 0`, kiểm tra调度 vẫn có thể tạo ra các đường cong có thể sử dụng.

### 余弦公式 (tương tự của con)

Khi đó`step`位于 `(warmup_steps, total_steps]`时, tỷ lệ học tập`lr_min + 0.5 * (lr_max - lr_min) * (1 + cos(pi * progress))`, trong số đó `progress = (step - warmup_steps) / max(1, total_steps - warmup_steps)` `step = warmup_steps`- Tôi không biết.`cos(0) = 1`, nhận được`lr_max`, xác định phù hợp trước nhiệt điểm.`step = total_steps`- Tôi không biết.`cos(pi) = -1`, nhận được`lr_min`, xác định sự phù hợp với sự suy giảm cuối cùng.

Sự liên tục của hai điểm cuối không phải là ngẫu nhiên.`step`của một hàm đơn, chứ không phải là nguyên nhân của ba hàm.`lr_max`Khi ta sẽ mất một giới hạn.

### 总步数后的下限(Màn sàn sau tất cả các bước)

Khi đó`step > total_steps`, tỷ lệ học tập giữ `lr_min` Chế độ rõ ràng:调度不报错、不外推,而是固定在下限,让训练机记录警告──需要延长训练时,应修改调度`total_steps`, chứ không phải là vòng tròn.

### Đồng thời ghi chép mức độ số và tỷ lệ học tập (Gradient norm logging along the rate)

调度 chỉ phản ánh một nửa tình trạng sức khỏe tập luyện, 梯度范数 là một nửa khác. 梯度范数 là một nửa khác. 梯度范数 của tập luyện chu kỳ từng bước ghi lại.`step, lr, grad_l2_norm, loss`CSV là hồ sơ duy nhất.

```figure
cap-cosine-warmup
```

## 动手实现(Construit It)

`code/main.py`实现:

- `CosineWithWarmup`: theo cấu hình调度 cung cấp không trạng thái hàm `lr(step) -> float`
- `TrainState`:将模型,`AdamW`优化器和调度包装为一个步骤函数──
- `TrainState.step`: thực hiện một lần trước và ngược chiều truyền, ghi lại thang độ L2 范数,将 `lr(step)`应用于优化器──
- `plot_schedule_ascii`:将调度染成目视可读的文本图.
- `write_schedule_csv`: mỗi bước xuất phát một dòng học suất

底部演示构建微型 `nn.Linear`Mô hình, trong tập trung nhập cố định 20 bước, in theo từng bước tỷ lệ học ̊ độ và mất mát, và sẽ điều chỉnh màu sắc cho các mô hình văn bản để thực hiện kiểm tra sức khỏe hình ảnh.

运行:

```bash
python3 code/main.py
```

脚本以零退出, in từng bước 训练日志和调度图.

## 生产模式(Tình mẫu sản xuất)

Có 4 phương thức làm cho điều chỉnh trở thành sản xuất cấp giao hàng.

**调度放在配置中，而非代码里（Schedule lives in a config, not in code）。**训练器 từ trình đến git của YAML hoặc JSON 配置读取 `warmup_steps``total_steps``lr_max``lr_min` cấu hình theo nội dung, làm cho điều chỉnh có thể tái hiện; cấu hình thuộc về PR 差异, làm cho điều chỉnh có thể kiểm toán.

**步骤计数单调且与轮次解耦（Step counter is monotonic and decoupled from epochs）。**Khi bộ phận tập tin hoặc bộ tải được khởi động lại, có một số khung kết hợp các bước và vòng tiếp theo.`global_step`, thay vì máy tính địa phương.

**运行目录中保存调度图（Schedule plot in the run directory）。**Mỗi lần tập sẽ`outputs/lr_schedule.png`(本课为文本图)写入运行目录――评审浏览目录就能检查调度,无需重跑任何内容,从而在 PR 阶段发现调度配置错误――

**日志行模式固定（Log row schema is fixed）。** `step, lr, grad_l2_norm, loss`,顺序不变──下游笔记本或看板依赖于该模式; đổi tên列却不升版本, sẽ làm cho tất cả các tấm bảng hiện có thất bại──

## 实际应用( Sử dụng nó)

生产模式:

- **先扫描峰值，再扫描其他项（Sweep peak before sweeping anything else）。** `lr_max`最敏感──先用小模型扫描; 最优 `lr_max`随着模型大小变化较弱, do đó, mô hình nhỏ quét cung cấp có sức mạnh tiên phong.
- **预热按总步数比例，而非绝对数量配置（Warmup is a fraction of total steps, not an absolute count）。**两亿步训练若预热 2000 步,几乎立刻达到峰值; 两万步训练使用相同数量则预热 10%──按比例(通常13%)配置,调度才能随训时间缩放──
- **刻意让 `lr_min` 非零（Non-zero on purpose）。**Giới hạn dưới đây`lr_max`10% 能让优化器在长尾阶段继续学习.`lr_min = 0`Các điều chỉnh sẽ tạo ra hình ảnh tốt, mô hình thực tế chưa hoàn thành các đường cong đào tạo.

## 交付成果(Ship It)

Trong thực tế`outputs/skill-cosine-warmup.md`应说明: 哪个配置保存调度,从哪个训练器步骤读取全局计数,以及哪个次 `lr_max`扫描 được phát triển                                                                                                                                                                                                                                                            

## 练习(Các bài tập)

1. 添加平方根倒数(Inverse-square-root)调度变体, trong 200 步玩具训练中比较──哪条曲线最终损失更低?
2. 添加 `--restart`标志, trong `total_steps / 2`加入第二次预热──说明热重启(Tại khởi động ấm) cải thiện hay làm hỏng chơi bài tập──
3. 添加调度连续性单元测试: trong `warmup_steps > 0`时,对 `[0, total_steps]`Mỗi bước,差`|lr(step+1) - lr(step)|`以预热斜率 `lr_max / warmup_steps`和最余弦斜率 `pi * (lr_max - lr_min) / (2 * (total_steps - warmup_steps))`Các vùng còn lại nhỏ hơn có thể hơn so với pre-hạt lốc, do đó chỉ có tỷ lệ pre-hạt không tạo thành các giới hạn an toàn.
4. sẽ điều chỉnh kết nối `torch.optim.lr_scheduler.LambdaLR`, làm cho nó có thể được kết hợp với khung mã.
5. 添加 `--plot-png`标志,用 `matplotlib`Foto thực hình hình. ☐说明 本课文图或 PNG 哪个更适合合作为 CI 默认输出.

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 预热（Warmup） | “慢启动（Slow start）” | 前 `warmup_steps` 次更新中，从零线性升至 `lr_max` |
| 余弦衰减（Cosine decay） | “平滑下降（Smooth drop）” | 剩余步骤沿余弦曲线上半部分从 `lr_max` 降至 `lr_min` |
| 下限（Floor） | “训练之后” | 超过 `total_steps` 后固定的 `lr_min` 值 |
| 梯度范数（Gradient norm） | “梯度的 L2” | 拼接梯度向量的欧几里得范数，逐步记录 |
| 全局步骤（Global step） | “调度坐标轴（Schedule axis）” | 重启后保留、驱动调度的单调步骤计数器 |

## 延伸阅读(Vì tiếp tục đọc)

- [Loshchilov 与 Hutter，SGDR：带热重启的随机梯度下降（Stochastic Gradient Descent with Warm Restarts，arXiv 1608.03983）](https://arxiv.org/abs/1608.03983):余弦调度 tham khảo luận
- [Loshchilov 与 Hutter，解耦权重衰减正则化（Decoupled Weight Decay Regularization，arXiv 1711.05101）](https://arxiv.org/abs/1711.05101):AdamW 参考论文
- [PyTorch torch.optim.lr_scheduler](https://docs.pytorch.org/docs/stable/optim.html#how-to-adjust-learning-rate): step step hàm làm thế nào để kết hợp với framework调度器组合
- 阶段 19 第 42 课: cung cấp các trình điều chỉnh sử dụng các trình tải về của ngôn ngữ
- 阶段 19 第 43 课: Với调度 cùng phát triển bộ tải dữ liệu
- 阶段 19 第 45 课:梯度裁剪与AMP,循环的下层

# 分片检查点与原子恢复 (Chính sách kiểm soát và Atomic Resume)

> 700 tỷ tham số tập luyện nhiệm vụ mỗi vài giờ sẽ bị tạm dừng vì cố định của các nốt phân tử. Chấp nhận của các nốt phân tử được xác định là mất mát trong 30 phút hoặc 30 giờ.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Học tập mục tiêu (Sự học tập mục tiêu)

- Để thêm cấp độ  kiểm tra điểm lưu trữ cho từng cấp độ 分片文件,加记录所有权清单
- Sử dụng nguyên tử viết vào mô hình (先临时路径、再命名), để viết vào giữa đường sụp đổ không tạo ra điểm kiểm tra nửa phần.
- Từ thanh toán phục hồi, kiểm chứng các cấp độ của các fp16 参数 với ZeRO 优化器 trạng thái từng chữ cái giống nhau.
- 论证清单模式如何防守世界规模 变化、分片数不匹配和部分写入三种失效──

## 问题(Vấn đề)

Các điểm kiểm tra thường sẽ đọc tất cả các tham số và trạng thái tối ưu hóa vào thứ hạng 0,汇集后写单文件――700亿模型 có nghĩa là 1.1 TB  trạng thái thông qua một cổng mạng của một cổng mạng―― viết vào ngăn chặn các thứ hạng còn lại, chúng không có, như汇集――I/O 带宽 phụ thuộc vào một mạng lưới GPU đơn giản chậm nhất, chứ không phải là cổng băng宽―― trên thực tập đoàn, các tập hợp tái viết có thể hơn trước đó một giờ không được đào tạo lâu hơn, làm cho mỗi ngày đào tạo kết nối với một điểm kiểm tra đều được giao giao.

分片检查点反转模式:各级并行将自己的分片写入自己的文件。清单记录分片原属级,使恢复可归原位,使恢复可归原位。聚合写带宽随集群扩展。1 TB 检查点经单级 需 4 小时,经 64级 只需 4 分钟。清单还为不兼容恢复提供契约:可检测世界规模 变化和部分写入,加载路径能默认失败,而非明静使用旧数据。

## 概念(The Concept)

```mermaid
flowchart TD
  S0[rank 0 状态] --> W0[写入 rank0.bin.tmp]
  S1[rank 1 状态] --> W1[写入 rank1.bin.tmp]
  S2[rank 2 状态] --> W2[写入 rank2.bin.tmp]
  S3[rank 3 状态] --> W3[写入 rank3.bin.tmp]
  W0 & W1 & W2 & W3 --> M[写入 manifest.json.tmp]
  M --> R[将全部 .tmp 重命名为最终名称]
  R --> Done[检查点完成]
```

### 清单模式(Manifest schema)

```json
{
  "world_size": 4,
  "step": 1234,
  "wall_clock_seconds": 4521,
  "shards": [
    {"rank": 0, "path": "rank0.bin", "sha256": "...", "param_shard_offset": 0, "param_shard_numel": 65536},
    {"rank": 1, "path": "rank1.bin", "sha256": "...", "param_shard_offset": 65536, "param_shard_numel": 65536}
  ],
  "schema_version": 1
}
```

三组字段是核心──`world_size`让不同规模恢复明确失败,而非静默损坏──逐分片 `sha256`抓取部分或损坏写入── từng phần `param_shard_offset`Với`param_shard_numel`让载机在正确位置重建平坦参数张量──

### Atom viết vào

标准模式:各分片写入 `<name>.tmp`,清单写入 `manifest.json.tmp`, từng một fsync, trước đặt tên lại từng phân tử, cuối cùng đặt tên lại danh sách. Trong hệ thống tài liệu, đặt tên lại từng phân tử POSIX: Atom Execute: hoặc là tài liệu mới hoàn toàn tồn tại, hoặc là tài liệu cũ tồn tại. Một nhóm đặt tên lại không phải là một vấn đề, vì vậy đặt tên lại danh sách chỉ là điểm gửi, tải sẽ kiểm soát từng phân tử. Đặt từng phân tử kiểm tra vào từng bước riêng biệt của mình; trước khi đặt tên lại danh sách, vẫn còn một phân tử kiểm tra để có hiệu lực.

### 模式必须防御的三种失效 (Thêm chế độ thất bại mà chương trình phải phòng thủ)

| 失效 | 症状 | 防御 |
|---------|---------|---------|
| World size 改变 | 用 N=4 清单在 N=8 恢复 | 检测清单 world_size 不匹配，明确失败 |
| 分片数不匹配 | rank*.bin 文件少于清单分片数 | 枚举并验证每个分片存在 |
| 部分写入 | 分片在刷新中途截断 | 加载时验证 sha256 |

Các phòng thủ đều từ chối tải lỗi sớm nhất có thể; nếu không thì sự cố bị hư hỏng có thể xảy ra đến 100 bước sau khi mất tích biến đổi.

### 为何逐排 文件而不是一个大文件 (( Tại sao mỗi file cấp, không phải một file lớn)

POSIX 上 thông qua`O_APPEND`Đối với một tài liệu và phát hành các chữ cái có thể được viết sẵn, nhưng thực tế một phân đoạn trong chuyển biến vượt qua MB 级区域, khóa开销 chủ导.

```figure
ci-sharded-checkpoint
```

## 动手实现(Construit It)

`code/main.py`实现:

- `ShardManifest`Các loại dữ liệu, bao gồm các mô hình trên và`to_json`- Không.`from_json`
- `save_sharded(state_dict_per_rank, dir, step)`Theo các tài liệu tạm thời tái đặt tên của các mô hình nguyên tử, sẽ từng cấp hai trạng thái viết vào các tài liệu của riêng mình, tái viết清单。
- `load_sharded(dir, expected_world_size)`:读取清单,验证各分片 sha256, trở lại từng cấp 状态字典。
- 往返测试:构建逐级 状态、保存、加载、断言逐字节相同──

运行:

```bash
python3 code/main.py
```

输出:写入 4 个分片文件和清单, tái tải,验证逐字节相同──

## 真实生产模式(Phần thức sản xuất trong tự nhiên)

3 mô hình làm cho điểm kiểm tra đủ ổn định, có thể giao.

**异步写入。**生产在独立线程或进程写检查点,让训练继续――屏障在下次检查点:上次未完成就不开始下次――DeepSpeed 的 `async_io`标志正如如此──本课保持同步写,使步骤可见──

**先本地快盘，再异步上传。**Trước viết bản địa NVMe,再异步上传 S3 hoặc GCS──双层模式让集群内检查点快速恢复,同时向集群外归档持久副本──清单携带本地路径,上传清单携带远程路径──

**轮换很重要。**生产保留最近 K 个检查点(通常35),淘汰最旧──无轮换,磁盘中途写满,下个检查点失败──有轮换,下次保存先删除最旧,释放预算──

## 实际应用( Sử dụng nó)

生产模式:

- **DeepSpeed 检查点。** `deepspeed.save_checkpoint(tag=step)`写逐级 文件及指向当前标签 `latest`文件──
- **PyTorch FSDP 检查点。** `torch.distributed.checkpoint`保存分片状态, bởi `Planner`Quyết định từng cấp 布局
- **NeMo。**以统一 `save_to_checkpoint`API 包装 DeepSpeed với FSDP,并增加元数据──

## 交付成果(Ship It)

第 81 课保存端到端 DDP+ZeRO 运行的分片检查点,在相同的世界尺寸重新加载,证明恢复契约成立──

## 练习(Các bài tập)

1. 加入异步写入:线程启动保存,训练继续;上次完成前阻塞下次保存。
2. 加入 `last_5_steps`轮换:保留最近 5 个检查点,保存新版本前删除最旧──
3. 加入只使用CRC的快速验证路径,用于内循环重新加载(轮换将将一个检查点变为新生效版本,不做完整 sha256) 👇
4. 加入跨世界尺寸 加载:读取清单、拼接、重新分片,将 N=4 重新均衡到 N=8。
5. 上传到模拟 S3(第二目录)并写上传清单,论证双层存储策略──

## 关键术语(Key Terms)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分片检查点（Sharded checkpoint） | “逐 rank 保存” | 各 rank 并行写自身分片文件 |
| 清单（Manifest） | “索引” | 记录分片路径、偏移、sha256 的 JSON 文件 |
| 原子写入（Atomic write） | “先 tmp 后重命名” | 先写 .tmp，再 POSIX rename，使崩溃后旧文件仍生效 |
| 部分写入（Partial write） | “截断分片” | 写入中崩溃产生损坏分片，由 sha256 捕捉 |
| 轮换（Rotation） | “保留最近 K 个” | 写新检查点前删除最旧，使磁盘用量有界 |

## 延伸阅读(Vì tiếp tục đọc)

- [DeepSpeed 检查点（Checkpointing）](https://deepspeed.readthedocs.io/en/latest/model-checkpointing.html)
- [PyTorch torch.distributed.checkpoint](https://pytorch.org/docs/stable/distributed.checkpoint.html)
- [POSIX rename 原子性（Atomicity）](https://pubs.opengroup.org/onlinepubs/9699919799/functions/rename.html)
- 阶段 19 第 78 课: 本检查点设计保存的 ZeRO 状态
- 阶段 19 第 81 课:端到端演示往返验证保存状态

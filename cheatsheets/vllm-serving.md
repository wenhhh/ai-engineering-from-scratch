---
id: vllm-serving
title: 使用 vLLM 部署 LLM 推理服务
code: LV
subtitle: 安装、启动、容量估算、调优与排障 vLLM 0.31.0 服务；汇总常用参数、默认值、指标与典型故障。
hue: 210
sources: manuals/vllm-101
source_hash: c5e8d324d6b0c26b
---

## 推理服务架构栈
type: architecture
from: manuals/vllm-101/sections/8-1-why-vllm-runs-three-kinds-of-process.md, manuals/vllm-101/sections/8-3-how-the-block-pool-manages-kv-memory.md, manuals/vllm-101/sections/1-1-install-vllm-and-serve-your-first-model.md, manuals/vllm-101/sections/1-2-check-that-the-server-is-healthy.md

```arch
node | client | 1,1 | 客户端 | curl 或 OpenAI SDK | client
node | api | 2,1 | API 服务 | HTTP 与分词处理 | process
node | engine | 3,1 | 引擎核心 | 调度器 | process
node | gpu | 4,1 | GPU 工作进程 | 权重与前向推理 | gpu
node | kv | 3,2 | KV 块内存池 | 16 词元分块 | store
node | metrics | 2,2 | 监控指标 | /metrics 端点 | store
edge | client | api | HTTP
edge | api | engine | 请求队列
edge | engine | gpu | 单步执行
edge | engine | kv | 分配块
edge | api | metrics | 读取
```

## 单次请求调度流程
type: flow
from: manuals/vllm-101/sections/8-2-why-one-token-budget-replaces-a-prefill-phase.md

1. **词元预算**: 每个调度步长的词元总预算由 `--max-num-batched-tokens` 设定。
2. **运行中请求**: 优先为正在运行的请求分配所需词元。
3. **等待中请求**: 在预算和槽位充足时准入，并发上限受 `--max-num-seqs` 限制。
4. **显存耗尽**: 暂停部分运行中请求以释放内存，稍后重新计算恢复。

## 启动服务端
type: annotated-code
lang: bash
from: manuals/vllm-101/sections/1-1-install-vllm-and-serve-your-first-model.md, manuals/vllm-101/sections/1-2-check-that-the-server-is-healthy.md

```bash
uv venv --python 3.12 --seed                       # 创建干净的 Python 3.12 虚拟环境
source .venv/bin/activate                          # 在当前 Shell 中激活环境
uv pip install vllm==0.31.0 --torch-backend=auto   # 锁定版本安装 vLLM
vllm serve Qwen/Qwen3-0.6B --reasoning-parser qwen3 2>&1 | tee server.log  # 启动并保存日志
curl http://localhost:8000/v1/models               # 在另一个终端验证模型路由
```

## 常用任务
type: task-table
from: manuals/vllm-101/sections/1-1-install-vllm-and-serve-your-first-model.md, manuals/vllm-101/sections/1-2-check-that-the-server-is-healthy.md

| 任务 | 代码 |
|---|---|
| 安装 vLLM 0.31.0 | `uv pip install vllm==0.31.0 --torch-backend=auto` |
| 启用推理解析器启动服务 | `vllm serve Qwen/Qwen3-0.6B --reasoning-parser qwen3` |
| 检查健康状态路由 | `curl -i http://localhost:8000/health` |
| 查询已加载模型列表 | `curl http://localhost:8000/v1/models` |
| 单次请求关闭思考模式 | `"chat_template_kwargs": {"enable_thinking": false}` |

## 常用命令
type: command-table
from: manuals/vllm-101/sections/1-1-install-vllm-and-serve-your-first-model.md

| 命令 | 作用 |
|---|---|
| `vllm --version` | 打印已安装版本，确认输出为 `0.31.0` |
| `docker logs` | 读取运行服务端的容器日志 |
| `nvidia-smi --query-gpu=name,memory.total,driver_version --format=csv` | 查看 GPU 型号、显存总量与驱动版本 |

## 默认配置
type: defaults
from: manuals/vllm-101/sections/r-1-flags-and-defaults.md

| 设置项 | 默认值 | 说明 |
|---|---|---|
| `--host` | every network interface | 本地测试可显式设为 `127.0.0.1` |
| `--port` | 8000 | 服务端监听的 HTTP 端口 |
| `--gpu-memory-utilization` | 0.92 | 单实例占用的 GPU 总显存比例 |
| `--max-num-batched-tokens` | 2048 | 显存低于 70 GiB 为 2048；70 GiB 及以上为 8192 |
| `--max-num-seqs` | 256 | 显存低于 70 GiB 为 256；70 GiB 及以上为 1024 |
| `--block-size` | 16 | 单个 KV 块容纳的词元数量 |
| `--kv-cache-dtype` | `auto` | 跟随模型数据类型；`fp8` 可将每词元字节减半 |
| `-O0` 到 `-O3` | `-O2` | 编译优化与 CUDA Graph 级别 |

## 关键术语
type: concepts
from: manuals/vllm-101/sections/8-3-how-the-block-pool-manages-kv-memory.md, manuals/vllm-101/sections/8-2-why-one-token-budget-replaces-a-prefill-phase.md

- **前缀哈希**: 结合当前块与前序块的哈希值，使单个哈希即可唯一标识整段前缀。
- **抢占**: vLLM 暂停部分请求以释放其 KV 块，待空间空闲后再重新计算。

## 故障排查
type: troubleshooting
from: manuals/vllm-101/sections/7-1-troubleshoot-by-symptom.md

| 现象 | 原因 | 解决方法 |
|---|---|---|
| 启动因 KV 缓存与最大长度中止 | 按 `--max-model-len` 计算的单请求所需 KV 缓存超出剩余显存 | 将 `--max-model-len` 调小至实际最长请求长度 |
| 启动报缺失 `nvcc` 错误 | 首次启动需编译 FlashInfer，但宿主机未装 CUDA 工具链 | 安装 CUDA Toolkit 并设置 `CUDA_HOME` 后重启 |
| 开启 FP8 KV 缓存后服务崩溃 | FP8 缓存触发 FlashInfer 后端而在当前环境无法编译 | 启动时附加 `--attention-backend TRITON_ATTN` |
| 回答开头输出大段思考过程 | 运行推理模型时未配置解析器 | 添加 `--reasoning-parser qwen3` 启动服务 |
| 请求返回 HTTP 400 超出上下文上限 | 提示词词元加上 `max_tokens` 超出 `--max-model-len` | 缩短提示词或减小 `max_tokens` |
| 第二轮基准测试耗时显著变快 | 固定随机种子重复提示词命中了前缀缓存 | 重置前缀缓存或更换新的随机种子 |

## 术语表
type: glossary
from: manuals/vllm-101/sections/8-1-why-vllm-runs-three-kinds-of-process.md, manuals/vllm-101/sections/8-3-how-the-block-pool-manages-kv-memory.md, manuals/vllm-101/sections/8-2-why-one-token-budget-replaces-a-prefill-phase.md

- **API 服务**: 负责处理 HTTP 请求、执行分词并流式返回结果的进程。
- **引擎核心**: 负责运行调度器并管理 KV 缓存内存池的进程。
- **KV 块**: KV 缓存中固定包含 16 个词元的内存分配单元。
- **抢占**: 暂停正在运行的请求以回收其内存块，并在之后重新计算的操作。

## 常见问题
type: qa
from: manuals/vllm-101/sections/1-2-check-that-the-server-is-healthy.md, manuals/vllm-101/sections/1-1-install-vllm-and-serve-your-first-model.md, manuals/vllm-101/sections/8-2-why-one-token-budget-replaces-a-prefill-phase.md, manuals/vllm-101/sections/8-3-how-the-block-pool-manages-kv-memory.md

- **/health 返回 200 是否代表推理请求一定能完成？** 不能，该健康检查路由不会实际生成任何词元。
- **为什么 `finish_reason` 为 `length` 且回答内容为空？** 思考过程耗尽了全部 `max_tokens` 预算，请增大 `max_tokens` 或关闭思考模式。
- **为什么调度器总是优先处理解码（decode）？** 每个运行中请求会优先从预算中领取词元，以保证流式输出平稳连续。
- **为什么不按请求提前预留全部 KV 块？** 按需分配可避免请求尚未达到最大长度时白白占用显存。

## 实用提示
type: tips
from: manuals/vllm-101/sections/1-1-install-vllm-and-serve-your-first-model.md, manuals/vllm-101/sections/1-2-check-that-the-server-is-healthy.md, manuals/vllm-101/sections/7-1-troubleshoot-by-symptom.md

- 务必用 `tee server.log` 留存启动输出，每次重启都检查启动阶段日志。
- 通过 pip 方式安装部署时，首次启动前请先装好 CUDA 工具链。
- 使用 `/health` 检测进程存活（liveness），用真实推理请求校验就绪状态（readiness）。
- 调整任何参数开关前，先查阅故障现象对应排查章节。

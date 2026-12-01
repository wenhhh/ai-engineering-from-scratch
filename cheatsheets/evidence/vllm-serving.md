# Evidence: cheatsheets/vllm-serving.md

缩写: A = manuals/vllm-101/sections/1-1-install-vllm-and-serve-your-first-model.md, B = manuals/vllm-101/sections/1-2-check-that-the-server-is-healthy.md, C = manuals/vllm-101/sections/8-1-why-vllm-runs-three-kinds-of-process.md, D = manuals/vllm-101/sections/8-2-why-one-token-budget-replaces-a-prefill-phase.md, E = manuals/vllm-101/sections/8-3-how-the-block-pool-manages-kv-memory.md, F = manuals/vllm-101/sections/7-1-troubleshoot-by-symptom.md, G = manuals/vllm-101/sections/r-1-flags-and-defaults.md

## 推理服务架构栈 (architecture, 6 nodes, 5 edges)
- 客户端通过 curl 向对话路由发起请求: A:108
- API 服务负责 HTTP 与分词: C:11
- 引擎核心运行调度器: C:12
- GPU 工作进程负责权重与前向推理: C:13
- KV 块内存池采用 16 词元分块: E:9
- `/metrics` 监控指标端点: B:52
- 边 client 至 api 走 HTTP: A:108
- 边 api 至 engine 传递请求: C:5
- 边 engine 至 gpu 单步执行: D:11
- 边 engine 至 kv 分配内存块: E:15
- 边 api 至 metrics 读取指标: B:52

## 单次请求调度流程 (flow, 4 steps)
1. 由 `--max-num-batched-tokens` 设定预算: D:9
2. 运行中请求优先获取词元: D:11
3. 等待中请求按 `--max-num-seqs` 上限准入: D:12
4. 显存不足时暂停请求并稍后重算: D:30

## 启动服务端 (annotated-code, 5 lines)
- `uv venv --python 3.12 --seed`: A:32
- `source .venv/bin/activate`: A:33
- `uv pip install vllm==0.31.0 --torch-backend=auto`: A:34
- 带 `--reasoning-parser qwen3` 与 `tee` 的 `vllm serve` 命令: A:63
- 请求 `/v1/models` 路由: B:31

## 常用任务 (task-table, 5 rows)
- 安装 vLLM 0.31.0: A:34
- 带推理解析器启动: A:63
- 健康检查 `curl -i`: B:10
- 查询模型列表 curl 命令: B:31
- 关闭思考的 JSON 字段: A:110

## 常用命令 (command-table, 3 rows)
- `vllm --version` 版本确认: A:54
- `docker logs` 容器日志: A:52
- `nvidia-smi` 查询字段: A:12

## 默认配置 (defaults, 8 rows)
- `--host` 监听全部网卡接口: G:13
- `--port` 默认 8000: G:14
- `--gpu-memory-utilization` 默认 0.92: G:26
- `--max-num-batched-tokens` 默认 2048，70 GiB 起为 8192: G:37
- `--max-num-seqs` 默认 256，70 GiB 起为 1024: G:38
- `--block-size` 默认 16: G:29
- `--kv-cache-dtype` 默认 `auto`: G:30
- `-O0` 至 `-O3` 默认 `-O2`: G:57

## 关键术语 (concepts, 2 bullets)
- 前缀哈希链式定义: E:15
- 通过重算实现抢占释放: D:30

## 故障排查 (troubleshooting, 6 rows)
- KV 缓存与最大长度报错时调整 `--max-model-len`: F:39, 41
- 缺失 `nvcc` 时安装工具包并设置 `CUDA_HOME`: F:57, 59
- FP8 KV 缓存崩溃时追加 `--attention-backend TRITON_ATTN`: F:51, 53
- 出现长思考块时补充 `--reasoning-parser qwen3`: F:153, 155
- HTTP 400 超出上下文时缩短提示词或预算: F:101, 103
- 第二次基准更快时重置前缀缓存并换种子: F:179, 181

## 术语表 (glossary, 4 terms)
- API 服务进程职责: C:11
- 引擎核心进程职责: C:12
- KV 块单位定义: E:9
- 抢占机制定义: D:30

## 常见问题 (qa, 4 bullets)
- `/health` 不会实际生成词元: B:26
- `finish_reason` 为 length 导致空回答: A:115
- 运行中请求优先占用步长预算: D:11
- 不为单请求提前锁定未达长度的块: E:11

## 实用提示 (tips, 4 bullets)
- 用 `tee server.log` 记录并检查启动日志: A:68
- pip 路径安装前先配好 CUDA 工具包: A:56
- 健康路由检查存活性: B:26
- 调参前先看故障现象排查节: F:3

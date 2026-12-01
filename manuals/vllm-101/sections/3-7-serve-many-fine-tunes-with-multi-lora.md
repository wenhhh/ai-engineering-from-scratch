# 用 Multi-LoRA 部署多个微调模型

> 一个基础模型可以同时服务多个 LoRA 适配器，额外开销取决于并发适配器数量与最大秩（rank）。

你手头有基于同一个基础模型微调出来的多个版本。学完本节后，你将能够通过单个基础模型按请求动态切换并服务不同的 LoRA 适配器。

## 启用 LoRA 启动服务器 {#s-serve-many-fine-tunes-with-multi-lora-start-the-server-with-lora-on}

LoRA 适配器是叠加在基础模型之上的一小组额外权重。服务器只在显存中保留一份基础模型，再根据每条请求的指定套用对应的适配器；针对不同适配器的请求甚至可以混在同一个批处理中一起运行。

```bash
vllm serve Qwen/Qwen3-8B \
  --enable-lora \
  --lora-modules support=/adapters/support legal=/adapters/legal \
  --max-loras 4 --max-lora-rank 64
```

每个路径都指向大多数训练框架导出的 PEFT 格式目录，里面通常包含 `adapter_config.json` 与 `adapter_model.safetensors`（vLLM 也支持 `adapter_model.bin`）。路径也可以直接填 Hugging Face 仓库名。

客户端在请求的 `model` 字段中指定适配器名称即可调用：

```bash
curl http://localhost:8000/v1/chat/completions -H "Content-Type: application/json" \
  -d '{"model": "support", "messages": [{"role": "user", "content": "Reset my password"}]}'
```

`/v1/models` 会把基础模型连同各个适配器一并列出。

2026-10-23，我们在 L4 节点的第二张共享 GPU 上实测了这套配置，使用 `Qwen/Qwen3-0.6B` 搭配两个公开的 rank 8 与 rank 64 适配器：`/v1/models` 正确列出了基础模型、`support` 与 `legal`，发往每个适配器的对话请求均返回 HTTP 200。

## 合理设置三个上限 {#s-serve-many-fine-tunes-with-multi-lora-size-the-three-limits}

| 标志 | 默认值 | 限制对象 |
|---|---|---|
| `--max-loras` | 1 | 单个批处理中允许同时在 GPU 上运行的适配器数量 |
| `--max-lora-rank` | 16 | 服务器接受的最大适配器秩（rank） |
| `--max-cpu-loras` | 未设置 | 常驻在 CPU 内存中待加载的适配器数量 |

对于挂载了多个适配器的服务而言，每批默认只允许 1 个适配器显然太低了：发往第二个适配器的请求必须等到第一批结束才能进场。请把 `--max-loras` 调高到同一时刻真正活跃的适配器数量。

将 `--max-lora-rank` 设为所有适配器中的实际最大秩即可，不要盲目设大。vLLM 官方文档明确不建议随手设为 256 之类的超大默认值，因为服务器会按最大秩预留显存。

## 在服务器运行期间动态加载适配器 {#s-serve-many-fine-tunes-with-multi-lora-load-adapters-while-the-server-runs}

若希望不停机增删适配器，启动时加上 `VLLM_ALLOW_RUNTIME_LORA_UPDATING=True`。之后即可向 `/v1/load_lora_adapter` POST 名称和路径来加载，向 `/v1/unload_lora_adapter` POST 请求来卸载。注意，只有当你完全信任所有调用方时才可开启此选项，因为该接口会直接从调用方传入的路径读取文件。

## 了解 LoRA 对其他子系统的影响 {#s-serve-many-fine-tunes-with-multi-lora-know-what-lora-changes-elsewhere}

- **前缀缓存。** 适配器名称会参与每个显存块的键计算。哪怕提示词完全相同，两个不同适配器之间也绝不会共享缓存块。
- **CUDA graphs。** vLLM 会为带有适配器的批处理单独捕获 CUDA graph。适配器数量越多、批大小档位越多，启动耗时和显存占用就会越高。
- **命名冲突。** 从 0.31 版本起，适配器的名称不能与主服务模型（served model）同名。

本项未在我们的硬件上实测：我们尚未在 L4 或 GB10 上测量过适配器数量或秩大小带来的具体性能开销。

```takeaways
- 一个基础模型可服务多个适配器，每条请求按名称按需选用。
- 将 --max-loras 设为活跃适配器数，并将 --max-lora-rank 设为实际最大秩。
- 不同适配器之间绝不会共享前缀缓存块。
```

Sources: vLLM v0.31.0 源码 (vllm/config/lora.py, vllm/lora/lora_model.py, vllm/lora/peft_helper.py, vllm/lora/utils.py, vllm/v1/core/kv_cache_utils.py), vLLM v0.31.0 官方文档 (docs/features/lora.md), v0.31.0 发布说明, capture/gpu/out-l4/livecheck-2026-10-23.txt.

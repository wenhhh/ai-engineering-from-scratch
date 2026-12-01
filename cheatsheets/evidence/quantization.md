# Evidence: cheatsheets/quantization.md

缩写: Q = phases/10-llms-from-scratch/11-quantization, T = phases/17-infrastructure-and-production/07-tensorrt-llm-blackwell, P = phases/17-infrastructure-and-production/09-production-quantization, L = phases/11-llm-engineering/08-fine-tuning-lora.

## 生产量化格式横向对比 (comparison)
- GGUF Q4_K_M、GPTQ、AWQ、FP8 位宽分别为 4-5、4-8、4、8: P/docs/en.md:29-32
- 适用场景对比（CPU/端侧/笔记本、多 LoRA、机房 GPU、Hopper/Ada/Blackwell）: P/docs/en.md:29-32
- 支持引擎（llama.cpp、Ollama、vLLM、TGI、Marlin-AWQ、TRT-LLM、SGLang）: P/docs/en.md:29-32
- 7B 吞吐 ~93 tok/s GGUF、~712 tok/s GPTQ、~741 tok/s AWQ、FP8 未提供数字: P/docs/en.md:40, 44, 50, 56
- 算子核加速 Marlin 2.6x、Marlin-AWQ 10.9x、Hopper Tensor Core 原生 FP8: P/docs/en.md:44, 50, 56
- 精度表现对比（4-5 位近 BF16、校准、INT4 最佳 Pass@1、近无损）: P/docs/en.md:38, 44, 50, 56

## 各格式选用时机 (tips)
- CPU/端侧选 GGUF Q4_K_M: P/docs/en.md:92
- 日常对话无 LoRA 选 AWQ: P/docs/en.md:93
- 多 LoRA 选带 Marlin 的 GPTQ: P/docs/en.md:94
- 推理负载选 FP8: P/docs/en.md:95
- Blackwell 机房选 NVFP4 + FP8 KV: P/docs/en.md:96
- 单张消费级 GPU 微调选 NF4 基座 QLoRA: L/docs/en.md:122,130
- 1,000 条样本评测对比各候选格式: P/docs/en.md:97

## 数值位布局 (concepts)
- FP32 1 符号、8 指数、23 尾数及累加器用途: Q/docs/en.md:36, 45
- BF16 1 符号、8 指数、7 尾数且与 FP32 范围一致: Q/docs/en.md:38, 49
- FP16 1 符号、5 指数、10 尾数，最大值约 65,504: Q/docs/en.md:37, 47
- FP8 E4M3 1 符号、4 指数、3 尾数: Q/docs/en.md:39, 51
- FP8 E5M2 1 符号、5 指数、2 尾数: Q/docs/en.md:40, 51
- INT8 256 档（-128 到 127）及缩放因子: Q/docs/en.md:41, 53
- INT4 16 档需 GPTQ 或 AWQ: Q/docs/en.md:42, 55
- NVFP4 每块共享缩放因子: T/docs/en.md:31

## 量化与反量化代码 (annotated-code)
- quantize_symmetric 函数体: Q/code/main.py:82-90
- dequantize_symmetric 函数: Q/code/main.py:93-94
- zero_point 计算行: Q/code/main.py:127
- 最大误差不超过 scale / 2: Q/docs/en.md:104

## Llama 3 70B 实测数据对比 (comparison)
- 体积 140GB、70GB、35GB、35GB: Q/docs/en.md:202-205
- 困惑度 3.12、3.14、4.32、4.18: Q/docs/en.md:202-205
- MMLU 79.5%、79.3%、77.8%、78.1%: Q/docs/en.md:202-205
- A100 吞吐 38、55、72、75: Q/docs/en.md:202-205

## PTQ 与 QAT 对比 (comparison)
- 成本：数分钟到数小时对比完整训练: Q/docs/en.md:150
- INT8 质量：低于 0.1% 损失对比极佳: Q/docs/en.md:151
- INT4 质量：1-3% 损失对比低于 1%: Q/docs/en.md:152
- INT2 质量：较差对比部分任务可用: Q/docs/en.md:153
- 校准数据：128-1024 条样本对比完整训练集: Q/docs/en.md:154

## 量化敏感度（从低到高） (flow)
- 1 模型权重: Q/docs/en.md:114, 126
- 2 中间激活值: Q/docs/en.md:116, 127
- 3 KV 缓存: Q/docs/en.md:118, 128
- 4 注意力 logits 需保持 FP16: Q/docs/en.md:120, 129

## HBM 显存预算：70B AWQ 部署 (architecture)
- 权重约 35 GB: P/docs/en.md:77
- 128 x 2k 下 KV 缓存约 20 GB: P/docs/en.md:78
- 激活显存约 5 GB: P/docs/en.md:79
- 总计约 60 GB 可装入 H100 80GB: P/docs/en.md:80

## 量化与部署命令 (task-table)
- convert_hf_to_gguf.py --outtype f16 --outfile: Q/docs/en.md:828
- llama-quantize Q4_K_M: Q/docs/en.md:829
- llama-server -m -c 4096 -ngl 99: Q/docs/en.md:830
- GPTQConfig(bits=4, group_size=128): Q/docs/en.md:783
- model.quantize(calibration_texts[:128], batch_size=1): Q/docs/en.md:786
- AWQModifier(duo_scaling="both"): Q/docs/en.md:804
- QuantizationModifier(... W4A16_ASYM ...): Q/docs/en.md:805
- vllm serve --max-model-len 8192: Q/docs/en.md:839

## 4 位 QLoRA 基座配置 (annotated-code)
- BitsAndBytesConfig 参数字段: L/docs/en.md:458-463
- from_pretrained 传入 quantization_config 与 device_map: L/docs/en.md:465-469
- get_peft_model: L/docs/en.md:471
- 适配器以 fp16 训练、NF4 分位数与 fp8 双重量化: L/docs/en.md:474, 134, 136

## 故障排查 (troubleshooting)
- Pass@1 掉分源于通用网页校准，改用域内数据: P/docs/en.md:69-71
- KV 缓存仍占 FP16/FP8 空间，需整体预算显存: P/docs/en.md:75, 82
- AWQ INT4 在 MATH 掉 3-5 分，改用 FP8 或 BF16: P/docs/en.md:88
- ~93 tok/s 源于引擎不匹配: P/docs/en.md:40, P/code/main.py:103
- FP4 KV 导致注意力崩塌，保留 FP8: T/docs/en.md:29
- 朴素 INT4 破坏模型，改用校准后的 GPTQ/AWQ: Q/docs/en.md:25, 144
- 困惑度增量 > 2.0 说明配置异常: Q/docs/en.md:192
- NVFP4 暂不支持 LoRA，vLLM 中改用 GPTQ-Int4: P/docs/en.md:46, 63

## 常见问题 (qa)
- 困惑度增量 < 0.5 为优秀: Q/docs/en.md:192
- GPTQ 典型校准样本数为 128 条: Q/docs/en.md:159
- Blackwell 典型配置: T/docs/en.md:35-38
- AWQ 与 GPTQ 占用相同，依 LoRA 支持选型: P/code/main.py:100
- 70B GGUF Q4_K_M 约 40GB，在 64GB M3 Max 上跑 10-15 tokens/s: Q/docs/en.md:218

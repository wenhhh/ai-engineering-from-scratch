# Evidence: cheatsheets/gpt-from-scratch-training.md

缩写: L35 = phases/19-capstone-projects/35-gpt-model-assembly, L36 = phases/19-capstone-projects/36-training-loop-eval, L37 = phases/19-capstone-projects/37-loading-pretrained-weights, L44 = phases/19-capstone-projects/44-cosine-lr-warmup, L13 = phases/10-llms-from-scratch/13-building-complete-llm-pipeline. d = docs/en.md, c = code/main.py.

## 运行课程示例 (command-table, 7)
- 第 35 课 python3 code/main.py 统计 124M 参数与极小配置生成: L35/d:89, 92, 94
- 第 36 课 python3 code/main.py 输出 outputs/losses.jsonl: L36/d:87, 90
- 第 37 课 python3 code/main.py 生成 outputs/gpt2-stub.safetensors: L37/d:107, 112
- 第 44 课 python3 code/main.py 跑 20 步输出 lr、梯度范数与文本图: L44/d:73, 78
- python code/main.py plan: L13/d:220
- python code/main.py run 生成 manifest.out.yaml: L13/d:221
- python code/main.py gate 输出 SHIP 或 HOLD: L13/d:222, 227
- build_param_groups(model, weight_decay) 返回两组 AdamW 参数列表: phases/19-capstone-projects/36-training-loop-eval/docs/en.md:79, 126

## GPTConfig 默认配置（124M） (defaults, 8)
- vocab_size 50257: L35/c:26
- context_length 1024: L35/c:27
- d_model 768: L35/c:28
- num_heads 12 与整除检查: L35/c:29, L35/c:53-54
- num_layers 12 与 TransformerBlock 列表: L35/c:30, 132
- mlp_expansion 4，隐藏宽度为 mlp_expansion * d_model: L35/c:31, 97
- dropout 0.1，极小演示设为 0.0: L35/c:32, 267
- weight_tying True，lm_head 共享 tok_embed: L35/c:34, 136-137

## GPTModel 前向传播 (architecture, 7 nodes, 8 edges)
- Token ids 形状 B, T: L35/d:29
- tok_embed (50257, 768): L35/c:129, L35/d:30
- pos_embed (1024, 768) 可学习，位置 0 到 T-1: L35/c:130, L35/d:31-32, 51
- 相加后经 embed_dropout: L35/c:131, 167
- 12 个 pre-LN TransformerBlock: L35/c:108, 132
- final_ln LayerNorm: L35/c:133, 170
- lm_head logits B, T, 50257 并绑定 tok_embed: L35/c:134-137, L35/d:39-40

## 构建、计数与采样 (annotated-code, 8 lines)
- ref_model = GPTModel(GPTConfig()): L35/c:232-233
- count_parameters 统计唯一参数、绑定只计一次: L35/c:175-180
- GPTConfig(weight_tying=False) 增加 vocab_size * d_model: L35/c:243-247
- self.lm_head.weight = self.tok_embed.weight: L35/c:137
- generate(tiny_model, prompt, max_new_tokens=12, temperature=0.8, top_k=20, seed=42): L35/c:274-281
- temperature 必须大于 0: L35/c:205-206
- top_k_filter 将其余位置置为 -inf: L35/c:183-189, 219
- window = tokens[:, -model.cfg.context_length:]: L35/c:216

## 单次训练步流程 (flow, 7)
1. make_batches 将目标右移一位: L36/c:187, 202-205
2. cosine_with_warmup 设置 group["lr"]: L36/c:336-338
3. calc_loss_batch 展平为 (batch * seq, vocab): L36/c:215-219, L36/d:49
4. loss.backward 后 clip_grad_norm_ max_norm=1.0: L36/c:343-344, L36/c:47, L36/d:101
5. optimizer.step 使用 betas=(0.9, 0.95): L36/c:325, 345
6. 将 step、train_loss、lr 追加到 losses.jsonl: L36/c:347, 363-364
7. 每隔 eval_every 调用 evaluate_model 与 generate_and_print_sample: L36/c:349-360

## 训练循环核心代码 (annotated-code, 13 lines)
- AdamW 搭配 build_param_groups、lr=cfg.max_lr、betas: L36/c:322-326
- 循环调用 cosine_with_warmup 更新 param_groups: L36/c:335-338
- next(train_loader)、zero_grad、calc_loss_batch、backward、clip、step: L36/c:340-345

## 调度公式与规模数字 (concepts, 8)
- 预热公式 lr_max * step / warmup_steps: L44/d:43
- 余弦公式: L44/d:47
- 超过 total_steps 后保持在 lr_min: L44/d:53
- 预热典型占比 1-3%: L44/d:100
- lr_min 取 lr_max 的 10%: L44/d:101
- 权重绑定省下 50257 乘 768 = 3800 万参数: L35/d:47, 120
- 残差初始化缩放 1 / sqrt(2 * num_layers): L35/d:105
- 预训练 FLOPs 为 6 x params x tokens: L13/d:143

## GPT-2 与本地模型参数名映射 (comparison, 8)
- wte.weight 到 tok_embed.weight: L37/d:47, 72, L37/c:185
- wpe.weight 到 pos_embed.weight: L37/d:48, 73, L37/c:186
- h.N.ln_1.weight 到 blocks.N.ln1.scale: L37/d:49, 74
- h.N.attn.c_attn.weight 到 blocks.N.attn.qkv.weight: L37/d:51, 76
- h.N.attn.c_proj.weight 到 blocks.N.attn.out_proj.weight: L37/d:53, 78
- h.N.mlp.c_fc.weight 到 blocks.N.mlp.fc1.weight: L37/d:57, 82
- h.N.mlp.c_proj.weight 到 blocks.N.mlp.fc2.weight: L37/d:59, 84
- ln_f.weight 与 ln_f.bias 到 final_ln.scale 与 final_ln.shift: L37/d:61-62, 86-87
- 转置 c_attn、c_proj、c_fc: L37/d:64, L37/c:179

## 加载 safetensors 权重 (annotated-code, 6 lines)
- make_stub_safetensors(STUB_PATH, cfg, seed=42): L37/c:360
- model = GPTModel(cfg): L37/c:364
- load_safetensors(model, STUB_PATH, verbose=False): L37/c:372
- report.summary 字段 loaded、missing、unexpected、shape_mismatch: L37/c:165-171, 373
- report.ok 无 missing 与 shape_mismatch: L37/c:173-174, 374
- lm_head data_ptr 等于 tok_embed data_ptr: L37/c:388

## 故障排查 (troubleshooting, 6)
- 未错位导致损失近零且不学习: L36/d:49, 125
- LayerNorm 缩放衰减致归零: L36/d:53
- 异常批次引发大梯度，step 前 clip_grad_norm_: L36/d:101
- 加载前后样本一致说明映射全未命中，查 LoadReport: L37/d:137, L37/d:129
- shape_mismatch 时拒绝赋值: L37/d:152, L37/c:243-260
- 后期学习率差一步错位，单函数按 step 计算并测边界: L44/d:23, 49

## 流水线评测门控默认值 (defaults, 8)
- mmlu 65.0, op >=: L13/c:37
- humaneval 40.0, op >=: L13/c:38
- truthfulqa 50.0, op >=: L13/c:39
- safety_refusal_rate 0.05, op <=: L13/c:40
- kl_from_reference 25.0, op <=: L13/c:41
- cost_total_usd 50000.0, op <=: L13/c:42
- budget_usd 50000.0 超支中止: L13/c:65, 151-160
- seed 42: L13/c:60

## 问答 (qa, 4)
- conv1d 布局与 nn.Linear 需转置: L37/d:64, 153
- 损失是标量，样本暴露坍缩到单一 Token: L36/d:21, 65
- 评估批次切片一次以保证可比性: L36/d:105, 128
- 从检查点读取 global_step: L44/d:89

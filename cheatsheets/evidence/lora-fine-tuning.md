# Evidence: cheatsheets/lora-fine-tuning.md

缩写: L08 = phases/11-llm-engineering/08-fine-tuning-lora, ADV = L08/outputs/prompt-lora-advisor.md, SKILL = L08/outputs/skill-fine-tuning-guide.md, SFT = phases/10-llms-from-scratch/06-instruction-tuning-sft, C38 = phases/19-capstone-projects/38-classifier-finetuning, C39 = phases/19-capstone-projects/39-instruction-tuning-sft

## 常用任务 (task-table, 8)
- get_peft_model(model, lora_config): L08/docs/en.md:449
- model.print_trainable_parameters(): L08/docs/en.md:450
- BitsAndBytesConfig(load_in_4bit=True, bnb_4bit_quant_type="nf4"): L08/docs/en.md:458-460
- count_parameters(model): L08/docs/en.md:297-306; L08/code/lora.py:55
- model.save_pretrained("./lora-adapter"): L08/docs/en.md:504
- merge_lora_weights(model): L08/docs/en.md:312, 417
- F.cross_entropy(..., ignore_index=ignore_index): C39/code/main.py:439-443
- freeze_body(model): C38/code/main.py:173-179; C38/docs/en.md:122

## 单层中的 LoRA 路径 (architecture, 8 nodes)
- 输入 x: L08/docs/en.md:63
- 合并并相加后输出 y: L08/docs/en.md:68
- 冻结 W、A、B 汇入加法节点: L08/docs/en.md:63-67
- W 形状为 out x in: L08/docs/en.md:44
- A 形状 r x in，高斯初始化: L08/docs/en.md:52, 75
- B 形状 out x r，零初始化: L08/docs/en.md:52, 75
- 缩放系数 alpha / r: L08/docs/en.md:79-82
- 相加 Wx + 缩放后 BAx: L08/docs/en.md:82
- 合并权重 W' = W + (alpha/r) BA: L08/docs/en.md:186

## 从零实现 LoRA (annotated-code, 13 lines)
- LoRALayer, __init__, scaling, A, B, forward: L08/docs/en.md:236-247; L08/code/lora.py:6-17
- LinearWithLoRA 冻结循环与 forward: L08/docs/en.md:255-267; L08/code/lora.py:20-29
- 注释“BA 初始为零”: L08/docs/en.md:250. “冻结原权重 W”: L08/docs/en.md:270
- LinearWithLoRA 的 __init__ 主体浓缩为一行注释 (L08/docs/en.md:256-261)

## 使用 PEFT 进行 QLoRA 微调 (annotated-code, 11 lines)
- BitsAndBytesConfig 4 个字段: L08/docs/en.md:458-463
- from_pretrained 传入 quantization_config 与 device_map="auto": L08/docs/en.md:465-469 (模型名以 <model> 占位)
- LoraConfig 设置 task_type, r=16, lora_alpha=32, lora_dropout=0.05, target_modules: L08/docs/en.md:441-447
- get_peft_model: L08/docs/en.md:449, 471
- save_pretrained 仅占 10-100MB: L08/docs/en.md:504, 507
- 二次量化含义: L08/docs/en.md:136. query 与 value 投影: L08/docs/en.md:103

## 单步 SFT 训练流程 (flow, 7)
1. 模板 <INST> ... <RESP> ...: C39/docs/en.md:22-25
2. INST_ID 256, RESP_ID 257, PAD_ID 258: C39/docs/en.md:67-69; C39/code/main.py:40-42
3. sft_collate 填充至批内最长: C39/docs/en.md:74, 133; C39/code/main.py:397-410
4. 指令、填充与边界位置设为 -100: C39/docs/en.md:75-78; C39/code/main.py:414-420
5. 模型输入完整序列: C39/docs/en.md:46
6. shifted_loss，i 预测 i+1，ignore_index=-100: C39/docs/en.md:40, 89; C39/code/main.py:432-443
7. Adam 更新，每五个 epoch 测一次精确匹配: C39/docs/en.md:103, 105

## 核心公式 (concepts, 6)
- y = Wx + BAx, W 冻结: L08/docs/en.md:46-49
- 缩放更新: L08/docs/en.md:82
- 训练 2 · r · d 而非 d^2: L08/docs/en.md:14
- 4096x4096 取 r=16 仅训 131,072 / 16,777,216 (0.78%): L08/docs/en.md:54-57
- 合并 W' = W + (alpha/r) · BA 零推理开销: L08/docs/en.md:186
- 8B fp16 约需 56GB: L08/docs/en.md:22

## 默认值 (8)
- r 16: SKILL:51
- lora_alpha 32, 2 x rank, alpha = rank 保守: SKILL:51; ADV:35-36; L08/docs/en.md:444
- lora_dropout 0.05, 低于 5K 用 0.1: SKILL:54; ADV:56-57
- target_modules q_proj, v_proj: ADV:40, 43
- QLoRA lr 2e-4: SKILL:53; ADV:46
- LoRA fp16 lr 5e-5: SKILL:53
- 全量 SFT lr 2e-5, 低 15 倍: SFT/docs/en.md:125, 132
- epochs 1-3: SKILL:55

## 故障排查 (7)
- NaN 损失与 pad token: SKILL:63
- 损失不降试 2e-4: SKILL:88
- 过拟合修复: SKILL:95
- 秩过低或目标模块不当: SKILL:96-97
- 通用能力下降，1e-5 至 5e-5、1-3 轮: SFT/docs/en.md:138, 142, 144
- 未掩蔽导致复述指令: C39/docs/en.md:142; 修复 C39/docs/en.md:75-77
- OOM 用分页优化器 paged_adamw_8bit: L08/docs/en.md:138, 493

## 缩写词表 (8)
- LoRA: L08/docs/en.md:531
- QLoRA: L08/docs/en.md:532
- NF4 分位数 16 级量化: L08/docs/en.md:134, 535
- PEFT: L08/docs/en.md:171
- TRL: L08/docs/en.md:172
- SFT: SFT/docs/en.md:589
- ChatML: SFT/docs/en.md:82-90
- 二次量化至 fp8: L08/docs/en.md:136

## 常见问题 (5)
- B 初始为零: L08/docs/en.md:75, 250
- alpha 缩放更新: L08/docs/en.md:85
- 合并还是分离: L08/docs/en.md:184-188
- 掩蔽指令部分: C39/docs/en.md:142
- 何时不微调: L08/docs/en.md:198-204; SKILL:34-36

## 实用建议 (5)
- 先提示词、再 RAG、后微调: L08/docs/en.md:198-204
- 每 100 步按验证损失选最佳检查点: SKILL:56-57
- 200+ 样本上对比提示词与 LoRA: SKILL:70-72
- 800 条样本仅训分类头: C38/docs/en.md:131
- 原始文本损失上升超 10-15%: SFT/docs/en.md:477

## 方法选型 (command-table, 5)
- 全量微调 ~56GB，显存 >= 2x 模型体积: L08/docs/en.md:128; ADV:22
- fp16 基座 LoRA ~18GB，显存 >= 模型体积: L08/docs/en.md:129; ADV:23
- 4-bit QLoRA ~6GB，显存 >= 模型体积 / 4: L08/docs/en.md:130; ADV:24
- r=16 多领域、指令遵循、对话: ADV:30
- r=32 代码生成、复杂推理、数学: ADV:31

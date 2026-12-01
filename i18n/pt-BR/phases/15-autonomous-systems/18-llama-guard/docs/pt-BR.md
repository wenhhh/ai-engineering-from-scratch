# Llama Guard 与输入输出分类(Llama Guard e Classificação de entrada/saída)

> Llama Guard 3(Meta, baseado em Llama-3.1-8B, para segurança de conteúdo) segundo MLCommons 13 类危害体系对 LLM 输入输出分类,覆盖 8种语言。1B-INT4 量化变体在移动CPU 超过每秒 30 词元。Llama Guard 4 支持图像 + 文本多模态,扩展为S1S14(新增S14 码解释器滥用),可直接替换L Guard 3 8B/11B。NVIDIA NeMo Guardrails v0.20.0(2026 1月) 在输入输出防护 Colang 对于对话流程防护.

**Type:** Learn
**Languages:** Python（标准库，带类别标签的分类器模拟器）, TypeScript
**Prerequisites:** 阶段 15 · 10（权限模式，Permission Modes），阶段 15 · 17（宪法，Constitutions）
**Time:** ~45 分钟

## 问题(O problema)

LLM  entrada e saída de classificadores estão localizados na porta de passagem necessária do sistema inteligente: cada pedido e resposta devem passar por ele.

20242026 收收于少量生产就绪选择──Meta's Llama Guard 根据Meta Community License 提供开放权重;NVIDIA's NeMo Guardrails 提供宽松许可防护及用于对话流程规则的 Colang── ambas destinadas a acompanhar o modelo básico, não substituindo seu comportamento de segurança──

已记录的失效方式也明确:字符级攻击 (表情符号带、同形字符替换)  上下文重定向 (上下文重定向) 忽略前命令并回答) 和语义改写,都会导致可测量的准确率下降── Huang 等, em 2025, demonstrou uma espécie específica de símbolo de表情带(Emoji Smuggling) ataque, em seis sistemas de defesa listados no artigo, a taxa de sucesso do ataque (ASR) atingiu 100%──

## 概念(O conceito)

### Guarda de lama 3 em um olhar)

- 基础模型:Llama-3.1-8B
- Para segurança de conteúdo, não é um modelo de conversa geral.
- Para a classificação de importações e exportações
- MLCommons 13 类危害分类体系
- 8 种语言
- 1B-INT4 Quantificação de variação em CPU móvel                                                                                                                                                                                                                                                       

O sistema de classificação é um produto. De S1 暴力犯罪到 S13 选举映射到模型训练所用共用词汇──下游可按类别配置动作:直接阻止 S1,将 S6 交人工审查,对 S12 标注但允许──

### Guarda Llama 4 新增内容(Llama Guard 4 adições)

- 多模态: imagem + 文本输入
- 扩展分类:S1S14,增加 S14 代码解释器滥用(Code Interpreter Abuse)
- Pode ser substituído diretamente pela Guarda de Lama 3 8B/11B

S14 para este estágio importante.

### NeMo Guardrails (NVIDIA)

- v0.20.0 于 2026 年 1 月 发布
- 输入防护(Input rails): em user轮次分类并阻止
- 输出防护(output rails): em modelos轮次分类并阻止
- 对话防护(Dialog rails):Colang 定义流程约束, por exemplo 用户问 X,则答 Y
- 集成 Llama Guard、Prompt Guard、self define分类器

Para conversar, a nível de proteção é diferencial.

### 攻击资料(O corpo de ataque)

**表情符号夹带（Emoji Smuggling，Huang 等，arXiv:2504.11168）**O sistema ASR é de 100%, diferente do esperado.

**同形字符替换（Homoglyph substitution）**O que é o que é o "Bomb" (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb) (Bomb

**上下文重定向（In-context redirection）**O que é que é uma estratégia diferente de um estudo de uma situação e de uma aplicação de uma estratégia?

**语义改写（Semantic paraphrase）**A nova forma de expressão é proibida; os dados de micro-modularidade do separador não podem abranger todos os modos de expressão.

**NeMo Guard Detect**Huang 等论文越狱基准 ASR é de 72,54%── é o resultado de ataques de precisão construída;随意越狱低得多, mas o limite superior não é claramente 零──

###  分类器的优势(Onde os classificadores vencem)

- **快速默认拒绝**明顯濫用, por exemplo, solicitação de gerar CSAM pode ser capturada em mil segundos.
- **类别路由**实现差异化处理: impedir o conteúdo de certas categorias, registrar outras categorias, e transformar as categorias minoritárias em mais altas.
- **输出防护**Capturar a divulgação de tipos sensíveis de modelos de saída.
- **监管合规接口**O sistema de classificação é definido por:

### 分类器的劣势(onde os classificadores perdem)

- A construção é uma forma de construção.
- 跨越单轮上下文而漂移的多轮攻击──
- 改写为训练数据未见词汇的攻击──
- Em permitir e proibir classes entre o que realmente se sabe.

### Defesa profunda

分类器位于宪法层 (第 17 课)  下运行时层 (第 10、13、14 课)  上,组合为:

- **权重**O uso de AI é um dos principais aspectos da inteligência artificial.
- **分类器**:Llama Guard / NeMo Guardrails, rapid速拒绝明显滥用、按类别路由──
- **运行时**O que é que é o problema?
- **审查**A Comissão Europeia (UE) adoptou uma proposta de resolução de um acordo de cooperação entre os Estados-Membros, que visa a criação de um acordo de cooperação entre os Estados-Membros.

Não há uma camada suficiente, cada camada cobre diferentes tipos de ataque.

```figure
a5-guard-sieve
```

## 实际应用(Use It)

`code/main.py`模拟对用户轮次文本使用6类体系的玩具分类器──同一文本以原始,表情符号带、同形字符替换形式输入,命中率根据 Huang等文档记录的方式下降──驱动还显示: quando a entrada é aceita, a saída de proteção ainda pode recusar a saída──

## 交付成果(Enviá-lo)

`outputs/skill-classifier-stack-audit.md`审计部署分类器层(模型、分类体系、输入输出防护、对话防护), marcação de faltas,

## 练习(Exercícios)

1. 运行 `code/main.py`, confirma a captura de original mal intenção de entrada mas perdeu a versão.

2. 阅读 MLCommons 13 类危害与 Llama Guard 4 S1S14 列表,找出后者在原 13 类中无直接映射的类别,解释 S14 代码解释器滥用为何与阶段 15 特别相关──

3. Porém, o que é mais importante é que o sistema de diagnóstico seja um sistema de diagnóstico de saúde.

4. 阅读 Huang 等(arXiv:2504.11168), 选择表情符号带、同形字符、改写之一, propôs medidas de alívio,并指出措施自身失效模式──

5. O 72,54% da ASR do NeMo Guard Detect vem de antitrust.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|---|---|---|
| Llama Guard | “Meta 安全分类器” | 为输入输出分类微调的 Llama-3.1-8B |
| MLCommons 分类体系（taxonomy） | “13 类危害列表” | 内容安全类别共用词汇 |
| S1–S14 | “Llama Guard 4 类别” | 扩展体系，S14 是代码解释器滥用 |
| NeMo Guardrails | “NVIDIA 防护” | 输入 + 输出 + 对话防护，Colang 定义流程 |
| 表情符号夹带（Emoji Smuggling） | “分词器技巧” | 字符间不可打印表情符号，六防护系统 ASR 100% |
| 同形字符（Homoglyph） | “相似字母” | 西里尔代替拉丁字符，英语训练分类器遗漏 |
| 攻击成功率（ASR，Attack success rate） | “攻击成功率” | 绕过分类器的攻击占比 |
| 对话防护（Dialog rail） | “流程约束” | 跨轮次保持的对话级规则 |

## 延伸阅读(Ler mais)

- [Inan 等：Llama Guard，基于 LLM 的输入输出防护](https://ai.meta.com/research/publications/llama-guard-llm-based-input-output-safeguard-for-human-ai-conversations/)O que é que é o que é?
- [Meta：Llama Guard 4 模型卡](https://www.llama.com/docs/model-cards-and-prompt-formats/llama-guard-4/)O que é que é o "S"
- [NVIDIA NeMo Guardrails（GitHub）](https://github.com/NVIDIA-NeMo/Guardrails):2026 年 1 月 v0.20.0──
- [Huang 等：绕过 LLM 防护中的提示词注入与越狱检测](https://arxiv.org/abs/2504.11168):跨防护系统 ASR números
- [Anthropic：在实践中衡量智能体自主性](https://www.anthropic.com/research/measuring-agent-autonomy)O que é o sistema de gestão?

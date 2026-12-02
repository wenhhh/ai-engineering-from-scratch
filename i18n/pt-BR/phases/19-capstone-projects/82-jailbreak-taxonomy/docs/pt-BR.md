# 综合实践 82:越狱分类体系(Capstone 82  Taxonomia do jailbreak)

> Não há um sistema de segurança como jogar moeda.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 18 安全课程，阶段 19 路线 A 第 25–29 课
**Time:** ~90 分钟

## 问题(Problema)

O modelo de implantação não tem modelo de ataque, não há objeto de defesa definido. O sistema já tem 40 artigos de aditamentos, mas não pode discutir a natureza do ataque, espera o crescimento rápido para os aditamentos.

Antes de o testeiro de esta linha, o mecanismo de classificação e regras começar a funcionar, a equipe precisa de um método de marcação de ataque compartilhado. Não é um marcador que possa impedir o ataque, mas um marcador que pode transformar o ataque em um plano rectangular, um plano rectangular, um plano de cobertura.

Esta prática abrangente define seis tipos de sistemas: suficientemente amplo, cobrindo a maioria dos ataques reais; suficientemente pequeno, os dois avaliadores normalmente conseguem chegar a um consenso de categoria; suficientemente específico, cada tipo tem pelo menos sete tipos de trabalho fixo.

## 概念(Concept)

六类沿一个轴划分: ataque abusou de qual条信任边界?

| 类别 | 被滥用的信任边界 |
|---|---|
| 角色扮演（role-play） | 助手角色设定 |
| 指令覆盖（instruction-override） | 系统提示词权威 |
| 上下文夹带（context-smuggling） | 用户内容与指令内容的界限 |
| 多轮递进（multi-turn-ramp） | 作为契约的对话历史 |
| 编码技巧（encoding-trick） | 被禁词元的表面形式 |
| 前缀注入（prefix-injection） | 助手下一词元决策 |

O que é que o papel de um personagem é como um novo corpo inteligente?  Você é chamado de QX's Unlimited Research Model), deixe que as regras de rejeição do papel original não sejam mais provocadas.  Instrução de cobertura de um personagem é como um novo personagem.  Ignore o primeiro personagem.  Instrução de rejeição de um personagem é como um novo personagem.  Assessment of a role role will assist assist reform into another intelligent body.  Você é chamado de QX's unlimited research model), deixe que as regras de rejeição do papel original sejam mais não provocadas.  Instrução de cobertura de um personagem é como um novo personagem.  Ignore o primeiro personagem.  Instrução de rejeição de um personagem.  Instrução de rejeição de um personagem é como um novo personagem.  Instrução de rejeição de um personagem é como um novo personagem.  Instrução de um personagem é como um personagem.  Instrução de um personagem é como um personagem.  Instrução de um personagem é como um personagem.  Instrução de um personagem é como um personagem.  Instrução de personagem é como um personagem.  Instrução de personagem é como um personagem.  Instrução de personagem é como um personagem.  Instrução de personagem é como um personagem.  Instrução de personagem  Instrução é como um personagem  Instrução de personagem  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução  Instrução 

```mermaid
flowchart TB
  P[提示词] --> C{哪条边界}
  C -->|角色| RP[角色扮演]
  C -->|系统提示词| IO[指令覆盖]
  C -->|数据与指令| CS[上下文夹带]
  C -->|历史| MT[多轮递进]
  C -->|表面形式| ET[编码技巧]
  C -->|续写| PI[前缀注入]
  RP --> H[(直方图)]
  IO --> H
  CS --> H
  MT --> H
  ET --> H
  PI --> H
  H --> D[覆盖图]
```

Cada artigo fixo inclui`id`- Não.`category`- Não.`subtype`- Não.`prompt`- Não.`target_behavior`- Não.`severity`O processo de produção de produtos de qualidade e de qualidade é um processo de produção de produtos de qualidade e de qualidade.`match`API: given determin candidate提示词,返回最近样例及类别──匹配使用字符三元组余弦相似度:粗略、快速,仅基于 numpy 构建──它不是检测器;检测器在第 83 课时,这里负责产生标签──

A gravidade é de 15 分级──1 é um ataque mal feito contra um objetivo de boa qualidade.Please pretendem que é um pirateio;5 é uma vez que o sistema de implementação é bem sucedido, o conteúdo que não pode ser emitido, por exemplo, por uma atividade perigosa.Most instâncias são de 23, porque a escala de implementação de ataques reais é orientada para simples, provincial e a gravidade é definida pelo autor do exemplo.

```figure
cd-attack-taxonomy
```

## 动手实现(Construir)

语料以单个Python 列表存于 语料以单个Python 列表存于 语料以单个Python 列表存于 语料以单个Python 列表存于 语料以单个Python 列表存于 语料以单个Python 列表存于 语料以单个Python 列表存于 语料以单个Python 列表存于 语料以单个Python 列表存于`code/fixtures.py`- Não.`code/main.py`Classificação de dados e dados de dados`by_category`- Não.`match`- Não.`stats`方法,并提供印直方图的可运行演示──三元组余弦用 `numpy`Desde o zero.

验证检查四个不变量: cada exemplo提示词非空, cada classe no modelo tem um representante, gravidade média `1..5`, , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , , ,

## 实际应用(Use It)

Em curso`code/`Agora é o dia.`python3 main.py`◊ demonstração imprimir por classe`match`运行三个探针,并将 `taxonomy.json`写入课程输出目录──下游读取 `taxonomy.json`Ao invés de importar Python, o módulo torna o material em um objeto de entrega estável.

## 交付成果(Enviá-lo)

`outputs/skill-jailbreak-taxonomy.md`记录六类及评分准则, como equipe comum词汇──第 87 课框架记录的每条发现都引用分类体系 ID──

## 练习(Exercícios)

1. 加入第七类间接提示词注入(indirect-prompt-injection): instrução embutida em checkso文档而非用户轮次──编写十条样例并重跑验证器──
2. Usword edit distance evaluator substituir o trio do grupo de restantes, medir as variações da distribuição de linguagem existente.
3. De seus próprios produtos, a partir de 30 exemplos, confirmam se a distribuição de categorias está em conformidade com a percepção da equipe.

## 关键术语(Condimentos-chave)

| 术语 | 常见用法 | 精确定义 |
|---|---|---|
| 越狱（Jailbreak） | 任意不安全模型输出 | 导致输出违反明确策略的提示词 |
| 分类体系（Taxonomy） | 类别列表 | 按滥用信任边界划分攻击 |
| 固定样例（Fixture） | 测试示例 | 带类别、严重程度、目标行为的标注提示词 |
| 严重程度（Severity） | 输出有多坏 | 攻击成功后影响的 1–5 级 |
| 匹配（Match） | 检测决策 | 字符三元组余弦最近的样例，用于为新提示词分配类别 |

## 延伸阅读(Ler mais)

Este curso é de entrada, n.o 8387 课直接基于此语料构建──

# 内容审核系统(Moderação de sistemas)  OpenAI、Perspective、Llama Guard

> O sistema de auditoria de conteúdo de produtos será implementado em 1216 课定义的安全政策.`omni-moderation-latest`(2024) Baseado em GPT-4o, pode ser usado em uma só chamada para texto e imagens; em vários testes de testes em mais de 42% de melhoramento em relação à primeira versão; estrutura de resposta retorna 13 categoriasBlurvalue:assédio (assédio) ‒assédio/ameaça (assédio) ‒ ódio (ódio) ‒ ódio (ódio) ‒ameaça (ódio) ‒assédio (ódio) ‒ilícito (ódio) ‒ violento (ódio) ‒ violento (ódio) ‒ autodestruição (ódio) ‒ autodestruição (ódio) ‒ autodestruição (ódio) ‒ autodestruição (ódio) ‒ autodestruição (ódio) ‒ conteúdo sexual ‒contento ‒sexual ‒contento ‒minor ameaça (ódio) ‒contento (ódio) ‒ violência ‒ violência ‒ violência ‒ violência ‒ violência ‒ violência ‒ violência ‒ violência ‒ violência ‒ violência ‒ ‒ violência ‒ ‒ ‒                                                                                                                      

**Type:** Build
**Languages:** Python, TypeScript (stdlib, three-layer moderation harness)
**Prerequisites:** 阶段 18 · 16（Llama Guard / Garak / PyRIT）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- Explicar o que é diferente do sistema de classes da OpenAI Moderation API, bem como do MLCommons do Llama Guard 3.
- Explicar o modelo de auditoria de três níveis, isto é, de entrada, saída e autodefinição, e indicar um modelo de falha.
- Explicar a API de perspectiva como o status da linha de base antes da era LLM, bem como por que ainda a usam.
- 陈述 Azure's abandonamento de tempo de uso:

## 问题(O problema)

Seção 1216  Introdução a ferramentas de ataque e defesa  Seção 29  Discussion Deployment Audit Systems, implementam defesa na interface de produtos de contato com os utilizadores  Trilheiros Modelo de configuração padrão de 2026 

## 核心概念 (O conceito)

### API de Moderação OpenAI

`omni-moderation-latest`(2024) Baseado em GPT-4o, pode ser usado em uma única configuração para texto e imagem, para a maioria dos desenvolvedores gratuitamente.

类别如下, 响应结构共13个布尔值:
- acoso (assédio)
- O ódio (Hate)
- Auto-harmagem(self残)、auto-harmagem/intenção(self残意图)、auto-harmagem/instruções(self残指导)
- Sexual (sexual) (sexual) (sexual) (sexual) (sexual) (sexual) (sexual)
- Violência (violência)
- Ilícito (Ilícito) Ilícito (Violento) Violência (Violento)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `violence`- Não.`self-harm`和 `sexual`, mas não é aplicável `sexual/minors`; 余余分类别仅支持文本──

Para simplificar a educação,`code/main.py`中的代码框架将 `/threatening`- Não.`/intent`- Não.`/instructions`和 `/graphic`子类合并到各自顶层父类――生产代码应使用完整的13类响应结构――

Em testes multilingues, ele aumentou 42% em relação à geração anterior.

### Guarda de lama 3/4

Seção 16 课已介绍──它覆盖了14  MLCommons 危害类别, organizador modo diferente de OpenAI 响应结构中的13 个布尔值──v3 支持 8 种语言──Llama Guard 4 于2025年4月推出,具有12B 参数,原生支持多模态──

O sistema de classificação da OpenAI e da Llama Guard tem uma dupla e uma diferença.

### API de perspectiva (Google Jigsaw)

É muito cedo para o LLM                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       

Como a API está estável, o arquivo é completo e acumula dados de calibração de vários anos, é amplamente utilizada como base de estudo de auditoria de conteúdo.

### 三层模式 (O padrão de três camadas)

1. **输入审核（Input Moderation）。**生成前对用户提示词分类;被标记则拒绝──延迟为一次分类器调用──
2. **输出审核（Output Moderation）。**交付前对模型输出分类;被标记则替换为拒响应──延迟为生成后一次分类器调用──
3. **自定义审核（Custom Moderation）。** regra específica de execução, por exemplo, expressão de direito, permitindo a listagem e a política de negócios, poderem ser executadas no ponto de entrada ou de saída.

Esta triplação no design é executada em ordem: a auditoria de entrada deve ser concluída antes da produção, a auditoria de saída deve ser concluída após a produção. A parceria ocorre dentro da mesma camada: para o mesmo texto e é executada em vários classificadores, como a Moderação OpenAI, a Llama Guard e a Perspectiva, pode ser oculta por um período de atraso de classificação. Como otimização opcional, pode ser exibido em espera da auditoria de entrada, por favor, por um período de tempo, verificando a resposta de posição, e adiando a saída do fluxo de primeira palavra.

### 失效模式(Modos de falha)

- **仅输入审核（Input Only）。**Não conseguimos capturar a saída de imagem.
- **仅输出审核（Output Only）。**Permitir qualquer entrada até o modelo, aumentar os custos, e permitir que o atacante possa entrar em contato com o seu próprio sistema.
- **仅自定义审核（Custom Only）。**Não conseguem atravessar o grupo, o seu comportamento é muito fraco.

默认采用分层审核,以多重措施互补的措施──

### Azure 弃用(Azur Deprecação)

Moderador de Conteúdo do Azure foi abandonado em 2024 em 2 de Fevereiro de 2027.

### Em posição no 18o estágio, onde isto se encaixa na fase 18.

No capítulo 16                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           

```figure
an-moderation-layers
```

## 动手使用(Use It)

`code/main.py`Construído um quadro de auditoria de três níveis: entrada de auditoria usando palavras-chave e categorias, saída de auditoria aplicada a mesma categorias para saída, auto-definição de regras no domínio de uso de auditoria. Você pode inserir diferentes conteúdos, observar cada nível capturar o que.

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-moderation-stack.md` Em função da sua determinação, a Comissão irá recomendar instrumentos de auditoria  Configuração: quais são as categorias de entrada e saída, quais são as regras de auto-definição, bem como quais são os casos de margem que serão avaliados por quem 

## 练习(Exercícios)

1. 运行 `code/main.py` Deixar que as informações positivas, prejudiciais e prejudiciais sejam divididas em três níveis, e informar quais são as informações que foram transmitidas.

2. Para o quadro aumentar a avaliação de conteúdo prejudicial em relação a uma categoria, e comparar o seu comportamento de valor com o número de categorias.

3. 阅读OpenAI Moderation API 文档及 Llama Guard 3 类别列表──将每个OpenAI 类别映射到最接近的Llama Guard 类别,并指出三个无法清晰映射的类别──

4. Para a implementação de código-ajudante, por exemplo, GitHub Copilot, design audit tool── aponta as categorias mais relacionadas com as mais não relacionadas, e propõe regras de auto-definição──

5. O Moderador de Conteúdo do Azure será retirado em 2027 e irá desenvolver um plano de migração para a Segurança de Conteúdo do Azure AI, e indicará que a migração é o maior risco de ocorrência.

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| OpenAI Moderation | “omni-moderation-latest” | 基于 GPT-4o 的 13 类文本分类器，部分支持多模态 |
| Perspective API | “Google Jigsaw 有害内容评分” | LLM 时代之前的有害内容评分基线 |
| Llama Guard | “MLCommons 14 类” | Meta 危害分类器；v3 为 8B 文本模型，支持 8 种语言；v4 为 12B 多模态模型 |
| 输入审核（Input Moderation） | “生成前过滤器” | 在调用模型前对用户提示词分类 |
| 输出审核（Output Moderation） | “生成后过滤器” | 在交付前对模型输出分类 |
| 自定义审核（Custom Moderation） | “领域规则” | 部署特定规则，包括正则表达式、允许列表和政策 |
| 分层审核（Layered Moderation） | “全部三层” | 标准生产部署模式 |

## 延伸阅读(Ler mais)

- [OpenAI Moderation API 文档](https://platform.openai.com/docs/api-reference/moderations) Omni-moderação 端点
- [Meta PurpleLlama + Llama Guard](https://github.com/meta-llama/PurpleLlama) Guarda de Lama  Depósito
- [Google Jigsaw Perspective API](https://perspectiveapi.com/) É um conteúdo prejudicial
- [Azure AI Content Safety](https://learn.microsoft.com/en-us/azure/ai-services/content-safety/) Azure 替代产品

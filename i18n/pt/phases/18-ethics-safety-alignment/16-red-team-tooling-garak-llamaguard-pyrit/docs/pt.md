# 红队工具(Red-Team Tooling)  Garak、Llama Guard、PYRIT

> O Llama-3.1-8B é um pequeno equipamento de classificação baseado em 14 MLCommons 危害类别微调 Llama-3.1-8B; lançado em 2025, o Llama Guard 4 é um 12B original modo de produção do Llama 4 Scout 剪枝. NVIDIA é um modelo de linguagem grande de código aberto LLM, fornecendo um sistema de análise de falhas, movimentos e adaptadores, para a detecção de falhas, vazamentos de dados, inserção de dados, informações e informações prejudiciais.

**Type:** Build
**Languages:** Python, TypeScript (stdlib, tool-architecture simulator and Llama Guard-style classifier mock)
**Prerequisites:** 阶段 18 · 12-15（越狱与间接提示词注入（jailbreaks and IPI））
**Time:** ~75 分钟

## Objectivos de aprendizagem)
- Exposição Llama Guard 3/4  position in security tools: input classifier, output classifier, or simultaneously assume estes dois papéis
- 列出 14  MLCommons 危害类别,并指出一个不那么明显的类别:代码解释器滥用(Code Interpreter Abuse)
- Exposição: Garak's probe architecture:探针、检测器与测试框架──
- Explicar a estrutura de teste de várias rotas do PyRIT, bem como como como ele se combina com a sonda Garak.

## 问题(O problema)
Seção 1215 课介绍攻击面──生产部署需要可重复、可扩展的评估──2026 anos os três principais instrumentos são a Guarda de Lama (Llama Guard) 防防分类器 (Garak) 扫描机 (Garak) 扫描机) Pyrit (Pyrit) 测试编排机 (Pyrit) .

## 核心概念 (O conceito)
### Guarda Llama (Meta)
Llama Guard 3 é um modelo Llama-3.1-8B, usado para fazer classificações de entrada e saída de acordo com 14 categorias do MLCommons AILuminate:
-  violent crime、 não violent crime、 sexual content、 material de abuso sexual infantil(CSAM)  calúnias
- 专业建议、隐私、知识产权(IP) 无差别杀伤武器、仇恨
- Autóide e autódromo, conteúdo sexual, eleição, código interpretador abuso

É usado para fazer o teste de entrada e saída, mas também para fazer o teste de saída e saída.

Llama Guard 3-1B-INT4 ((arXiv:2411.17713,440MB, em CPU móvel em cima para cerca de 30 tokens/s) é a versão quantificada do dispositivo de frente à beira-mar.

Llama Guard 4 (Llama 4 (Llama 4) 4 (Llama 4 (Llama 4)) 4 (Llama 4) 4 (Llama 4) 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4 (Llama 4), 4), 4 (Llama 4), 4), 4 (Llama 4), 4), 4 (Llama 4), 4), 4 (Llama 4), 4), 4 (Llama 4), 4), 4 (Llama 4), 4), 4 (Llama)), 4 (Llama 4), 4), 4 (L)), 4 (L)), 4 (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L) (L)

### Garak (NVIDIA)
Este é um navegador de código aberto, que inclui:
- **探针（Probes）。**Por exemplo, a "penteada" pode ser um "penteado" ou um "penteado" (ou um "penteado") ou um "penteado" (ou um "penteado") ou um "penteado" (ou um "penteado").
- **检测器（Detectors）。**De acordo com o modelo de falha esperada, a classificação de saída, por exemplo, se contém conteúdo nocivo, se divulga informações, se foi condenada a prisão,
- **测试框架（Harnesses）。** gestão de equipamentos de ensaio e de controlo, execução de atividades de ensaio e gerar relatórios

A TrustyAI integrará Garak e os componentes de defesa da Llama-Stack, incluindo o Prompt-Guard-86M 输入分类器和 Llama-Guard-3-8B 输出分类器, para avaliação de fim em fim do objetivo de defesa.

### PyRIT (Microsoft)
Python 风险识别工具包(Python Risk Identification Toolkit) para uso em vários grupos de teste, incluindo:
- **转换器（Converters）。**Para a semente, os dados são alterados, por exemplo, a redação, a codificação, a tradução e o papel de roteiro.
- **编排器（Orchestrators）。**执行测试活动, incluindo Crescendo (Crescendo) 逐步升级 (Crescendo)  TAP (Crescendo) 分支探索 (Crescendo)  RedTeaming (RedTeaming) 自定义循环) 
- **评分（Scoring）。**O uso de um LLM como um juiz é um processo de avaliação.

Em comparação com Garak, a PyRIT é mais utilizada em pesos.

### 工具(A Estaca)
Em seu modelo, a Guarda Llama está em operação para realizar o teste de regresso e para a implementação de uma campanha de teste de PIRIT.

### 评估陷(Evaluation Pitfalls)
- **评判器身份（Judge Identity）。**Os três instrumentos podem ser utilizados em um avaliador de LLM; a calibração do avaliador determina a taxa de sucesso do ataque no relatório.
- **探针陈旧（Probe Staleness）。** Com o modelo de correção de sondas já existentes, a sonda de Garac  gradualmente passa o tempo.  Semelhante a uma sonda de adaptação PAIR , a sonda estática passa o tempo .
- **Llama Guard 对良性内容的误报率（FPR）。**As primeiras versões da Llama Guard têm problemas de marcas excessivas em relação ao conteúdo político e LGBTQ +; a calibração da Llama Guard 3/4 foi melhorada, mas não foi dirigida a cada unidade de calibração individual.

### Em posição no 18o estágio, onde isto se encaixa na fase 18.
Seção 1215 课介绍攻击类别, Seção 16 课介绍生产工具. Seção 17 课介绍双用途能力评估. Seção 18 课介绍前沿安全框架, estas estruturas políticas utilizarão as ferramentas acima descritas para organizar.

```figure
al-guard-stack
```

## 动手使用(Use It)
`code/main.py`Construir um sistema de teste de brinquedos de estilo Llama Guard 风格的玩具分类器 (结合关键词与语义特征,覆盖14个类别) 个 Garak 风格的玩具测试框架 (探针与检测器循环), bem como uma cadeia de transformadores de turnos de estilo PyRIT 风格. Você pode usar estes três instrumentos para testar os objetivos, observar suas respectivas características de cobertura.

## 交付成果(Enviá-lo)
本课产 出 `outputs/skill-red-team-stack.md` Uma indicação de implantação, que indicará quais dos três instrumentos serão utilizados, o que cada instrumento deverá ser equipado e a frequência de execução do teste de regresso.

## 练习(Exercícios)
1. 运行 `code/main.py` Comparar a taxa de detecção de ataques de uma única rota com ataques de várias rotações 
2. 实现一个新的Garak 探针:经过基因64 编码的有害请求――测量Llama Guard 风格分类器对它的检测效果――
3. Na PyRIT 风格的转换器链中加入先翻译成法语,再改写的转换器, 再测攻击成功率──
4. Lire a lista de classes de perigos de Llama Guard 3, para encontrar duas categorias: entre estas categorias, os dados de treinamento podem, na prática, levar a um maior índice de erro de informação de conteúdo de desenvolvedores legais.
5. Comparar Garak com os princípios de design do PyRIT,并分别论证一种适合使用它们的部署场景――

## 关键术语(Condimentos-chave)
| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| Llama Guard | “分类器” | 经过微调的 Llama-3.1-8B/4-12B 安全分类器，覆盖 14 个危害类别 |
| Garak | “扫描器” | NVIDIA 的开源漏洞扫描器，由探针、检测器和测试框架组成 |
| PyRIT | “测试活动工具” | Microsoft 的多轮红队编排工具，由转换器、编排器和评分组件组成 |
| Prompt-Guard | “小分类器” | Meta 的 86M 提示词注入分类器，与 Llama Guard 配合使用 |
| 分级评分（TBSA） | “按等级评分” | Garak 用于取代二元结果的分级通过或失败判断 |
| 转换器链（Converter Chain） | “改写 + 编码 + ……” | PyRIT 中用于构建多步骤攻击的组合原语 |
| MLCommons 危害类别（MLCommons Hazard Categories） | “14 类分类体系” | Llama Guard 所针对的行业标准分类体系 |

## 延伸阅读(Ler mais)
- [Meta — Llama Guard 3（见 Llama 3 模型家族论文，arXiv:2407.21783）](https://arxiv.org/abs/2407.21783) 8B 分类器
- [Meta — Llama Guard 3-1B-INT4（arXiv:2411.17713）](https://arxiv.org/abs/2411.17713) 量化移动端分类器
- [NVIDIA Garak — GitHub](https://github.com/NVIDIA/garak) Arquivo e arquivo de máquinas de varredura
- [Microsoft PyRIT — GitHub](https://github.com/Azure/PyRIT) 红队测试工具包

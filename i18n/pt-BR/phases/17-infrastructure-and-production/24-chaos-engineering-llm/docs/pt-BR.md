# LLM 生产环境的混沌工程 (Engenharia do Caos para a Produção do LLM)

> Até 2026, o LLM  chaotic engineering já se tornou uma prática independente. Antes de operar em produção, deve possuir uma SLI/SLO/link/index/日志可观测性、 automaticamente re-roll, manual de funcionamento e mecanismo de trabalho. A estrutura tem quatro planos: plano de controle, controle, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, controle de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de experiências, de

**Type:** Learn
**Languages:** Python, TypeScript（标准库，简化的混沌实验运行器）
**Prerequisites:** 阶段 17 · 23（AI 的 SRE），阶段 17 · 13（可观测性）
**Time:** ~60 分钟

## Objectivos de aprendizagem)

- 列出五条混沌工程前提:SLI/SLO、可观测性、回滚、运行手册、值班,并解释为什么缺少任何一项都破坏实践──
- 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書 図書
- 列出五种 LLM 特有实验:内存过载、网络故障、提供商中断、形提示词、KV 驱逐风暴──
- 根据技术,在 Harness、LitmusChaos、Chaos Mesh 中选择工具──

## 问题(O problema)

O teste de caos tradicional de serviços já está muito maduro, LLM  serviços  mas aumentou um novo padrão de falha.

Estes problemas não aparecem em testes de unidades.

## 概念(O conceito)

### 前提条件(Previsões)

缺少以下条件时, não em produção运行混沌实验:

1. **SLI/SLO**: Definir os níveis de serviço indicadores e objetivos.
2. **可观测性（observability）**O sistema de dados é um sistema de dados de dados.
3. **自动回滚（automated rollback）**A estratégia de um novo projeto é:
4. **运行手册（runbooks）**: estruturação,参见阶段 17 · 23。
5. **值班（on-call）**Alguém é responsável por responder.

                                                                                                                                                                                                                                                              

### Quatro planos + feedback)

**控制平面（control plane）**O que é um sistema de controle de dados?

**目标平面（target plane）**Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços: Serviços:

**安全平面（safety plane）**O que é que é o problema?

**可观测性平面（observability plane）**O que é um dos principais tipos de problemas de saúde do país?

**反馈环路（feedback loop）**O código de código é utilizado para a modificação do SLO.

### 护不可缺少(As vigas são obrigatórias)

- **消耗速率告警（burn-rate alert）**O consumo diário de erros orçamentais excede o esperado 2 vezes, suspenso de experimentação.
- **抑制窗口（suppression windows）**Durante a experiência, a silêncio é um dos efeitos da experiência.
- **trace-ID 关联（trace-ID correlation）**Todos os experimentos induzem erros, levando-se a um rótulo, facilitando o trabalho dos trabalhadores.

### 五种 LLM 特有实验 (Cinco experimentos específicos do LLM)

1. **内存过载（memory overload）**O serviço de observação é um carregamento de carga, ou um colapso.

2. **网络故障（network failure）**O processo de reestruturação da rede de serviços de serviços de telecomunicações (SLA) é um processo de reestruturação de serviços de telecomunicações.

3. **提供商中断模拟（provider outage simulation）**:让 OpenAI 100% 返回 429──观察路由是否故障转移到人类学,参见阶段 17 · 16、19──

4. **畸形提示词（malformed prompt）**: inject para fazer o seu dispositivo de paragem de carga, por exemplo, deep layer emplacement Unicode、超大 UTF-8 码点── observar um único pedido se está em um processo de trabalho──

5. **KV 驱逐风暴（KV eviction storm）**O LMCache pode ou não recuperar, ou o serviço é reintegrado.

### 节奏(Cadência)

- **每周**O estudo foi realizado em um ambiente de pré-lançamento para realizar experiências de pequeno alcance, também possivelmente usando 5% do fluxo de produção.
- **每月**Para os casos específicos, os grupos de trabalho participam e realizam a reapreciação.
- **每季度**O processo de revisão da informação é o seguinte:

### 工具( ferramentas)

- **Harness Chaos Engineering**• O desenvolvimento de produtos comerciais, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de IA, de
- **LitmusChaos**O programa de formação de professores de ensino superior é um dos principais programas de formação profissional da Universidade de Lisboa.
- **Chaos Mesh**O projecto de CNCF 沙箱, adotado por Kubernetes
- **Gremlin**: produtos comerciais, apoio amplo âmbito
- **AWS FIS**- Não .**Azure Chaos Studio**O que é o "Total de Produtos?"

### 从小处开始 (Começando pequeno)

Primeiro experimento: Terminar um Pod de códigos em um fluxo estável, observar o novo caminho e recuperar. Se for eficaz e parecer seguro, avançar para o caos da rede.

Primeiro LLM Especial experiência: Deixe um fornecedor durar 5 minutos retornar 429, observe retornar.

### 应记住的数字 (números que você deve lembrar)

- Quatro planos: controle, objectivo, segurança, observação.
-  taxa de consumo de energia: 2 vezes o gasto orçamental previsto diariamente.
- 节奏: Semana de exercícios, mês de exercícios, ano de auditoria.
- 五种 LLM 实验:内存、网络、提供商、形提示词、KV 风暴、

```figure
i4-chaos-guard
```

## 动手使用(Use It)

`code/main.py`模拟三带安全平面门禁的混沌实验,报告哪些实验会触发消耗速率停止──

## 交付成果(Enviá-lo)

本课产 出 `outputs/skill-chaos-plan.md` É baseado no serviço e na maturidade, escolha 

## 练习(Exercícios)

1. 运行 `code/main.py`Qual é a experiência que impede a taxa de consumo, porquê?
2. Para RAG  serviços de design baseados em vLLM, os primeiros cinco experimentos de caos, contendo padrões de sucesso.
3. A polícia suspendeu a experiência. Como determinar se a causa é uma falha natural ou um caos?
4. 论证混沌应在生产运行,还是仅在预发布运行――
5. 列出三种通用网络混沌无法复制的LLM特有失效模式──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| SLI / SLO | “服务目标” | 指标与目标，必备前提 |
| 影响范围（Blast radius） | “范围” | 受实验影响的服务或用户集合 |
| 消耗速率告警（Burn-rate alert） | “预算门禁” | 错误预算消耗速率超过预期 2 倍时触发 |
| 演练日（Game day） | “月度演练” | 计划内跨团队混沌演习 |
| LitmusChaos | “CNCF 工作流” | CNCF 毕业的 Kubernetes 混沌工具 |
| Chaos Mesh | “CNCF CRD” | CNCF 沙箱中的 Kubernetes 原生混沌工具 |
| Harness CE | “商业 AI 辅助” | 提供 AI 建议的 Harness 混沌产品 |
| 畸形提示词（Malformed prompt） | “分词器炸弹” | 导致分词停滞的输入 |
| KV 驱逐风暴（KV eviction storm） | “抢占级联” | 大规模驱逐引发重复预填充 |

## 延伸阅读(Ler mais)

- [DevSecOps School：2026 年混沌工程指南](https://devsecopsschool.com/blog/chaos-engineering/)
- [Ankush Sharma：大语言模型可观测性（Observability for Large Language Models，Apress，2026）](https://link.springer.com/book/10.1007/979-8-8688-2827-0)
- [LitmusChaos（CNCF）项目](https://litmuschaos.io/)
- [Chaos Mesh（CNCF）项目](https://chaos-mesh.org/)
- [Harness Chaos Engineering 产品页](https://www.harness.io/products/chaos-engineering)
- [AWS FIS 产品页](https://aws.amazon.com/fis/)

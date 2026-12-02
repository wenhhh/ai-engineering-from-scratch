# 选择能够改变决定的最小切片(Escolha a parte mais pequena que pode mudar a decisão)

> O escalonamento só tem valor quando é capaz de provar coisas importantes. Uma realização muito pequena, se não pode alterar a decisão do próximo passo, é apenas uma realização incompleta.

**Type:** Learn + Build
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 阶段 14 第 49 课
**Time:** 约 65 分钟

## Objectivos de aprendizagem)

- De acordo com a suposta prova, define-o.
- Balance de valor de resultados, redução de incerteza, investimento e consequências.
-  prioritariamente obter provas de reversão, evitando a introdução prematura na produção¬¬
- 拒绝遗漏工作流风险部分的切片──

## 垂直 significa端到端证据(Vertical Means Evidência End to End)

O processo de verificação pode ser limitado ao nível de usuários, ao nível de dados, ao tempo de duração e à capacidade, mas não pode, para reduzir o alcance, excluir a incerteza de que a verificação é necessária.

Por exemplo:

- Para 10 acidentes reais, apenas leitura e re-lançamento, test servis identificação e confiança do operador.
- Usando dados sintéticos, o painel de instrumentos pode testar a compreensão, mas não pode testar a viabilidade dos dados.
- Produção automática de reposição Uma vez testado todo o conteúdo, os resultados são inaceitáveis.

## 先定義必需证明 (Defina prova necessária primeiro)

A maior probabilidade de não ser resolvido será transformada em um conjunto de provas necessárias.

Então comparar os pedaços aprovados:

| 维度 | 方向 |
|---|---|
| 成效价值（Outcome Value） | 越多越好 |
| 降低的不确定性（Uncertainty Reduced） | 越多越好 |
| 投入（Effort） | 越少越好 |
| 后果（Consequence） | 越小越好 |
| 可逆性（Reversibility） | 越高越好 |

实验评分刻意保持简单――资格关卡比算术更重要――

```mermaid
flowchart TD
  R[必需证明] --> C1[候选切片 1]
  R --> C2[候选切片 2]
  R --> C3[候选切片 3]
  C1 --> G{覆盖全部证明?}
  C2 --> G
  C3 --> G
  G -->|否| X[拒绝]
  G -->|是| S[比较每个候选切片：单位投入与风险获得的证据]
  S --> B[构建一个切片]
```

## 常见的伪最小方案(Comuns False Minimums)

- **仅 UI 的最小方案：** Transferência de dados e incerteza de funcionamento
- **仅基础设施的最小方案：**prova de possibilidade técnica, mas não tem valor de utilizador.
- **仅正常路径的最小方案：**遗漏产生大部分风险的异常──
- **演示型最小方案：**Produtos de produção convincente, mas sem repetição.
- **平台型最小方案：**Não existe ainda um mecanismo de trabalho que comprova a ratificação.

## 添加停止规则(Adicionar uma regra de parada)

实现前写明切片失败时怎么办:

-  abandonar o seu efeito;
-  alterar o utilizador-alvo ou a situação;
- 测试不同机制;
- 收集更好证据;
-  Mais restrições de direitos

Se cada resultado for orientado para continuar a construir, o pedaço não é uma experiência.

## 动手实现(Construir)

实验根据必需证明 选选选选选,对合格切片评分,并写入 `outputs/slice-decision.json`- Não.

```bash
python3 code/main.py
npx tsx code/main.ts
python3 -m unittest discover code/tests -v
```

Adicione um mais barato, mas apenas provem um candidato necessário para a suposição. Mesmo que o valor de avaliação seja muito alto, ele também deve permanecer incompetente.

## 练习(Exercícios)

1. Para o mesmo efeito, três pedaços diferentes de diferentes níveis de produção.
2. 评分前说明 necessária prova de conjunto。
3. 移除一项能力, ao mesmo tempo em que se mantêm as provas decisivas:
4. Para o fracasso, o teste é um jogo de "stop-stop".
5.  encontrar um componente de plataforma reutilizável para reconstrução após a conclusão do processo de construção 

## 延伸阅读(Ler mais)

- [Barry Boehm：软件开发与改进的螺旋模型（A Spiral Model of Software Development and Enhancement）](https://dl.acm.org/doi/10.1145/12944.12948), discutir o que cada ciclo de desenvolvimento corresponde a ele deve resolver.
- [Lenarduzzi 与 Taibi：MVP 释义，最小可行产品定义的系统映射研究（MVP Explained: A Systematic Mapping Study on the Definitions of Minimal Viable Product）](https://arxiv.org/abs/1609.07592), discussão de diferenças entre o mínimo de prática de produtos de software e o mínimo de prática de produtos de software.

## 保留产物 (O que você guarda)

- Não .`outputs/slice-decision.json`O que é que é que é o mínimo que pode mudar a decisão?

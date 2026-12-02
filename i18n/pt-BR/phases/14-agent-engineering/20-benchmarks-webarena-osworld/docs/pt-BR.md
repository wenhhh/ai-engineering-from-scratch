# 基准测试:WebArena e OSWorld(Bensmarks: WebArena e OSWorld)

> WebArena  através de quatro aplicações autótodos testes de capacidade de inteligência em páginas web. OSWorld 跨 Ubuntu、Windows 和 macOS 测试桌面智能体能力──发布时时(20232024年), ambos mostram uma clara diferença entre os melhores corpos inteligentes e humanos. A diferença está diminuindo, o modelo de desempenho não mudou.

**Type:** Learn
**Languages:** Python（标准库）, TypeScript
**Prerequisites:** 第 14 阶段 · 19（SWE-bench、GAIA）
**Time:** 约 60 分钟

## Objectivos de aprendizagem)

- Descrever as quatro aplicações de autotestamento da WebArena, bem como por que é importante avaliar a execução.
- Explicar OSWorld por que usar um sistema operacional real, e não uma API sem obstáculos.
- 列出 OSWorld's two main failure mode: gráfico interface positioning (GUI) e conhecimento operacional (operational knowledge)
- 概述 OSWorld-G 和 OSWorld-Human 基准基础基础上增加了什么──

## 问题(O problema)

O que é que é o "desenvolvimento" do sistema de computadores?

## 概念(O conceito)

### WebArena ((Zhou 等, ICLR 2024)

- 812 long cycle tasks, covering four self-managed web pages applications: shopping websites、forum、 similar to GitLab's development tools and enterprise content management system (CMS) ⋅
- 其他有地图、计算器和草稿板等辅助工具──
-  através da API do ginásio                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     
- 发布时: melhor GPT-4 智能体 sucesso de 14,41%, humanos 78,24%。

A configuração de auto-administrador é importante: a versão de aplicação-alvo é fixa e reprodutível, portanto, a base não é instável devido a alterações externas da aplicação.

### 扩展(Extenções)

- **VisualWebArena**O sucesso depende da compreensão da imagem, o retrato é considerado como um primeiro nível de observação.
- **TheAgentCompany**(2024 年 12 月): aumentar o terminal com código, mais perto do ambiente de trabalho de longa distância real.

### OSWorld(Xie 等,NeurIPS 2024)

- 369 个真实计算机任务, através de Ubuntu、Windows 和 macOS──
- Liberdade de usar teclado e controle de rato
- 以 1920×1080 截图作为观测──
- 发布时: o melhor modelo foi de 12,24%, humanos de 72,36%.

### Modus de falha primária)

1. **图形界面定位（GUI grounding）。**像素到元素的映射──模型难以在 1920×1080 画面中可靠定位 UI 元素──
2. **操作知识（Operational knowledge）。** Setar em que menu  deve usar qual quickkey qual preferência de configuração de painel Humanos através de muitos anos de acumulação obtiveram esse tipo de conhecimento

### 后续工作(Folho-ups)

- **OSWorld-G**O programa de localização e planejamento será dividido em 564 modelos de equipamentos de localização e de treinamento Jedi.
- **OSWorld-Human**O estudo mostra que os principais passos de utilização de inteligência são necessários 1,42,7 vezes mais que os passos, ou seja, a diferença de eficiência do caminho.

### Por que é importante?

Claude uso de computador, OpenAI CUA, Gemini 2.5 Uso de computador, Secção 21

### 基准测试的误区(onde a avaliação de referência vai mal)

- **仅截图评估（Screenshot-only evals）。**OSWorld é executado por uma plataforma de análise, com a qual os sistemas inteligentes utilizam DOM ou API sem obstáculos para avaliar o seu desempenho.
- **忽略轨迹长度（Ignoring trajectory length）。**Só calcula a taxa de sucesso, e perde o problema de baixa eficiência de 1.42.7 
- **陈旧的自托管应用（Stale self-hosted apps）。**A aplicação da WebArena está fixada em uma versão específica; após a atualização, não reorganizar as tarefas, prejudicará a sua compatibilidade.

```figure
ae-agent-human-gap
```

## 动手实现(Construir)

`code/main.py`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             

- O que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?
- Três missões de ouro.
- 尝试每个任务的脚本化智能体──
- Baseada em avaliadores de execução (conhecimento de estado) e indicadores de eficiência do trânsito (numero de passos em relação ao trânsito do ouro)

运行:

```
python3 code/main.py
npx tsx code/main.ts
```

输出: taxa de sucesso e eficiência de rotação de cada missão, em relação ao método OSWorld-Human.

## 实际应用(Use It)

- **WebArena Verified**• em grupos internos de autosuficiência, avaliação contínua.
- **OSWorld**: evaluar o corpo inteligente no quadro de um grupo de máquinas virtuais.
- **计算机使用智能体（Computer-use agents）**(第 21 课):Claude、OpenAI CUA、Gemini 都在类似工作负载上训练──
- **自己的产品流程**Para o uso mais habitual, 20 missões registam o seu caminho de ouro, por semana, para que o seu corpo inteligente execute e controle.

## 交付成果(Enviá-lo)

`outputs/skill-web-desktop-harness.md`Construir um quadro de execução de um sistema inteligente (WEB), fornecer indicadores de avaliação e eficiência de tráfego baseados na execução.

## 练习(Exercícios)

1. Para experiência executiva, o grupo de pesquisadores de pesquisa e pesquisa (PDF) desenvolveu um novo programa de pesquisa para a pesquisa e desenvolvimento de pesquisas.
2. Adicione o relatório de eficiência da trajetória de missão. Em sua experiência, o número de passos do corpo inteligente é 1 ou 2 vezes ou 3 vezes o da trajetória do ouro?
3.                                                                                                                                                                                                                                                               
4. 阅读 OSWorld-G. Como você vai distinguir entre o fracasso de localização e o fracasso de planejamento em sua avaliação?
5. Quando a aplicação da WebArena é atualizada para uma versão fixa, o que será destruído?

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| WebArena | “网页智能体基准” | 跨 4 个自托管应用的 812 个任务，采用 gym 式评估 |
| VisualWebArena | “视觉版 WebArena” | 需要视觉定位的 WebArena，以截图作为观测 |
| OSWorld | “桌面智能体基准” | 在真实 Ubuntu/Windows/macOS 上执行 369 个任务 |
| 图形界面定位（GUI grounding） | “像素到元素的映射” | 模型在 1920x1080 画面中定位 UI 元素 |
| 操作知识（Operational knowledge） | “操作系统使用知识” | 使用哪个菜单、快捷键和偏好设置面板 |
| OSWorld-G | “定位套件” | 564 个仅测定位的样本，加上训练集 |
| OSWorld-Human | “黄金轨迹” | 人工专家动作序列，用于衡量效率 |
| 轨迹效率（Trajectory efficiency） | “相对黄金轨迹的步骤数” | 智能体步骤数除以人类最少步骤数 |

## 延伸阅读(Ler mais)

- [Zhou 等，WebArena（arXiv:2307.13854）](https://arxiv.org/abs/2307.13854)Quatro aplicações
- [Xie 等，OSWorld（arXiv:2404.07972）](https://arxiv.org/abs/2404.07972)O sistema operacional está disponível em:
- [Anthropic《引入计算机使用能力》（Introducing computer use）](https://www.anthropic.com/news/3-5-models-and-computer-use)O que é o "Code" ?
- [OpenAI，Computer-Using Agent](https://openai.com/index/computer-using-agent/)Os World e WebArena

# 论文撰写器(Paper Writer)

> O contrato entre investigadores e editores é um contrato. Quando o documento for destruído, o arquivo não poderá ser compilado.

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 阶段 19 第 50–53 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Considerar o trabalho de estudo como um produto estruturado com um quadro de relações definidas, e não como um arquivo de formato livre.
- Antes de escrever qualquer texto, gerar declarações resumo, capítulo, gráfico e estrutura de referência de um texto latino.
-  através do mecanismo de slot de determinação, será injectado o esquema de experiência e de produção.
- 接入模拟正文生成器(Mocked Prose Generator), de acordo com o esquema de estruturação, faz executar o framework
- - Não .`paper.tex`Um.`references.bib`, bem como uma lista de todas as citações e de todas as citações já utilizadas na literatura.

```figure
ch-paper-skeleton
```

## Por que construir um esqueleto primeiro?

O texto original do esboço foi publicado em 17 de janeiro de 2012 e foi publicado em 18 de janeiro de 2012 e foi publicado em 18 de janeiro de 2012 e foi publicado em 18 de janeiro de 2012 e publicado em 18 de janeiro de 2014.

O esquema de estrutura irá transformar esta ordem em reverso. Antes de ser escrito, o quadro executivo pode verificar que cada quadro tem um espaço.

Esta é a mesma norma que a de tratamento de programas anteriores, de utilização de ferramentas e de registros de rastreamento.

## 论文数据结构(A forma do papel)

```mermaid
flowchart TB
    Paper[Paper 论文] --> Meta[元数据]
    Paper --> Sections[章节列表]
    Paper --> Figures[图列表]
    Paper --> Bib[参考文献列表]
    Meta --> Title[标题]
    Meta --> Authors[作者]
    Meta --> Abstract[摘要]
    Sections --> Sec1[Section: id, title, body, cites]
    Figures --> Fig1[Figure: id, path, caption, label]
    Bib --> Entry1[BibEntry: key, fields]
```

Cada parágrafo é um Python comum.`Paper`Até LaTeX 字符串的纯函数(Pure Function) ・・・ execução framework pode ser em 染前检查论文:统计章节、列出缺失图文件,并检查每个 `\cite{key}`Todos os cidadãos têm que responder.`BibEntry`- Não.

## 染契约 (o contrato de renderização)

O crustador garante três características. Primeiro, cada imagem no esqueleto de um.`\begin{figure}`块,并带有 `fig:<id>`O segundo, cada capítulo dá um.`\section{}`, e não tem .`sec:<id>`形式的稳定标签,使交叉引用可以工作──第三, referência do documento `\bibliography`块,其 `references.bib`恰好包含论文声明的条目,不多也不少──

违反任何一条都会导致染错误,而不是警告──骨架就是契约;染时静默丢弃一张图,就是违反契约──

## 从实验注入图(Figura de injeção de experiências)

O curso anterior deste sentido é gerado em forma JSON 清单生成实验输出.`Figure`- Não.

```mermaid
flowchart LR
    Exp[experiment.json] --> Reader[read_experiment_manifest]
    Reader --> Figs[Figure 列表]
    Figs --> Paper[Paper.figures]
    Paper --> Render[render_latex]
    Render --> Out[paper.tex]
```

O processo de inserção é determinante. O ID do gráfico é derivado do nome do processo de inserção. O gráfico é derivado do processo de inserção.

## 模拟正文生成器 (O gerador de prosa ridicularizado)

本课不调用模型── Não é o que eu quero dizer.`MockProseGenerator`读取提纲结构,并以确定性方式输出正文──提纲为每章提供一个短字串──生成器将这个字串扩展为两个短段段,并融入章节标题──只有提纲声明图和文献引用时,生成的正文才会提及它们──

É o que significa que o gerador de texto é um objeto configurável (callable): o gerador de texto é um gerador de texto, o ambiente é um gerador de texto, o resto do processo é um gerador de texto.

## 清单输出(A saída manifesto)

撰写器向输出目录写出三个文件──

```mermaid
flowchart TB
    Writer[PaperWriter.write] --> Tex[paper.tex]
    Writer --> Bib[references.bib]
    Writer --> Man[manifest.json]
    Man --> F[引用的图]
    Man --> C[使用的文献引用]
    Man --> S[已渲染章节]
```

O ciclo de avaliação da classe seguinte é um ciclo de avaliação da classe seguinte.

## 校验关卡(Porta de validação)

写入任何文件之前,撰写器执行四项检查──

1. Cada documento de identificação é único.
2. Cada capítulo .`cites`字段引用的参考文献键,都已在论文中声明──
3. 摘要非空──
4. 标题非空──

O que é que é que é?`PaperValidationError` Execução do quadro vai apresentar essa causa como um modelo de fracasso.

## 如何阅读代码(Como ler o código)

`code/main.py`Definindo`Paper`- Não.`Section`- Não.`Figure`- Não.`BibEntry`- Não.`PaperValidationError`- Não.`MockProseGenerator`- Não.`PaperWriter`和 `render_latex`Função:`write`方法接收输出目录, escrever `paper.tex`- Não.`references.bib`和 `manifest.json`- Não.`read_experiment_manifest`辅助函数将实验清单列表转换为 `Figure`- Não.

`code/tests/test_paper_writer.py`覆盖: 无章节的骨架染、含两个章节和两个张图的完整染、缺失文献引用检查、图 ID 重复检查、清单内容,以及 LaTeX字符串契约(cada capítulo saiba um `\section{}`, por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por dia , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por , por ,`\begin{figure}`)。

## 进一步探索(Vamos mais longe)

A real realização vai precisar de dois aspectos de expansão.`Paper`结构可生成博客用Markdown 和预览用HTML, 染器成为 `Paper`Segundo, o documento de referência complementar: dado DOI local de armazenamento, o autor, baseado no código de referência obteve BibTeX 条目── ambos têm valor, também pode ser incluído no pré-requisito de não alterar os estrutura-covenant──

O esquema é o núcleo do esquema: em dados declarações capítulo 図と文献引用, para o espaço gerar texto e, em seguida, para o LATEX de saída, para o LATEX de saída.

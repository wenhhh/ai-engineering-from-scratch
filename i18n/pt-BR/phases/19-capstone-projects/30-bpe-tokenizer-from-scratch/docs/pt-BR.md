# Desde零构建 BPE 分词器(BPE Tokenizer Do zero)

> 字节输入,标识输出,再由标识还原同样字节──构建现代文本模型仍然依赖的起点:分词器(Tokenizer)──

**Type:** Build
**Languages:** Python, TypeScript
**Prerequisites:** 第 04 阶段课程、第 07 阶段 Transformer 课程
**Time:** 约 90 分钟

## Objectivos de aprendizagem)
- Desde original textbook语料库(Corpus) training字节对编码(Byte-Pair Encoding,BPE)词表,反复合并最频繁的相邻符对──
- 实现确定性合并表(Merge Table), é aplicado em novos textos para gerar palavras (Subverbal)
- A partir de agora, o sistema de transferência de dados será executado em um formato de UTF-8 que permite a transferência de dados para o seu código de identificação.
- 预留并保护特殊词元(Togo especial,`<|endoftext|>`- Não.`<|pad|>`), para que permaneçam completas no treinamento e na definição.
- Compreender por que o alfabeto está em uso na língua inglesa.

```figure
cap-bpe-merge
```

## 基本框架 (o quadro)

语言模型从不直接看文本,只看整数――分词器负责字符串与整数列表之间的双向映射―― essa camada de erro, cada perda de curva no treinamento operação é medida por um erro de objetos――

O método é muito simples: a partir de uma matriz conhecida, encontrar o maior número de símbolos próximos do texto, juntar-se para um novo símbolo, repetindo-se até que o texto atinja o seu objetivo.

Nós construímos uma edição de nível de caracteres.

## O gasoduto)

```mermaid
flowchart LR
    A[原始语料文本] --> B[逐词拆分为字节]
    B --> C[统计相邻符号对频率]
    C --> D{符号对表为空？}
    D -- 否 --> E[合并最频繁的符号对]
    E --> F[将合并追加到合并表]
    F --> G[词表增加一个标识]
    G --> C
    D -- 是 --> H[最终词表与合并表]
    H --> I[编码新文本]
    H --> J[将标识解码回字节]
```

 training end and reasoning end sharing                                                                                                                                                                                                                                                           

## 字节字母表(O alfabeto em byte)

Antes de qualquer combinação ocorrer, cada entrada de caracteres pode ser feita por um formulário de expressão. Depois de uma zona de caracteres, podemos excluir um pequeno número de caracteres especiais de forma completa do fluxo posterior da combinação.

预分词器(Pretokenizer) em treino pré-frontal空白与标点边界分语料──没有这个步骤,BPE 合并会跨越单词边界,词表中就会充满常见完整短语──有分分,合并限制在单词内部,结果更能泛化──

## 训练循环 (O ciclo de treinamento)

Cada treino faz três coisas: percorrer cada palavra no linguagem, estatisticar a frequência de aparição de cada parábola em cada sequência de símbolos atuais, e de acordo com a frequência de adição da palavra em si; selecionar o parábola de símbolos mais alto; transformar cada aparição desse símbolo em um único novo símbolo, sua identificação na próxima posição em branco da tabela de símbolos.

```mermaid
sequenceDiagram
    participant Corpus as 语料 Corpus
    participant PairCount as 符号对计数 PairCount
    participant MergeTable as 合并表 MergeTable
    participant Vocab as 词表 Vocab
    Corpus->>PairCount: 统计相邻符号对
    PairCount->>MergeTable: 选择最高频符号对 (a,b)
    MergeTable->>Vocab: 分配新标识 new id = a+b
    MergeTable->>Corpus: 将每个 (a,b) 改写为新标识
    Corpus->>PairCount: 为下一步重新计数
```

Cada passo é o custo e o conteúdo da lista de sequências de símbolos. Para um milhão de palavras e dez mil identidades, o ciclo pode ser concluído em segundos, pois, à medida que a combinação é realizada, a sequência de símbolos continua a ser reduzida.

## 编码新文本(Encoding texto fresco)

推理不调用合并计器,而是按学习顺序应用合并表. 推理不调合并计器,而是按学习顺序应用合并表. 推理不调调合并计器,而是按学习顺序应用合并表. 推理不调调合并计器,而是按学习顺序应用合并表.

按排序值应用合并, torna o código com certeza,并与相同输入的训练行为一致──最早学到的合并位于表首,最先应用──若两个合并都可用于同一位置,排序值较低优先──

## 特殊词元(Tocos especiais)

O conhecimento de palavras especiais nunca será gerado por um fluxo ordinário de letras, necessitando de um pre-resistente manual.

- `<|endoftext|>`Em pre-treinamento (pre-training) em meio a uma separação de documentos, diga ao modelo:新文档从这里开始, não deixe o anterior entrar em seu último.
- `<|pad|>`填充短序列,使批次成为矩形张量(Tensor) ・・・训练时损失掩码(Loss Mask) 会屏蔽它──

O codificador aceita um permitindo a entrada de sinais de palavras especiais.`<|endoftext|>`和 `<|pad|>`按组成它们的字节分词; quando iniciado, estes字符串映射到预留标识, não participar de qualquer合并──

## 往返保证(Garantia de viagem de volta)

Antes de codificar, deve ser preciso de precisar o seu original para inserir o código. Depois de codificar, cada código deve ser combinado com um código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de código de

Este curso contém um conjunto de textos de texto, que contêm expressões de textos e letras.`<|endoftext|>`O que é que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é o que é?

## 本课不实现的内容(O que esta lição não faz)

Este curso não constrói um sistema de expressão normal que impulsiona a utilização de grandes máquinas de produção de palavras. Aqui, apenas ao longo do espaço e do ponto de referência, basta fazer uma simples separação, para que haja uma combinação razoável no material de treinamento de pequenos formatos, mantendo o mesmo acordo com o curso seguinte.

O Python 循环不到一秒即可完成. O método direto do Python 循环不到一秒即可完成.

## 代码阅读指南(Como ler o código)

`main.py`Definir quatro objetos:`BPETokenizer`保存词表、合并表和特殊词元表;`train`é um ciclo de treinamento;`encode`É um caminho de acção;`decode`负责字节拼接──文件末尾的演示用内置语料训练小型分词器,编码一个留出句子,将标识解码还原,并印两者──`code/tests/test_bpe.py`Testes de fixação de testes de regresso à natureza, palavras especiais, pré-reserva e sequência de correlação.

运行演示, então pegar o objetivo de palavras de 300 改为 600, observar como a codificação da frase é reduzida.

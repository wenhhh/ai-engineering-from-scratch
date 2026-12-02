# 滑动窗口分词数据集(Token Dataset com Janela Deslizante)

> Pre-training (Pre-training) Processos DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA DATA     DATA        DATA    DATA               DATA                     DATA                                                                                                                                                                    

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 04 的课程、阶段 07 的 Transformer 课程、本阶段第 30 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)
- Apenas调用一次分词器(Tokenizer),将原始语料库转为词元 ID 流──
- 按可配置的重叠步幅(Stride),将 ID 流切分为定长窗口──
- 构建 PyTorch Dataset, retornar para usar 下一词元预测 下一个代号预测)
- Usar DataLoader  embalar dados, para cada treinamento de rotas de tempo (Epoch) definir sementes para determinar a ordem de desordem.
-  análise de escala  balanço entre redundância e tamanho de conjunto de dados válido

```figure
cap-sliding-window
```

## 总体框架(O quadro)

预训练每次读取一批词元 ID 并更新模型──每批数据的形状由训练契约(Contrato de treinamento) Fixed──对于因果语言模型(Causal language model),批次包含形状为`(B, T)`de entrada ID e forma `(B, T)`O objetivo ID, o objetivo é a entrada para o resultado de um movimento esquerdo.

Este curso construirá este arquivo. Este curso irá transformar o texto em um longo e único formato de lista de ID.

## 形状契约(O contrato de forma)

因果语言模型(Causal LM) 接收形为 `(B, T)`De identificação, entre eles.`B`é grande quantidade de lote,`T`É o que eu quero dizer.`t`O objetivo é a posição.`t+1`O que significa que cada treinamento está coberto por um modelo.`T+1`个原始 ID──窗口步幅控制相邻样本的重叠程度──

```mermaid
flowchart LR
    A[原始语料文本] --> B[tokenizer.encode]
    B --> C[一维 ID 列表]
    C --> D[滑动窗口切分器]
    D --> E[(id_window_0)]
    D --> F[(id_window_1)]
    D --> G[(id_window_n)]
    E --> H[PyTorch Dataset]
    F --> H
    G --> H
    H --> I[使用种子打乱顺序的 DataLoader]
    I --> J[每批 B x T+1 个 ID]
    J --> K[拆分为输入与目标]
```

O aparelho não vai atravessar a fronteira da biblioteca de textos. Se o ID da última janela não for preenchido.`T+1`- Não, não. - Não, não.`<|pad|>`O preenchimento final é também um bom método, mas vai fazer perder a mascara) mais complexo.

## Por que usar uma janela deslizante)

预训语料库 é uma longa ID 流. Se o modelo só vê uma janela não sobrepostada, cada modelo de treinamento apresenta o que ele está fazendo.`T`边界都固定不变──调整步幅会移动这些边界,让模型接触更多样子下一词元预测任务──

步幅为 `T`时生成不重叠窗口──步幅为 `T // 2`时重叠比例为 50%,有效数据集大小加倍――步幅为 `1`时重叠最多, data set大小增至原始 `T`O custo é o aumento da quantidade de cálculo por rodada, o benefício é o aumento da fronteira. A maioria dos treinos pré-trabalhos usa o passo em frente com o longo de longo de baixo, pois a própria biblioteca de linguagem já ultrapassa a escala de um modelo de processamento de uma rodada, o que não é suficiente para aumentar a diversidade da fronteira.

## Set de dados 类(A classe de set de dados)

O conjunto de dados PyTorch  deve implementar dois métodos.`__len__`Voltar a quantidade de amostras,`__getitem__`Em forma de um volume de dados, retornará a uma amostra. Este conjunto de dados save the ID 流和步幅.

```mermaid
sequenceDiagram
    participant Trainer
    participant DataLoader
    participant Dataset
    participant Tokenizer
    Trainer->>DataLoader: iter(dataloader)
    DataLoader->>Dataset: __len__
    DataLoader->>Dataset: __getitem__(i)
    Dataset->>Dataset: window = ids[start:start+T+1]
    Dataset->>DataLoader: (input_ids, target_ids)
    DataLoader->>Trainer: 批次包含 (B,T) 输入、(B,T) 目标
    Note over Tokenizer,Dataset: tokenizer.encode 仅在构建时运行一次
```

移动一位的操作在 `__getitem__`Incompleted── Dataset  Retorno `(input, target)`, entre os `input = window[:-1]`- Não .`target = window[1:]`◊ ambos são PyTorch 长整型张量 (Long tensor) ◊ training loop (long tensor) ◊ os traçará como dados verdadeiros (Ground truth) ◊

## 确定性打乱 (mistura determinista)

 configuração `shuffle=True`O DataLoader usa PyTorch 随机数生成器──显然传入一个按轮次设置种子 的`torch.Generator`, cada re-operação pode obter o mesmo resultado perturbado. Quando você compara apenas um superparâmetro (Hyperparameter) em dois treinos diferentes, isso é importante.

O código de instrução é muito simples:`epoch_seed = base_seed + epoch_index` Se a semente base é inserida na construção, o treinador aumenta a sequência de rotas ao início de cada rodada.

## 批次采样器 (partida de amostragem)

PyTorch 默认采样器以均随机、无放回方式选择索引, é precisamente o comportamento necessário para o pre-entrenamento.`__getitem__`共  `B`Segundo, e acumula resultados para formar lotes.

Para simplificar a realização, este curso é reservado.`num_workers=0` produção, formação, processo de trabalho`__getitem__`调用──在本管线中, fazer isso não tem efeito, pois o trabalho real é apenas fazer pedaços de volume na memória, embora com um conjunto de dados API pode apoiar diretamente o processo de trabalho──

## 计算样本数量(Exemplos de contagem)

对于长度为 `N`de ID 流、上下文长度 `T`E a velocidade`S`,样本数为 `max(0, 1 + (N - (T + 1)) // S)` Esta aula fornece este cálculo através do método estático do conjunto de dados, fazendo com que o treinador não precise percorrer e possa calcular o número total de etapas por rodada.

## 本课不涉及的内容(O que esta lição não faz)

Este curso não é baseado em dados de fluxo de disco. O texto é completamente codificado em memória e é guardado em uma única quantidade.

Este curso não trata de estruturas de documentos múltiplos, mas considera a biblioteca de linguagens como um fluxo de identificação contínuo.`<|endoftext|>`ID para codificar arquivos entre as fronteiras.

## 如何阅读代码(Como ler o código)

`main.py`Definiram duas classes e uma função auxiliar.`SlidingWindowDataset`É o conjunto de dados PyTorch;`make_dataloader` Retorno do DataLoader configurado e com gerador de sementes;`_encode_corpus_to_ids`执行一次性分词器调用──文件底部的演示在进程中构建小型分词器,编码内置语料库,构建数据集和数据载机,打印一批次,并断言形状契约成立──`code/tests/test_dataset.py`O teste central fixa a fórmula de cálculo das janelas, a natureza, a determinação e a relação de peso da escala de um movimento.

运行演示, então será de 16 改到32 改到下文长度, observe como o número de amostras por rodada pode ser reduzido.

# HDF5 分词语料库(HDF5 Corpus Tokenized)

> O material de texto para download deve ser adotado por um treinador capaz de ler em linha rapidamente. O JSONL no disco não pode suportar 16 processos de carga de dados, com HDF5 de um conjunto de dados integrado de blocos, que pode ser ampliado.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- Usando a determinação de blocos, será o arquivo escrito em modo expansível HDF5 整数数据集──
- O resultado é um resultado positivo, mas não é um resultado positivo.
-  através de páginas de cache de apoio HDF5 块布局回读词元, para que o carregador de dados apenas em lote de copiar para lote de cache.
- 实现滑动窗口(Sliding window) Data loaders,以明确的打包(Packing) regras

## 问题(O problema)

O treinamento de modelos de linguagem moderna é feito por várias décadas de trabalho com uma velocidade de centenas de milhares de amostras por segundo.$O(1)$随机访问的 平词元流──

HDF5                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                           `tokens[3_200_000 : 3_208_192]`切片,HDF5 vai precisar de super切片(Hyperslab) de página de cache copiada para o novo número de números de distribuição NumPy.

Construir dificuldade consiste em fazer o seu arquivo ser confiável.  Compreensão de dados com facilidade de utilização: cada arquivo escreverá tornará o HDF5 fragmentado e desnecessário.

## 概念(O conceito)

```mermaid
flowchart TD
  JSONL[JSONL 文档] --> Tokenize[增量分词]
  Tokenize --> Buffer[追加到内存缓冲区]
  Buffer --> Flush{缓冲 >= 块大小？}
  Flush -- 否 --> Tokenize
  Flush -- 是 --> Resize[扩容 HDF5 数据集]
  Resize --> Write[将缓冲写入新范围]
  Write --> Buffer
  Buffer --> Close[最终刷新 + 关闭]
  Close --> ShardDone[分片文件完成]
  ShardDone --> MMapRead[分块读取]
  MMapRead --> Window[滑动窗口数据加载器]
  Window --> Train[训练批次]
```

### 正确使用可扩容 HDF5(Redesisable HDF5 feito direito)

词元数据集以 `maxshape=(None,)`E fixa`chunks=(chunk_size,)`创建──写入时,将词元缓冲到长度为 `chunk_size`O número de dados de um grupo de dados é de um número de dados de um grupo de dados.`chunk_size`, vai ser escrita até um novo alcance. Quando terminar, coloque o restante em um último alcance incompleto.`token_count`截断最后部分──

### 分片写入(Escrever dividido)

单个 HDF5 文件是单点故障──管线并行写分片:阶段 19 第 42 课的每一个输入分片对应一个 HDF5 输出分片──`shards.json`索引分片记录文件路径、词元数、文档数以及词元的 sha256──训练器读取 `shards.json`,计算全局偏移并验证语料──

### 分块读取(Lês em pedaços)

                                                                                                                                                                                                                                                              `swmr=True`模式打开分配给自己的 HDF5 文件,请求 `tokens[start:stop]`△ blocos de transição de calor, HDF5 分块布局使读取开销极低:h5py não faz memória de memória de mapas de arquivos, mas através de HDF5 分块缓存和操作系统页缓存读取整块数据,再从中复制所需的超切片工作── process de não inteiro fisicização dos arquivos:切片复制到数据载器批次缓冲区,组批时复制到锁页内存(Pinned memory) treinamento de张量──热路径每块只调制一次系统,其余是内存访问──

### 滑动窗口数据加载器(carregador de dados da janela deslizante)

只有数据载机知道训练序列长度──它在全局词元流中随机选择起点,读取 `window_size + 1`个词元, retornar `(input, target) = (tokens[:-1], tokens[1:])` Não forçadas por arquivo:`boundary_token_id`,让模型学会使用分隔符── é a norma de um grupo de palavras, também é uma regra que os iniciantes esquecem, por fim, obtêm 8% 训练边界词元、92% natur文本语料──

```figure
cc-hdf5-corpus
```

## 动手实现(Construir)

`code/main.py`实现:

- `Tokenizer`: suficiente demonstração de uso de caracteres, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição, definição,`encode(text) -> list[int]`和 `vocab_size`- Não.
- `HDF5ShardWriter`: abre um conjunto de dados de grande dimensão, vai reduzir o volume de dados para um bloco grande, vai aumentar e escrever, vai fechar`token_count`和 `sha256`记录为 HDF5 属性──
- `ShardedTokenizationPipeline`:代输入文档,路由到写入器,输出 `shards.json`- Não, não.
- `MmapTokenStore`O nome da classe é apenas para o hábito de uso; h5py                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `get_slice(start, stop)`- A.P.I.
- `SlidingWindowDataloader`: From the whole局流随机选窗口,产出 `(input_ids, target_ids)`NumPy 数组──

文件底部演示构建微型内存语料,分词写入两个分片,打开用于分块读取,运行数据载机 10批次,打印批次形和校验和(Checksum)

运行:

```bash
python3 code/main.py
```

O livro foi publicado em 0 e foi publicado em 0 e em 0

## 生产模式 (patrões de produção)

O programa de formação será desenvolvido em quatro modalidades:

**块大小匹配典型读取（Chunk size equals the typical read）。**訓練器每样本读取 `window_size + 1`个词元──将 HDF5 块设为 `window_size`O número de vezes, para que a leitura e a armazenagem de páginas sejam em conjunto.

**词元数存在属性中，而非数据集中（Token count in attributes, not in the dataset）。**O bloco não pode ser completado, o bloco pode ser apenas um pedaço.`token_count`存为数据集的 HDF5 属性,让读取器按此值截断──否则读取器越过真实末尾读到零填充词元,模型就会学习预测零──

**分片 sha256 与并行验证（Sharded sha256 with parallel verification）。**Cada pedaço tem sua palavra-chave de caracteres independentes.

**两端都使用 `swmr=True`，写入器设置 `libver="latest"`。**单写多读(Single-Writer-Multiple-Reader) modelo requer escre-`libver="latest"`打开,提前创建全部数据集,重新设置 `file.swmr_mode = True` Depois de cada expansão, deve ser adaptado `dataset.flush()`, deixe-me`swmr=True`打开的读取工作进程见一致数据──遗漏 `libver="latest"`Ou, após a alteração da estrutura, a atividade do SWMR, é a causa comum de falhas.

## 实际应用(Use It)

Modelo de produção:

- **每源分片一个 HDF5（One HDF5 per source shard）。**下载器(第 42 课) cada URL 输出一个分片;分词(本课) cada fonte分片输出一个 HDF5──1:1 映射使断点恢复和部分失败恢复简单──
- **边界词元 ID（Boundary token id）。**边界词元属于分词器词汇表, é o único injectado do data loaders.
- **以 `shards.json` 为事实来源（Source of truth）。**添加分片 significa escrever HDF5、计算 sha256、追加条目── quando o treinador inicia a leitura, absolutamente não depende do catálogo do listado──

## 交付成果(Enviá-lo)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `outputs/skill-hdf5-tokenized-corpus.md`应说明: 哪个分词器供应管线、什么块大小匹配训练器窗口、`shards.json`Em posição no controle de versão, bem como como como o processo de trabalho distribuir os documentos.

## 练习(Exercícios)

1. 给 HDF5 写入器添加 `--compression gzip`标志,测量演示语料的吞吐量代价,为默认值选择提供理由──
2.  para o portão de dados de janelas de deslizamento adicionar sementes de determinação, verificar que duas operações da mesma semente produzem um lote completamente igual
3. 添加 `--validate`模式,读取每个分片,重新计算词元 sha256,与 `shards.json`Comparar: CI 应在训练前运行它.
4. Comparar o volume de blocos de dados de um volume de janelas de um volume de um volume de dados de um volume de um volume de um volume de dois ou mais blocos de dados de um volume de um volume de janelas de um volume de um volume de um volume de um volume de um volume de um volume de um volume de dois ou mais, o impacto de um volume de dados de um volume de dois ou mais blocos de dados de um volume de um volume de janelas de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de um volume de dois vezes mais de um volume de um volume de um volume de dois vezes de um volume de um volume de um volume de um volume de dois vezes de um volume de um volume de um volume de um volume de um volume de dois vezes de um volume de um volume de um volume de um volume de um volume de dois vezes de um volume de um volume de um volume de um volume de um volume de dois de um volume de dados.
5. 添加 `--max-document-tokens`标志,写入时截断超长文档,说明对在读中决定截断的权衡──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 可扩容数据集（Resizable dataset） | “仅追加（Append-only）” | 具有 `maxshape=(None,)` 的 HDF5 数据集，通过 `resize` 调用按块大小增长 |
| 分块布局（Chunked layout） | “HDF5 如何存储” | 固定大小的磁盘块，HDF5 将其作为整体读取并缓存，使数据加载器能够低成本连续读取 |
| `swmr` 模式（Mode） | “边写边读（Read-while-write）” | 单写多读模式，使数据加载工作进程安全共享文件 |
| 分片索引（Shard index） | “shards.json” | 所有词元分片的持久索引，包含偏移与内容哈希 |
| 滑动窗口（Sliding window） | “训练样本（Training sample）” | 全局词元流的定长切片，训练器将其与移位一位的目标配对 |

## 延伸阅读(Ler mais)

- [HDF5 分块文档（HDF5 chunking documentation）](https://support.hdfgroup.org/documentation/hdf5/latest/hdf5_chunking.html)O que é o "conjunto de dados"
- [h5py 用户指南（h5py user guide）](https://docs.h5py.org/en/stable/):HDF5 Python 绑定
- [h5py 分块存储（h5py chunked storage）](https://docs.h5py.org/en/stable/high/dataset.html#chunked-storage):h5py 如何读取分块数据集并设置分块缓存大小
- 阶段 19 第 42 课:提供本课分词输入的下载器
- 阶段 19 第 44 课: Usar este data loaders de seu余弦调度
- 阶段 19 第 45 课: Packaging training step of AMP 循环

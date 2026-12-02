# Grande Corpus Downloader)

> O treinamento de um modelo de linguagem já começou muito antes da primeira fase de divulgação. O material tem que ser baixado, desligado, re-re-recuperado e também o programa de recuperação de pontos deve ser baixado na rede até 4% antes da interrupção.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 第 30–37 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- - Não .`urllib`流式读取远程分片,并用 `zstandard`Não é preciso arquivar o ficheiro inteiro.
-                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              `Range`Por favor, recuperação do download.
- Para cada arquivo construir MinHash  assinatura, usar em locais sensíveis 哈希(Local-sensitive hashing,LSH)分桶,让近重发生碰撞──
- 输出包含内容哈希、字节大小、文档数量和去重判定分片清单(Shard manifest) ⋅

## 问题(O problema)

A primeira vez em 200 GB de linguagem durante o treinamento, a descarga da rede foi de 41%`urllib`异常退出──第二次在78% 中断──等到99%,你已重写循环三次──从一开始就必须设计两种故障处理:部分下载恢复和重复文档移除── ambos têm um esquema maduro, mas são muitas vezes ignorados, pois a linha de tubulação inicialmente é apenas uma linha de expansão gradual.`requests.get`- Não.

恢复是HTTP 问题── servidor deve cumprir `Range`O cliente deve basear-se em registros de disco de rastreamento de desvio verificado, e deixar que esse desvio continue a existir após a morte do processo.

去重(Deduplication) é uma questão de assinatura. 精确哈希去重漏掉近重复: identica Wikipedia 文章带三种不同的模板页脚, identica código文件带不同许可头, identica blog文章的每个链接都带跟踪参数. MinHash加 LSH 以次线性成本发现这些情况,每个文档支付一个签名,每个签名一次桶查找的成本.

## 概念(O conceito)

```mermaid
flowchart TD
  Source[远程分片 URL] --> Plan[规划清单条目]
  Plan --> Download[带 Range 的流式 GET]
  Download --> Verify[计算部分字节的哈希]
  Verify -->|不匹配| Resume[发起 Range 请求]
  Verify -->|匹配| Decompress[流经 zstd 解压]
  Decompress --> Iterate[迭代 JSONL 文档]
  Iterate --> Sig[MinHash 签名]
  Sig --> Bucket[LSH 桶查找]
  Bucket -->|新文档| Keep[追加到分片]
  Bucket -->|近重复| Drop[丢弃并记录判定]
  Keep --> Manifest[更新清单条目]
  Drop --> Manifest
  Manifest --> Done[输出分片清单]
```

### Utilize urllib 流式传输(Streaming com `urllib`)

标准库 `urllib.request.urlopen`Retorno dos documentos objetos.`zstandard.ZstdDecompressor().stream_reader`Em seu livro, o livro foi publicado em 17 de julho de 2012 e é publicado em 17 de julho de 2012.

### Use Range 恢复(Resume com `Range`)

Downloader para cada pedaço escrever dois documentos:`.partial.json`检查点──检查点记录 `verified_bytes`- Não.`expected_size`- Não.`sha256_prefix`(对前 `verified_bytes`个字节计算)及来源 URL──启动时读取检查点,对磁盘字节重新计算 `sha256_prefix`, apenas há correspondência para recuperar. Se há erro, basta abandonar parte do arquivo e re-descarregar do zero.

### MinHash 加 LSH(MinHash mais LSH)

MinHash usa o espaço fixo para avaliar duas coleções de Jaccard (Jaccard) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo) (paralelo)`k`个最小哈希值组成,每个独立哈希函数一个──两份文档的Jaccard相似度为 个`s`Quando, a probabilidade de assinatura de qualquer um dos números é`s`- Não.

LSH 再将 `k`个分量分成                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        `b`- Não, não.`r`行, entre eles `k = b * r`◊ Duas matérias-primas são, pelo menos, propensas a colisões entre um e outro.`1 - (1 - s^r)^b`, em passagem`(b, r)`调节的 `s`值近形成值──典型语料去重值为 `s = 0.8`,LSH`k = 128`- Não.`b = 32`- Não.`r = 4` alcançar este valor 🏼

### 作为契约的分片清单(Fragmento manifesto como um contrato)

O único resultado permanente do download é o seguinte: o download de um bloco de dados em formato de bloco de dados, em que o bloco de dados é um bloco de dados em formato de dados, em que o bloco de dados é um bloco de dados em formato de dados.

```figure
cap-corpus-downloader
```

## 动手实现(Construir)

`code/main.py`实现:

- `ShardPlanner`:读取分片 URL 列表,生成规划中的清单条目──
- `StreamingDownloader`- Não .`Range`de `urllib`流, escrever documentos temporários, cada bloco de dados atualizar `.partial.json`检查点,恢复时验证 sha256 前──
- `ZstdDocIterator`:用 `zstandard.ZstdDecompressor`包装类文件流, cada produção é feita por um arquivo.
- `MinHasher`: usar um grupo fixo de hash seeds, para`k`- Não.
- `LSHIndex`A situação é muito mais difícil.
- `Dedup`O conjunto de documentos e índices`keep`Ou `near_duplicate`,并附匹配分片 ID──
- `ManifestWriter`Recolher, escrever, escrever`manifest.json`- Não.

文件底部演示在磁盘构建小型合成语料, us `zstandard`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `file://`URL, baixar, reimprimir e fazer uma lista.

运行:

```bash
python3 code/main.py
```

O livro é zero e é impresso em todos os tipos.

## 生产模式 (patrões de produção)

Quatro modos vão expandir este curso para o material de verdade.

**先检查点，后写入（Checkpoint before write）。**Para fazer isso, é preciso fazer isso.`.partial.json` Execução `fsync`△否则断电会使顺序颠倒:分片字节已落盘,检查点没有记录,下一次恢复认为已验证字节更少,重复追加后使文件损坏──先检查点,再写入,这与预写日志(Escrever-ahead log) seguir a mesma regra──

**分片 LSH 索引（Sharded LSH index）。**Em 200 GB, cobrindo todo o material de texto, um único índice LSH não é armazenado em memória. Em segundo lugar, o índice LSH não é armazenado em disco, só se faz uma consulta para o novo nome.

**使用墓碑，而非删除（Tombstone, not delete）。**丢弃的重复项在清单中记录为 `near_duplicate`,并附与其碰撞的文档所在分片 ID;;删除会丢失重复项与保留项的关联;;墓碑(Tombstone) conservar o guião de auditoria, para que o processo de descida possa reconsiderar o valor;;

**清单中逐分片 sha256，再加清单 sha256（Per-shard sha256 in the manifest, plus a manifest sha256）。**O próprio sistema também tem conteúdo. O atacante modifica um documento e pode destruir todo o tubo.

## 实际应用(Use It)

Modelo de produção:

- **每次 CI 运行都可恢复（Resume on every CI run）。**O operador CI é temporário, o baixador deve assumir que cada disco seja totalmente novo e que seja recuperado de caixas ou remotas.`--cache-dir`É um sinal de primeira classe.
- **先去重，再分词（Dedup before tokenization）。**O mesmo arquivo de tratamento, dividido em dois, aumenta o custo, mas não perde os ganhos.
- **清单作为合并门禁（Manifest as merge gate）。**訓練 from fixed submitting read清单 sha256──新数据集版本需要新的清单提交──代码与数据的联系依赖于 git,而不是口头约定──

## 交付成果(Enviá-lo)

                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                             `outputs/skill-corpus-downloader.md`应说明: quais URLs 供下载器使用, checkpoint目录如何布局,去重用片段宽度, `(k, b, r)`Três grupos, bem como a posição no controle de versão.

## 练习(Exercícios)

1. 添加 `--shingle-width`标志,测量宽度 3、5、9 下去重判定变化,为默认值选择提供理由──
2. 通过嗅探魔数字节,在 zstd 之外添加 gzip 支持──下载器不应要求调用者指定编解码器(Codec)──
3. 添加 `--resume-only`模式, no checkpoint就拒绝新下载──                                                                                                                                                                                                                                                         
4. Transferir o índice LSH para a prateleira ou para o ficheiro, em comparação com a produção da versão de memória.
5. 启动时添加清单 sha256 检查――若磁盘清单与 `manifest.lock`中哈希不符,下载器应默认拒绝运行(Falhou fechado)

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|-----------------|------------------------|
| 分片（Shard） | “一个文件” | 自包含语料切片，有自己的 sha256，是恢复与去重的单位 |
| MinHash 签名（MinHash signature） | “指纹（Fingerprint）” | 集合的 `k` 分量摘要，每分量为一个独立哈希在集合上的最小值 |
| LSH 带（LSH band） | “桶（Bucket）” | 一组 `r` 个签名分量，作为碰撞检测的单个桶键 |
| 已验证字节（Verified bytes） | “恢复偏移（Resume offset）” | 磁盘上 sha256 前缀与检查点匹配的字节，是唯一安全恢复偏移 |
| 清单（Manifest） | “索引（The index）” | 下载器产出内容的单一持久记录，包含内容哈希 |

## 延伸阅读(Ler mais)

- [RFC 7233](https://datatracker.ietf.org/doc/html/rfc7233):HTTP Range Pelicul, é o protocolo de recuperação
- [Zstandard 格式规范（Zstandard format specification）](https://datatracker.ietf.org/doc/html/rfc8478): fazer o processo de solução de pressão
- [最小哈希（MinHash）](https://en.wikipedia.org/wiki/MinHash): 本课使用的签名族
- [局部敏感哈希（Locality-sensitive hashing）](https://en.wikipedia.org/wiki/Locality-sensitive_hashing)O programa de reestruturação
- 阶段 19 第 43 课: downloader 供给的 HDF5 分词语料
- 阶段 19 第 44 课: 余弦调度
- 阶段 19 第 45 课: utilizar o ciclo de

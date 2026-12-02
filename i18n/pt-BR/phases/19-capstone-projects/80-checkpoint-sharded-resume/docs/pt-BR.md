# 分片检查点与原子恢复 (Ponto de Controle e Resumo Atômico)

> 700 bilhões de parâmetros de treinamento tarefas a cada poucos minutos em que se encontra por causa de falhas de ponto suspenso. O processo de verificação de ponto de decisão perdeu 30 minutos ou 30 horas.

**Type:** Build
**Languages:** Python
**Prerequisites:** 阶段 19 路线 C 第 42–49 课
**Time:** ~90 分钟

## Objectivos de aprendizagem)

- A lista de registos de propriedade
- Utilize atom write in mode ([[Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Predefinição:Prede
- Desde o re-estabelecimento, verificam que os fp16 de cada categoria são iguais aos ZeRO   optimizator status por ordem de caracteres.
- 论证清单模式如何防守世界规模 变化、分片数不匹配和部分写入三种失效──

## 问题(O problema)

Normal checkpoint vai ler todos os parâmetros e o estado do optimizador para o rank 0,汇集后写单文件――700亿模型 significa 1.1 TB 状态通过一个排列的网络端口――写入阻塞其余排列,它们空等汇集――I/O 带宽取决于最慢单 GPU 网络链路,而不是聚合带宽――

O que é que é o problema? O que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que é que

## 概念(O conceito)

```mermaid
flowchart TD
  S0[rank 0 状态] --> W0[写入 rank0.bin.tmp]
  S1[rank 1 状态] --> W1[写入 rank1.bin.tmp]
  S2[rank 2 状态] --> W2[写入 rank2.bin.tmp]
  S3[rank 3 状态] --> W3[写入 rank3.bin.tmp]
  W0 & W1 & W2 & W3 --> M[写入 manifest.json.tmp]
  M --> R[将全部 .tmp 重命名为最终名称]
  R --> Done[检查点完成]
```

### 清单模式(Esquema Manifestado)

```json
{
  "world_size": 4,
  "step": 1234,
  "wall_clock_seconds": 4521,
  "shards": [
    {"rank": 0, "path": "rank0.bin", "sha256": "...", "param_shard_offset": 0, "param_shard_numel": 65536},
    {"rank": 1, "path": "rank1.bin", "sha256": "...", "param_shard_offset": 65536, "param_shard_numel": 65536}
  ],
  "schema_version": 1
}
```

O núcleo é o núcleo.`world_size`让不同规模恢复明确失败,而非静默损坏──逐分片 `sha256`Captura de partes ou deterioros.`param_shard_offset`Com`param_shard_numel`让载机在正确位置重建平坦参数张量──

### 原子写入(Escrever atômico)

标准模式:各分片写入 `<name>.tmp`,清单写入 `manifest.json.tmp`, por um fsync, primeiro renomear cada pedaço, finalmente renomear o listamento. Em seguida, o mesmo sistema de arquivos renomear o POSIX 原子执行: quer o novo arquivo esteja completo, quer o antigo arquivo esteja presente. Um grupo renomear não é uma transação, portanto, a renomear o listamento é apenas o ponto de submissão. O carregador também irá controlar o listamento.

### 模式 must defense of 三种失效 (três modos de falha contra os quais o esquema deve se defender)

| 失效 | 症状 | 防御 |
|---------|---------|---------|
| World size 改变 | 用 N=4 清单在 N=8 恢复 | 检测清单 world_size 不匹配，明确失败 |
| 分片数不匹配 | rank*.bin 文件少于清单分片数 | 枚举并验证每个分片存在 |
| 部分写入 | 分片在刷新中途截断 | 加载时验证 sha256 |

As defesas de cada um recusam o erro de carga o mais cedo possível; caso contrário, o silêncio pode ser danificado até 100 passos depois da perda.

### Porquê por rank 文件而非一个大文件 ((Porquê por rank files, não um grande arquivo)

POSIX 上 através `O_APPEND`Para um documento e emissão de caracteres para escrever, mas na prática, um fragmentário de um fragmentário de desvio atravessa a região MB, bloqueando a venda e distribuição.

```figure
ci-sharded-checkpoint
```

## 动手实现(Construir)

`code/main.py`实现:

- `ShardManifest`Número de dados, contendo os modelos acima e`to_json`- Não .`from_json`- Não.
- `save_sharded(state_dict_per_rank, dir, step)`Segundo o primeiro documento provisório, o modelo atômico será re-nomeado, cada um dos rango, segundo o estado do sistema, será escrito em seu próprio documento, re-escrito e re-escrito.
- `load_sharded(dir, expected_world_size)`:读取清单,验证各分片 sha256, 回归各级 状态字典。
- 往返测试:构建逐级 状态、保存、加载、断言逐字节相同──

运行:

```bash
python3 code/main.py
```

输出:写入 4 个分片文件和清单, 再重新加载,验证逐字节相同──

## Modelo de produção em silêncio)

Três modos de fazer checkpoint suficientemente estável, disponível para entrega.

**异步写入。**Produção  em linha independente ou processo escrever ponto de verificação, deixe o treinamento continuar `async_io`O que é que é que é?

**先本地快盘，再异步上传。**Antes de escrever NVMe, re-oñcer a S3 ou GCS── dois níveis de modo de fazer o checkpoint dentro do grupo recuperar rapidamente, simultaneamente para o grupo de fora de registo.

**轮换很重要。**Produção Restaurado Recent K 个检查点(normalmente 35),淘汰最旧──无轮换,磁盘中途写满,下个检查点失败──有轮换,下次保存先删除最旧,释放预算──

## 实际应用(Use It)

Modelo de produção:

- **DeepSpeed 检查点。** `deepspeed.save_checkpoint(tag=step)`写逐级 文件及指向当前标签 `latest`- Não.
- **PyTorch FSDP 检查点。** `torch.distributed.checkpoint`保存分片状态, por `Planner`Decidir por classificação.
- **NeMo。**E-União`save_to_checkpoint`API embalagem DeepSpeed com FSDP,并增加元数据──

## 交付成果(Enviá-lo)

第 81 课保存端到端 DDP+ZeRO 运行的分片检查点,在相同世界尺寸重新加载,证明恢复契约成立──

## 练习(Exercícios)

1. 加入异步写入: 线程启动保存, 训练继续; 上次完成前阻塞下次保存。
2. 加入 `last_5_steps`轮换:保留最近 5 个检查点,保存新版本前删除最旧──
3. 加入只使用 CRC的快速验证路径,用于内循环重新加载(轮换将将一个检查点变为新生效版本,不做完整 sha256)。
4. 加入跨世界尺寸 加载:读取清单、拼接、重新分片,将 N=4 重新均衡到 N=8。
5. 上传到模拟 S3(第二目录)并写上传清单,论证双层存储策略──

## 关键术语(Condimentos-chave)

| 术语 | 常见说法 | 实际含义 |
|------|----------------|------------------------|
| 分片检查点（Sharded checkpoint） | “逐 rank 保存” | 各 rank 并行写自身分片文件 |
| 清单（Manifest） | “索引” | 记录分片路径、偏移、sha256 的 JSON 文件 |
| 原子写入（Atomic write） | “先 tmp 后重命名” | 先写 .tmp，再 POSIX rename，使崩溃后旧文件仍生效 |
| 部分写入（Partial write） | “截断分片” | 写入中崩溃产生损坏分片，由 sha256 捕捉 |
| 轮换（Rotation） | “保留最近 K 个” | 写新检查点前删除最旧，使磁盘用量有界 |

## 延伸阅读(Ler mais)

- [DeepSpeed 检查点（Checkpointing）](https://deepspeed.readthedocs.io/en/latest/model-checkpointing.html)
- [PyTorch torch.distributed.checkpoint](https://pytorch.org/docs/stable/distributed.checkpoint.html)
- [POSIX rename 原子性（Atomicity）](https://pubs.opengroup.org/onlinepubs/9699919799/functions/rename.html)
- 阶段 19 第 78 课: 本检查点设计保存的 ZeRO 状态
- 阶段 19 第 81 课:端到端演示往返验证保存状态

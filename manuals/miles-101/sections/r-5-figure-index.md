# 图表索引

> 按出场顺序列出本手册的全部图表，并展示每张图图注所给出的核心论断。

索引中的每一行都链接到对应图表，其中的核心论断直接取自各图表块的 `claim:` 字段。图表中所有实测数据均来自我们在单台 DGX Spark 上的实验运行；手册构建时，数据图表会自动读取[这些运行的汇总数据](manuals/miles-101/capture/gpu/summary/miles-gb10-lab.json)。各图配色遵循导言中的色板约定：

- 蓝色（blue）代表训练器：FSDP actor、其模型权重及其优化器
- 紫色（violet）代表 rollout 推理引擎：负责生成回答的 SGLang 服务
- 绿色（green）代表数据与奖励：提示词、回答、样本组与得分
- 琥珀色（amber）代表生命周期步骤：如训练步中的各个阶段或权重更新
- 青绿色（teal）代表持久化状态：检查点、日志以及汇总文件
- 玫瑰红（rose）代表故障状态：引擎宕机、内存溢出查杀或崩溃
- 灰色（grey）代表 Miles 外部环境：宿主机、Docker 与 Ray

```figure-index
```

Sources: 来自 front.md 与 sections/ 下各文件的 figure 块；manual.json (palette)。

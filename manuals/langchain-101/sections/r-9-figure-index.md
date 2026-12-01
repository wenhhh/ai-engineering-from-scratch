# 插图索引

> 本手册中的每一张插图均按顺序排列，并列出其图注所提出的核心论点。

每一行都链接到对应插图，论点即插图块中的 `claim:` 字段。构建脚本会按出现顺序为每部分中的插图编号，因此图号即它在所属部分中的位置。插图中的实测数据来自 [我们的录制运行](manuals/langchain-101/capture/lab)，每张图表直接读取 [汇总目录](manuals/langchain-101/capture/lab/summary) 中的对应文件。第 9 部分的图表读取 [生产服务的汇总文件](manuals/langchain-101/capture/lab/prodapp-mac/summary)。插图配色遵循前言中的配色表：

- 紫色（violet）代表你的代码：调用方、输入参数与配置
- 蓝色（blue）代表 LangChain：`create_agent`、中间件、消息与工具对象
- 靛蓝色（indigo）代表 LangGraph：图、节点、Pregel 循环与流
- 梅紫色（plum）代表聊天模型与每次模型调用
- 绿色（green）代表工具及其返回结果
- 橄榄绿（olive）代表进程外服务，如模型提供商、LangSmith 或 Ollama
- 琥珀色（amber）代表生命周期：步、下一节点、中断与恢复
- 青绿色（teal）代表持久化状态：检查点、存储及其数据行
- 玫瑰红（rose）代表故障：异常、错误信息或重复发生的副作用
- 灰色（grey）代表 LangChain 之外的环境：Python、依赖包、测试机与操作者

```figure-index
```

Sources: front.md 与 sections/ 下各文件的 figure 块; manual.json（配色表）。（本节来源）

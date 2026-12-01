# 导出并重放中断回答的追踪记录

> 随可重放的已接受事件产物一同交付浏览器组件。

**Type:** Build
**Languages:** TypeScript, Go
**Stage:** 第 4 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

将已接受的事件与终态序列化为版本 1 的追踪记录。replay 通过对每个事件执行 apply 来重建回答，并检查完成状态是否与事件台账一致。可复用的 mount 组件提供恢复、取消、引用显示以及追踪记录下载功能。

## 推演示例

首次中断后立即下载。重放会得到文本 Caf 与状态 interrupted。恢复后下载并重放，则会得到带有 1 条引用的完整 Unicode 回答。如果追踪记录在缺少 complete 事件的情况下声称状态为 completed，则会校验失败。

```figure
pj-streaming-answer-recovery-4
```

## 实现契约

`trace(state):string`；`replay(text):Answer`；`mount(host:HTMLElement,url:string):()=>void`。返回的清理函数会中止正在进行的工作并清空宿主元素。build-browser.ts 将原生 TypeScript 剥离为可导入的浏览器模块；无需任何框架运行时。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py streaming-answer-recovery --init /tmp/streaming-answer-recovery-work
python3 scripts/project_test.py streaming-answer-recovery --stage 4 --path /tmp/streaming-answer-recovery-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

如果需要复现解码器故障，请单独存储传输层的字节追踪记录。此处导出的追踪记录仅记录已接受的应用层事件与状态，而不包含被丢弃的残缺字节。

[Go 标准库](https://pkg.go.dev/std) 与 [Node 标准库](https://nodejs.org/api/)。所有夹具与实现均为原创。

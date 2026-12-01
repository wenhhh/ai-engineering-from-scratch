# 导出脱敏后的助手上下文包

> 在 TypeScript 时间线中消费 Go 生成的上下文包。

**Type:** Build
**Languages:** Go, TypeScript
**Stage:** 第 4 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** 约 2 小时

## 构建目标

导出版本号为 1 的上下文包，包含 rows、observedAt 以及明确的脱敏说明。丢弃原始事件消息与工作负载的 spec/status、标签以及无关注解。TypeScript 会校验该上下文包，并渲染带有 Warning 筛选器与可下载 JSON 包的 HTML 时间线。

## 示例推演

夹具消息中包含一个伪造凭据。它绝不能出现在 Go 输出的 JSON 或生成的 HTML 中。时间线仍会显示 Warning/Failed、计数 4、pod-old 与修订版本 7，使保留下来的证据可供审阅。

```figure
pj-kubernetes-event-storyboard-4
```

## 实现契约

Go 的 `Export(Bundle)(Pack,error)` 组合了分组与关联步骤。TypeScript 的 `parsePack(text)` 会校验版本号、rows、正整数计数与有序的发生时间；`timeline(pack)` 返回经过转义的独立 HTML。

在生成部分产物之前先拒绝畸形输入。测试包含独立于演示夹具的留存记录。

## 运行你的实现

```bash
python3 scripts/project_test.py kubernetes-event-storyboard --init /tmp/kubernetes-event-storyboard-work
python3 scripts/project_test.py kubernetes-event-storyboard --stage 4 --path /tmp/kubernetes-event-storyboard-work --strict
```

初始化会复制累计脚手架，而不会覆盖你的已有工作。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用 README 中的命令运行你自己的输入。

## 检查与扩展

下载筛选后的页面上下文并重新解析。筛选器只改变页面可见内容，而下载文件保留完整的脱敏上下文包。

[Go 标准库](https://pkg.go.dev/std)与 [Node 标准库](https://nodejs.org/api/)。所有夹具和实现均为原创。

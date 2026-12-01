# 通过持久化收件箱对重试去重

> 在确认收到投递之前持久化已接受的标识与请求体。

**Type:** Build
**Languages:** Go
**Stage:** 第 3 阶段，共 4 阶段
**Prerequisites:** 基础函数、集合、JSON，以及适用的前置阶段。
**Time:** ~2 小时

## 构建目标

写入权限为 0600 的临时文件，同步其内容，并通过不覆盖已有文件的原子硬链接发布。在确认成功之前先同步目录。投递文件名采用 ID 的 SHA-256 摘要，以防路径穿越。相同 ID 且原始字节一致属于传输重试；字节发生变化则属于冲突。

## 推演示例

首次签名投递返回 HTTP 202。相同的 ID 与字节返回 200，且不覆盖原有的 acceptedAt。相同 ID 附带新的有效签名但请求体不同时返回 409。旧签名下修改了请求体会在存储前先返回 401。

```figure
pj-signed-webhook-inbox-3
```

## 实现契约

`Accept(dir,id,body,now)(Entry,created,error)`；`LoadEntry(dir,id)(Entry,error)`。Entry 存储 schemaVersion、deliveryId、base64 编码的 body、sha256 与 acceptedAt。`ErrConflict` 用于标识被复用的投递 ID。损坏的已存储记录应遵循失效关闭（fail-closed）原则报错。

在产生部分产物之前先拒绝格式错误的输入。测试包含独立于演示夹具之外的留出记录。

## 运行与验证

```bash
python3 scripts/project_test.py signed-webhook-inbox --init /tmp/signed-webhook-inbox-work
python3 scripts/project_test.py signed-webhook-inbox --stage 3 --path /tmp/signed-webhook-inbox-work --strict
```

初始化会复制累计脚手架，而不会覆盖你已有的代码。请在第一阶段的起始代码中实现 TODO 函数；后续阶段的起始说明会描述新增行为。测试会导入学习者工作区。通过本阶段后，请使用你自己的输入运行 README 中的命令。

## 检查与扩展

在写入与硬链接之间终止进程。未链接的 .pending 文件可能会残留，但永远不会被当作已接受的投递。这套本地文件系统设计依赖硬链接与 fsync 支持；切勿在任意网络文件系统上声称具有等价保证。

[Go 标准库](https://pkg.go.dev/std) 与 [Node 标准库](https://nodejs.org/api/)。所有夹具与实现均为原创。

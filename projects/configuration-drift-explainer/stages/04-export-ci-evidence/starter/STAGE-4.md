`Export(in Input) ([]byte,error)` 仅序列化 `Compare(in)` 的结果。CLI：`go run . --input PATH --out PATH [--check]`。go run 会包装子进程退出码，因此检查精确的退出码 2 时请先编译生成二进制文件。

生成可供助手消费而不接收密钥值的报告。

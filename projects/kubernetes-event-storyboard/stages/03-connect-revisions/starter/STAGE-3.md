`Connect(rows []Row,workloads []Workload) []Row` 返回附带可选 revision 与 investigation 文本的行副本。它不会修改输入切片。修订版本注解键为 deployment.kubernetes.io/revision。

沿所有者 UID 追踪，而不根据名称猜测。

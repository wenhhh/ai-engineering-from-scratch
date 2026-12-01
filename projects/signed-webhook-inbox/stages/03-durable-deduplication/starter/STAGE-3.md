`Accept(dir,id,body,now)(Entry,created,error)`；`LoadEntry(dir,id)(Entry,error)`。Entry 存储 schemaVersion、deliveryId、base64 编码的 body、sha256 与 acceptedAt。`ErrConflict` 用于标识被复用的投递 ID。损坏的已存储记录应遵循失效关闭（fail-closed）原则报错。

在确认收到投递之前持久化已接受的标识与请求体。

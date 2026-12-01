`Replay(dir,id,run,now)(Processing,created,error)`；包含字段 schemaVersion、deliveryId、runId、businessEventId、bodySHA256、processedAt 与 payload。CLI 模式 demo、serve、sign、inspect 与 replay 组合了上述契约。处理器写入本地产物，不会调用带副作用的外部服务。

在保持传输层去重不变的前提下显式发起新的处理运行。

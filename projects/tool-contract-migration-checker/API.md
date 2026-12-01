# 公开实现契约（Public implementation contract）

工具契约迁移检查器用于评估可调用工具在变更前后的 JSON Schema，并针对已记录的调用检查向后兼容性。

### main.py

```python
def load_contract(raw: Any) -> Dict[str, Any]
def load_calls(raw: Any) -> List[Dict[str, Any]]
def validate_call(contract: Dict[str, Any], args: Any) -> Tuple[bool, List[str]]
def classify_changes(old_contract: Dict[str, Any], new_contract: Dict[str, Any]) -> List[Dict[str, Any]]
def generate_counterexamples(old_contract: Dict[str, Any], new_contract: Dict[str, Any]) -> List[Dict[str, Any]]
def replay_calls(old_contract: Dict[str, Any], new_contract: Dict[str, Any], calls: List[Dict[str, Any]]) -> Dict[str, Any]
def build_report(old_contract: Dict[str, Any], new_contract: Dict[str, Any], changes: List[Dict[str, Any]], counterexamples: List[Dict[str, Any]], replay_result: Dict[str, Any]) -> Dict[str, Any]
def export_fixtures(output_path: str, counterexamples: List[Dict[str, Any]], broken_calls: List[Dict[str, Any]]) -> Dict[str, Any]
```

### CLI 调用方式（CLI invocation）

```bash
python3 cli.py --old samples/catalog_v1.json --new samples/catalog_v2.json --calls samples/saved_calls.json --output report.json --strict
```

### 退出码（Exit codes）

- `0`：报告判定为兼容——没有破坏性变更、没有未解析变更，且每条在旧契约下有效的已保存调用依然能够通过。在旧契约下本就无效的调用会被单独列出，不影响结果。未传入 `--strict` 时 CLI 也会以 0 退出。
- `1`：当启用 `--strict` 且 `report["compatible"]` 为 `False` 时（由于存在破坏性变更、未解析关键字或受损的历史调用）。

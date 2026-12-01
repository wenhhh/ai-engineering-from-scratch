# 公开 API（Public API）

所有函数都位于 `main.py` 中。除非另有说明，无效输入都会抛出 `ValueError`。CLI 失败时以非零状态码退出；原始输入文件保持不变。

### `parse_vtt`

```python
def parse_vtt(text):
```

将 UTF-8 WebVTT 文本解析为字幕条目 {id,start,end,settings,text,duration}。保留原始时间戳字符串和提供的 ID；未提供 ID 时分配 cue-N。允许开始时间非递减的重叠字幕。忽略 NOTE 块；拒绝 STYLE/REGION 块以及格式错误、重复 ID 或空字幕条目。

### `propose`

```python
def propose(cues, translations, glossary):
```

返回包含 proposed text、needs_translation 和 required_terms 的字幕翻译候选。translations 将已知字幕 ID 映射到非空目标语言文本。glossary 将源语言短语映射到必需的目标语言短语；在提供的翻译候选中按最长匹配优先替换残留的源语言术语。缺失翻译的条目保留源文本，并维持未批准状态。

### `inspect`

```python
def inspect(proposals, cps=17):
```

返回包含 characters、cps、budget 和 flags 的审阅行。剥离字幕标签后统计可见的非空白 Unicode 码位数量；budget=floor(duration*cps)。flags 用于标识缺失翻译、缺失必需术语和超出阅读预算的问题。cps 必须为正数且有限。

### `export_localized`

```python
def export_localized(proposals, decisions=None, cps=17):
```

返回 {schema_version,fingerprint,cues,all_reviewed,vtt}。审阅结构 {fingerprint,cues:{id:{text,approved,override_budget?}}} 与翻译候选和阅读预算绑定。批准的文本必须满足术语表和结构语法要求；超出阅读预算的批准需要显式设置 override_budget=true。在所有字幕条目均获批准前，vtt 为 None。

## 文件与集成（Files and integration）

输入 JSON 包含 vtt、translations、glossary 和可选的 cps。输出为 review.html 和 translation-decisions.json。下载 decisions.json，编辑字幕文本和 approved 标志，然后使用 --decisions decisions.json 重新运行。只有当所有字幕条目都已批准时才会生成 reviewed.vtt；超出阅读预算的字幕条目还需要设置 override_budget=true。可使用 parse_vtt 或支持 WebVTT 轨道的视频播放器来读取 reviewed.vtt。

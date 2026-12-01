# Evidence: cheatsheets/decision-briefing-tools.md

缩写. DT = projects/decision-tradeoff-explorer. WB = projects/web-change-brief. AT = projects/api-tutorial-runner. LE = projects/local-model-eval-harness.

## Front matter
- id, title, sources: cheatsheets/topics.yaml:1577-1584

## 四个项目横向对比 (comparison)
- 实现语言: DT/README.md:30, WB/README.md:9, AT/README.md:9, LE/README.md:5
- 输入内容: DT/solution/main.ts:16, WB/README.md:5, AT/solution/cli.ts:15,22-25, LE/README.md:44
- 输出文件: DT/solution/cli.ts:8,10,13. WB/solution/main.go:326,334,401. AT/solution/cli.ts:64,72-74. LE/README.md:33
- 门禁规则: DT/solution/main.ts:194-198. WB/solution/main.go:349,404-405, WB/README.md:49. AT/README.md:48. LE/solution/cli.py:59,123-124
- 明确不做: DT/README.md:34. WB/README.md:47. AT/README.md:48. LE/README.md:46

## 运行参考实现 (command-table)
- node --experimental-strip-types cli.ts fixtures/exhibition.json /tmp/decision-board: DT/README.md:26
- python3 -m http.server 8123，用毕关闭: DT/README.md:27,30
- go run . --before ... --after ... --url ... --out ./web-change-output: WB/README.md:29
- go run . --fetch ... --baseline ./web-change-output/baseline.json --out ./next-report: WB/README.md:49
- node cli.ts sample.json output，回环测试桩: AT/README.md:13,48
- python3 cli.py samples/input.json --output scorecard.json --html reliability.html: LE/README.md:33
- --all --solution --strict: DT/README.md:17, WB/README.md:20, AT/README.md:45, LE/README.md:31

## 决策打分规则 (concepts)
- Benefit: DT/solution/main.ts:86
- Cost: DT/solution/main.ts:87
- 加权归一化求和除以总权重: DT/solution/main.ts:100-103,124
- 缺失值即使权重为 0 也判不合格: DT/solution/main.ts:118-121,134, DT/README.md:32
- 硬性限制，成本超标或收益不足淘汰: DT/solution/main.ts:125-129, DT/README.md:32
- 同分按 id 排序: DT/solution/main.ts:141, DT/README.md:32
- 被支配方案判定: DT/solution/main.ts:144-158
- 权重 0 至 1 按 steps 敏感度扫描: DT/solution/main.ts:160-176

## 网页变更简报架构 (architecture)
- before.html、after.html 或 --fetch: WB/solution/main.go:343-346
- ExtractBlocks 提取可读文本块: WB/solution/main.go:47-149
- NewSnapshot 规范化 URL 与哈希: WB/solution/main.go:164-178
- Compare 新增、删除、未变项: WB/solution/main.go:180-215
- ExportBrief index.html、changes.json: WB/solution/main.go:318-340
- SaveSnapshot baseline.json: WB/solution/main.go:401

## 教程请求代码块示例 (annotated-code)
- create-loan POST /loans, status 201, capture loanId number: AT/solution/sample.json:2
- status 100..599: AT/solution/main.ts:62-67
- 带类型捕获: AT/solution/main.ts:70-79
- read-loan GET /loans/{{loanId}}, assert bookName: AT/solution/sample.json:2
- 仅允许已声明变量: AT/solution/main.ts:205-211

## API 教程运行步骤 (flow)
- 请求代码块最多 20 步: AT/solution/main.ts:41,102
- 从 fixture 启动回环服务: AT/solution/cli.ts:22-49
- {{name}} 替换，未声明失败: AT/solution/main.ts:205-211
- 禁重定向、超时与字节上限: AT/solution/main.ts:228-251
- 状态与断言校验后保存捕获: AT/solution/main.ts:262-279
- 单步失败后跳过后续步骤: AT/solution/main.ts:186-194
- JUnit、HTML、corrections: AT/solution/main.ts:299-312, AT/solution/cli.ts:73-78

## 录制并对比本地模型评测 (annotated-code)
- record.py samples/cases.json --endpoint ... --model --revision --hardware --output measured.json: LE/README.md:51
- 仅限本地回环 HTTP: LE/solution/record.py:17-24
- manifest、source、labels、records: LE/README.md:44, LE/solution/record.py:66-77
- cli.py measured.json --baseline samples/input.json --output compared.json: LE/README.md:52. 拒绝不同标签: LE/README.md:55
- --min-accuracy，exit 2: LE/solution/cli.py:59,123-124, LE/README.md:44

## 评分卡核心字段 (concepts)
- accuracy 经大小写折叠与空白清理: LE/solution/main.py:26-29,38-42
- coverage: LE/solution/main.py:43
- ece 按样本数加权: LE/solution/main.py:69-72
- p50_ms、p95_ms 最近秩法: LE/solution/main.py:77-80,90-91
- dataset_sha256 标签哈希须与基线一致: LE/solution/cli.py:26-31,37-38
- manifest 必填字段: LE/solution/cli.py:13-24

## 默认值与限制 (defaults)
- --out web-change-output: WB/solution/main.go:348
- MaxHTMLBytes 2_000_000，2 MB: WB/solution/main.go:24,49
- timeoutMs 1500，1 至 30000: AT/solution/main.ts:170,172-175
- maxBytes 65536: AT/solution/main.ts:171
- 最多 20 步: AT/solution/main.ts:102
- bins 5: LE/solution/main.py:47
- --min-accuracy 0，exit 2: LE/solution/cli.py:59,123-124
- 敏感度 steps 10，1 至 100: DT/solution/main.ts:160-165

## 报错信息与处理方式 (troubleshooting)
- chosen option must be eligible: DT/solution/main.ts:194-198
- value outside declared range: DT/solution/main.ts:76-77
- Snapshots must refer to the same canonical URL: WB/solution/main.go:181-182
- Live fetch requires --baseline JSON: WB/solution/main.go:359-360, --fetch WB/README.md:49
- Baseline checksum mismatch: WB/solution/main.go:312-313
- Network endpoint requires explicit allowNetwork，--allow-network: AT/solution/main.ts:168-169, AT/README.md:48
- Earlier step failed; no request sent: AT/solution/main.ts:191
- cannot compare different datasets: LE/solution/cli.py:37-38

## 实战示例解析 (qa)
- pods 0.68，open 0.67: DT/solution/fixtures/exhibition.json:2-27 (criteria), 31-37 (open), 45-51 (pods), DT/solution/main.ts:84-142 (内存中使用 score() 计算验证)
- archive flow 为 null: DT/solution/fixtures/exhibition.json:59,64, DT/solution/main.ts:118-121
- access 权重 0.6 及以上时 open 胜出: DT/solution/main.ts:160-184 (内存中使用 sensitivity() 计算验证)
- read-loan 过时字段 bookName: AT/solution/sample.json:2, AT/README.md:16
- 2/3 准确率、全覆盖、p95 200 ms: LE/README.md:38

## 实用建议 (tips)
- 双快照使用同一过滤策略: WB/README.md:47
- 不传 --accept 不修改基线: WB/README.md:49
- 权重代表偏好而非概率: DT/solution/main.ts:215
- 置信度为模型自评，ECE 随分桶变化: LE/README.md:46
- 写完证据后命令正常成功退出: AT/README.md:16

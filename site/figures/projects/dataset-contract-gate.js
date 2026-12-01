(function () {
  'use strict';
  const range = (key, label, value, max) => ({ key, label, type: 'range', min: 0, max, step: 1, value });
  window.AIFSProjectFigures.register('pj-dataset-contract-gate-1', {
    title: '在读取数据行前拒绝自相矛盾的契约',
    steps: [{ label: '声明', detail: '命名字段及其允许的数值区间。' }, { label: '校验', detail: '要求最小值不大于最大值。' }, { label: '继续', detail: '只有有效的契约才能用于评估记录。' }],
    caption: '错误的策略属于输入错误，应与数据集质量故障区分开。',
    lab: { controls: [range('min', '最小词元数', 0, 20), range('max', '最大词元数', 10, 20)], calculate(values) {
      return { summary: values.min <= values.max ? '契约区间有效。' : '契约无效：最小值大于最大值。', metrics: [{ label: '最小值', value: values.min }, { label: '最大值', value: values.max }, { label: '区间宽度', value: Math.max(0, values.max - values.min) }] };
    } },
  });
  window.AIFSProjectFigures.register('pj-dataset-contract-gate-2', {
    title: '在比较边界前先检查类型',
    steps: [{ label: '读取', detail: '解析提供的 JSON 标量。' }, { label: '类型', detail: '要求为整数，不得强转字符串或布尔值。' }, { label: '边界', detail: '接受 0 到 10 之间的整数。' }],
    caption: '此阶段模拟一个 min=0 且 max=10 的整数字段。',
    lab: { controls: [{ key: 'value', label: 'JSON 值', type: 'text', value: 'true' }], calculate(values) {
      let value;
      try { value = JSON.parse(values.value); } catch (_) { return { summary: 'JSON 输入无效。', metrics: [] }; }
      let rule = '通过';
      if (typeof value !== 'number' || !Number.isSafeInteger(value)) rule = '类型不符';
      else if (value < 0) rule = '低于下限';
      else if (value > 10) rule = '超出上限';
      return { summary: '规则结果：' + rule, columns: ['输入', '运行时类型', '结果'], rows: [[values.value, typeof value, rule]] };
    } },
  });
  window.AIFSProjectFigures.register('pj-dataset-contract-gate-3', {
    title: '隔离每一个重复成员',
    steps: [{ label: '索引', detail: '将键映射到从 1 开始的行号。' }, { label: '分组', detail: '保留包含两行及以上的分组。' }, { label: '标记', detail: '标记组内每一个成员，包括首行。' }],
    caption: '输入一个由字符串 ID 组成的 JSON 数组。大小写保持区分。',
    lab: { controls: [{ key: 'ids', label: '记录 ID', type: 'text', value: '["a","b","a","c"]' }], calculate(values) {
      let ids;
      try { ids = JSON.parse(values.ids); } catch (_) { return { summary: '请输入 JSON 数组。', metrics: [] }; }
      if (!Array.isArray(ids) || ids.some(id => typeof id !== 'string')) return { summary: '每个 ID 都必须是字符串。', metrics: [] };
      const index = new Map();
      ids.forEach((id, i) => { if (!index.has(id)) index.set(id, []); index.get(id).push(i + 1); });
      const groups = Array.from(index.values()).filter(rows => rows.length > 1);
      return { summary: groups.length + ' 个重复分组。', metrics: [{ label: '被隔离行数', value: groups.reduce((sum, rows) => sum + rows.length, 0) }], columns: ['来源行号'], rows: groups.map(rows => [rows.join(', ')]) };
    } },
  });
  window.AIFSProjectFigures.register('pj-dataset-contract-gate-4', {
    title: '即使产出干净的分区，数据集门禁仍可能失败',
    steps: [{ label: '分区', detail: '将无效行与已接受行分离。' }, { label: '数据集', detail: '检查原始批次大小。' }, { label: '门禁', detail: '要求既无行级问题也无数据集级问题。' }],
    caption: '门禁针对的是原始输入批次。导出已接受行不会抹去原有失败记录。',
    lab: { controls: [range('rows', '输入行数', 4, 12), range('bad', '存在问题的行数', 3, 12), range('minimum', '最小批次大小', 1, 12)], calculate(values) {
      const bad = Math.min(values.bad, values.rows), accepted = values.rows - bad, failedSize = values.rows < values.minimum;
      return { summary: !bad && !failedSize ? '通过：输入批次同时满足两条规则。' : '失败：请检查行级与数据集级证据。', metrics: [{ label: '已接受', value: accepted }, { label: '已隔离', value: bad }, { label: '最小规模检查', value: failedSize ? '失败' : '通过' }], bars: [{ label: '已接受行', value: accepted, max: Math.max(1, values.rows) }, { label: '已隔离行', value: bad, max: Math.max(1, values.rows) }] };
    } },
  });
})();

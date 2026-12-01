(function () {
  'use strict';
  const text = (key, label, value) => ({ key, label, type: 'text', value });
  const span = (start, end) => ({ start, end });
  function union(intervals) {
    const result = [];
    for (const entry of intervals.slice().sort((a, b) => a.start - b.start)) {
      const last = result[result.length - 1];
      if (last && entry.start < last.end) last.end = Math.max(last.end, entry.end);
      else result.push({ ...entry });
    }
    return result;
  }
  function literalMatches(value, literal) {
    const chars = Array.from(value), needle = Array.from(literal), result = [];
    if (!needle.length) return result;
    for (let i = 0; i <= chars.length - needle.length; i += 1) {
      if (needle.every((character, j) => chars[i + j] === character)) result.push(span(i, i + needle.length));
    }
    return result;
  }
  window.AIFSProjectFigures.register('pj-sensitive-text-redaction-gate-1', {
    title: '定位每个精确字面量，包括重叠匹配',
    steps: [{ label: '读取', detail: '按 Unicode 字符建立索引。' }, { label: '匹配', detail: '逐个比较候选起始位置。' }, { label: '记录', detail: '只保留偏移区间，不保留源子串。' }],
    caption: '该控件演示字面量检测器。Python 实现还提供单独测试的电子邮箱和 IPv4 检测器。',
    lab: { controls: [text('text', '输入文本', 'banana'), text('literal', '精确字面量', 'ana')], calculate(values) {
      const matches = literalMatches(values.text, values.literal);
      return { summary: matches.length + ' 处精确匹配；结束偏移为开区间（不包含）。', metrics: [{ label: '字符数', value: Array.from(values.text).length }, { label: '匹配数', value: matches.length }], columns: ['起始', '结束'], rows: matches.map(item => [item.start, item.end]) };
    } },
  });
  window.AIFSProjectFigures.register('pj-sensitive-text-redaction-gate-2', {
    title: '对重叠字符只计数一次',
    steps: [{ label: '排序', detail: '按起始偏移读取区间。' }, { label: '合并', detail: '对相交区间扩展当前结束位置。' }, { label: '计数', detail: '对互不相交的区间长度求和。' }],
    caption: '相邻区间保持独立；相交区间合并为完整的并集。',
    lab: { controls: [{ key: 'start', label: '第二个区间起点', type: 'range', min: 0, max: 8, value: 3, step: 1 }, { key: 'length', label: '第二个区间长度', type: 'range', min: 1, max: 5, value: 3, step: 1 }], calculate(values) {
      const original = [span(1, 4), span(values.start, values.start + values.length)], merged = union(original);
      return { summary: original.length + ' 个检测区间合并为 ' + merged.length + ' 个互不相交区间。', columns: ['起始', '结束'], rows: merged.map(item => [item.start, item.end]), metrics: [{ label: '移除字符数', value: merged.reduce((total, item) => total + item.end - item.start, 0) }] };
    } },
  });
  window.AIFSProjectFigures.register('pj-sensitive-text-redaction-gate-3', {
    title: '按原始偏移推进替换',
    steps: [{ label: '检测', detail: '查找精确字面量区间。' }, { label: '替换', detail: '拼接未触及的间隙与替换标记。' }, { label: '收尾', detail: '拼接最后一个原始偏移之后的后缀文本。' }],
    caption: '替换文本的长度绝不会改变原始坐标。',
    lab: { controls: [text('text', '输入文本', '🌳 banana basket'), text('literal', '精确字面量', 'ana')], calculate(values) {
      const chars = Array.from(values.text), merged = union(literalMatches(values.text, values.literal));
      let cursor = 0, output = '';
      for (const item of merged) { output += chars.slice(cursor, item.start).join('') + '[REDACTED]'; cursor = item.end; }
      output += chars.slice(cursor).join('');
      return { summary: output, metrics: [{ label: '替换区间数', value: merged.length }, { label: '原始字符数', value: chars.length }, { label: '输出字符数', value: Array.from(output).length }] };
    } },
  });
  window.AIFSProjectFigures.register('pj-sensitive-text-redaction-gate-4', {
    title: '区分测试夹具覆盖率与检测器放行',
    steps: [{ label: '扫描', detail: '运行受支持的检测器。' }, { label: '导出', detail: '写出脱敏记录与偏移凭据。' }, { label: '复核', detail: '不受支持的实体类型仍可能残留。' }],
    caption: '人工标注的合成计数仅衡量当前测试夹具。残留数为零并不等于已完成匿名化。',
    lab: { controls: [{ key: 'supported', label: '已标注的受支持实体数', type: 'range', min: 0, max: 10, value: 4, step: 1 }, { key: 'unsupported', label: '已标注的不受支持实体数', type: 'range', min: 0, max: 10, value: 2, step: 1 }], calculate(values) {
      const total = values.supported + values.unsupported;
      return { summary: '仍有 ' + values.unsupported + ' 个不受支持实体待人工复核。', metrics: [{ label: '已移除', value: values.supported }, { label: '剩余', value: values.unsupported }, { label: '夹具覆盖率', value: total ? Math.round(values.supported / total * 100) + '%' : '无已标注实体' }], bars: [{ label: '已标注夹具实体中的移除比例', value: values.supported, max: Math.max(1, total) }] };
    } },
  });
})();

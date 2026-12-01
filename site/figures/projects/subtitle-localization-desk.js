(function () {
  "use strict";
  window.AIFSProjectFigures.register("pj-subtitle-localization-desk-1", {"title": "解析字幕条目并保留时间轴", "caption": "解析条目（cue）标识并保留精确的时间轴字符串。", "steps": [{"label": "解析字幕条目并保留时间轴", "detail": "解析条目（cue）标识并保留精确的时间轴字符串。"}, {"label": "将术语表应用于翻译候选稿", "detail": "将已审阅的术语表应用于提供的翻译候选稿。"}, {"label": "审阅字幕长度、术语与语义", "detail": "在不移动时间戳的前提下计算阅读负载压力。"}, {"label": "导出本地化字幕及其审阅决定", "detail": "在输出本地化 WebVTT 前要求显式人工审阅。"}], lab: {controls: [{"key": "seconds", "label": "条目时长（秒）", "type": "range", "value": 3, "min": 0.5, "max": 10, "step": 0.5}, {"key": "rate", "label": "阅读速率预算（字符/秒）", "type": "range", "value": 12, "min": 1, "max": 30}, {"key": "text", "label": "提供的翻译候选稿", "type": "text", "value": "Abre el map."}, {"key": "source", "label": "源术语表词条", "type": "text", "value": "map"}, {"key": "target", "label": "要求的目标词条", "type": "text", "value": "mapa"}, {"key": "approved", "label": "审阅者已批准此条目", "type": "checkbox", "value": false}, {"key": "override", "label": "显式允许阅读超限", "type": "checkbox", "value": false}], calculate(values, stepIndex) { const stage = 1;

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const pattern=values.source?new RegExp('(?<!\\w)'+escape(values.source)+'(?!\\w)','gi'):null;
const proposal=stage===1?values.text:pattern?values.text.replace(pattern,()=>values.target):values.text;
const visible=proposal.replace(/<[^>]*>/g,''),count=Array.from(visible.replace(/\s/g,'')).length,budget=Math.floor(values.seconds*values.rate),overflow=count>budget;
const termPresent=values.target.length>0&&proposal.toLowerCase().includes(values.target.toLowerCase());
const emit=values.approved&&termPresent&&(!overflow||values.override);
return {summary:stage===1?'时间轴仍保持为 '+values.seconds+' 秒窗口。':stage===2?'术语表替换结果：'+proposal:stage===3?(overflow?'字幕超出阅读预算。':'字幕符合阅读预算。'):(emit?'已审阅的条目可按原时间轴导出。':'条目仍在审阅中；不会输出最终字幕轨。'),metrics:[{label:'时长（秒）',value:values.seconds},{label:'可见字符数',value:count},{label:'字符预算',value:budget},{label:'字符/秒',value:(count/values.seconds).toFixed(2)}],columns:['证据','值'],rows:[['源术语',values.source],['目标术语',values.target],['候选译文',proposal],['包含目标术语',termPresent],['阅读超限',overflow],['已审阅导出',stage===4&&emit]],bars:[{label:'字幕字符数',value:count,max:Math.max(1,budget,count)},{label:'可用预算',value:budget,max:Math.max(1,budget,count)}]};

}}});
  window.AIFSProjectFigures.register("pj-subtitle-localization-desk-2", {"title": "将术语表应用于翻译候选稿", "caption": "将已审阅的术语表应用于提供的翻译候选稿。", "steps": [{"label": "解析字幕条目并保留时间轴", "detail": "解析条目（cue）标识并保留精确的时间轴字符串。"}, {"label": "将术语表应用于翻译候选稿", "detail": "将已审阅的术语表应用于提供的翻译候选稿。"}, {"label": "审阅字幕长度、术语与语义", "detail": "在不移动时间戳的前提下计算阅读负载压力。"}, {"label": "导出本地化字幕及其审阅决定", "detail": "在输出本地化 WebVTT 前要求显式人工审阅。"}], lab: {controls: [{"key": "seconds", "label": "条目时长（秒）", "type": "range", "value": 3, "min": 0.5, "max": 10, "step": 0.5}, {"key": "rate", "label": "阅读速率预算（字符/秒）", "type": "range", "value": 12, "min": 1, "max": 30}, {"key": "text", "label": "提供的翻译候选稿", "type": "text", "value": "Abre el map."}, {"key": "source", "label": "源术语表词条", "type": "text", "value": "map"}, {"key": "target", "label": "要求的目标词条", "type": "text", "value": "mapa"}, {"key": "approved", "label": "审阅者已批准此条目", "type": "checkbox", "value": false}, {"key": "override", "label": "显式允许阅读超限", "type": "checkbox", "value": false}], calculate(values, stepIndex) { const stage = 2;

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const pattern=values.source?new RegExp('(?<!\\w)'+escape(values.source)+'(?!\\w)','gi'):null;
const proposal=stage===1?values.text:pattern?values.text.replace(pattern,()=>values.target):values.text;
const visible=proposal.replace(/<[^>]*>/g,''),count=Array.from(visible.replace(/\s/g,'')).length,budget=Math.floor(values.seconds*values.rate),overflow=count>budget;
const termPresent=values.target.length>0&&proposal.toLowerCase().includes(values.target.toLowerCase());
const emit=values.approved&&termPresent&&(!overflow||values.override);
return {summary:stage===1?'时间轴仍保持为 '+values.seconds+' 秒窗口。':stage===2?'术语表替换结果：'+proposal:stage===3?(overflow?'字幕超出阅读预算。':'字幕符合阅读预算。'):(emit?'已审阅的条目可按原时间轴导出。':'条目仍在审阅中；不会输出最终字幕轨。'),metrics:[{label:'时长（秒）',value:values.seconds},{label:'可见字符数',value:count},{label:'字符预算',value:budget},{label:'字符/秒',value:(count/values.seconds).toFixed(2)}],columns:['证据','值'],rows:[['源术语',values.source],['目标术语',values.target],['候选译文',proposal],['包含目标术语',termPresent],['阅读超限',overflow],['已审阅导出',stage===4&&emit]],bars:[{label:'字幕字符数',value:count,max:Math.max(1,budget,count)},{label:'可用预算',value:budget,max:Math.max(1,budget,count)}]};

}}});
  window.AIFSProjectFigures.register("pj-subtitle-localization-desk-3", {"title": "审阅字幕长度、术语与语义", "caption": "在不移动时间戳的前提下计算阅读负载压力。", "steps": [{"label": "解析字幕条目并保留时间轴", "detail": "解析条目（cue）标识并保留精确的时间轴字符串。"}, {"label": "将术语表应用于翻译候选稿", "detail": "将已审阅的术语表应用于提供的翻译候选稿。"}, {"label": "审阅字幕长度、术语与语义", "detail": "在不移动时间戳的前提下计算阅读负载压力。"}, {"label": "导出本地化字幕及其审阅决定", "detail": "在输出本地化 WebVTT 前要求显式人工审阅。"}], lab: {controls: [{"key": "seconds", "label": "条目时长（秒）", "type": "range", "value": 3, "min": 0.5, "max": 10, "step": 0.5}, {"key": "rate", "label": "阅读速率预算（字符/秒）", "type": "range", "value": 12, "min": 1, "max": 30}, {"key": "text", "label": "提供的翻译候选稿", "type": "text", "value": "Abre el map."}, {"key": "source", "label": "源术语表词条", "type": "text", "value": "map"}, {"key": "target", "label": "要求的目标词条", "type": "text", "value": "mapa"}, {"key": "approved", "label": "审阅者已批准此条目", "type": "checkbox", "value": false}, {"key": "override", "label": "显式允许阅读超限", "type": "checkbox", "value": false}], calculate(values, stepIndex) { const stage = 3;

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const pattern=values.source?new RegExp('(?<!\\w)'+escape(values.source)+'(?!\\w)','gi'):null;
const proposal=stage===1?values.text:pattern?values.text.replace(pattern,()=>values.target):values.text;
const visible=proposal.replace(/<[^>]*>/g,''),count=Array.from(visible.replace(/\s/g,'')).length,budget=Math.floor(values.seconds*values.rate),overflow=count>budget;
const termPresent=values.target.length>0&&proposal.toLowerCase().includes(values.target.toLowerCase());
const emit=values.approved&&termPresent&&(!overflow||values.override);
return {summary:stage===1?'时间轴仍保持为 '+values.seconds+' 秒窗口。':stage===2?'术语表替换结果：'+proposal:stage===3?(overflow?'字幕超出阅读预算。':'字幕符合阅读预算。'):(emit?'已审阅的条目可按原时间轴导出。':'条目仍在审阅中；不会输出最终字幕轨。'),metrics:[{label:'时长（秒）',value:values.seconds},{label:'可见字符数',value:count},{label:'字符预算',value:budget},{label:'字符/秒',value:(count/values.seconds).toFixed(2)}],columns:['证据','值'],rows:[['源术语',values.source],['目标术语',values.target],['候选译文',proposal],['包含目标术语',termPresent],['阅读超限',overflow],['已审阅导出',stage===4&&emit]],bars:[{label:'字幕字符数',value:count,max:Math.max(1,budget,count)},{label:'可用预算',value:budget,max:Math.max(1,budget,count)}]};

}}});
  window.AIFSProjectFigures.register("pj-subtitle-localization-desk-4", {"title": "导出本地化字幕及其审阅决定", "caption": "在输出本地化 WebVTT 前要求显式人工审阅。", "steps": [{"label": "解析字幕条目并保留时间轴", "detail": "解析条目（cue）标识并保留精确的时间轴字符串。"}, {"label": "将术语表应用于翻译候选稿", "detail": "将已审阅的术语表应用于提供的翻译候选稿。"}, {"label": "审阅字幕长度、术语与语义", "detail": "在不移动时间戳的前提下计算阅读负载压力。"}, {"label": "导出本地化字幕及其审阅决定", "detail": "在输出本地化 WebVTT 前要求显式人工审阅。"}], lab: {controls: [{"key": "seconds", "label": "条目时长（秒）", "type": "range", "value": 3, "min": 0.5, "max": 10, "step": 0.5}, {"key": "rate", "label": "阅读速率预算（字符/秒）", "type": "range", "value": 12, "min": 1, "max": 30}, {"key": "text", "label": "提供的翻译候选稿", "type": "text", "value": "Abre el map."}, {"key": "source", "label": "源术语表词条", "type": "text", "value": "map"}, {"key": "target", "label": "要求的目标词条", "type": "text", "value": "mapa"}, {"key": "approved", "label": "审阅者已批准此条目", "type": "checkbox", "value": false}, {"key": "override", "label": "显式允许阅读超限", "type": "checkbox", "value": false}], calculate(values, stepIndex) { const stage = 4;

const escape = s => s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
const pattern=values.source?new RegExp('(?<!\\w)'+escape(values.source)+'(?!\\w)','gi'):null;
const proposal=stage===1?values.text:pattern?values.text.replace(pattern,()=>values.target):values.text;
const visible=proposal.replace(/<[^>]*>/g,''),count=Array.from(visible.replace(/\s/g,'')).length,budget=Math.floor(values.seconds*values.rate),overflow=count>budget;
const termPresent=values.target.length>0&&proposal.toLowerCase().includes(values.target.toLowerCase());
const emit=values.approved&&termPresent&&(!overflow||values.override);
return {summary:stage===1?'时间轴仍保持为 '+values.seconds+' 秒窗口。':stage===2?'术语表替换结果：'+proposal:stage===3?(overflow?'字幕超出阅读预算。':'字幕符合阅读预算。'):(emit?'已审阅的条目可按原时间轴导出。':'条目仍在审阅中；不会输出最终字幕轨。'),metrics:[{label:'时长（秒）',value:values.seconds},{label:'可见字符数',value:count},{label:'字符预算',value:budget},{label:'字符/秒',value:(count/values.seconds).toFixed(2)}],columns:['证据','值'],rows:[['源术语',values.source],['目标术语',values.target],['候选译文',proposal],['包含目标术语',termPresent],['阅读超限',overflow],['已审阅导出',stage===4&&emit]],bars:[{label:'字幕字符数',value:count,max:Math.max(1,budget,count)},{label:'可用预算',value:budget,max:Math.max(1,budget,count)}]};

}}});
})();

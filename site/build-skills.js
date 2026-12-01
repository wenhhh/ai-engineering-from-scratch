'use strict';

const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..');
const SKILLS = path.join(ROOT, 'skills');
const OUT = path.join(__dirname, 'skills.html');
const MARKDOWN = path.join(__dirname, 'skills.md');
const ORIGIN = 'https://aiengineeringfromscratch.com';
const REPO = 'rohitg00/ai-engineering-from-scratch';
const GITHUB = `https://github.com/${REPO}`;
const AGENTS = 'Claude、Cursor、Codex、OpenClaw、Hermes 或任何支持读取 SKILL.md 的智能体';

const GROUPS = [
  {
    id: 'start',
    title: '快速起步',
    when: '首次接触本课程时使用一次即可。',
    skills: {
      'start-learning': { line: '询问你的学习目标与时间安排，运行定级测试，并为你生成可供其他技能读取的学习计划。', say: ['开始学习', '配置课程学习计划'], writes: 'LEARNING.md' },
      'find-your-level': { line: '简短的自适应测验，告诉你应从哪个阶段开始以及可以跳过哪些课程。', say: ['测测我的水平', '我应该从哪里开始'], writes: '无。仅输出建议起点。' },
      'course-guide': { line: '给出一个主题、问题或报错信息，它会指出对应讲解的课程和下一步要运行的命令。', say: ['哪节课讲 RAG', '我卡在注意力机制这一节了'], writes: '无。为你指明相关课程。' },
    },
  },
  {
    id: 'learn',
    title: '日常学习与练习',
    when: '每次学习时使用，它们会读取并更新你的学习计划。',
    skills: {
      learn: { line: '在终端中逐节讲授下一课内容，提出检验问题，并记录你已完成的学习进度。', say: ['/learn', '教我下一课'], writes: 'LEARNING.md' },
      'lesson-screen': { line: '在终端旁打开浏览器视图，按步骤展示课程图解并用真实数值追踪代码执行，也能在学习时构建从蓝图到 3D 模型的图示。完成测验后生成包含限时训练与间隔复习的练习页。没有本地浏览器时则提供课程页面链接。', say: ['打开课程屏幕', '为这节课绘制图解'], writes: '包含每一步展示画面的 .lesson-screen 目录' },
      'check-understanding': { line: '针对某个阶段对你进行测验，并指明进入下一阶段前需要重读的课程。', say: ['测验一下第 3 阶段', '检查我的理解程度'], writes: '无。输出得分和待复习内容。' },
      'build-project': { line: '每次会话指导课程项目的一个阶段，只给出提示，由你亲自编写代码并运行阶段评分器。', say: ['构建项目', '继续我的项目'], writes: 'PROJECTS-LEARNING.md' },
    },
  },
  {
    id: 'paths',
    title: '专题学习路径',
    when: '按既定顺序逐课攻克某一专项主题。',
    skills: {
      'learn-mcp': { line: '逐课深入模型上下文协议（MCP）路径：客户端、服务端、传输层、安全机制、网关与一致性测试。', say: ['教我 MCP', '继续学习 MCP 路径'], writes: 'MCP-LEARNING.md' },
      'learn-agent-skills': { line: '逐课学习智能体技能（Agent Skills）路径：编写、检索、运行、加固、测试、打包与迁移技能。', say: ['教我智能体技能', '继续技能路径学习'], writes: 'AGENT-SKILLS-LEARNING.md' },
      'learn-reverse-engineering': { line: '逐课掌握逆向工程路径：阅读自己构建的编译程序、反汇编解码、语义提升、记录证据并证明重构产物等价。', say: ['教我逆向工程', '继续逆向工程路径'], writes: 'REVERSE-ENGINEERING-LEARNING.md' },
    },
  },
  {
    id: 'certify',
    title: '认证备考',
    when: '通过系统课程、实验与限时模拟考准备专业认证考试。',
    skills: {
      'claude-certification': { line: '面向四条独立 Claude 认证路线的导师：选择路线、逐课学习、运行实验并完成模拟考试。', say: ['准备 Claude 认证', '恢复我的认证学习'], writes: 'CLAUDE-CERTIFICATION.md' },
      'mcpa-certification': { line: '面向 Model Context Protocol Associate（MCPA）考试的导师：包含核心课程、实战实验以及带解析的练习题。', say: ['准备 MCPA', 'MCPA 模拟考试'], writes: 'MCPA-CERTIFICATION.md' },
    },
  },
  {
    id: 'interview',
    title: '面试实战演练',
    when: '每次练习一道 AI 工程面试题或一次故障演练场景。',
    skills: {
      'interview-prep': { line: '每次提出一道面试题或一个事故场景并等待你的回答。随后对照面试题库评分，逐题追问，并将暴露出的知识盲区导向对应课程或手册章节。', say: ['模拟面试', '运行一个故障演练场景'], writes: 'INTERVIEW-LEARNING.md' },
    },
  },
  {
    id: 'make',
    title: '制作图解与技术手册',
    when: '用于编写与本站风格完全一致的图解与技术手册。',
    skills: {
      'course-style': { line: '定义浅色与深色配色、字体、图解标注以及清晰简明的技术写作规范，同组其他技能都会读取它。', say: ['使用课程样式规范', '检查这段文字的表达是否清晰'], writes: '无。供其他技能读取。' },
      'blueprint-figure': { line: '为课程、README 和技术手册生成静态 SVG 图解。内置 9 种图示类型、配色规范以及标签字号与重叠检查。', say: ['绘制请求路径图解', '为这节课制作 FIG_012'], writes: '单个 SVG 文件' },
      'motion-figure': { line: '制作动态与交互式图解：SVG 动画、滑块微件、带控制面板且实时计算结果的图示，以及类似本页顶部的抖动点阵色带。', say: ['将这个概念动画化', '演示这个系统如何工作'], writes: '课程内嵌图解、独立图解页或抖动点阵色带' },
      'isometric-explainer': { line: '制作逐步演示流程的等距视角交互机器。由经过测试的状态模型驱动，可通过控件触发部件故障并观察失效表现。', say: ['用机器模型解释缓存如何淘汰条目', '为这节课制作等距交互演示'], writes: '独立 HTML 页面及其源码' },
      'write-manual': { line: '针对单个工具在特定锁定版本下编写深度技术手册，包含溯源信息、目录、每段代码清单的离线捕获快照、配套图解与自动审计。', say: ['为这个工具编写手册', '启动一份 101 手册'], writes: '手册目录：manual.json、章节、图解与快照' },
    },
  },
];

const LOADER = [
  { say: '测测我的水平', skill: 'find-your-level', refs: ['references/answer-key.md'] },
  { say: '教我 MCP', skill: 'learn-mcp', refs: [] },
  { say: '绘制请求路径图解', skill: 'blueprint-figure', refs: ['references/kinds.md', 'references/grammar.md', 'references/checks.md'] },
  { say: '为这个工具编写手册', skill: 'write-manual', refs: ['references/manual-json.md', 'references/section-template.md', 'references/research-and-sources.md', 'references/prose-rules.md'] },
];

const tokens = (text) => Math.round(Buffer.byteLength(text, 'utf8') / 4);

function description(text) {
  const head = /^---\n([\s\S]*?)\n---/.exec(text)[1].split('\n');
  const start = head.findIndex((line) => /^description:/.test(line));
  if (start < 0) return '';
  const inline = head[start].replace(/^description:\s*/, '');
  if (inline && !/^[>|][-+]?$/.test(inline)) return inline.replace(/^["']|["']$/g, '');
  const lines = [];
  for (let i = start + 1; i < head.length && /^\s+\S/.test(head[i]); i++) lines.push(head[i].trim());
  return lines.join(' ');
}

function loaderData() {
  const order = GROUPS.flatMap((group) => Object.keys(group.skills));
  const skills = order.map((name) => {
    const text = fs.readFileSync(path.join(SKILLS, name, 'SKILL.md'), 'utf8');
    return { name, tokens: tokens(`name: ${name}\ndescription: ${description(text)}`) };
  });
  let full = 0;
  for (const name of order) {
    const walk = (dir) => {
      for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
        const file = path.join(dir, entry.name);
        if (entry.isDirectory()) walk(file);
        else if (entry.name.endsWith('.md')) full += tokens(fs.readFileSync(file, 'utf8'));
      }
    };
    walk(path.join(SKILLS, name));
  }
  const requests = LOADER.map((ask) => {
    const text = fs.readFileSync(path.join(SKILLS, ask.skill, 'SKILL.md'), 'utf8');
    const body = text.replace(/^---\n[\s\S]*?\n---\n?/, '');
    const files = [{ path: `${ask.skill}/SKILL.md`, tokens: tokens(body) }].concat(ask.refs.map((ref) => ({ path: ref, tokens: tokens(fs.readFileSync(path.join(SKILLS, ask.skill, ref), 'utf8')) })));
    return { say: ask.say, skill: ask.skill, files };
  });
  return { skills, requests, full };
}

function loaderFigure() {
  const data = loaderData();
  const always = data.skills.reduce((sum, skill) => sum + skill.tokens, 0);
  const asks = data.requests.map((ask, i) => `<button type="button" class="sl-ask" data-ask="${i}" aria-pressed="${i === 0}">${escape(ask.say)}</button>`).join('');
  const rows = data.skills.map((skill) => `<li data-skill="${skill.name}"><span>${skill.name}</span><b>${skill.tokens}</b></li>`).join('');
  const json = JSON.stringify(data).replace(/</g, '\\u003c');
  return `<div class="sk-example sk-example--live"><figure class="sl" data-skill-loader>
            <div class="sl-head"><span>技能加载器 · 单次智能体会话</span><button type="button" class="sl-replay">重放</button></div>
            <p class="sl-note">选择一个请求。智能体始终持有每个技能的名称与简介，仅在请求匹配时才会加载完整的 SKILL.md 及其引用的参考文件。</p>
            <div class="sl-asks" role="group" aria-label="示例请求">${asks}</div>
            <div class="sl-pane"><h4><span>始终加载</span><span>${data.skills.length} 条简介 · ${always.toLocaleString('en-US')} 个 Token</span></h4><ol class="sl-always">${rows}</ol></div>
            <div class="sl-pane"><h4><span>本次请求按需加载</span><span data-loaded-total></span></h4><ol class="sl-loaded" data-loaded></ol></div>
            <div class="sl-meter"><p><span>上下文占用</span><span data-meter-label></span></p><div class="sl-track"><i data-meter></i></div></div>
            <p class="sl-verdict" data-verdict aria-live="polite"></p>
            <script type="application/json" class="sl-data">${json}</script>
          </figure><span>实时计算：点击上方请求。Token 计数基于真实技能文件字节数除以 4 估算。</span></div>`;
}

const EXAMPLES = {
  'isometric-explainer': () => `<a class="sk-example" href="inside-an-ai-agent.html"><img class="sk-light" src="anatomy/inside-an-ai-agent-machine.png" width="2400" height="1260" loading="lazy" decoding="async" alt="展示 AI 智能体如何处理单次请求的等距卡片处理机图解。"><img class="sk-dark" src="anatomy/inside-an-ai-agent-machine-dark.png" width="2400" height="1260" loading="lazy" decoding="async" alt=""><span>使用它构建：深入 AI 智能体内部 →</span></a>`,
  'blueprint-figure': () => {
    const svg = fs.readFileSync(path.join(ROOT, 'manuals', 'a2a-101', 'figures', 'fig-four-parts.svg'), 'utf8').replace(/<\?xml[^>]*>/, '');
    return `<a class="sk-example sk-example--svg" href="manuals.html">${svg}<span>使用它构建：A2A 101 手册中的图解 →</span></a>`;
  },
  'motion-figure': loaderFigure,
  'write-manual': () => `<a class="sk-example sk-example--text" href="manuals.html"><strong>技术手册</strong><span>目前已发布两本手册，每本均基于锁定版本编写。立即阅读 →</span></a>`,
  'course-style': () => `<div class="sk-example sk-swatches" aria-label="课程配色"><i style="background:var(--bg)"></i><i style="background:var(--bg-surface)"></i><i style="background:var(--ink)"></i><i style="background:var(--blueprint)"></i><i style="background:var(--warn)"></i><span>纸张、表面、墨色、蓝图与警示色。支持浅色与深色双主题。</span></div>`,
};

const escape = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function frontmatter(file) {
  const text = fs.readFileSync(file, 'utf8');
  const match = /^---\n([\s\S]*?)\n---/.exec(text);
  if (!match) throw new Error(`${file}: no frontmatter`);
  const name = /^name:\s*(.+)$/m.exec(match[1]);
  const version = /^version:\s*(.+)$/m.exec(match[1]);
  return { name: name ? name[1].trim() : '', version: version ? version[1].trim() : '' };
}

function loadSkills() {
  const folders = fs.readdirSync(SKILLS).filter((name) => fs.existsSync(path.join(SKILLS, name, 'SKILL.md'))).sort();
  const listed = new Set(GROUPS.flatMap((group) => Object.keys(group.skills)));
  const missing = folders.filter((name) => !listed.has(name));
  const extra = [...listed].filter((name) => !folders.includes(name));
  if (missing.length || extra.length) throw new Error(`skills page out of sync. No card: ${missing.join(', ') || 'none'}. No folder: ${extra.join(', ') || 'none'}`);
  const meta = {};
  for (const name of folders) {
    const fm = frontmatter(path.join(SKILLS, name, 'SKILL.md'));
    if (fm.name !== name) throw new Error(`skills/${name}/SKILL.md: name is "${fm.name}"`);
    meta[name] = fm;
  }
  return meta;
}

function countArtifacts() {
  let skills = 0;
  let prompts = 0;
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (path.basename(path.dirname(full)) === 'outputs') {
        if (/^skill-.*\.md$/.test(entry.name)) skills += 1;
        if (/^prompt-.*\.md$/.test(entry.name)) prompts += 1;
      }
    }
  };
  walk(path.join(ROOT, 'phases'));
  return { skills, prompts };
}

function card(name, info, meta) {
  const install = `npx skills add ${REPO} --skill ${name}`;
  const example = EXAMPLES[name] ? EXAMPLES[name]() : '';
  return `<article class="sk-card${example ? ' sk-card--example' : ''}" id="${name}">
          <header><h3><code>/${name}</code></h3><span class="sk-version">v${escape(meta.version || '1.0.0')}</span></header>
          <p class="sk-line">${escape(info.line)}</p>
          <dl>
            <dt>触发词</dt><dd>${info.say.map((phrase) => `<q>${escape(phrase)}</q>`).join(' ')}</dd>
            <dt>写入文件</dt><dd>${escape(info.writes)}</dd>
          </dl>
          ${example}
          <footer>
            <button type="button" class="sk-copy" data-copy="${escape(install)}" aria-label="复制 ${name} 的安装命令">复制安装命令</button>
            <a href="${GITHUB}/blob/main/skills/${name}/SKILL.md" target="_blank" rel="noopener">查看 SKILL.md ↗</a>
          </footer>
        </article>`;
}

function build() {
  const meta = loadSkills();
  const total = Object.keys(meta).length;
  const artifacts = countArtifacts();
  const install = `npx skills add ${REPO}`;
  const nav = GROUPS.map((group, i) => `<a href="#${group.id}"><span>${String(i + 1).padStart(2, '0')}</span>${group.title}</a>`).join('') + `<a href="#artifacts"><span>${String(GROUPS.length + 1).padStart(2, '0')}</span>课程交付物</a>`;
  const sections = GROUPS.map((group, i) => `
      <section class="sk-group" id="${group.id}" aria-labelledby="${group.id}-title">
        <div class="sk-group-head">
          <span class="sk-num">${String(i + 1).padStart(2, '0')}</span>
          <div><h2 id="${group.id}-title">${group.title}</h2><p>${group.when}</p></div>
        </div>
        <div class="sk-cards">
        ${Object.entries(group.skills).map(([name, info]) => card(name, info, meta[name])).join('\n        ')}
        </div>
      </section>`).join('');

  const html = `<!DOCTYPE html>
<html lang="zh-CN" data-theme="light">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>技能库 - 从零开始的 AI 工程</title>
  <link rel="icon" href="/favicon.ico" sizes="48x48">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="apple-touch-icon" href="/apple-touch-icon.png">
  <meta name="description" content="专为你的编程智能体打造的“从零开始的 AI 工程”技能集：启动课程、逐课教学、认证备考以及制作图解与技术手册。">
  <link rel="canonical" href="${ORIGIN}/skills.html">
  <link rel="alternate" type="text/markdown" href="${ORIGIN}/skills.md">
  <meta property="og:title" content="技能库 · 从零开始的 AI 工程">
  <meta property="og:description" content="面向编程智能体的 ${total} 项技能：涵盖课程教学、水平测评、认证备考以及图解和手册工具。">
  <meta property="og:image" content="${ORIGIN}/og/page/skills.png">
  <meta property="og:image:width" content="1200">
  <meta property="og:image:height" content="630">
  <meta property="og:image:alt" content="面向编程智能体的技能库 - 从零开始的 AI 工程">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:image" content="${ORIGIN}/og/page/skills.png">
  <meta name="twitter:image:alt" content="面向编程智能体的技能库 - 从零开始的 AI 工程">
  <meta property="og:url" content="${ORIGIN}/skills.html">
  <meta property="og:type" content="website">
  <meta name="twitter:title" content="技能库 · 从零开始的 AI 工程">
  <meta name="twitter:description" content="面向编程智能体的 ${total} 项技能：涵盖课程教学、水平测评、认证备考以及图解和手册工具。">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=VT323&family=Source+Serif+4:ital,opsz,wght@0,8..60,400..700;1,8..60,400..700&family=JetBrains+Mono:wght@400;500;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="style.css?v=20261015a">
  <script>
    (function () {
      var root = document.documentElement;
      var stored = '';
      try { stored = localStorage.getItem('theme') || ''; } catch (_) {}
      root.setAttribute('data-theme', stored || (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'));
    })();
  </script>
  <style>${fs.readFileSync(path.join(ROOT, 'manuals', '_shared', 'tokens.css'), 'utf8')}${fs.readFileSync(path.join(__dirname, 'skills.css'), 'utf8')}</style>
</head>
<body>
  <a href="#main" class="skip-link">跳转到正文</a>
  <header class="site-header">
    <div class="header-inner">
      <a href="index.html" class="logo"><span class="logo-icon" aria-hidden="true"></span> AI / 从零开始</a>
      <nav class="header-nav">
        <a href="index.html#contents">目录</a>
        <a href="catalog.html">课程目录</a>
        <a href="skills.html">技能库</a>
        <a href="roadmap.html">路线图</a>
        <a href="glossary.html">术语表</a>
        <a href="about.html">关于</a>
        <a href="${GITHUB}" target="_blank" rel="noopener" class="header-github">GitHub <span class="star-count" data-loading="true" aria-label="GitHub stars">…</span></a>
      </nav>
      <button class="theme-toggle" id="themeToggle" aria-label="切换主题" type="button"><span class="theme-icon" id="themeIcon">N</span></button>
    </div>
  </header>

  <main id="main" class="sk">
    <section class="sk-hero container">
      <div class="dither sk-band" data-seed="skills" data-label="${total} 项技能 · 赋能你的智能体" aria-hidden="true"></div>
      <p class="sk-eyebrow">FIG_SKL · 面向编程智能体的技能</p>
      <h1>技能库</h1>
      <p class="sk-lede">技能是一份简短的指令文件。当你的请求匹配某个技能时，智能体会读取它并按步骤执行。这 ${total} 项技能可为你讲授课程、测评水平，并制作图解与技术手册。</p>
      <div class="sk-install">
        <div class="sk-install-bar"><span>一键安装全部 ${total} 项</span><button type="button" class="sk-copy" data-copy="${escape(install)}">复制</button></div>
        <pre><code>${escape(install)}</code></pre>
        <p>安装单个技能请追加 <code>--skill &lt;name&gt;</code>，先列出可用技能请追加 <code>--list</code>。支持 ${AGENTS}。</p>
      </div>
      <nav class="sk-index" aria-label="技能分组">${nav}</nav>
    </section>

    <div class="container">${sections}

      <section class="sk-group" id="artifacts" aria-labelledby="artifacts-title">
        <div class="sk-group-head">
          <span class="sk-num">${String(GROUPS.length + 1).padStart(2, '0')}</span>
          <div><h2 id="artifacts-title">课程交付物</h2><p>许多课程末尾都附带技能或提示词文件，支持按阶段或标签批量安装。</p></div>
        </div>
        <div class="sk-artifacts">
          <p><strong>${artifacts.skills} 项技能与 ${artifacts.prompts} 个提示词</strong>存放在对应课程目录的 <code>phases/**/outputs/</code> 下。克隆仓库后，可将所需文件复制到你的智能体技能目录中。</p>
          <pre><code>python3 scripts/install_skills.py ~/.claude/skills --phase 14
python3 scripts/install_skills.py ~/.cursor/skills --tag rag
python3 scripts/install_skills.py .skills --type all --dry-run</code></pre>
          <p><a href="catalog.html">在课程目录中浏览全部课程 →</a></p>
        </div>
      </section>

      <section class="sk-how" aria-labelledby="how-title">
        <h2 id="how-title">请求生成图解</h2>
        <p>告诉技能你希望读者理解什么，以及图解将放置在哪里：课程文档、README、技术手册还是独立页面。尽可能提供真实数据，图解会根据这些真实数值计算展示结果。</p>
        <p>示例：<q>为技能课程制作一张展示智能体如何加载技能的图解，使用真实文件大小。</q></p>
      </section>

      <section class="sk-cta">
        <p>智能体如何发现并加载技能</p>
        <a class="sk-btn sk-btn--primary" href="lesson?path=phases%2F13-tools-and-protocols%2F22-skills-and-agent-sdks">阅读对应课程</a>
        <a class="sk-btn" href="${GITHUB}/tree/main/skills" target="_blank" rel="noopener">在 GitHub 查看全部技能 ↗</a>
      </section>
    </div>
  </main>

  <footer class="site-footer">
    <div class="container footer-inner">
      <p>© 2026 · 开源 · 永久免费</p>
      <div class="footer-links">
        <a href="${GITHUB}" target="_blank" rel="noopener">GitHub</a>
        <a href="about.html">关于</a>
        <a href="catalog.html">课程目录</a>
        <a href="skills.html">技能库</a>
        <a href="glossary.html">术语表</a>
        <a href="${GITHUB}/issues/new/choose" target="_blank" rel="noopener">反馈问题</a>
        <a href="sponsors.html">赞助我们</a>
      </div>
    </div>
  </footer>
  <script>
    (function () {
      var root = document.documentElement;
      var icon = document.getElementById('themeIcon');
      var sync = function () { if (icon) icon.textContent = root.getAttribute('data-theme') === 'light' ? 'N' : 'D'; };
      sync();
      document.getElementById('themeToggle').addEventListener('click', function () {
        var next = root.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
        root.setAttribute('data-theme', next);
        try { localStorage.setItem('theme', next); } catch (_) {}
        sync();
      });
      document.addEventListener('click', function (event) {
        var button = event.target.closest('[data-copy]');
        if (!button) return;
        var done = function () { var label = button.textContent; button.textContent = '已复制'; setTimeout(function () { button.textContent = label; }, 1400); };
        if (navigator.clipboard) navigator.clipboard.writeText(button.getAttribute('data-copy')).then(done, function () {});
      });
    })();
  </script>
  <script src="header.js?v=20261118a" defer></script>
  <script src="dither.js?v=20261013a" defer></script>
  <script src="skills-demo.js?v=20261013a" defer></script>
</body>
</html>
`;
  fs.writeFileSync(OUT, html);
  fs.writeFileSync(MARKDOWN, markdown(meta, artifacts));
  return { total, artifacts };
}

function markdown(meta, artifacts) {
  const lines = ['# 技能库 · 从零开始的 AI 工程', '', `规范页面：${ORIGIN}/skills.html`, '', `安装全部技能：\`npx skills add ${REPO}\`。安装单个技能：追加 \`--skill <name>\`。支持 ${AGENTS}。`, ''];
  GROUPS.forEach((group, i) => {
    lines.push(`## ${String(i + 1).padStart(2, '0')} ${group.title}`, '', group.when, '');
    for (const [name, info] of Object.entries(group.skills)) {
      lines.push(`### ${name} (v${meta[name].version || '1.0.0'})`, '', info.line, '', `- 触发词：${info.say.map((phrase) => `"${phrase}"`).join('、')}`, `- 写入文件：${info.writes}`, `- 安装命令：\`npx skills add ${REPO} --skill ${name}\``, `- 源码地址：${GITHUB}/blob/main/skills/${name}/SKILL.md`, '');
    }
  });
  lines.push(`## ${String(GROUPS.length + 1).padStart(2, '0')} 课程交付物`, '', `${artifacts.skills} 项技能与 ${artifacts.prompts} 个提示词位于 \`phases/**/outputs/\` 目录下。可使用 \`python3 scripts/install_skills.py <target> --phase <n>\` 或 \`--tag <tag>\` 安装。`, '');
  return lines.join('\n');
}

if (require.main === module) {
  const result = build();
  console.log(`Wrote skills.html and skills.md: ${result.total} skills, ${result.artifacts.skills} lesson skills, ${result.artifacts.prompts} prompts.`);
}

module.exports = { GROUPS, LOADER, build, loadSkills, loaderData };

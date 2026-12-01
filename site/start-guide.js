(function (root) {
  'use strict';

  var LEVEL_KEY = 'aifs:start-level';
  var PLACEMENT_KEY = 'aifs:placement';
  var LEVELS = ['new', 'builder', 'advanced'];

  var DOORS = [
    {
      id: 'new',
      label: '零基础入门 AI',
      question: '我是 AI 或机器学习的新手。',
      promise: '两分钟内运行你的第一段代码，无需安装任何环境。'
    },
    {
      id: 'builder',
      label: '我有编程经验',
      question: '我会写代码，希望用 AI 构建应用。',
      promise: '跳过已掌握的基础，本周就能交付一个可运行项目。'
    },
    {
      id: 'advanced',
      label: '我已在从事 AI 工作',
      question: '我已熟悉模型开发，希望深入底层细节。',
      promise: '几秒内直达所需课程、工程手册或 API 文档。'
    }
  ];

  var BEGINNER = [
    { path: 'phases/02-ml-fundamentals/01-what-is-machine-learning', title: 'What Is Machine Learning', minutes: 45, why: '一节课讲透领域全貌，代码直接在页面中运行。' },
    { path: 'phases/01-math-foundations/01-linear-algebra-intuition', title: 'Linear Algebra Intuition', minutes: 60, why: '先用几何图像建立向量与矩阵直觉，再看公式推导。' },
    { path: 'phases/01-math-foundations/02-vectors-matrices-operations', title: 'Vectors, Matrices & Operations', minutes: 60, why: '掌握构建所有模型的基本数学运算。' },
    { path: 'phases/01-math-foundations/04-calculus-for-ml', title: 'Calculus for Machine Learning', minutes: 60, why: '理解模型如何知道参数应该朝哪个方向改进。' },
    { path: 'phases/02-ml-fundamentals/02-linear-regression', title: 'Linear Regression', minutes: 90, why: '用你自己的代码亲手训练出第一个模型。' },
    { path: 'phases/03-deep-learning-core/01-the-perceptron', title: 'The Perceptron', minutes: 60, why: '认识所有神经网络赖以起步的神经元结构。' }
  ];

  var PYTHON_PREP = { path: 'phases/00-setup-and-tooling/13-python-for-ai-engineering', title: 'Python for AI Engineering', minutes: 120, why: '仅当你不熟悉 Python 时阅读，同样支持页面内运行。' };
  var SETUP = { path: 'phases/00-setup-and-tooling/01-dev-environment', title: 'Dev Environment', minutes: 45, why: '仅在后续课程首次需要本地运行环境时再配置电脑。' };

  var GOALS = [
    {
      id: 'rag',
      title: '交付一个 RAG 应用',
      outcome: '打造能基于你自己的文档作答，并配有自动化测试的聊天机器人。',
      lessons: [
        'phases/11-llm-engineering/01-prompt-engineering',
        'phases/11-llm-engineering/04-embeddings',
        'phases/11-llm-engineering/06-rag',
        'phases/11-llm-engineering/07-advanced-rag',
        'phases/11-llm-engineering/10-evaluation',
        'phases/11-llm-engineering/13-production-app'
      ],
      project: 'phases/19-capstone-projects/08-production-rag-chatbot'
    },
    {
      id: 'agent',
      title: '构建智能体（Agent）',
      outcome: '实现具备记忆、校验与终止条件、可调用工具的智能体。',
      lessons: [
        'phases/13-tools-and-protocols/01-the-tool-interface',
        'phases/11-llm-engineering/09-function-calling',
        'phases/14-agent-engineering/01-the-agent-loop',
        'phases/14-agent-engineering/06-tool-use-and-function-calling',
        'phases/14-agent-engineering/07-memory-virtual-context-memgpt',
        'phases/14-agent-engineering/30-eval-driven-agent-development'
      ],
      project: 'phases/14-agent-engineering/42-agent-workbench-capstone'
    },
    {
      id: 'llm',
      title: '吃透大语言模型原理',
      outcome: '亲手实现、训练并评估一个小型 GPT 模型。',
      lessons: [
        'phases/07-transformers-deep-dive/01-why-transformers',
        'phases/07-transformers-deep-dive/02-self-attention-from-scratch',
        'phases/10-llms-from-scratch/01-tokenizers',
        'phases/10-llms-from-scratch/04-pre-training-mini-gpt',
        'phases/10-llms-from-scratch/10-evaluation'
      ],
      project: 'phases/19-capstone-projects/35-gpt-model-assembly'
    },
    {
      id: 'production',
      title: '在生产环境运维 AI',
      outcome: '搭建带评估、护栏、链路追踪与值班预案的模型服务系统。',
      lessons: [
        'phases/11-llm-engineering/10-evaluation',
        'phases/11-llm-engineering/12-guardrails',
        'phases/17-infrastructure-and-production/04-vllm-serving-internals',
        'phases/17-infrastructure-and-production/13-llm-observability',
        'phases/17-infrastructure-and-production/23-sre-for-ai'
      ],
      project: 'phases/19-capstone-projects/11-llm-observability-dashboard'
    }
  ];

  var PLACEMENT = [
    { phase: 0, name: 'AI 工程 Python 基础', lesson: 'phases/00-setup-and-tooling/13-python-for-ai-engineering' },
    { phase: 1, name: '数学基础', lesson: 'phases/01-math-foundations/02-vectors-matrices-operations' },
    { phase: 2, name: '机器学习基础', lesson: 'phases/02-ml-fundamentals/02-linear-regression' },
    { phase: 3, name: '深度学习核心', lesson: 'phases/03-deep-learning-core/03-backpropagation' },
    { phase: 7, name: 'Transformer 架构', lesson: 'phases/07-transformers-deep-dive/02-self-attention-from-scratch' },
    { phase: 10, name: '从零实现大模型', lesson: 'phases/10-llms-from-scratch/01-tokenizers' },
    { phase: 11, name: 'LLM 应用工程', lesson: 'phases/11-llm-engineering/06-rag' },
    { phase: 13, name: '工具与协议', lesson: 'phases/13-tools-and-protocols/06-mcp-fundamentals' },
    { phase: 14, name: '智能体工程', lesson: 'phases/14-agent-engineering/01-the-agent-loop' },
    { phase: 17, name: '生产基础设施', lesson: 'phases/17-infrastructure-and-production/04-vllm-serving-internals' }
  ];

  var ADVANCED = [
    { href: 'catalog', title: '全部课程，支持筛选', detail: '按阶段、编程语言和是否支持浏览器内运行进行筛选。' },
    { href: 'manuals', title: '工程手册（Manuals）', detail: '涵盖 vLLM、SGLang、LangChain、A2A、Agent Substrate、Docker Sandboxes 等专题。' },
    { href: 'inside-an-llm-serving-gpu', title: '深入剖析 LLM 推理 GPU', detail: '跟踪单个请求如何依次穿过调度器、KV 缓存与计算内核。' },
    { href: 'phases/19-capstone-projects', title: '综合实践项目（Capstone）', detail: '串联多个阶段知识点的端到端实战项目。', repo: true },
    { href: 'interviews', title: '面试实战练习', detail: '依据课程标准评分的面试问答题与真实故障演练。' },
    { href: 'developer', title: 'API 与 MCP 服务器', detail: '通过你自己的工具和智能体直接检索课程内容。' },
    { href: 'skills', title: '面向编码智能体的技能集', detail: '让你的智能体在本地仓库中为你讲解并测试课程。' }
  ];

  function storage() {
    try {
      return root.localStorage || null;
    } catch (_) {
      return null;
    }
  }

  function readJson(key) {
    var store = storage();
    if (!store) return null;
    try {
      return JSON.parse(store.getItem(key) || 'null');
    } catch (_) {
      return null;
    }
  }

  function writeJson(key, value) {
    var store = storage();
    if (!store) return false;
    try {
      if (value === null) store.removeItem(key);
      else store.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      return false;
    }
  }

  function getLevel() {
    var saved = readJson(LEVEL_KEY);
    return saved && LEVELS.indexOf(saved.level) >= 0 ? saved.level : null;
  }

  function setLevel(level) {
    if (level !== null && LEVELS.indexOf(level) < 0) return false;
    if (level === null) return writeJson(LEVEL_KEY, null);
    var saved = readJson(LEVEL_KEY);
    if (saved && saved.level === level) return true;
    var record = { level: level, at: Date.now() };
    if (saved && saved.goal) record.goal = saved.goal;
    return writeJson(LEVEL_KEY, record);
  }

  function getGoal() {
    var saved = readJson(LEVEL_KEY);
    return saved && saved.goal && goalById(saved.goal) ? saved.goal : null;
  }

  function setGoal(id) {
    var saved = readJson(LEVEL_KEY) || { level: 'builder', at: Date.now() };
    if (id !== null && !goalById(id)) return false;
    saved.goal = id;
    if (id !== null && saved.level !== 'builder') {
      saved.level = 'builder';
      saved.at = Date.now();
    }
    return writeJson(LEVEL_KEY, saved);
  }

  function goalById(id) {
    for (var i = 0; i < GOALS.length; i++) if (GOALS[i].id === id) return GOALS[i];
    return null;
  }

  function getPlacement() {
    var saved = readJson(PLACEMENT_KEY);
    return saved && typeof saved.start === 'string' ? saved : null;
  }

  function setPlacement(result) {
    return writeJson(PLACEMENT_KEY, result === null ? null : { start: result.start, phase: result.phase, known: result.known || [], at: Date.now() });
  }

  function placementFrom(answers) {
    var known = [];
    for (var i = 0; i < PLACEMENT.length; i++) {
      var step = PLACEMENT[i];
      var got = answers[step.phase] || { right: 0, total: 0 };
      if (!got.total || got.right < got.total) return { start: step.lesson, phase: step.phase, name: step.name, known: known };
      known.push(step.phase);
    }
    var last = PLACEMENT[PLACEMENT.length - 1];
    return { start: last.lesson, phase: last.phase, name: last.name, known: known, done: true };
  }

  function lessonUrl(path) {
    return 'lesson?path=' + encodeURIComponent(path);
  }

  function nextStep(progress) {
    var level = getLevel();
    var done = function (path) {
      return Boolean(progress && progress.isLessonComplete && progress.isLessonComplete(path));
    };
    var firstOpen = function (paths) {
      for (var i = 0; i < paths.length; i++) if (!done(paths[i])) return paths[i];
      return null;
    };
    if (level === 'new') {
      var open = null;
      for (var b = 0; b < BEGINNER.length; b++) if (!done(BEGINNER[b].path)) { open = BEGINNER[b]; break; }
      if (open) return { level: level, path: open.path, title: open.title, minutes: open.minutes, reason: open.why };
      return { level: level, path: 'phases/03-deep-learning-core/02-multi-layer-networks', title: 'Multi-Layer Networks and Forward Pass', minutes: 90, reason: '第一周学习已完成，继续深入深度学习吧。' };
    }
    if (level === 'builder') {
      var goal = goalById(getGoal());
      if (goal) {
        var path = firstOpen(goal.lessons.concat(goal.project));
        if (path) return { level: level, path: path, goal: goal.id, reason: goal.title };
      }
      var placement = getPlacement();
      if (placement) return { level: level, path: placement.start, reason: '来自你完成的分级自测起点。' };
      return { level: level, path: null, reason: '选择一个目标或参加 10 分钟分级自测。' };
    }
    if (level === 'advanced') {
      var recent = progress && progress.lastVisited ? progress.lastVisited('phases/') : null;
      if (recent) return { level: level, path: recent, reason: '接续上次学习进度。' };
      return { level: level, path: null, href: 'catalog', reason: '检索所有课程。' };
    }
    return null;
  }

  var api = {
    LEVEL_KEY: LEVEL_KEY,
    PLACEMENT_KEY: PLACEMENT_KEY,
    LEVELS: LEVELS,
    DOORS: DOORS,
    BEGINNER: BEGINNER,
    PYTHON_PREP: PYTHON_PREP,
    SETUP: SETUP,
    GOALS: GOALS,
    PLACEMENT: PLACEMENT,
    ADVANCED: ADVANCED,
    getLevel: getLevel,
    setLevel: setLevel,
    getGoal: getGoal,
    setGoal: setGoal,
    goalById: goalById,
    getPlacement: getPlacement,
    setPlacement: setPlacement,
    placementFrom: placementFrom,
    lessonUrl: lessonUrl,
    nextStep: nextStep
  };

  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.AIFSStart = api;
}(typeof window !== 'undefined' ? window : this));

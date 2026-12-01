const LANGUAGES = {
  python: 'Python',
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  rust: 'Rust',
  julia: 'Julia',
  go: 'Go',
  shell: 'Shell',
  c: 'C',
  cpp: 'C++',
  java: 'Java',
};

const COMMANDS = {
  python: path => 'python3 ' + path,
  typescript: path => 'npx tsx ' + path,
  javascript: path => 'node ' + path,
  rust: path => 'rustc --edition 2021 ' + path + ' -o lesson && ./lesson',
  julia: path => 'julia ' + path,
  go: path => 'go run ' + path,
  shell: path => 'bash ' + path,
  c: path => 'cc ' + path + ' -o lesson && ./lesson',
  cpp: path => 'c++ -std=c++17 ' + path + ' -o lesson && ./lesson',
  java: path => 'java ' + path,
};

const REASONS = {
  'no-python': '本课程没有 Python 文件，浏览器仅支持运行 Python。',
  'no-entry': '本课程包含多个 Python 文件且没有 main.py，浏览器无法确定单一入口文件。',
  threads: '本课程启动了线程，浏览器中的 Python 仅在单线程下运行。',
  process: '本课程启动了其他程序，浏览器页面无法启动外部进程。',
  network: '本课程需要发起网络连接，浏览器页面无法打开此类连接。',
  async: '本课程使用了异步代码，浏览器中的 Python 无法运行。',
  jspi: '本课程使用了当前浏览器无法运行的异步代码。请使用较新版本的桌面端浏览器，或在本地电脑运行本课程。',
  input: '本课程需要等待用户输入，浏览器中暂无交互输入通道。',
  files: '本课程需要读取浏览器中不存在的文件。',
  large: '本课程所需文件数量超出浏览器单次运行的加载上限。',
  timeout: '本课程的运行时长超出了浏览器的时间限制。',
  error: '本课程在浏览器环境中测试时报错中止。',
  unverified: '本课程尚未在浏览器中完成测试。',
};

export function languageName(language) {
  return LANGUAGES[language] || '纯文本';
}

export function listNames(names) {
  if (names.length <= 1) return names.join('');
  return names.slice(0, -1).join('、') + ' 和 ' + names[names.length - 1];
}

export function localReason(run) {
  if (run.reason === 'packages') {
    const needs = run.needs || [];
    if (!needs.length) return '本课程需要浏览器中尚未内置的依赖包。';
    return '本课程需要 ' + listNames(needs) + '，浏览器中的 Python 暂不支持' + (needs.length === 1 ? '该依赖包。' : '这些依赖包。');
  }
  return REASONS[run.reason] || REASONS.unverified;
}

export function fileCommand(lesson, file) {
  const build = COMMANDS[file.language];
  return build ? build(lesson.path + '/code/' + file.name) : '';
}

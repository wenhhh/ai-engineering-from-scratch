const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const root = path.join(__dirname, '..');
const sync = JSON.parse(fs.readFileSync(path.join(root, 'i18n/zh-upstream-sync.json'), 'utf8'));
const picker = fs.readFileSync(path.join(__dirname, 'lang-picker.js'), 'utf8');
function load(search, metadata = sync) {
  const document = { documentElement: {}, readyState: 'complete', getElementById: () => null };
  const window = { location: { search }, __AIFS_TRANSLATION: metadata };
  vm.runInNewContext(picker, { document, window });
  return { document, window };
}
test('Chinese remains default and never returns an implicit English fallback', () => {
  const {document, window} = load('');
  assert.equal(window.AIFS_currentLang(), 'zh-CN');
  assert.equal(document.documentElement.lang, 'zh-CN');
  assert.equal(window.AIFS_englishSourceUrl('phases/00-setup-and-tooling/01-dev-environment/docs/en.md'), null);
});
test('explicit English reads the pinned upstream, not a moving branch or translations branch', () => {
  const {window} = load('?path=abc&lang=en');
  const relative = 'certifications/mcpa/lessons/00-mcp-exam-strategy/docs/en.md';
  assert.equal(window.AIFS_currentLang(), 'en');
  assert.equal(window.AIFS_englishSourceUrl(relative), 'https://raw.githubusercontent.com/rohitg00/ai-engineering-from-scratch/' + sync.upstreamCommit + '/' + relative);
  assert.throws(() => load('?lang=en', null).window.AIFS_englishSourceUrl(relative), /missing-pinned-upstream/);
});
test('English source access rejects traversal and non-curriculum paths', () => {
  const {window} = load('?lang=en');
  for (const input of ['../README.md', 'phases/../secret', 'phases/x?url=external', '/etc/passwd', '.env']) {
    assert.throws(() => window.AIFS_englishSourceUrl(input), /invalid-source-path/);
  }
});
test('every new MCPA lesson has exactly one explicit translation status', () => {
  const actual = fs.readdirSync(path.join(root, 'certifications/mcpa/lessons')).map(name => 'certifications/mcpa/lessons/' + name).sort();
  const recorded = [...sync.completedMCPALessons, ...sync.pendingMCPALessons];
  assert.equal(new Set(recorded).size, recorded.length);
  assert.deepEqual(recorded.sort(), actual);
  assert.match(sync.upstreamCommit, /^[a-f0-9]{40}$/);
  assert.equal(sync.pendingProjects.length, 48);
});
test('pending lessons have a visible notice and certification readers keep source selection', () => {
  const source = fs.readFileSync(path.join(__dirname, 'lesson.html'), 'utf8');
  assert.ok(source.includes('正文及测验仍为英文，尚未完成增量汉化'));
  assert.ok(source.includes('if (langPicker) langPicker.hidden = false;'));
  assert.ok(source.includes("currentLang() !== 'en' && certificationLesson"));
});

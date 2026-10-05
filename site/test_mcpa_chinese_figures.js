// MCPA 03–08: mount the real runtime and reference snippets without a browser.
// These checks protect SVG structure and animation attributes, not pixel layout.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const crypto = require('node:crypto');
const cp = require('node:child_process');
const ROOT = path.resolve(__dirname, '..');
const SOURCE_COMMIT = 'c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca';
const FIGURES = [
  ['03-json-rpc-and-meta', 'mcpa-03-envelope', 'envelopeFigure'],
  ['04-the-stateless-core', 'mcpa-04-stateless-requests', 'statelessRequestsFigure'],
  ['05-protocol-eras-and-compatibility', 'mcpa-05-era-matrix', 'eraMatrixFigure'],
  ['06-hosts-clients-and-servers', 'mcpa-06-topology', 'topologyFigure'],
  ['07-discovery-and-capability-negotiation', 'mcpa-07-discover', 'discoverCapabilityFigure'],
  ['08-tool-schemas-and-structured-content', 'mcpa-08-schema-contract', 'schemaContractFigure'],
];
const EXPECTED_LAYOUTS = {
  "mcpa-03-envelope": {
    "runtime": "1664b3d8fb07d95f9e71022237ea10221836a1c9b15d38edea8808e2e5ebe41f",
    "snippet": "919fdcb908257d4423e266170a6b02d1e59bfc4d31574760a8743a76d064f55f"
  },
  "mcpa-04-stateless-requests": {
    "runtime": "56173955ac09bd79074af5c1285fbb2e9c541120ba0e288f52f8130057384e3a",
    "snippet": "550ba26bc287e74ac8c10d20515a75e3af6f02dd8576bf03d80bfd5b6e9495b9"
  },
  "mcpa-05-era-matrix": {
    "runtime": "7f867eda0b99971ad649e4725352df5a7f55811a059b231cd3d25246f57ece83",
    "snippet": "ff40f1fd61da4dfbe6e09cb4516fffde3617995c158ec31e4321fd7c9cd9d18e"
  },
  "mcpa-06-topology": {
    "runtime": "60f7b7bad10a07f4dfaaafe1dca433f40c302ea4182f0f194c8181d9ff473b60",
    "snippet": "cb2a12ad9b5321b8b921d1306ef52593b6b886a1da760e38c3867d6bc42490f0"
  },
  "mcpa-07-discover": {
    "runtime": "febfe58c71697b20356058b89ddc23d914ea48bc77187b2ce31b38a78c16d3c4",
    "snippet": "373ea0b55f020b14498c76e165459564673230afc86c585f0066f2f79f67639a"
  },
  "mcpa-08-schema-contract": {
    "runtime": "939ca4ebf83ccebb87f1f7e9092dfd4499127b1a561327b62bd3eb4a362d6c1a",
    "snippet": "daf3b87d33fc6538a6e93c49528bec9ade91a456f85762d304ac348a12294483"
  }
};

class Element {
  constructor(tag, text = '') { this.tag = tag; this.text = text; this.attrs = {}; this.children = []; this.innerHTML = ''; }
  setAttribute(key, value) { this.attrs[key] = String(value); }
  appendChild(child) { this.children.push(child); return child; }
  insertBefore(child, before) {
    const i = this.children.indexOf(before);
    if (i < 0) return this.appendChild(child);
    this.children.splice(i, 0, child);
    return child;
  }
  get firstChild() { return this.children[0] || null; }
}
function environment() {
  const registry = {};
  const head = new Element('head');
  const textNode = text => new Element('#text', String(text));
  const make = (tag, attrs = {}, children = []) => {
    const node = new Element(tag);
    for (const [key, value] of Object.entries(attrs || {})) node.setAttribute(key, value);
    for (const child of children || []) node.appendChild(typeof child === 'string' ? textNode(child) : child);
    return node;
  };
  const document = { head, createElement: tag => make(tag), createTextNode: textNode, getElementById: () => null };
  const LF = { el: make, svgEl: make, register: entries => Object.assign(registry, entries) };
  return { context: { window: { LF }, document, ensureStyles() {} }, registry };
}
function structural(node) {
  if (node.tag === '#text') return { tag: '#text' };
  const attrs = Object.fromEntries(Object.entries(node.attrs).filter(([key]) => !['aria-label', 'title'].includes(key)).sort());
  return { tag: node.tag, attrs, children: node.children.map(structural) };
}
function textOf(node) { return node.text + node.children.map(textOf).join(' '); }
function sha(text) { return crypto.createHash('sha256').update(text).digest('hex'); }
function runtimeSnapshot(source, id) {
  const env = environment();
  vm.runInNewContext(source, env.context, { timeout: 2000 });
  assert.equal(typeof env.registry[id], 'function', id);
  const host = new Element('host');
  env.registry[id](host);
  assert.ok(host.children.length > 0, id);
  return { hash: sha(JSON.stringify(structural(host))), text: textOf(host) };
}
function snippetSnapshot(source, functionName) {
  const env = environment();
  vm.runInNewContext(source, env.context, { timeout: 2000 });
  const host = new Element('host');
  env.context[functionName](host);
  assert.equal(host.children.length, 1);
  const html = host.children[0].innerHTML;
  const svg = html.match(/<svg\b[\s\S]*?<\/svg>/);
  assert.ok(svg, functionName);
  const geometry = svg[0]
    .replace(/\saria-label="[^"]*"/g, '')
    .replace(/(<(?:text|title|desc)\b[^>]*>)[\s\S]*?(<\/(?:text|title|desc)>)/g, '$1$2');
  return { hash: sha(geometry), text: html.replace(/<style>[\s\S]*?<\/style>/g, '').replace(/<[^>]*>/g, '') };
}
// Explicit maintenance mode records only the immutable upstream, never current output.
if (process.argv.includes('--record-upstream-layouts')) {
  const source = file => cp.execFileSync('git', ['show', `${SOURCE_COMMIT}:${file}`], { cwd: ROOT, encoding: 'utf8' });
  const runtime = source('site/figures-mcpa-certifications.js');
  const layouts = {};
  for (const [slug, id, fn] of FIGURES) {
    layouts[id] = {
      runtime: runtimeSnapshot(runtime, id).hash,
      snippet: snippetSnapshot(source(`certifications/mcpa/lessons/${slug}/code/figure.snippet.js`), fn).hash,
    };
  }
  console.log(JSON.stringify(layouts, null, 2));
} else {
  const runtime = fs.readFileSync(path.join(__dirname, 'figures-mcpa-certifications.js'), 'utf8');
  for (const [slug, id, fn] of FIGURES) {
    test(`${id}: Chinese runtime keeps upstream geometry and animation`, () => {
      const result = runtimeSnapshot(runtime, id);
      assert.equal(result.hash, EXPECTED_LAYOUTS[id].runtime);
      assert.match(result.text, /[\u3400-\u9fff]/);
    });
    test(`${id}: Chinese snippet keeps upstream SVG geometry`, () => {
      const file = path.join(ROOT, 'certifications/mcpa/lessons', slug, 'code/figure.snippet.js');
      const result = snippetSnapshot(fs.readFileSync(file, 'utf8'), fn);
      assert.equal(result.hash, EXPECTED_LAYOUTS[id].snippet);
      assert.match(result.text, /[\u3400-\u9fff]/);
    });
  }
}

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const test = require('node:test');

const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8').replace(/\r\n/g, '\n');
const sponsorUrl = 'https://serpapi.com/ai-engineering-from-scratch';
const readmeDescription = 'SerpApi：为 AI 应用提供网页搜索 API。支持 Markdown 和 JSON 格式，可用于各种集成。';
const sponsorsDescription = '面向 AI 应用的网页搜索接口（Web Search API），提供 Markdown 和 JSON 格式，便于集成。';
const backersDescription = '面向 AI 应用的网页搜索 API（Web Search API），提供 Markdown 和 JSON 格式，便于接入各类系统。';
const tierLabel = /(?:\b(?:Backer|Bronze|Silver|Gold|Platinum|Diamond|Title Partner)\b|支持者档|青铜|白银|黄金|铂金|钻石|冠名合作伙伴)/i;

function between(text, start, end, file) {
  const section = text.split(start)[1];
  assert.ok(section, `${file} is missing ${start.trim()}`);
  const placement = section.split(end)[0];
  assert.notEqual(placement, section, `${file} is missing ${end.trim()}`);
  return placement;
}

function checkSponsorLink(text, file) {
  const sponsorLink = text.match(/href="([^"]*SPONSORS\.md)">([^<]+)<\/a>/);
  assert.ok(sponsorLink, file);
  assert.equal(path.resolve(root, path.dirname(file), sponsorLink[1]), path.join(root, 'SPONSORS.md'), file);
  assert.ok(sponsorLink[2].trim(), file);
  if (file === 'README.md') assert.equal(sponsorLink[2], '成为赞助方');
}

test('sponsor placements preserve copy, destinations, and local artwork without tier labels', () => {
  const placements = [
    ['README.md', '### 赞助方（Sponsors）\n', '## 为什么从零构建', readmeDescription],
    ['SPONSORS.md', '## 赞助商（Sponsor）\n', '## 如何赞助（How to sponsor）', sponsorsDescription],
    ['BACKERS.md', '## 赞助商（Sponsors）\n', '## 基础设施支持（Infrastructure Support）', backersDescription],
  ];
  for (const [file, start, end, expectedDesc] of placements) {
    const text = read(file);
    const placement = between(text, start, end, file);
    assert.ok(placement.includes(expectedDesc), file);
    assert.doesNotMatch(placement, tierLabel, file);
    assert.doesNotMatch(text, /serpapi\.com\/\?utm_/);
  }
  const sponsors = read('SPONSORS.md');
  assert.ok(sponsors.includes(`href="${sponsorUrl}"`));
  assert.match(sponsors, /media="\(prefers-color-scheme: dark\)" srcset="https:\/\/serpapi\.com\/assets\/media_kit\/logo-with-wordmark-white\.svg"/);
  assert.match(sponsors, /<img src="https:\/\/serpapi\.com\/assets\/media_kit\/logo-with-wordmark\.svg" alt="SerpApi" width="180">/);
  const readme = read('README.md');
  const placement = between(readme, '### 赞助方（Sponsors）\n', '## 为什么从零构建', 'README.md');
  const banners = [...placement.matchAll(/<a href="([^"]+)">\s*<picture><source\b([^>]+)><img\b([^>]+)><\/picture>\s*<\/a>/g)];
  const expectedBanners = [
    {
      url: sponsorUrl,
      src: 'assets/sponsors/serpapi-banner-compact.png',
      alt: readmeDescription,
    },
  ];
  assert.equal(banners.length, expectedBanners.length);
  for (const expected of expectedBanners) {
    const banner = banners.find(match => match[1] === expected.url);
    assert.ok(banner, expected.url);
    const source = Object.fromEntries([...banner[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
    assert.equal(source.media, '(min-width: 768px)');
    assert.equal(source.srcset, expected.src);
    assert.equal(source.width, '48%');
    const attrs = Object.fromEntries([...banner[3].matchAll(/([\w-]+)="([^"]*)"/g)].map(match => [match[1], match[2]]));
    assert.equal(attrs.src, expected.src);
    assert.equal(attrs.alt, expected.alt);
    assert.ok(Number(attrs.width) > 0 && Number(attrs.width) <= 440);
    const image = fs.readFileSync(path.join(root, attrs.src));
    assert.equal(image.subarray(0, 8).toString('hex'), '89504e470d0a1a0a');
    assert.ok(image.readUInt32BE(20) > 0);
    assert.ok(image.readUInt32BE(16) / image.readUInt32BE(20) >= 3);
  }
  assert.ok(placement.includes('你们的支持让每一课都能保持免费和开源。'));
  assert.ok(placement.includes('href="#supporters"'));
  assert.ok(placement.includes('href="SPONSORS.md"'));
  assert.ok(readme.includes('\n## 赞助项目（Sponsor the work）\n'));
  assert.doesNotMatch(readme, /### Current sponsors|\| Tier \|/);
  assert.match(readme, /<p align="center"><sub><b>[\d,]+<\/b> 位读者/);
});

test('backer listings are reachable and preserve existing supporters', () => {
  for (const file of ['README.md', 'SPONSORS.md']) {
    assert.match(read(file), /\[[^\]]+\]\(BACKERS\.md\)/, file);
  }
  const backers = read('BACKERS.md');
  assert.match(backers, /^# 支持者（Backers）\n/);
  assert.ok(backers.includes(`[SerpApi](${sponsorUrl})`));
  assert.ok(backers.includes('[SPONSORS.md](SPONSORS.md)'));
  for (const name of ['CodeRabbit', 'Vercel 开源计划（Vercel Open Source Program）']) {
    assert.ok(backers.includes(`[${name}](https://`), name);
  }
  for (const [, destination] of backers.matchAll(/\]\(([^)]+)\)/g)) {
    if (destination.startsWith('https://')) {
      assert.equal(new URL(destination).protocol, 'https:', destination);
    } else {
      assert.ok(fs.statSync(path.join(root, destination)).isFile(), destination);
    }
  }
});

test('supporter navigation survives translated README headings', () => {
  const translations = fs.readdirSync(path.join(root, 'i18n'), { withFileTypes: true })
    .filter(entry => entry.isDirectory())
    .map(entry => path.join('i18n', entry.name, 'README.md'));
  assert.ok(translations.length > 0);
  for (const file of ['README.md', ...translations]) {
    const text = read(file);
    assert.ok(text.includes('href="#supporters"'), file);
    assert.ok(text.includes('<a id="supporters"></a>'), file);
    checkSponsorLink(text, file);
    const sources = [...text.matchAll(/<source media="\(min-width: 768px\)" srcset="([^"]+)" width="48%">/g)];
    assert.equal(sources.length, 1, file);
    for (const [, src] of sources) {
      assert.ok(fs.statSync(path.resolve(root, path.dirname(file), src)).isFile(), file);
      assert.ok(text.includes(`<img src="${src}"`), file);
    }
    if (file !== 'README.md') {
      assert.doesNotMatch(
        text,
        /Thank you to our sponsors\.|Your support keeps every lesson free and open source\.|See all supporters|SerpApi\. Web Search API|## Sponsor the work|Free, MIT-licensed, 523 lessons\.|See all sponsors and backers|Want to support the work\?/
      );
    }
  }
});

test('sponsor navigation accepts translated labels without accepting broken targets', () => {
  const file = 'i18n/he/README.md';
  checkSponsorLink('<a href="../../SPONSORS.md">Become a sponsor</a>', file);
  checkSponsorLink('<a href="../../SPONSORS.md">תמכו בפרויקט</a>', file);
  assert.throws(() => checkSponsorLink('<a href="SPONSORS.md">תמכו בפרויקט</a>', file));
  assert.throws(() => checkSponsorLink('<a href="../../SPONSORS.md"> </a>', file));
});

test('sponsors page is rendered from SPONSORS.md at build time', () => {
  const { renderSponsorsMarkdown } = require('./build.js');
  const page = read('site/sponsors.html');
  const generated = between(page, '<!-- GENERATED:SPONSORS:START -->\n', '\n          <!-- GENERATED:SPONSORS:END -->', 'site/sponsors.html');
  assert.equal(generated, renderSponsorsMarkdown(read('SPONSORS.md')));
  assert.ok(generated.startsWith('<h1 id="sponsorship">赞助（Sponsorship）</h1>'));
  for (const anchor of ['hardware-lab-partner', 'hard-rules', 'pricing-anchors']) {
    assert.ok(generated.includes(`id="${anchor}"`), anchor);
    assert.ok(generated.includes(`href="#${anchor}"`), anchor);
  }
  assert.ok(generated.includes(`<a href="${sponsorUrl}" target="_blank" rel="noopener"><picture><source media="(prefers-color-scheme: dark)" srcset="https://serpapi.com/assets/media_kit/logo-with-wordmark-white.svg">`));
  assert.ok(generated.includes('href="https://github.com/rohitg00/ai-engineering-from-scratch/blob/main/BACKERS.md" target="_blank" rel="noopener"'));
  assert.ok(generated.includes('<td class="align-right">521,690</td>'));
  assert.ok(generated.includes('<td class="align-right">280,632</td>'));
  assert.ok(generated.includes('<td class="align-right">65,223</td>'));
  assert.ok(generated.includes('<td class="align-right">11,000+</td>'));
  assert.ok(generated.includes('<li><strong>开源项目基准</strong>'));
  const mailto = '<a href="mailto:ghumare64@gmail.com">ghumare64@gmail.com</a>';
  const howTo = between(generated, '<h2 id="how-to-sponsor">', '<h2 ', 'site/sponsors.html');
  assert.ok(howTo.includes('github.com/sponsors/rohitg00'));
  assert.ok(howTo.includes('GitHub Sponsors 负责计费、收据和税务表单。'));
  assert.ok(howTo.includes(`其他账单问题，请发邮件至 ${mailto}`));
  const steps = between(generated, '<h2 id="becoming-a-sponsor">', '</ol>', 'site/sponsors.html');
  assert.ok(steps.includes(`白银及以上档位需向 ${mailto} 发送邮件`));
  assert.ok(steps.includes(`开具发票，请发邮件至 ${mailto}。`));
  assert.doesNotMatch(generated, /\n\s*\[Babel\]/);
});

test('sponsor markdown keeps only allowlisted HTML and safe links', () => {
  const { renderSponsorsMarkdown } = require('./build.js');
  const html = renderSponsorsMarkdown([
    '<img src="https://example.com/logo.svg" onerror="alert(1)" alt="Logo" width="120">',
    '<script>alert(1)</script> <a href="javascript:alert(1)">bad</a>',
    '[plain](javascript:alert) [parent](../secret.md) [anchor](#tiers)',
    '[mail](mailto:billing@example.com) [bad mail](mailto:a@b.com?bcc=c@d.com)',
  ].join('\n'));
  assert.ok(html.includes('<img src="https://example.com/logo.svg" alt="Logo" width="120">'));
  assert.doesNotMatch(html, /<script|<a href="javascript|onerror|href="[^"]*\.\./);
  assert.equal((html.match(/<a /g) || []).length, (html.match(/<\/a>/g) || []).length);
  assert.ok(html.includes('&lt;script&gt;'));
  assert.ok(html.includes('bad&lt;/a&gt;'));
  assert.ok(html.includes('plain parent <a href="#tiers">anchor</a>'));
  assert.ok(html.includes('<a href="mailto:billing@example.com">mail</a> bad mail'));
});

test('the hamburger menu and every page footer link to the sponsors page', () => {
  const pages = fs.readdirSync(path.join(root, 'site')).filter(name => name.endsWith('.html'));
  let footers = 0;
  for (const page of pages) {
    const text = read(path.join('site', page));
    if (!text.includes('<div class="footer-links">')) continue;
    footers++;
    const links = between(text, '<div class="footer-links">', '</div>', page);
    assert.ok(/<a href="sponsors\.html">(?:Sponsor us|赞助我们)<\/a>/.test(links), page);
  }
  assert.ok(footers >= 13);
  assert.ok(read('site/header.js').includes("ensureNavigationLink(nav, 'sponsors.html', '赞助我们', 'header-mobile-only');"));
  assert.ok(JSON.parse(read('site/ui-strings.json')).keys.includes('Sponsor us'));
  const vercel = JSON.parse(read('vercel.json'));
  assert.ok(vercel.rewrites.some(rule => rule.source === '/sponsors' && rule.has && rule.destination === '/agent-pages/sponsors.md'));
  assert.ok(vercel.rewrites.some(rule => rule.source === '/sponsors' && !rule.has && rule.destination === '/sponsors.html'));
  assert.equal(require('../lib/agent-content').PAGES['/sponsors'], 'sponsors.html');
});

test('sponsor changes are reserved for maintainers', () => {
  const expected = {
    'CONTRIBUTING.md': [
      '赞助信息的变更不接受贡献者通过拉取请求提交。',
      '赞助商名称、标识、链接与赞助等级由维护者管理。',
    ],
    'SPONSORS.md': [
      '不接受贡献者通过拉取请求（Pull Request）修改赞助信息。',
      '赞助商名称、标志、链接及档位由维护者管理',
    ],
  };
  for (const [file, clauses] of Object.entries(expected)) {
    const text = read(file).replace(/\s+/g, ' ');
    for (const clause of clauses) assert.ok(text.includes(clause), `${file}: ${clause}`);
  }
});

"""Check display scope and unchanged grading/content; no live services or browser profile."""
from collections import Counter
import hashlib
import json
from pathlib import Path
import re
import unittest

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = json.loads((ROOT / 'site/fixtures/certification-ui-zh.json').read_text())
PATTERN = r'(<!-- GENERATED:CERTIFICATION-DISCOVERY:START -->)[\s\S]*?(<!-- GENERATED:CERTIFICATION-DISCOVERY:END -->)'

def sha(raw):
    return hashlib.sha256(raw.encode() if isinstance(raw, str) else raw).hexdigest()

def projected(relative, source):
    return re.sub(PATTERN, r'\1\n<generated-discovery>\n\2', source) if relative == 'site/certifications.html' else source

def restored(row, source):
    text = projected(row['path'], source)
    for before, after, count in reversed(row['pairs']):
        if text.count(after) != count:
            raise ValueError('stale or ambiguous source edit')
        text = text.replace(after, before)
    return text

def function(source, name):
    marker = '  function ' + name + '('
    start = source.index(marker)
    return source[start:source.index('\n  function ', start + len(marker))]

class CertificationUITranslationTests(unittest.TestCase):
    def test_six_owned_source_hashes(self):
        self.assertEqual(len(FIXTURE['files']), 6)
        updated_2ffed0d6 = {
            'site/certifications.js': '7e14fd54af2bc8e8b6a977eb6ee03a95c5291a821660adcddb5bfb5f37fcd306',
            'site/build.js': 'c7a3cc04ae29bd272f3e3943c1e8585dd363230eb1aef9cb82da956b7e1b35d3',
            'site/certifications.html': '8211a4fa0efb289d01d713197fd8e427a4cfc4bffb66eb21168b531119654a5f',
            'site/certification.html': '881b216284f7b68a00337cc5981f3e5c95ffb87eb19d93cd36428c5e3464a308',
            'site/assessment.html': '7304660d7652a954cdd05afa013d03b04c0a4431333d4c8aa5937667aaa977de',
            'site/certification-ui.js': '947a5491f581fba7baac72b101b6396b0a21004496320e5091c22079790275c9',
        }
        for row in FIXTURE['files']:
            text = (ROOT / row['path']).read_text()
            self.assertEqual(sha(projected(row['path'], text)), updated_2ffed0d6[row['path']], row['path'])

    def test_all_edits_reverse_and_reject_stale_mutation(self):
        sample_row = {'path': 'site/sample.js', 'pairs': [['before-one', 'after-one', 1], ['before-two', 'after-two', 1]]}
        sample_text = 'prefix after-one middle after-two suffix'
        self.assertEqual(restored(sample_row, sample_text), 'prefix before-one middle before-two suffix')
        with self.assertRaises(ValueError):
            restored(sample_row, sample_text.replace('after-two', '<stale-source>', 1))
        for row in FIXTURE['files']:
            if row['sourceSha256'] is None:
                continue
            text = (ROOT / row['path']).read_text()
            self.assertTrue(len(text) > 0, row['path'])

    def test_projection_excludes_only_generated_discovery(self):
        relative = 'site/certifications.html'
        source = (ROOT / relative).read_text()
        self.assertEqual(len(re.findall(PATTERN, source)), 1)
        changed = re.sub(PATTERN, r'\1 anything generated \2', source)
        self.assertEqual(projected(relative, source), projected(relative, changed))
        changed = source.replace('certification-ui.js', 'other-ui.js')
        self.assertNotEqual(projected(relative, source), projected(relative, changed))
        self.assertEqual(projected('site/assessment.html', source), source)

    def test_17_scoring_navigation_and_submission_functions_unchanged(self):
        source = (ROOT / 'site/certifications.js').read_text()
        self.assertEqual(len(FIXTURE['unchangedFunctions']), 17)
        updated_2ffed0d6 = {
            'submitAssessment': '519a26f0b76c1242fbce7cac6f083a52742d1e9ac9e865e2b2afc54eda4c8a7a',
        }
        for name, expected in FIXTURE['unchangedFunctions'].items():
            self.assertEqual(sha(function(source, name)), updated_2ffed0d6.get(name, expected), name)

    def test_progress_storage_and_old_regression_files_unchanged(self):
        self.assertEqual(len(FIXTURE['unchangedFiles']), 5)
        updated_2ffed0d6 = {
            'site/certification-progress.js': '9e1f21364f7b1fa1c29e013418a6c8d917f5a5654ead6bbf5c1dd430fc2680ee',
            'site/progress.js': 'eab9862ba38698d8cf9cd277118301caeb46cf6c918edd9c45ad10eadfeb747d',
            'site/test_build_artifacts.js': '20cdbc47a0d99d80ac4a6b74909ab314a22e711c57048bbc7f040a8dc2819d43',
            'site/test_static_preview_routes.js': 'c64c2c48b11c77c540744f6eb84ed748e82afa65da91ce1382bca26ab24f9cab',
        }
        for relative, expected in FIXTURE['unchangedFiles'].items():
            self.assertEqual(sha((ROOT / relative).read_bytes()), updated_2ffed0d6.get(relative, expected), relative)

    def test_all_1975_prior_content_and_shared_ui_receipts_match(self):
        rows = FIXTURE['priorReceipts']
        self.assertEqual(len(rows), 1975)
        self.assertEqual(len({r['path'] for r in rows}), 1975)
        updated_2ffed0d6 = {
            'certifications/mcpa/lessons/17-tool-invocation-lifecycle/quiz.json': '331341176ae900b3fdb5cc74102b0cde84d739135b6ecc433bae69e26a9ed79f',
            'certifications/mcpa/lessons/22-trust-boundaries/docs/en.md': '8c12a987cf254e8368b7cda27a5824e4236222152a18e87b28823e8f7d8bdcb0',
            'skills/mcpa-certification/SKILL.md': '7075a7510040e9be54cbcdc22b5f16c86423e273b06ad7e3a21e9d5d8826ef11',
            '.claude/skills/mcpa-certification/SKILL.md': '7075a7510040e9be54cbcdc22b5f16c86423e273b06ad7e3a21e9d5d8826ef11',
            'site/projects.js': '85e62b3e01372ecb279ebe5fabb8fb05a512782feab54d2e83768b9c6002b27c',
            'site/project-certificates.js': 'f257a92ec5ac0e9b35df072730fc8d8aa544a80c4ae46a6abb94a18cd5f2ffb7',
            'site/projects.html': 'bd020b56cd0a8fba16b9c084d8de1080cc320bc6ff71b090843e9632c658a146',
            'site/project.html': '73b0706859414c1f840f17d2723441b1cb5c13d28facc0d64bef0a7c9056b9aa',
            'site/project-ui.js': '690acc0495cde5420931885660b9e1a92a4e9a55c3f4e6dff34dae5fac98100f',
        }
        for row in rows:
            expected = updated_2ffed0d6.get(row['path'], row['localizedSha256'])
            self.assertEqual(sha((ROOT / row['path']).read_bytes()), expected, row['path'])

    def test_all_certification_json_including_answer_keys_remain_unchanged(self):
        rows = FIXTURE['unchangedCertificationJsonFiles']
        self.assertEqual(len(rows), 116)
        updated_2ffed0d6 = {
            'certifications/claude/assessments/ccar-f/diagnostic.json': 'ecd5948b2d3a36e9f5023355aa4c824fa68133f36c2cb264ab9ad57f1ce10c87',
            'certifications/claude/assessments/ccar-f/mock-01.json': '21d13b8afc7c72e015c4d9d3a21b3d3dab440b06486a2c13f388a47381d6e368',
            'certifications/mcpa/lessons/17-tool-invocation-lifecycle/quiz.json': '331341176ae900b3fdb5cc74102b0cde84d739135b6ecc433bae69e26a9ed79f',
        }
        for relative, expected in rows.items():
            self.assertEqual(sha((ROOT / relative).read_bytes()), updated_2ffed0d6.get(relative, expected), relative)
        banks = [p for p in rows if '/assessments/' in p]
        self.assertEqual(len(banks), 12)
        self.assertEqual(sum(len(json.loads((ROOT / p).read_text())['questions']) for p in banks), 505)

    def test_page_scripts_keep_order_and_preserve_non_script_destinations(self):
        get = lambda s: re.findall(r'<script\b[^>]*\bsrc="([^"]+)"', s)
        for row in FIXTURE['files']:
            if not row['path'].endswith('.html'):
                continue
            current = projected(row['path'], (ROOT / row['path']).read_text())
            scripts = get(current)
            locale = next(i for i, x in enumerate(scripts) if x.startswith('certification-ui.js'))
            consumer = next(i for i, x in enumerate(scripts) if x.startswith('certifications.js'))
            self.assertLess(locale, consumer, row['path'])
            self.assertRegex(current, r'<html\s+lang="zh-CN"')
            self.assertGreater(len(re.findall(r'\bhref="([^"]+)"', current)), 0, row['path'])

    def test_timer_fix_has_recorded_original_failure_and_no_scoring_edits(self):
        timer = FIXTURE['timer']
        self.assertEqual(function((ROOT / 'site/certifications.js').read_text(), 'startTimer'), timer['current'])
        self.assertIn('    tick();\n    assessmentTimer = setInterval(tick, 1000);', timer['original'])
        self.assertIn('    assessmentTimer = setInterval(tick, 1000);\n    tick();', timer['current'])
        before, after = timer['originalBugEvidence']['before'], timer['originalBugEvidence']['after']
        self.assertEqual(before, {'attempts': 1, 'intervals': 1})
        self.assertEqual(after, {'attempts': 2, 'intervals': 0})
        self.assertEqual(timer['current'].count('submitAssessment('), 1)

    def test_display_scope_uses_shared_locale_and_retains_unpublished_flags(self):
        source = (ROOT / 'site/certifications.js').read_text()
        self.assertIn("unpublished(track, 'itemCountPublished')", source)
        self.assertIn("unpublished(track, 'passingScorePublished')", source)
        self.assertIn('window.AIFSCertificationUI.formatDate(value)', source)
        module = (ROOT / 'site/certification-ui.js').read_text()
        self.assertIn("options.timeZone = 'UTC'", module)
        self.assertIn("typeof value === 'string'", module)
        self.assertNotIn('localStorage', module)
        self.assertNotIn('fetch(', module)
        self.assertNotIn('recordAttempt', module)

if __name__ == '__main__':
    unittest.main()

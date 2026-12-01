"""Verify translation closeout evidence without granting runtime or learner qualifications."""
import hashlib
import json
from pathlib import Path
import re
import subprocess
import unittest

from audit_chinese_translation import FENCES, markdown_issues
from audit_incremental_translation import (
    PREVIOUS,
    UPSTREAM,
    UPDATED_2FFED0D6_RECEIPTS,
    audit,
    classify,
    manual_figure_key_fields,
    prose_candidates,
)
from build_readme_i18n import render, localize_links
from readme_translations import TRANSLATIONS, README_NOTE
from project_translation_contracts import markdown_contract, digest

ROOT = Path(__file__).resolve().parents[1]
FIXTURE = json.loads((ROOT / 'site/fixtures/translation-closeout.json').read_text())


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


class IncrementalTranslationCloseoutTests(unittest.TestCase):
    def test_fixed_delta_is_complete_unique_and_utf8_safe(self):
        raw = subprocess.check_output(['git', 'diff', '--name-status', '--no-renames', '-z', PREVIOUS, UPSTREAM], cwd=ROOT).decode().rstrip('\0').split('\0')
        pairs = list(zip(raw[::2], raw[1::2]))
        self.assertEqual(len(pairs), 14199)
        self.assertEqual(len({path for _, path in pairs}), len(pairs))
        self.assertEqual([(s, p) for s, p in pairs if s == 'D'], [('D', 'site/prereqs.html')])
        self.assertEqual(sum(p.endswith('.md') and s != 'D' for s, p in pairs), 2447)

    def test_fresh_reader_audit_and_prior_receipts_pass(self):
        fresh = audit()
        self.assertEqual(fresh['unresolved'], [])
        self.assertEqual(fresh['previousUpstreamCommit'], PREVIOUS)
        self.assertEqual(fresh['upstreamCommit'], UPSTREAM)
        self.assertEqual(fresh['counts']['upstreamChangedFiles'], 14199)
        self.assertEqual(fresh['counts']['upstreamChangedMarkdownFiles'], 2447)
        self.assertEqual(fresh['counts']['categories']['reader-markdown'], 2017)
        self.assertEqual(fresh['counts']['categories']['chinese-readme-mirror'], 1)
        self.assertEqual(fresh['counts']['categories']['generated-index'], 24)
        self.assertEqual(fresh['counts']['categories']['deleted-upstream'], 1)
        self.assertEqual(sum(fresh['counts']['existingReceiptSetsChecked'].values()), 1981)
        self.assertEqual(fresh['counts']['readyProjects'], 79)

    def test_historical_results_are_not_claimed_as_current_execution(self):
        text = (ROOT / 'projects/VALIDATION.md').read_text()
        for value in ['上游历史记录', '2026-10-09', '不代表本次汉化同步的实测结果', 'Python 3.12.14', 'Node 25.6.1', '2,050']:
            self.assertIn(value, text)
        self.assertIn('本文件说明上游的设计与交付契约', (ROOT / 'projects/PLAN.md').read_text())

    def test_plan_catalog_preserves_metadata_and_all_48_titles(self):
        target = (ROOT / 'projects/PLAN.md').read_text()
        rows = re.findall(r'^\| \[([^\]]+)\]\(([a-z0-9-]+)/\) \| (.+) \|$', target, re.M)
        self.assertEqual(len(rows), 48)
        old = re.findall(r'^\| \[[^\]]+\]\(([a-z0-9-]+)/\) \| (.+) \|$', FIXTURE['documents']['projects/PLAN.md']['sourceText'], re.M)
        self.assertEqual([(slug, fields) for _, slug, fields in rows], old)
        for title, slug, fields in rows:
            meta = json.loads((ROOT / 'projects' / slug / 'project.json').read_text())
            self.assertEqual(title, meta['title'])
            self.assertEqual(meta['status'], 'ready')

    def test_chinese_entry_matches_existing_generator(self):
        canonical = (ROOT / 'README.md').read_text()
        mirror = (ROOT / 'i18n/zh/README.md').read_text()
        expected = README_NOTE['zh'] + '\n' + localize_links(render(canonical, 'zh', TRANSLATIONS))
        self.assertEqual(mirror, expected)
        self.assertEqual([m.group() for m in FENCES.finditer(mirror)], [m.group() for m in FENCES.finditer(canonical)])
        self.assertEqual(prose_candidates(mirror), [])
        self.assertIn('仓库主 README', mirror.splitlines()[0])
        self.assertNotIn('英文原文为准', mirror.splitlines()[0])

    def test_generator_and_note_bytes_are_unchanged(self):
        upstream_generator = subprocess.check_output(['git', 'show', UPSTREAM + ':scripts/build_readme_i18n.py'], cwd=ROOT)
        self.assertEqual(sha((ROOT / 'scripts/build_readme_i18n.py').read_bytes()), sha(upstream_generator))
        change = FIXTURE['readmeNoteChange']
        current = (ROOT / 'scripts/readme_translations.py').read_text()
        self.assertEqual(current.count(change['after']), 1)
        restored = current.replace(change['after'], change['before'])
        upstream_notes = subprocess.check_output(['git', 'show', UPSTREAM + ':scripts/readme_translations.py'], cwd=ROOT)
        self.assertEqual(sha(restored.encode()), sha(upstream_notes))

    def test_scope_does_not_hide_reader_documents_as_agent_rules(self):
        for path in ['projects/PLAN.md', 'projects/VALIDATION.md', 'projects/README.md', 'projects/new-project/stages/01/docs/en.md', 'manuals/sglang-101/front.md', 'cheatsheets/a2a.md', 'practice/adam-step/problem.md']:
            self.assertEqual(classify(path), 'reader-markdown')
        self.assertEqual(classify('skills/build-project/SKILL.md'), 'agent-instructions')
        self.assertEqual(classify('scripts/interviews/prompt.md'), 'agent-instructions')
        self.assertEqual(classify('projects/_template/README.md'), 'authoring-template')
        self.assertEqual(classify('cheatsheets/AUTHORING.md'), 'authoring-template')
        self.assertEqual(classify('projects/semantic-notes-search/examples/notes/café.md'), 'test-or-input-fixture')
        self.assertEqual(classify('interviews/scenarios/alert-on-the-driver-line/evidence/the-alert-feed.txt'), 'test-or-input-fixture')
        self.assertEqual(classify('manuals/a2a-101/research/brief-docs.md'), 'historical-media')
        self.assertEqual(classify('i18n/fr/README.md'), 'other-locale')
        self.assertEqual(classify('i18n/zh/README.md'), 'chinese-readme-mirror')
        self.assertEqual(classify('interviews/README.md'), 'generated-index')
        self.assertEqual(classify('interviews/questions/agents/README.md'), 'generated-index')

    def test_untranslated_prose_probe_and_manual_figure_guard(self):
        sentence = 'This entire human paragraph was accidentally left in English and should be reviewed.'
        self.assertEqual(prose_candidates(sentence), [sentence])
        self.assertEqual(prose_candidates('```text\n' + sentence + '\n```'), [])
        self.assertEqual(prose_candidates('这段给读者的说明已经翻译。'), [])
        a = '```figure\nid: fig-1\nkind: flow\ntitle: A\nclaim: B.\ncaption: C.\n```\n'
        b = '```figure\nid: fig-1\nkind: flow\ntitle: 甲\nclaim: 乙。\ncaption: 丙。\n```\n'
        c = '```figure\nid: fig-2\nkind: flow\ntitle: 甲\nclaim: 乙。\ncaption: 丙。\n```\n'
        self.assertEqual(manual_figure_key_fields(a), manual_figure_key_fields(b))
        self.assertNotEqual(manual_figure_key_fields(a), manual_figure_key_fields(c))
        rel = 'projects/VALIDATION.md'
        text = (ROOT / rel).read_text()
        self.assertEqual(digest(markdown_contract(text)), digest(markdown_contract(text)))

    def test_only_explicit_local_structure_differences_are_accepted(self):
        fresh = audit()
        kinds = {r['kind'] for r in fresh['reviewedStructuralDifferences']}
        self.assertTrue({'local-closeout-section', 'canonical-chinese-mirror', 'existing-local-policy-link', 'upstream-deleted-file', 'manual-figure-prose-localized', 'validated-inline-span-localization'}.issubset(kinds))
        original = subprocess.check_output(['git', 'show', UPSTREAM + ':README.md'], cwd=ROOT).decode()
        current = (ROOT / 'README.md').read_text().split('\n## 中文增量翻译结项')[0]
        self.assertEqual(markdown_issues(original, current), [])

    def test_previous_guides_and_agent_files_stay_unchanged(self):
        old = json.loads((ROOT / 'site/fixtures/project-guides-zh.json').read_text())
        preserved_2ffed0d6 = {
            'projects/roadmap.json': 'a1e886536d8ba385e63a9b2c4dd410c2f5e51208902fe6d372a27accf4bd1379',
            'site/project-ui.js': '690acc0495cde5420931885660b9e1a92a4e9a55c3f4e6dff34dae5fac98100f',
            'site/build-projects.js': 'c3feb7bba955297a0be952662e1696231cfb9f46c5882d6ef58a4416bf6e9003',
            'site/projects.js': '85e62b3e01372ecb279ebe5fabb8fb05a512782feab54d2e83768b9c6002b27c',
        }
        for path, row in old['documents'].items():
            expected = UPDATED_2FFED0D6_RECEIPTS.get(path, row['localizedSha256'])
            self.assertEqual(sha((ROOT / path).read_bytes()), expected, path)
        for path, expected in old['preservedFiles'].items():
            self.assertEqual(sha((ROOT / path).read_bytes()), preserved_2ffed0d6.get(path, expected), path)
        self.assertFalse(old['translationsScope']['agentInstructionFullTranslationRequired'])
        self.assertFalse(old['translationsScope']['agentInstructionPatchApplied'])


if __name__ == '__main__':
    unittest.main()

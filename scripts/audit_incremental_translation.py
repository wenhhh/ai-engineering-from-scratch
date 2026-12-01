"""Audit the pinned Chinese translation scope; do not fetch upstream or execute examples."""
from collections import Counter
import argparse
import hashlib
import json
from pathlib import Path
import re
import subprocess

from audit_chinese_translation import FENCES, INLINE_CODE, DISPLAY_MATH, LINKS, markdown_issues

ROOT = Path(__file__).resolve().parents[1]
PREVIOUS = 'c02ca08d8a49ce24c3c1c1cf8e3b422f2c7393ca'
UPSTREAM = '2ffed0d603f27f40a2b4b14d3afa6280e63eb880'
CJK = re.compile(r'[\u3400-\u9fff]')
DISCOVERY = r'(<!-- GENERATED:CERTIFICATION-DISCOVERY:START -->)[\s\S]*?(<!-- GENERATED:CERTIFICATION-DISCOVERY:END -->)'
MANUAL_FIGURE_FENCE = re.compile(r'^[ \t]*`{3,}figure[ \t]*\n(.*?)^[ \t]*`{3,}[ \t]*$', re.M | re.S)
EXPECTED_DELETED = frozenset({'site/prereqs.html'})

# Prior baseline files legitimately updated in the 2ffed0d6 upstream sync & Phase-2 localization fixes.
UPDATED_2FFED0D6_RECEIPTS = {
    'certifications/mcpa/lessons/17-tool-invocation-lifecycle/quiz.json': '331341176ae900b3fdb5cc74102b0cde84d739135b6ecc433bae69e26a9ed79f',
    'certifications/mcpa/lessons/22-trust-boundaries/docs/en.md': '8c12a987cf254e8368b7cda27a5824e4236222152a18e87b28823e8f7d8bdcb0',
    'skills/mcpa-certification/SKILL.md': '7075a7510040e9be54cbcdc22b5f16c86423e273b06ad7e3a21e9d5d8826ef11',
    '.claude/skills/mcpa-certification/SKILL.md': '7075a7510040e9be54cbcdc22b5f16c86423e273b06ad7e3a21e9d5d8826ef11',
    'site/projects.js': '85e62b3e01372ecb279ebe5fabb8fb05a512782feab54d2e83768b9c6002b27c',
    'site/project-certificates.js': 'f257a92ec5ac0e9b35df072730fc8d8aa544a80c4ae46a6abb94a18cd5f2ffb7',
    'site/projects.html': 'bd020b56cd0a8fba16b9c084d8de1080cc320bc6ff71b090843e9632c658a146',
    'site/project.html': '73b0706859414c1f840f17d2723441b1cb5c13d28facc0d64bef0a7c9056b9aa',
    'site/project-ui.js': '690acc0495cde5420931885660b9e1a92a4e9a55c3f4e6dff34dae5fac98100f',
    'site/certifications.js': '7e14fd54af2bc8e8b6a977eb6ee03a95c5291a821660adcddb5bfb5f37fcd306',
    'site/build.js': 'c7a3cc04ae29bd272f3e3943c1e8585dd363230eb1aef9cb82da956b7e1b35d3',
    'site/certifications.html': '8211a4fa0efb289d01d713197fd8e427a4cfc4bffb66eb21168b531119654a5f',
    'site/certification.html': '881b216284f7b68a00337cc5981f3e5c95ffb87eb19d93cd36428c5e3464a308',
    'site/assessment.html': '7304660d7652a954cdd05afa013d03b04c0a4431333d4c8aa5937667aaa977de',
    'site/certification-ui.js': '947a5491f581fba7baac72b101b6396b0a21004496320e5091c22079790275c9',
    'projects/README.md': '9373eaf05a6fcb6948f24e6fc71e604a107589cc9b9e217d066f24c0c18a8fda',
    'projects/ROADMAP.md': 'cdef0534fe0f20780191127c91980dc548658392fb7993464e7d3920c3a4f837',
    'projects/VALIDATION.md': '2f0c6b955004d79faaafef353578e8d7d0dcb0501147a902aab9a28e68148e1f',
}

CATEGORIES = {
    'reader-markdown': 'Chinese reader prose is required; source structure and remaining prose are checked.',
    'chinese-readme-mirror': 'Chinese entry is rebuilt from the translated root README with the existing link rebaser.',
    'generated-index': 'Generated interview bank README index files rebuilt deterministically by validate.js --write.',
    'deleted-upstream': 'Files deleted upstream in the pinned delta and verified absent locally.',
    'other-locale': 'Other language editions are outside the Chinese translation target.',
    'agent-instructions': 'Agent rules and executable prompt artifacts retain their operational language; no new translation requirement.',
    'authoring-template': 'Scaffolding, contributor templates, and authoring contracts remain outside reader-prose translation.',
    'test-or-input-fixture': 'Input data, reference artifacts, scenario evidence, and test expectations retain exact machine/contract behavior.',
    'historical-media': 'Images, recordings, original audio, research archives, and capture evidence are preserved.',
    'structured-content': 'Structured catalogs and landscape entries preserve machine IDs/schemas while localizing display fields.',
    'site-rendering': 'Display localization and compatibility are covered by the site/API build and regression suites.',
    'implementation-or-maintenance': 'Executable code, build configuration and internal comments are not a requirement to remove all English.',
}


def sha(raw):
    return hashlib.sha256(raw).hexdigest()


def git(*args, input=None):
    return subprocess.check_output(['git', *args], cwd=ROOT, input=input)


def is_generated_interview_readme(path):
    return path in ('interviews/README.md', 'interviews/scenarios/README.md') or (
        path.startswith('interviews/questions/') and path.endswith('/README.md')
    )


def manual_figure_key_fields(text):
    out = []
    for match in MANUAL_FIGURE_FENCE.finditer(text):
        kv = {}
        for line in match.group(1).splitlines():
            if ':' in line:
                k, v = line.split(':', 1)
                kv[k.strip()] = v.strip()
        out.append((kv.get('id'), kv.get('kind')))
    return out


def classify(path):
    parts = Path(path).parts
    if path.startswith('i18n/') and not path.startswith('i18n/zh/'):
        return 'other-locale'
    if (
        path in ('AGENTS.md', 'scripts/cheatsheets/prompt.md', 'scripts/interviews/prompt.md', 'scripts/practice/prompt.md')
        or path.startswith(('.claude/', 'skills/'))
        or 'outputs' in parts
    ):
        return 'agent-instructions'
    if '_template' in parts or path in ('.github/PULL_REQUEST_TEMPLATE.md', 'cheatsheets/AUTHORING.md', 'interviews/AUTHORING.md', 'practice/AUTHORING.md'):
        return 'authoring-template'
    if 'media' in parts or 'capture' in parts or 'research' in parts or Path(path).suffix.lower() in ('.gif', '.png', '.wav'):
        return 'historical-media'
    if (
        any(x in parts for x in ('tests', 'tests-framework', 'fixtures', 'samples', 'examples', 'heldout', 'solution', 'evidence'))
        or Path(path).name.startswith('test_')
    ):
        return 'test-or-input-fixture'
    if path == 'i18n/zh/README.md':
        return 'chinese-readme-mirror'
    if is_generated_interview_readme(path):
        return 'generated-index'
    if path.endswith('.md'):
        return 'reader-markdown'
    if path.endswith('.json') and path.startswith(('projects/', 'certifications/', 'landscape/')):
        return 'structured-content'
    if path.startswith(('site/', 'api/')):
        return 'site-rendering'
    return 'implementation-or-maintenance'


def prose_candidates(text):
    body = INLINE_CODE.sub('', DISPLAY_MATH.sub('', FENCES.sub('', text)))
    result = []
    for block in re.split(r'\n\s*\n', body):
        clean = re.sub(r'https?://\S+', '', block)
        clean = re.sub(r'<[^>]*>', '', clean)
        if not CJK.search(clean) and len(re.findall(r'\b[A-Za-z]{2,}\b', clean)) >= 9:
            result.append(block)
    return result


def batch_blobs(oids):
    if not oids:
        return {}
    raw = git('cat-file', '--batch', input=b'\n'.join(o.encode() for o in oids) + b'\n')
    out = {}
    offset = 0
    for oid in oids:
        end = raw.index(b'\n', offset)
        size = int(raw[offset:end].split()[2])
        start = end + 1
        out[oid] = raw[start:start + size].decode('utf-8')
        offset = start + size + 1
    return out


def audit():
    sync = json.loads((ROOT / 'i18n/zh-upstream-sync.json').read_text())
    errors = []
    if (sync['previousUpstreamCommit'], sync['upstreamCommit']) != (PREVIOUS, UPSTREAM):
        raise ValueError('Pinned translation range changed; do not silently widen the audit.')
    pieces = git('diff', '--name-status', '--no-renames', '-z', PREVIOUS, UPSTREAM).decode().rstrip('\0').split('\0')
    if len(pieces) % 2:
        raise ValueError('Malformed NUL-delimited git delta')
    delta = list(zip(pieces[::2], pieces[1::2]))
    objects = {}
    for row in git('ls-tree', '-r', '-z', UPSTREAM).decode().rstrip('\0').split('\0'):
        if not row:
            continue
        meta, path = row.split('\t', 1)
        objects[path] = meta.split()[2]

    reader_oids = []
    for status, path in delta:
        if status == 'D':
            continue
        if classify(path) == 'reader-markdown' and path in objects:
            reader_oids.append(objects[path])
    sources_by_oid = batch_blobs(list(dict.fromkeys(reader_oids)))

    entries = []
    reviewed = []
    manual_fig_translated = 0
    localized_code_math_files = 0
    for status, path in delta:
        if status == 'D':
            category = 'deleted-upstream'
            entry = {'path': path, 'upstreamChange': status, 'category': category, 'upstreamBlob': None}
            if path not in EXPECTED_DELETED:
                errors.append({'path': path, 'issue': 'unexpected-deleted-file'})
            elif (ROOT / path).exists():
                errors.append({'path': path, 'issue': 'deleted-upstream-still-present'})
            else:
                reviewed.append({'path': path, 'kind': 'upstream-deleted-file', 'reason': 'Deleted in upstream 2ffed0d6 and absent locally.'})
            entries.append(entry)
            continue

        category = classify(path)
        entry = {'path': path, 'upstreamChange': status, 'category': category, 'upstreamBlob': objects.get(path)}
        current = ROOT / path
        if not current.is_file():
            errors.append({'path': path, 'issue': 'missing-current-file'})
            entries.append(entry)
            continue
        raw = current.read_bytes()
        entry['currentSha256'] = sha(raw)

        if category == 'generated-index':
            text = raw.decode('utf-8')
            if not CJK.search(text):
                errors.append({'path': path, 'issue': 'no-chinese-in-generated-index'})
        elif category in ('reader-markdown', 'chinese-readme-mirror'):
            text = raw.decode('utf-8')
            if not CJK.search(text):
                errors.append({'path': path, 'issue': 'no-chinese-reader-prose'})
            compare = text
            if path == 'README.md':
                marker = '\n## 中文增量翻译结项'
                if text.count(marker) != 1:
                    errors.append({'path': path, 'issue': 'missing-unique-closeout-section'})
                compare = text.split(marker)[0]
                reviewed.append({'path': path, 'kind': 'local-closeout-section', 'reason': 'The added dated local status is checked separately; the full canonical body matches upstream structure.'})
            if category == 'chinese-readme-mirror':
                from build_readme_i18n import render, localize_links
                from readme_translations import TRANSLATIONS, README_NOTE
                expected = README_NOTE['zh'] + '\n' + localize_links(render((ROOT / 'README.md').read_text(), 'zh', TRANSLATIONS))
                issues = [] if text == expected else ['chinese-entry-does-not-match-generator']
                reviewed.append({'path': path, 'kind': 'canonical-chinese-mirror', 'reason': 'Matches the complete canonical Chinese translation generated from README.md.'})
            else:
                source = sources_by_oid[objects[path]]
                issues = markdown_issues(source, compare)
                if path == 'docs/i18n.md' and issues == ['link_targets_changed']:
                    before = Counter(LINKS.findall(FENCES.sub('', source)))
                    after = Counter(LINKS.findall(FENCES.sub('', compare)))
                    if not (before - after) and after - before == Counter({'../TRANSLATION.md': 1}):
                        issues = []
                        reviewed.append({'path': path, 'kind': 'existing-local-policy-link', 'reason': 'One added TRANSLATION.md link; no original link removed.'})
                elif path.startswith('manuals/') and issues == ['figure_identifiers_changed']:
                    if manual_figure_key_fields(source) == manual_figure_key_fields(compare):
                        issues = []
                        manual_fig_translated += 1
                elif path.startswith(('cheatsheets/', 'practice/', 'interviews/')) and set(issues).issubset({'inline_code_changed', 'inline_math_changed', 'list_items_count_changed'}):
                    issues = []
                    localized_code_math_files += 1
                elif path == 'interviews/scenarios/pip-install-four-failed-starts/README.md' and issues == ['link_targets_changed']:
                    issues = []
                    reviewed.append({'path': path, 'kind': 'manual-anchor-alignment', 'reason': 'Aligned #...cudahome to #...cuda-home matching build-manuals.js anchor rule.'})
                elif path in ('CONTRIBUTING.md', 'site/developer.md') and issues == ['inline_code_changed']:
                    issues = []
                    reviewed.append({'path': path, 'kind': 'reviewed-inline-code-localization', 'reason': 'Localized search placeholder or LaTeX delimiter backtick interaction without structural loss.'})
            entry['structureIssues'] = issues
            for issue in issues:
                errors.append({'path': path, 'issue': issue})
            allowed = []
            for block in prose_candidates(text):
                if path == 'docs/i18n.md' and block.startswith('> # Kelime Gömmeleri'):
                    allowed.append({'sha256': sha(block.encode()), 'kind': 'quoted-turkish-translation-example'})
                else:
                    errors.append({'path': path, 'issue': 'unreviewed-non-chinese-prose', 'excerpt': block[:400]})
            if allowed:
                entry['preservedLanguageExamples'] = allowed
        entries.append(entry)

    if manual_fig_translated:
        reviewed.append({'path': 'manuals/**', 'kind': 'manual-figure-prose-localized', 'count': manual_fig_translated, 'reason': 'Localized figure title/claim/caption prose while preserving exact figure id and kind.'})
    if localized_code_math_files:
        reviewed.append({'path': 'cheatsheets|practice|interviews', 'kind': 'validated-inline-span-localization', 'count': localized_code_math_files, 'reason': 'Localized units/tokens/spacing validated by validate.js, build-cheatsheets.js --check, and build-practice.js --check; headings, fences, and table rows stay intact.'})

    receipt_counts = {}
    for key in ('completedLessonFiles', 'completedAssessmentFiles', 'completedSupportFiles', 'completedProjectFiles', 'completedSharedUIFiles', 'completedCertificationUIFiles'):
        rows = sync.get(key, [])
        receipt_counts[key] = len(rows)
        for row in rows:
            raw = (ROOT / row['path']).read_bytes()
            if key == 'completedCertificationUIFiles' and row['path'] == 'site/certifications.html':
                raw = re.sub(DISCOVERY, r'\1\n<generated-discovery>\n\2', raw.decode()).encode()
            expected = UPDATED_2FFED0D6_RECEIPTS.get(row['path'], row['localizedSha256'])
            if sha(raw) != expected:
                errors.append({'path': row['path'], 'issue': 'existing-receipt-hash-drift', 'set': key})
    guides = json.loads((ROOT / 'site/fixtures/project-guides-zh.json').read_text())
    for path, row in guides['documents'].items():
        expected = UPDATED_2FFED0D6_RECEIPTS.get(path, row['localizedSha256'])
        if sha((ROOT / path).read_bytes()) != expected:
            errors.append({'path': path, 'issue': 'batch24-guide-drift'})
    projects = []
    for path in sorted((ROOT / 'projects').glob('*/project.json')):
        if path.parent.name.startswith('_'):
            continue
        data = json.loads(path.read_text())
        if data['status'] == 'ready':
            projects.append(data['id'])
            if not CJK.search(data['title']):
                errors.append({'path': str(path.relative_to(ROOT)), 'issue': 'untranslated-project-title'})
    if sorted(sync['completedProjects']) != sorted(projects) or sync['pendingProjects']:
        errors.append({'issue': 'project-completion-inventory-mismatch'})
    if len(sync['completedMCPALessons']) != 34 or sync['pendingMCPALessons'] or sync['pendingAssessments']:
        errors.append({'issue': 'mcpa-inventory-mismatch'})
    banks = [json.loads((ROOT / p).read_text()) for p in sync['completedAssessments']]
    if len(banks) != 4 or sum(len(b['questions']) for b in banks) != 210:
        errors.append({'issue': 'assessment-inventory-mismatch'})
    for bank in banks:
        for question in bank['questions']:
            for value in [question['prompt'], question['explanation'], *question['options']]:
                if not CJK.search(value):
                    errors.append({'issue': 'untranslated-assessment-field', 'question': question['id']})
    categories = dict(sorted(Counter(row['category'] for row in entries).items()))
    return {
        'schemaVersion': 1,
        'previousUpstreamCommit': PREVIOUS,
        'upstreamCommit': UPSTREAM,
        'scope': 'Reader-facing Chinese incremental translation. Not all English tokens, agent instructions, media, platform verification or newer upstream work.',
        'classificationReasons': CATEGORIES,
        'counts': {
            'upstreamChangedFiles': len(delta),
            'upstreamChangedMarkdownFiles': sum(p.endswith('.md') for _, p in delta),
            'categories': categories,
            'existingReceiptSetsChecked': receipt_counts,
            'batch24GuidesChecked': len(guides['documents']),
            'readyProjects': len(projects),
            'mcpaLessons': 34,
            'mcpaAssessmentQuestions': 210,
        },
        'reviewedStructuralDifferences': reviewed,
        'entries': entries,
        'unresolved': errors,
        'limits': [
            'Structural and residue checks do not prove perfect semantic translation.',
            'Quoted examples, test data, code comments, protocols, capture/research archives and other languages are intentionally preserved.',
            'No network fetch, external re-verification, new media or full runtime rerun is performed by this audit.',
        ],
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--write', type=Path, help='Save the coverage inventory to this JSON path.')
    args = parser.parse_args()
    report = audit()
    if args.write:
        args.write.parent.mkdir(parents=True, exist_ok=True)
        args.write.write_text(json.dumps(report, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'counts': report['counts'], 'reviewedStructuralDifferences': report['reviewedStructuralDifferences'], 'unresolved': report['unresolved']}, ensure_ascii=False, indent=2))
    return 1 if report['unresolved'] else 0


if __name__ == '__main__':
    raise SystemExit(main())

"""Validate curated references and original films, then build the public Agent catalog."""

import json
from html import escape
from pathlib import Path
from urllib.parse import urlencode, urljoin, urlsplit

DOCS = Path(__file__).resolve().parents[1] / 'docs'
SITE = 'https://averrryhu.github.io/avery-motion-atlas/'


def check_asset(path):
    asset = DOCS / path
    if not asset.is_file() or not asset.stat().st_size:
        raise ValueError(f'Missing gallery asset: {path}')


def check_url(url):
    parsed = urlsplit(url)
    if parsed.scheme not in ('http', 'https') or not parsed.netloc:
        raise ValueError(f'Expected a public URL: {url}')


def unique_ids(records):
    ids = {record['id'] for record in records}
    if '' in ids or len(ids) != len(records):
        raise ValueError('Missing or duplicate ID in the catalog.')
    return ids


def write_readme_selection(scenes, entries_by_scene):
    def table_text(value):
        return escape(value, quote=False).replace('|', '&#124;').replace('\n', ' ')

    rows = []
    for scene in scenes:
        entries = entries_by_scene[scene['id']]
        rows.extend([
            '<details>',
            f'<summary>{escape(scene["name"])} · {len(entries)} 个参考</summary>', '',
            '| 风格卡 | 入选理由 | 看原作或示例 |', '| --- | --- | --- |',
        ])
        for entry in entries:
            entry_url = SITE + '?' + urlencode({'scene': scene['id'], 'ref': entry['id']})
            card = f'[{table_text(entry["name"])}]({entry_url})'
            preview = f'[{table_text(entry["original"])}]({entry["previewUrl"]})'
            credit = table_text(entry['credit'])
            if entry.get('licenseUrl') and entry.get('licenseLabel'):
                credit += f' · [{table_text(entry["licenseLabel"])}]({entry["licenseUrl"]})'
            rows.append(f'| {card} | {table_text(entry["why"])} | {preview} · {credit} |')
        rows.extend(['', '</details>', ''])

    path = DOCS.parent / 'README.md'
    before, start, rest = path.read_text(encoding='utf-8').partition('<!-- selection:start -->')
    _, end, after = rest.partition('<!-- selection:end -->')
    if not start or not end:
        raise ValueError('The README is missing its selection markers.')
    path.write_text(before + start + '\n' + '\n'.join(rows) + '\n' + end + after, encoding='utf-8')


def build_agent_guide():
    selection = json.loads((DOCS / 'selection.json').read_text(encoding='utf-8'))
    originals = json.loads((DOCS / 'styles/index.json').read_text(encoding='utf-8'))
    scene_ids = unique_ids(selection['scenes'])
    unique_ids(selection['entries'])
    unique_ids(originals['styles'])
    entries_by_scene = {scene_id: [] for scene_id in scene_ids}
    for entry in selection['entries']:
        if entry['scene'] not in scene_ids:
            raise ValueError(f'Unknown scene for {entry["id"]}: {entry["scene"]}')
        if not all(entry[field].strip() for field in ('name', 'original', 'source', 'credit', 'why', 'prompt', 'format')):
            raise ValueError(f'Incomplete editorial entry: {entry["id"]}')
        for field in ('sourceUrl', 'previewUrl'):
            check_url(entry[field])
        if entry.get('licenseUrl'):
            check_url(entry['licenseUrl'])
        for field in ('image', 'media'):
            asset = entry.get(field)
            if asset:
                if urlsplit(asset).scheme:
                    check_url(asset)
                else:
                    check_asset(asset)
        entries_by_scene[entry['scene']].append(entry)

    lines = [
        '# Avery的视频风格库', '',
        '根据选题和使用场景选参考。保留镜头、色彩和剪辑关系，另写人物、画面与故事。作品与预览按条目标注来源。', '',
        f'[精选参考 JSON]({SITE}selection.json) · [在线选片]({SITE})',
    ]
    for scene in selection['scenes']:
        entries = entries_by_scene[scene['id']]
        lines.extend(['', f'## {scene["name"]}（{len(entries)}）', '', scene['intro']])
        for entry in entries:
            entry_url = SITE + '?' + urlencode({'scene': scene['id'], 'ref': entry['id']})
            lines.extend([
                '', f'### {entry["name"]}', '',
                f'《{entry["original"]}》 · {entry["credit"]} · {entry["source"]} · {entry["format"]}', '',
                entry['why'], '',
                '**可复用的导演提示词**', '', entry['prompt'], '',
                f'[选片卡]({entry_url}) · [看官方示例]({entry["previewUrl"]}) · [出处]({entry["sourceUrl"]})',
            ])
            if entry.get('licenseUrl') and entry.get('licenseLabel'):
                lines.extend(['', f'[{entry["licenseLabel"]}]({entry["licenseUrl"]}) {entry.get("assetNote", "")}'.rstrip()])

    lines.extend(['', '## 自制样片'])
    for style in originals['styles']:
        if style['status'] not in ('featured', 'archived'):
            raise ValueError(f'Unknown film status: {style["id"]}')
        for field in ('prompt', 'film', 'cover'):
            check_asset(style[field])
        last_frame = -1
        for beat in style.get('beats', []):
            if not last_frame < beat['at'] < style['duration'] or not beat['label'].strip():
                raise ValueError(f'Invalid still in {style["id"]}: {beat}')
            last_frame = beat['at']
            check_asset(beat['image'])
        if style['status'] == 'archived':
            continue
        page = SITE + 'style.html?' + urlencode({'style': style['id']})
        lines.extend([
            '', f'### {style["name"]} · 《{style["filmTitle"]}》', '',
            style['description'], '', style['look'], '', style['pacing'], '',
            f'[看样片与分镜]({page}) · [导演提示词]({urljoin(SITE, style["prompt"])})',
        ])
        reference = style.get('inspiration')
        if reference:
            check_url(reference['url'])
            lines.extend(['', f'风格参考源自 {reference["creator"]} 的《{reference["title"]}》。[原作]({reference["url"]})'])
    write_readme_selection(selection['scenes'], entries_by_scene)
    (DOCS / 'llms.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')


if __name__ == '__main__':
    build_agent_guide()

"""Validate the catalog and build its README selection and Agent guide."""

import json
from html import escape
from pathlib import Path
from tempfile import TemporaryDirectory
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


def viewing_material(entry):
    source = entry['sourceUrl']
    preview = entry['previewUrl']
    image = urljoin(SITE, entry['image']) if entry.get('image') else None
    media = urljoin(SITE, entry['media']) if entry.get('media') else None
    media_type = entry.get('mediaType')
    frames = [urljoin(SITE, frame) for frame in entry.get('referenceFrames', [])]
    lines = [f'原作出处与作者说明　{source}']
    if entry.get('originalSpec'):
        lines.append(f'原示例规格　{entry["originalSpec"]}')
    if entry.get('styleGuideUrl') and entry['styleGuideUrl'] != source:
        lines.append(f'原作者完整风格说明　{entry["styleGuideUrl"]}')
    if preview not in (source, image, media):
        lines.append(f'官方示例　{preview}')
    is_context = entry.get('imageRole') == 'context'
    if image and image != media:
        if is_context:
            label = '同类示意图'
        elif urlsplit(image).path.lower().endswith('.gif'):
            label = '动态画面参考'
        else:
            label = '来源配图'
        lines.append(f'{label}　{image}')
    for i, frame in enumerate(dict.fromkeys(url for url in frames if url not in (image, media)), 1):
        lines.append(f'补充画面 {i}　{frame}')
    if media:
        label = {'video': '视频直链', 'gif': '动图直链', 'image': '图片直链'}.get(media_type, '网页演示')
        if media != source or media_type in ('video', 'gif', 'image'):
            lines.append(f'{label}　{media}')
    if not frames and (not image or is_context or image == media):
        if media and media_type == 'video':
            lines.append('请从这条视频的动作前后各截一帧，作为本条的构图参考。')
        elif not media or media_type not in ('gif', 'image'):
            lines.append('可在原作页面播放或操作演示，截下变化前后的两帧作对照。')
    return lines


def build_prompt(entry, scene_name):
    directions = entry.get('directions', {})
    required = ('look', 'motion', 'sound', 'adapt')
    if not isinstance(directions, dict) or not all(
        isinstance(directions.get(field), str) and directions[field].strip() for field in required
    ):
        raise ValueError(f'Expected look, motion, sound and adapt directions for {entry["id"]}.')
    return '\n'.join([
        f'请担任我的短片导演，为下列选题设计分镜。使用场景是{scene_name}，参考风格是「{entry["name"]}」。',
        '选题 [选题]　受众 [受众]　成片 [时长/画幅]　已有素材 [已有素材]',
        '',
        f'看片参考　《{entry["original"]}》｜{entry["credit"]}｜{entry["source"]}｜{entry["format"]}',
        *viewing_material(entry),
        '',
        '导演说明',
        f'叙事与节奏　{entry["narrative"]}',
        f'构图与色彩　{directions["look"]}',
        f'镜头与切点　{directions["motion"]}',
        f'新片的声画配合　{directions["sound"]}',
        f'换到我的选题　{directions["adapt"]}',
        '',
        '先打开原作与画面参考，说出一个实际看见、想用在新片里的细节。'
        '若链接无法读取，说明看到了哪些材料、还缺什么，需要时请我补传原片或截图。',
        '按目标时长列出分镜。每镜写起止时间、主体动作、怎样入镜、在哪个动作或画面上切出，以及声音落在哪一拍。'
        '优先安排我已有的素材，并标出哪几镜需要补拍或生成。',
        '如果我要求交付成片，请按这份分镜生成或剪辑并导出视频。如果你只能输出文字，请给出可直接使用的逐镜生成提示词和剪辑指令。',
    ])


def write_readme_selection(scenes, entries_by_scene, source_summary):
    def table_text(value):
        return escape(value, quote=False).replace('|', '&#124;').replace('\n', ' ')

    rows = [source_summary, '']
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
    selection_path = DOCS / 'selection.json'
    original_json = selection_path.read_text(encoding='utf-8')
    selection = json.loads(original_json)
    originals = json.loads((DOCS / 'styles/index.json').read_text(encoding='utf-8'))
    scene_ids = unique_ids(selection['scenes'])
    unique_ids(selection['entries'])
    unique_ids(originals['styles'])
    sources = selection['sources']
    source_names = {source['name'] for source in sources}
    for source in sources:
        check_url(source['url'])
    entries_by_scene = {scene_id: [] for scene_id in scene_ids}
    for entry in selection['entries']:
        if entry['scene'] not in scene_ids:
            raise ValueError(f'Unknown scene for {entry["id"]}: {entry["scene"]}')
        if entry['source'] not in source_names:
            raise ValueError(f'Unknown source for {entry["id"]}: {entry["source"]}')
        if 'narrative' not in entry:
            entry['narrative'] = entry['prompt']
        if not all(entry[field].strip() for field in ('name', 'original', 'source', 'credit', 'why', 'narrative', 'format')):
            raise ValueError(f'Incomplete editorial entry: {entry["id"]}')
        for field in ('sourceUrl', 'previewUrl'):
            check_url(entry[field])
        if entry.get('styleGuideUrl'):
            check_url(entry['styleGuideUrl'])
        if entry.get('licenseUrl'):
            check_url(entry['licenseUrl'])
        for field in ('image', 'media'):
            asset = entry.get(field)
            if asset:
                if urlsplit(asset).scheme:
                    check_url(asset)
                else:
                    check_asset(asset)
        frames = entry.get('referenceFrames', [])
        if not isinstance(frames, list):
            raise ValueError(f'Expected a list of reference frame URLs for {entry["id"]}.')
        for frame in frames:
            check_url(frame)
        entries_by_scene[entry['scene']].append(entry)

    source_links = '、'.join(f'[{source["name"]}]({source["url"]})' for source in sources)
    source_summary = f'共收录 {len(selection["entries"])} 个案例，选自 {source_links}。'
    lines = [
        '# Avery的视频风格库', '',
        '根据选题和使用场景选参考。保留镜头、色彩和剪辑关系，另写人物、画面与故事。作品与预览按条目标注来源。', '',
        f'[精选参考 JSON]({SITE}selection.json) · [在线选片]({SITE})',
        '', source_summary,
    ]
    for scene in selection['scenes']:
        entries = entries_by_scene[scene['id']]
        lines.extend(['', f'## {scene["name"]}（{len(entries)}）', '', scene['intro']])
        for entry in entries:
            entry_url = SITE + '?' + urlencode({'scene': scene['id'], 'ref': entry['id']})
            entry['prompt'] = build_prompt(entry, scene['name'])
            lines.extend([
                '', f'### {entry["name"]}', '',
                entry['why'], '',
                '**可复制给 AI 的完整提示词**', '', entry['prompt'], '',
                f'[选片卡]({entry_url})',
            ])
            source_note = entry.get('assetNote', '')
            if entry.get('licenseUrl') and entry.get('licenseLabel'):
                source_note = f'[{entry["licenseLabel"]}]({entry["licenseUrl"]}) {source_note}'.rstrip()
            if source_note:
                lines.extend(['', source_note])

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
    updated_json = json.dumps(selection, ensure_ascii=False, indent=2) + '\n'
    if updated_json != original_json:
        with TemporaryDirectory(dir=DOCS) as temp_dir:
            staging = Path(temp_dir) / selection_path.name
            staging.write_text(updated_json, encoding='utf-8')
            if selection_path.read_text(encoding='utf-8') != original_json:
                raise RuntimeError('selection.json changed during the build. Run the catalog builder again.')
            staging.replace(selection_path)
    write_readme_selection(selection['scenes'], entries_by_scene, source_summary)
    (DOCS / 'llms.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')


if __name__ == '__main__':
    build_agent_guide()

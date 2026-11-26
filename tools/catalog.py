"""Check the public style catalog and generate the plain-text Agent entry point."""
import json
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
CATALOG = DOCS / 'styles/index.json'
SITE = 'https://averrryhu.github.io/avery-motion-atlas/'


def check_asset(path):
    media = DOCS / path
    if not media.is_file() or not media.stat().st_size:
        raise ValueError(f'Missing gallery media: {path}')


def build_agent_guide():
    catalog = json.loads(CATALOG.read_text(encoding='utf-8'))
    styles = {entry['id']: entry for entry in catalog['styles']}
    if len(styles) != len(catalog['styles']):
        raise ValueError('Style IDs must be unique.')
    lines = [
        '# Avery 的 AI 视频风格库',
        '',
        '读取选中风格的导演提示词，把镜头、剪辑和声音的做法用到用户的选题。片长、平台、人物和故事随当前任务确定。',
        '',
        f'[完整目录 JSON]({urljoin(SITE, "styles/index.json")})',
        '',
        '## 从场景选风格',
    ]
    seen_scenes = set()
    for scene in catalog['scenes']:
        if scene['id'] in seen_scenes:
            raise ValueError(f'Duplicate scene ID: {scene["id"]}')
        seen_scenes.add(scene['id'])
        style = styles[scene['style']]
        lines.extend([
            '',
            f'### {scene["name"]} · {style["name"]}',
            '',
            f'示范片是《{style["filmTitle"]}》。换一个选题可以拍《{scene["topic"]}》。{scene["application"]}',
            '',
            f'[导演提示词]({urljoin(SITE, style["prompt"])}) · [看场景示例]({SITE}?scene={scene["id"]})',
        ])
    lines.extend(['', '## 全部风格'])
    for style in styles.values():
        for key in ('prompt', 'film', 'cover'):
            check_asset(style[key])
        last_frame = -1
        for beat in style.get('beats', []):
            if not last_frame < beat['at'] < style['duration'] or not beat['label'].strip():
                raise ValueError(f'Invalid still in {style["id"]}: {beat}')
            last_frame = beat['at']
            check_asset(beat['image'])
        lines.extend([
            '',
            f'### {style["name"]} · {style["english"]}',
            '',
            style['description'],
            '',
            ' / '.join(style['scenes']),
            '',
            f'- 画面：{style["look"]}',
            f'- 节奏：{style["pacing"]}',
            f'- [导演提示词]({urljoin(SITE, style["prompt"])})',
            f'- [样片《{style["filmTitle"]}》]({urljoin(SITE, style["film"])})',
        ])
    (DOCS / 'llms.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')


if __name__ == '__main__':
    build_agent_guide()

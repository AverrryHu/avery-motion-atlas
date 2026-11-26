"""Check the public style catalog and generate the plain-text Agent entry point."""
import json
from pathlib import Path
from urllib.parse import urljoin

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / 'docs'
CATALOG = DOCS / 'styles/index.json'
SITE = 'https://averrryhu.github.io/avery-motion-atlas/'


def build_agent_guide():
    catalog = json.loads(CATALOG.read_text(encoding='utf-8'))
    entries = catalog['styles']
    ids = set()
    lines = [
        '# Avery 的 AI 视频风格库',
        '',
        '给我一个选题和风格名，就可以开始。也可以按场景浏览目录，每种风格附独立导演提示词和原创示例短片。',
        '',
        '读取选中风格的 Markdown 全文，把用光、镜头距离、叙述视角、剪辑和声音运用到用户自己的主题。短片是这个风格的一次演绎，具体人物、情节、镜头数与时长由新题材决定。用户给出的素材、片长和平台要求优先。',
        '',
        f'[机器可读目录]({urljoin(SITE, "styles/index.json")})',
    ]
    for s in entries:
        slug = s['id']
        if slug in ids:
            raise ValueError(f'Duplicate style ID: {slug}')
        ids.add(slug)
        for key in ('prompt', 'film', 'cover'):
            media = DOCS / s[key]
            if not media.is_file() or not media.stat().st_size:
                raise ValueError(f'Missing {key} for {slug}: {media}')
        lines.extend([
            '',
            f'## {s["name"]} · {s["english"]}',
            '',
            s['description'],
            '',
            ' / '.join(s['scenes']),
            '',
            f'- [导演提示词]({urljoin(SITE, s["prompt"])})',
            f'- [样片《{s["filmTitle"]}》]({urljoin(SITE, s["film"])})',
        ])
    (DOCS / 'llms.txt').write_text('\n'.join(lines) + '\n', encoding='utf-8')


if __name__ == '__main__':
    build_agent_guide()

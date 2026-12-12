#!/usr/bin/env python3
"""按模板实际用字裁剪 Noto Sans SC 三档字重，并把家族名统一为 Noto Sans SC。

源字体来自本机已安装的 Noto Sans SC（SIL OFL 1.1，可商用），只裁剪不修改字形；
裁剪后 Regular 400 / Medium 500 / Bold 700 三个字重共用同一家族名，resvg 按 font-weight 选面。
"""
import argparse
import os
import sys

from fontTools import subset
from fontTools.ttLib import TTFont

SOURCES = [
    ('Regular', 400, r'C:\Windows\Fonts\Noto Sans SC (TrueType).otf'),
    ('Medium', 500, r'C:\Windows\Fonts\Noto Sans SC Medium (TrueType).otf'),
    ('Bold', 700, r'C:\Windows\Fonts\Noto Sans SC Bold (TrueType).otf'),
]


def rename(font, subfamily, weight):
    name = font['name']
    for rec in name.names:
        nid = rec.nameID
        if nid == 1:
            rec.string = 'Noto Sans SC'
        elif nid == 2:
            rec.string = subfamily
        elif nid == 4:
            rec.string = 'Noto Sans SC ' + subfamily
        elif nid == 6:
            rec.string = 'NotoSansSC-' + subfamily
        elif nid == 16:
            rec.string = 'Noto Sans SC'
        elif nid == 17:
            rec.string = subfamily
    font['OS/2'].usWeightClass = weight


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument('charset_file')
    ap.add_argument('outdir')
    args = ap.parse_args()
    with open(args.charset_file, encoding='utf-8') as fh:
        text = fh.read()
    opts = subset.Options()
    opts.layout_features = ['*']
    opts.name_IDs = ['*']
    opts.name_languages = ['*']
    opts.notdef_outline = True
    os.makedirs(args.outdir, exist_ok=True)
    for subfamily, weight, src in SOURCES:
        if not os.path.exists(src):
            print('缺少源字体: ' + src, file=sys.stderr)
            return 1
        font = TTFont(src)
        subsetter = subset.Subsetter(options=opts)
        subsetter.populate(text=text)
        subsetter.subset(font)
        rename(font, subfamily, weight)
        out = os.path.join(args.outdir, 'NotoSansSC-' + subfamily + '.otf')
        font.save(out)
        print('font subset %-8s %5d KB  glyphs=%d' % (subfamily, os.path.getsize(out) // 1024, len(font.getGlyphOrder())))
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
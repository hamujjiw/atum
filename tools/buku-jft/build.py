"""Bangun Buku JFT: python3 tools/buku-jft/build.py [jft-01 ...] [--out dist-buku-jft] [--check] [--manifest berkas]

Memeriksa semua bab secara berurutan (kata bab lama wajib muncul lagi), lalu menulis <out>/jft-NN.html.
PDF dibuat render.mjs dari HTML itu.
"""
import importlib
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path[:0] = [HERE, os.path.join(HERE, 'bab')]

import jftbuku  # noqa: E402


def option(args, name, fallback=None):
    if name not in args:
        return fallback
    at = args.index(name)
    value = args[at + 1]
    del args[at:at + 2]
    return value


def main(args):
    out = option(args, '--out', 'dist-buku-jft')
    manifest_path = option(args, '--manifest')
    only_check = '--check' in args
    wanted = [a for a in args if not a.startswith('--')]
    files = sorted(f[:-3] for f in os.listdir(os.path.join(HERE, 'bab')) if re.fullmatch(r'bab\d\d\.py', f))
    chapters, failed = [], False
    for name in files:
        bab = importlib.import_module(name).BAB
        problems = jftbuku.check(bab, chapters)
        chapters.append(bab)
        for problem in problems:
            failed = True
            print(problem)
    if failed:
        sys.exit(1)
    print(f'{len(chapters)} bab lolos pemeriksaan, {sum(len(b.kata) for b in chapters)} kata baru')
    if not only_check:
        os.makedirs(out, exist_ok=True)
        for bab in chapters:
            if not wanted or bab.id in wanted:
                with open(os.path.join(out, f'{bab.id}.html'), 'w', encoding='utf-8') as f:
                    f.write(jftbuku.build(bab))
    if manifest_path:
        with open(manifest_path, 'w', encoding='utf-8') as f:
            json.dump([jftbuku.manifest(bab) for bab in chapters], f, ensure_ascii=False, indent=2)
            f.write('\n')


if __name__ == '__main__':
    main(sys.argv[1:])

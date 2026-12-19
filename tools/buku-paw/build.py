"""Bangun Buku Paw: python3 tools/buku-paw/build.py paw-03 [paw-04 ...] [--out dist-buku] [--check]

Memeriksa spesifikasi, lalu menulis <out>/paw-NN.html. PDF dibuat render.mjs dari HTML itu.
--check hanya memeriksa, tanpa menulis.
"""
import importlib
import json
import os
import re
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, 'paw'))


def _paw_number(name):
    m = re.search(r'(\d+)$', name)
    return int(m.group(1)) if m else 0


def main(args):
    out = 'dist-buku'
    if '--out' in args:
        index = args.index('--out')
        out = args[index + 1]
        del args[index:index + 2]
    manifest_path = None
    if '--manifest' in args:
        index = args.index('--manifest')
        manifest_path = args[index + 1]
        del args[index:index + 2]
    only_check = '--check' in args
    names = [a for a in args if not a.startswith('--')]
    if not names:
        names = sorted(
            (f[:-3].replace('paw', 'paw-') for f in os.listdir(os.path.join(HERE, 'paw')) if re.fullmatch(r'paw\d+\.py', f)),
            key=_paw_number,
        )
    failed = False
    manifests = []
    for name in names:
        module = importlib.import_module(name.replace('-', ''))
        book = module.BOOK
        errors = book.check()
        for warning in book.warnings:
            print(f'{name}: peringatan: {warning}')
        if errors:
            failed = True
            print(f'{name}: {len(errors)} masalah')
            for error in errors:
                print(f'  - {error}')
            continue
        manifests.append(book.manifest())
        if only_check:
            print(f'{name}: lolos pemeriksaan')
            continue
        os.makedirs(out, exist_ok=True)
        path = os.path.join(out, f'{name}.html')
        with open(path, 'w', encoding='utf-8') as f:
            f.write(book.build())
        print(f'{name}: {path}')
    if manifest_path and not failed:
        manifests.sort(key=lambda entry: entry['number'])
        rendered = json.dumps(manifests, ensure_ascii=False, indent=2) + '\n'
        if only_check:
            if not os.path.exists(manifest_path):
                print(f'manifest: {manifest_path} belum ada')
                sys.exit(1)
            with open(manifest_path, encoding='utf-8') as f:
                existing = f.read()
            if existing != rendered:
                print(
                    f'manifest: {manifest_path} tidak sinkron dengan materi terbaru; '
                    'jalankan build.py --manifest untuk memperbarui.'
                )
                sys.exit(1)
            print(f'manifest: {manifest_path} sinkron ({len(manifests)} Paw)')
        else:
            os.makedirs(os.path.dirname(os.path.abspath(manifest_path)), exist_ok=True)
            with open(manifest_path, 'w', encoding='utf-8') as f:
                f.write(rendered)
            print(f'manifest: {manifest_path} ({len(manifests)} Paw)')
    sys.exit(1 if failed else 0)


if __name__ == '__main__':
    main(sys.argv[1:])

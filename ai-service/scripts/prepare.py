"""Build a deterministic split; discard exact and perceptual repeats before splitting."""
import argparse
from collections import Counter, defaultdict
import hashlib
import io
import json
from pathlib import Path
import random
import zipfile

import cv2
import numpy as np
from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parents[1]
DATA = ROOT / 'data'
SOURCE = 'https://www.kaggle.com/datasets/muhriddinmuxiddinov/fruits-and-vegetables-dataset'
TYPES = {'Bellpepper': 'capsicum', 'Tomato': 'tomato', 'Potato': 'potato', 'Cucumber': 'cucumber'}


def phash(gray):
    block = cv2.dct(gray.astype(np.float32))[:8, :8]
    return int.from_bytes(np.packbits(block > np.median(block)).tobytes())


def prepare(archive):
    DATA.mkdir(exist_ok=True)
    groups = defaultdict(list)
    raw, rejected = Counter(), Counter()
    seen, hashes = set(), []
    rng = random.Random(42)
    with zipfile.ZipFile(archive) as z:
        names = sorted(z.namelist())
        rng.shuffle(names)
        for name in names:
            folder = Path(name).parent.name
            label = 'Fresh' if folder.startswith('Fresh') else 'Rotten'
            veg = TYPES.get(folder.removeprefix(label))
            if not veg or '/Vegetables/' not in name:
                continue
            raw[folder] += 1
            buf = z.read(name)
            key = hashlib.sha256(buf).hexdigest()
            if key in seen:
                rejected['identical'] += 1
                continue
            seen.add(key)
            try:
                with Image.open(io.BytesIO(buf)) as im:
                    rgb = ImageOps.exif_transpose(im).convert('RGB')
            except (ValueError, OSError):
                rejected['decode'] += 1
                continue
            if min(rgb.size) < 128:
                rejected['undersized'] += 1
                continue
            gray = np.asarray(rgb.convert('L').resize((32, 32), Image.Resampling.LANCZOS))
            variants = [phash(np.rot90(g, i)) for g in (gray, gray[:, ::-1]) for i in range(4)]
            if any((h ^ variants[0]).bit_count() <= 6 for h in hashes):
                rejected['perceptual'] += 1
                continue
            hashes.extend(variants)
            rgb.resize((224, 224), Image.Resampling.BILINEAR).save(DATA / f'{key}.png', compress_level=1)
            groups[folder].append(dict(source=name, sha256=key, phash=hex(variants[0]),
                                       vegetable=veg, label=label.lower()))
    rows = []
    for group in groups.values():
        rng.shuffle(group)
        for i, row in enumerate(group):
            row['split'] = 'train' if i < round(.7*len(group)) else 'val' if i < round(.85*len(group)) else 'test'
            rows.append(row)
    meta = dict(name='Fruits and Vegetables Dataset', source=SOURCE, license='CC0', raw=raw,
                exclusions=rejected, seed=42, targetSplit=[.7, .15, .15],
                counts={s:dict(Counter(x['label'] for x in rows if x['split']==s)) for s in ('train','val','test')})
    print(json.dumps(meta, indent=2))
    (DATA/'split.json').write_text(json.dumps(dict(meta=meta, samples=rows), indent=2))


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('archive', type=Path)
    prepare(parser.parse_args().archive)

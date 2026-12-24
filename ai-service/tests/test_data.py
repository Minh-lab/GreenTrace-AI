import collections
import json
from pathlib import Path


def test_independent_stratified_splits():
    manifest = Path('data/split.json')
    assert manifest.exists(), 'Run scripts/prepare.py first'
    rows = json.loads(manifest.read_text())['samples']
    assert len(rows) == len({r['sha256'] for r in rows})
    counts = collections.Counter((r['label'], r['vegetable'], r['split']) for r in rows)
    assert len(counts) == 24
    for label, veg, split in counts:
        total = sum(counts[label, veg, s] for s in ('train', 'val', 'test'))
        assert abs(counts[label, veg, split] / total - (0.70 if split == 'train' else 0.15)) < .015
    for i, row in enumerate(rows):
        p = int(row['phash'], 16)
        assert all((p ^ int(other['phash'], 16)).bit_count() > 6 for other in rows[:i])

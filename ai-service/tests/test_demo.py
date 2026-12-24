import json
from pathlib import Path


def test_demo_sources_are_held_out():
    manifest = Path('models/demo.json')
    assert manifest.exists()
    src = json.loads(manifest.read_text())
    rows = json.loads(Path('data/split.json').read_text())['samples']
    holdout = {r['source'] for r in rows if r['split']=='test'}
    assert len(src) == 5
    assert set(src.values()) <= holdout
    for filename in src:
        assert (Path('../specs/demo-images') / filename).is_file()

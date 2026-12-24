import json
from pathlib import Path


def test_holdout_evidence():
    root = Path('../specs/artifacts')
    metrics = root / 'ai-metrics.json'
    assert metrics.is_file()
    from PIL import Image
    report = json.loads(metrics.read_text())
    assert report['weightsSha256'] == json.loads(Path('models/training.json').read_text())['weightsSha256']
    (tn, fp), (fn, tp) = report['confusionMatrix']
    assert tn+fp+fn+tp == report['counts']['test']
    assert (tn+tp)/(tn+fp+fn+tp) == report['accuracy']
    assert 0 < report['meanInferenceTimeMs'] < 1000
    for key in ['precision', 'recall', 'f1']:
        assert 0 <= report[key] <= 1
    with Image.open(root / 'confusion-matrix.png') as im:
        im.verify()

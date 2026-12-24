from pathlib import Path
import json
import hashlib


def test_trained_model():
    path = Path('models/mobilenetv3_veg.pt')
    assert path.is_file()
    import torch
    from app.model import load_model
    model, meta = load_model()
    assert meta['weightsSha256'] == hashlib.sha256(path.read_bytes()).hexdigest()
    assert not model.training
    assert model(torch.zeros(1, 3, 224, 224)).shape == (1, 2)
    assert json.loads(Path('models/training.json').read_text())['bestEpoch'] >= 1

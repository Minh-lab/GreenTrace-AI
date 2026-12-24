import hashlib
import json
from pathlib import Path
import sys

import torch
from PIL import Image
from torchvision import transforms as T

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from app.model import ROOT, TRANSFORM, WEIGHTS, network

DATA = ROOT / 'data'
MANIFEST = DATA / 'split.json'
CONFIG = dict(epochs=25, batchSize=32, learningRate=.002, optimizer='AdamW', weightDecay=.01,
              seed=42, backbone='ImageNet1K_V1 frozen, pooled 576 features',
              augmentedViews=2, labels=['fresh', 'rotten'], selection='minimum validation cross entropy')
AUGMENT = T.Compose([T.RandomHorizontalFlip(), T.RandomRotation(15, interpolation=T.InterpolationMode.BILINEAR),
                     T.ColorJitter(brightness=.12, contrast=.12)])


class Samples(torch.utils.data.Dataset):
    def __init__(self, split, augment=False):
        self.rows = [x for x in json.loads(MANIFEST.read_text())['samples'] if x['split']==split]
        self.augment = augment and split == 'train'

    def __len__(self):
        return len(self.rows)

    def __getitem__(self, index):
        row = self.rows[index]
        with Image.open(DATA / (row['sha256'] + '.png')) as im:
            return TRANSFORM(AUGMENT(im) if self.augment else im), CONFIG['labels'].index(row['label'])


@torch.no_grad()
def features(model, split, augment=False):
    inputs, labels = [], []
    for x, y in torch.utils.data.DataLoader(Samples(split, augment), batch_size=CONFIG['batchSize']):
        inputs.append(model.avgpool(model.features(x)).flatten(1))
        labels.append(y)
    print(split, 'augmented' if augment else 'clean', len(torch.cat(labels)), flush=True)
    return torch.cat(inputs), torch.cat(labels)


def train():
    torch.set_num_threads(4)
    torch.manual_seed(CONFIG['seed'])
    WEIGHTS.parent.mkdir(exist_ok=True)
    model = network(pretrained=True).eval()
    views = [features(model, 'train', i > 0) for i in range(CONFIG['augmentedViews']+1)]
    inputs, labels = [torch.cat(tensors) for tensors in zip(*views)]
    vx, vy = features(model, 'val')
    head = model.classifier
    optimizer = torch.optim.AdamW(head.parameters(), lr=CONFIG['learningRate'], weight_decay=CONFIG['weightDecay'])
    loss_fn = torch.nn.CrossEntropyLoss()
    best = float('inf')
    history = []
    for epoch in range(1, CONFIG['epochs']+1):
        head.train()
        for ids in torch.randperm(len(inputs)).split(CONFIG['batchSize']):
            optimizer.zero_grad()
            loss_fn(head(inputs[ids]), labels[ids]).backward()
            optimizer.step()
        head.eval()
        with torch.no_grad():
            logits = head(vx)
            loss = loss_fn(logits, vy).item()
            history.append(dict(epoch=epoch, valLoss=loss, valAccuracy=(logits.argmax(1)==vy).float().mean().item()))
            print(history[-1])
            if loss < best:
                best, best_epoch = loss, epoch
                torch.save(model.state_dict(), WEIGHTS)
    info = dict(**CONFIG, bestEpoch=best_epoch, history=history, torchVersion=torch.__version__,
                manifestSha256=hashlib.sha256(MANIFEST.read_bytes()).hexdigest(),
                weightsSha256=hashlib.sha256(WEIGHTS.read_bytes()).hexdigest())
    WEIGHTS.with_name('training.json').write_text(json.dumps(info, indent=2))
    print('best epoch', best_epoch, info['weightsSha256'])


if __name__ == '__main__':
    train()

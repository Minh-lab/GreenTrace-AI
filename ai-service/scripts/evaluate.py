"""Evaluate one CPU forward pass per held-out image, including low quality inputs."""
import hashlib
import json
from time import perf_counter_ns

import matplotlib
matplotlib.use('Agg')
from matplotlib import pyplot as plt
from sklearn.metrics import classification_report, confusion_matrix, ConfusionMatrixDisplay
import torch

from train import ROOT, WEIGHTS, MANIFEST, Samples
from app.model import load_model


@torch.inference_mode()
def evaluate():
    torch.set_num_threads(4)
    model, identity = load_model()
    training = json.loads(WEIGHTS.with_name('training.json').read_text())
    if training['weightsSha256'] != identity['weightsSha256'] or training['manifestSha256'] != hashlib.sha256(MANIFEST.read_bytes()).hexdigest():
        raise ValueError('Checkpoint or split changed after training')
    dataset = json.loads(MANIFEST.read_text())['meta']
    counts = {s:sum(c.values()) for s,c in dataset['counts'].items()}
    model(torch.zeros(1, 3, 224, 224))
    elapsed, truth, predicted = [], [], []
    for x, y in Samples('test'):
        start = perf_counter_ns()
        pred = model(x.unsqueeze(0)).argmax(1).item()
        elapsed.append((perf_counter_ns()-start)/1e6)
        truth.append(y)
        predicted.append(pred)
    names = training['labels']
    report = classification_report(truth, predicted, target_names=names, output_dict=True, zero_division=0)
    macro = report['macro avg']
    matrix = confusion_matrix(truth, predicted)
    metrics = dict(**identity, dataset=dataset, counts=counts, training=training,
                   accuracy=report['accuracy'], precision=macro['precision'], recall=macro['recall'],
                   f1=macro['f1-score'], averaging='macro', classificationReport=report,
                   timing='CPU 4 threads, batch 1, warmed forward + argmax only, no decoding or CAM',
                   meanInferenceTimeMs=sum(elapsed)/len(elapsed), confusionMatrix=matrix.tolist())
    out = ROOT.parent / 'specs/artifacts'
    out.mkdir(parents=True, exist_ok=True)
    (out/'ai-metrics.json').write_text(json.dumps(metrics, indent=2))
    plt.rcParams.update({'font.size': 14})
    fig, ax = plt.subplots(figsize=(6, 5), layout='constrained')
    ConfusionMatrixDisplay(matrix, display_labels=names).plot(ax=ax, cmap='Blues', colorbar=False, values_format='d')
    ax.set_title(f'MobileNetV3-Small · Test (n={len(truth)})', pad=15)
    fig.savefig(out/'confusion-matrix.png', dpi=300, facecolor='white')
    print(report, matrix, metrics['meanInferenceTimeMs'])


if __name__ == '__main__':
    evaluate()

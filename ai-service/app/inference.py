from base64 import b64encode
from time import perf_counter

import cv2
import numpy as np
from PIL import Image
import torch

from .model import TRANSFORM
from .policy import grade


def classify(model, image):
    start = perf_counter()
    rgb = image.resize((224, 224), Image.Resampling.BILINEAR)
    with torch.no_grad():
        features = model.features(TRANSFORM(rgb).unsqueeze(0))
    # Differentiate only the predicted logit w.r.t. final convolutional features.
    # No global hooks, parameter gradients or shared request state.
    features.requires_grad_()
    logits = model.classifier(model.avgpool(features).flatten(1))[0]
    pred = logits.argmax().item()
    p = logits.detach().softmax(0)[0].item()
    gradient, = torch.autograd.grad(logits[pred], features)
    weights = gradient.mean(dim=(2, 3), keepdim=True)
    cam = (features.detach()*weights).sum(dim=1).relu()[0].numpy()
    cam = cv2.resize(cam, rgb.size)
    intensity = cv2.normalize(cam, None, 0, 255, cv2.NORM_MINMAX, dtype=cv2.CV_8U)
    jet = cv2.applyColorMap(intensity, cv2.COLORMAP_JET)
    original = cv2.cvtColor(np.asarray(rgb), cv2.COLOR_RGB2BGR)
    overlay = cv2.addWeighted(original, .6, jet, .4, 0)
    ok, png = cv2.imencode('.png', overlay)
    if not ok:
        raise RuntimeError('Cannot encode Grad-CAM')
    return dict(**grade(p), gradcamPngBase64=b64encode(png).decode('ascii'),
                inferenceTimeMs=round((perf_counter()-start)*1000, 3))

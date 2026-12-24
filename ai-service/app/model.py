import hashlib
from pathlib import Path

import torch
from torch import nn
from torchvision import models, transforms as T

ROOT = Path(__file__).resolve().parents[1]
WEIGHTS = ROOT / 'models/mobilenetv3_veg.pt'
TRANSFORM = T.Compose([T.Resize((224, 224)), T.ToTensor(),
                       T.Normalize([.485, .456, .406], [.229, .224, .225])])


def network(pretrained=False):
    weights = models.MobileNet_V3_Small_Weights.DEFAULT if pretrained else None
    model = models.mobilenet_v3_small(weights=weights)
    model.classifier = nn.Sequential(nn.Dropout(.2), nn.Linear(576, 2))
    return model


def load_model():
    model = network()
    model.load_state_dict(torch.load(WEIGHTS, map_location='cpu', weights_only=True))
    return model.eval().requires_grad_(False), dict(modelName='mobilenet_v3_small',
        modelVersion='v1.0.0', weightsSha256=hashlib.sha256(WEIGHTS.read_bytes()).hexdigest())

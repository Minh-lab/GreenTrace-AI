from threading import Lock
from typing import Literal

import torch
from fastapi import FastAPI, Form, UploadFile
from fastapi.responses import JSONResponse

from .images import LIMIT, InvalidImage, decode
from .inference import classify
from .model import load_model

torch.set_num_threads(4)
model, identity = load_model()
app = FastAPI(title='GreenTrace AI')
cpu = Lock()


@app.get('/health')
def health():
    return dict(status='ok', **identity)


@app.post('/api/v1/classify')
def predict(image: UploadFile, vegetableType: Literal['tomato', 'potato', 'cucumber', 'capsicum'] = Form(...)):
    with cpu:
        try:
            rgb = decode(image.file.read(LIMIT+1), image.content_type)
        except InvalidImage as exc:
            return JSONResponse(status_code=422, content=dict(code='INVALID_IMAGE_QUALITY', message=str(exc)))
        return dict(**identity, **classify(model, rgb))

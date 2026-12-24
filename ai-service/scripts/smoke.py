"""Record real local HTTP round trips and returned Grad-CAM overlays."""
import base64
import hashlib
import json
from pathlib import Path
from time import perf_counter

import httpx

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT.parent / 'specs/artifacts'
SAMPLES = [ ('rau-tuoi-loai1', 'tomato', 'LOAI_1'), ('dua-tuoi', 'cucumber', 'LOAI_1'),
            ('rau-hong-loaibo', 'potato', 'LOAI_BO'), ('ca-chua-hong', 'tomato', 'LOAI_BO'),
            ('anh-mo-khong-dat', 'tomato', None), ('invalid', 'capsicum', None)]


def run():
    with httpx.Client(base_url='http://127.0.0.1:8000', trust_env=False, timeout=30) as client:
        health = client.get('/health').raise_for_status().json()
        assert health['weightsSha256'] == hashlib.sha256((ROOT/'models/mobilenetv3_veg.pt').read_bytes()).hexdigest()
        rows = []
        for sample, veg, expected in SAMPLES:
            raw = b'not an image' if sample == 'invalid' else (ROOT.parent/'specs/demo-images'/f'{sample}.jpg').read_bytes()
            start = perf_counter()
            r = client.post('/api/v1/classify', data={'vegetableType':veg}, files={'image':('image.jpg', raw, 'image/jpeg')})
            elapsed = round((perf_counter()-start)*1000, 3)
            body = r.json()
            if expected:
                assert r.status_code == 200 and body['aiGrade'] == expected
                png = base64.b64decode(body.pop('gradcamPngBase64'), validate=True)
                body['overlay'] = f'ai-gradcam-{sample}.png'
                (OUT/body['overlay']).write_bytes(png)
            else:
                assert r.status_code == 422 and body['code'] == 'INVALID_IMAGE_QUALITY'
            rows.append(dict(sample=sample, vegetableType=veg, http=r.status_code, roundTripMs=elapsed, **body))
            print(sample, r.status_code, body.get('aiGrade'), elapsed)
        (OUT/'ai-http.json').write_text(json.dumps(dict(health=health, samples=rows), indent=2, ensure_ascii=False), encoding='utf-8')


if __name__ == '__main__':
    run()

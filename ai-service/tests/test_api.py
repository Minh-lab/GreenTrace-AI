import base64
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageFilter

DEMO = Path('../specs/demo-images')


def test_health_and_classification():
    from app.main import app
    from fastapi.testclient import TestClient
    client = TestClient(app)
    health = client.get('/health').json()
    assert health['status'] == 'ok'
    assert len(health['weightsSha256']) == 64
    heatmaps = set()
    for filename, veg, grade in [('rau-tuoi-loai1', 'tomato', 'LOAI_1'),
                                 ('dua-tuoi', 'cucumber', 'LOAI_1'),
                                 ('ca-chua-hong', 'tomato', 'LOAI_BO'),
                                 ('rau-hong-loaibo', 'potato', 'LOAI_BO')]:
        data = (DEMO / (filename+'.jpg')).read_bytes()
        result = client.post('/api/v1/classify', data={'vegetableType':veg},
                             files={'image': ('same.jpg', data, 'image/jpeg')})
        assert result.status_code == 200
        body = result.json()
        assert body['aiGrade'] == grade
        assert body['weightsSha256'] == health['weightsSha256']
        assert sum(body['probabilities'].values()) == 1
        png = base64.b64decode(body['gradcamPngBase64'], validate=True)
        with Image.open(BytesIO(png)) as cam:
            assert cam.format == 'PNG' and cam.size == (224,224)
            cam.verify()
        heatmaps.add(png)
    assert len(heatmaps) == 4


def test_422():
    from app.main import app
    from fastapi.testclient import TestClient
    client = TestClient(app)
    for data, mime in [((DEMO/'anh-mo-khong-dat.jpg').read_bytes(), 'image/jpeg'),
                       (b'not an image', 'image/jpeg'), (b'bad', 'text/plain')]:
        response = client.post('/api/v1/classify', data={'vegetableType':'tomato'},
                               files={'image': ('valid.jpg', data, mime)})
        assert response.status_code == 422
        assert response.json()['code'] == 'INVALID_IMAGE_QUALITY'
        assert response.json()['message']


def test_png_webp_and_wrong_format():
    import pytest
    from app.images import decode, InvalidImage
    image = Image.effect_noise((128, 128), 80).convert('RGB')
    for fmt in ('png', 'webp'):
        buffer = BytesIO()
        image.save(buffer, fmt)
        assert decode(buffer.getvalue(), 'image/'+fmt).size == image.size
        with pytest.raises(InvalidImage):
            decode(buffer.getvalue(), 'image/jpeg')


def test_reject_inputs():
    from app.images import decode, InvalidImage
    for content, mime in [(b'junk', 'image/jpeg'), (b'junk', 'application/pdf'),
                          (b'0' * (10*1024**2+1), 'image/jpeg')]:
        try:
            decode(content, mime)
        except InvalidImage:
            continue
        raise AssertionError('invalid upload accepted')
    for size, blur in [(127, False), (224, True), (224, False)]:
        buffer = BytesIO()
        image = Image.new('RGB', (size, size), 'white')
        if blur or size < 128:
            image = Image.effect_noise((size, size), 100).convert('RGB')
        if blur:
            image = image.filter(ImageFilter.GaussianBlur(6))
        image.save(buffer, 'PNG')
        try:
            decode(buffer.getvalue(), 'image/png')
        except InvalidImage:
            continue
        raise AssertionError('low quality image accepted')

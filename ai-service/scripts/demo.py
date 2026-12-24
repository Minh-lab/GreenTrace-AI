"""Review actual predictions on contact sheets, then export by sheet indices."""
import argparse
import base64
from io import BytesIO
import json
from pathlib import Path
import sys
import zipfile

from PIL import Image, ImageDraw, ImageFilter

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
DATA = ROOT/'data'
DEST = ROOT.parent/'specs/demo-images'
GROUPS = [('fresh','tomato','rau-tuoi-loai1.jpg'), ('fresh','cucumber','dua-tuoi.jpg'),
          ('rotten','tomato','ca-chua-hong.jpg'), ('rotten','potato','rau-hong-loaibo.jpg')]


def review(z):
    import torch
    from app.images import decode, InvalidImage
    from app.model import load_model
    from app.inference import classify
    torch.set_num_threads(3)
    model, _ = load_model()
    rows = json.loads((DATA/'split.json').read_text())['samples']
    candidates = {}
    for label, veg, filename in GROUPS:
        names = []
        sheet = Image.new('RGB', (4*288, 6*165), 'white')
        draw = ImageDraw.Draw(sheet)
        for row in rows:
            if (row['split'], row['label'], row['vegetable']) != ('test', label, veg):
                continue
            try:
                im = decode(z.read(row['source']), 'image/jpeg')
            except InvalidImage:
                continue
            prediction = classify(model, im)
            if prediction['aiGrade'] != ('LOAI_1' if label=='fresh' else 'LOAI_BO'):
                continue
            n = len(names)
            names.append(row['source'])
            x, y = (n%4)*288, (n//4)*165
            sheet.paste(im.resize((144,144)), (x,y))
            cam = Image.open(BytesIO(base64.b64decode(prediction['gradcamPngBase64'])))
            sheet.paste(cam.resize((144,144)), (x+144,y))
            draw.text((x,y+145), f"{n}: {prediction['confidence']:.3f} {im.size}", fill='black')
            if len(names)==24:
                break
        candidates[filename] = names
        sheet.save(DATA/filename, quality=92)
    (DATA/'candidates.json').write_text(json.dumps(candidates))


def export(z, indices):
    candidates = json.loads((DATA/'candidates.json').read_text())
    selected = {}
    for (_, _, filename), idx in zip(GROUPS, indices, strict=True):
        selected[filename] = candidates[filename][idx]
        (DEST/filename).write_bytes(z.read(selected[filename]))
    selected['anh-mo-khong-dat.jpg'] = selected['rau-tuoi-loai1.jpg']
    im = Image.open(DEST/'rau-tuoi-loai1.jpg').convert('RGB')
    im.filter(ImageFilter.GaussianBlur(14)).save(DEST/'anh-mo-khong-dat.jpg', quality=95)
    (ROOT/'models/demo.json').write_text(json.dumps(selected, indent=2))
    print(selected)


if __name__ == '__main__':
    parser = argparse.ArgumentParser()
    parser.add_argument('archive')
    parser.add_argument('--select', type=int, nargs=4)
    args = parser.parse_args()
    with zipfile.ZipFile(args.archive) as z:
        if args.select:
            export(z, args.select)
        else:
            review(z)

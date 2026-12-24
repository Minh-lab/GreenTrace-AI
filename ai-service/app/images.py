from io import BytesIO

import cv2
import numpy as np
from PIL import Image, ImageOps

LIMIT = 10 * 1024**2
FORMATS = {'image/jpeg': 'JPEG', 'image/png': 'PNG', 'image/webp': 'WEBP'}


class InvalidImage(Exception):
    pass


def decode(raw: bytes, mime: str) -> Image.Image:
    if len(raw) > LIMIT or mime not in FORMATS:
        raise InvalidImage('Chỉ nhận ảnh JPEG, PNG hoặc WebP tối đa 10 MB.')
    try:
        with Image.open(BytesIO(raw), formats=[FORMATS[mime]]) as im:
            if min(im.size) < 128:
                raise InvalidImage('Ảnh quá nhỏ, cần ít nhất 128 × 128 điểm ảnh.')
            if im.width * im.height > 32_000_000:
                raise InvalidImage('Vui lòng giảm độ phân giải xuống dưới 32 megapixel.')
            rgb = ImageOps.exif_transpose(im).convert('RGB')
    except (OSError, ValueError, SyntaxError, Image.DecompressionBombError) as error:
        raise InvalidImage('Không đọc được ảnh. Vui lòng kiểm tra định dạng tệp.') from error
    gray = np.asarray(rgb.convert('L'))
    if gray.std() < 10 or cv2.Laplacian(gray, cv2.CV_32F).var() < 35:
        raise InvalidImage('Ảnh bị mờ hoặc thiếu sáng, vui lòng chụp lại rõ nét hơn.')
    return rgb

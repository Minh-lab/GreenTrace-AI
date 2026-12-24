FROM python:3.12-slim-bookworm
WORKDIR /app
ENV PYTHONDONTWRITEBYTECODE=1 PYTHONUNBUFFERED=1 PIP_DEFAULT_TIMEOUT=150
COPY requirements.txt .
RUN pip install --no-cache-dir --index-url https://download.pytorch.org/whl/cpu --no-deps torch==2.9.1+cpu torchvision==0.24.1+cpu
RUN pip install --no-cache-dir -c requirements.txt fastapi uvicorn python-multipart numpy pillow opencv-python-headless torch torchvision && pip check
COPY app app
COPY models/mobilenetv3_veg.pt models/
USER 10001
CMD ["python","-m","uvicorn","app.main:app","--host","0.0.0.0","--port","8000"]

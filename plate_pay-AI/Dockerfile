# Python 3.9 슬림 이미지 사용 (더 빠른 시작)
FROM python:3.9-slim

# 작업 디렉토리 설정
WORKDIR /app

# 최소한의 시스템 패키지만 설치 (빠른 설치)
RUN apt-get update && apt-get install -y \
    libglib2.0-0 \
    libgomp1 \
    wget \
    curl \
    && apt-get clean \
    && rm -rf /var/lib/apt/lists/*

# requirements.txt 복사 및 의존성 설치 (단계별 최적화)
COPY requirements.txt .

# 1단계: 기본 패키지 먼저 설치 (캐시 활용)
RUN pip install --no-cache-dir fastapi uvicorn python-multipart pillow numpy

# 2단계: OpenCV 헤드리스 버전
RUN pip install --no-cache-dir opencv-python-headless==4.8.1.78

# 3단계: PyTorch CPU 버전
RUN pip install --no-cache-dir torch==2.1.0+cpu torchvision==0.16.0+cpu -f https://download.pytorch.org/whl/torch_stable.html

# 4단계: AI 모델들 (오래 걸리는 것들)
RUN pip install --no-cache-dir easyocr ultralytics

# 애플리케이션 코드 복사
COPY main.py .
COPY run.py .

# 포트 8000 노출
EXPOSE 8000

# 헬스체크 추가
HEALTHCHECK --interval=30s --timeout=30s --start-period=60s --retries=3 \
    CMD curl -f http://localhost:8000/health || exit 1

# 애플리케이션 실행
CMD ["python", "run.py"]
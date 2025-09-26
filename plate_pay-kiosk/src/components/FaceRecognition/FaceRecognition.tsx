import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';
import * as faceapi from 'face-api.js';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'https://pcarchu-kiosk.duckdns.org';

interface FaceDetectionState {
  status: 'initializing' | 'loading-models' | 'detecting' | 'detected' | 'verifying' | 'success' | 'failed';
  message: string;
}

interface FaceDetection {
  detection: faceapi.FaceDetection;
  landmarks: faceapi.FaceLandmarks68;
}

export default function FaceRecognition() {
  const navigate = useNavigate();
  const { state } = useApp();
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const modelsLoadedRef = useRef(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [currentDetection, setCurrentDetection] = useState<FaceDetection | null>(null);
  const [faceState, setFaceState] = useState<FaceDetectionState>({
    status: 'initializing',
    message: '카메라를 준비하고 있습니다...'
  });
  const faceStateRef = useRef(faceState);

  useEffect(() => {
    faceStateRef.current = faceState;
  }, [faceState]);

  const getTotalAmount = useCallback(() => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  }, [state.cart]);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  // loadModels 함수 수정
  const loadModels = useCallback(async () => {
    if (modelsLoadedRef.current) return;

    try {
      setFaceState({
        status: 'loading-models',
        message: '얼굴 인식 모델을 로딩하고 있습니다...'
      });

      const modelPath = '/models/face-api.js/face-api.js-master/weights';

      console.log('모델 로딩 시작...');
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(modelPath),
        faceapi.nets.faceLandmark68Net.loadFromUri(modelPath),
        faceapi.nets.faceRecognitionNet.loadFromUri(modelPath)
      ]);

      console.log('모델 로딩 완료!');
      modelsLoadedRef.current = true;

      // ✅ 여기서 무조건 상태를 detecting 으로 전환
      setFaceState({
        status: 'detecting',
        message: '얼굴을 타원 안에 맞춰주세요'
      });

      console.log('모델 로드 완료, 얼굴 감지 시작');
      startFaceDetection();

    } catch (error) {
      console.error('모델 로딩 실패:', error);
      modelsLoadedRef.current = true;

      // ✅ 실패 시에도 상태 전환
      setFaceState({
        status: 'detecting',
        message: '얼굴을 타원 안에 맞춰주세요'
      });

      console.log('간단한 감지 로직으로 대체, 얼굴 감지 시작');
      startFaceDetection();
    }
  }, []);



  const detectFaces = useCallback(async () => {
    console.log('detectFaces 호출됨, modelsLoaded:', modelsLoadedRef.current);
    if (!videoRef.current || !canvasRef.current || !modelsLoadedRef.current) {
      console.log('감지 불가:', { video: !!videoRef.current, canvas: !!canvasRef.current, modelsLoaded: modelsLoadedRef.current });
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // 캔버스 크기를 비디오에 맞춤
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    try {
      // face-api.js로 얼굴 감지 시도
      const detections = await faceapi
        .detectAllFaces(video, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks();

      console.log('감지된 얼굴 수:', detections.length);

      // 캔버스 초기화
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      if (detections.length > 0) {
        const detection = detections[0];
        console.log('얼굴 감지됨:', detection.detection.box);
        console.log('현재 faceState.status:', faceStateRef.current.status);

        // 얼굴 감지됨
        if (faceStateRef.current.status === 'detecting') {
          console.log('상태를 detected로 변경');

          // 즉시 감지 중단
          stopFaceDetection();

          setCurrentDetection({
            detection: detection.detection,
            landmarks: detection.landmarks
          });

          setFaceState({
            status: 'detected',
            message: '얼굴이 인식되었습니다!'
          });

          // 얼굴 영역 표시
          const box = detection.detection.box;
          ctx.strokeStyle = '#00ff00';
          ctx.lineWidth = 3;
          ctx.strokeRect(box.x, box.y, box.width, box.height);
        }
      } else {
        // 얼굴 감지 안됨
        setCurrentDetection(null);
        if (faceState.status === 'detected') {
          setFaceState({
            status: 'detecting',
            message: '얼굴을 타원 안에 맞춰주세요'
          });
        }
      }
    } catch (error) {
      console.error('얼굴 감지 중 오류:', error);
      // face-api.js 실패 시 단순한 감지 로직 (테스트용)
      if (faceState.status === 'detecting') {
        console.log('테스트용 얼굴 감지 시뮬레이션');
        setCurrentDetection({
          detection: { box: { x: 100, y: 100, width: 200, height: 200 } } as faceapi.FaceDetection,
          landmarks: {} as faceapi.FaceLandmarks68
        });

        setFaceState({
          status: 'detected',
          message: '얼굴이 인식되었습니다!'
        });
      }
    }
  }, [faceState.status]);

  const captureImage = async (): Promise<string | null> => {
    if (!videoRef.current) return null;

    const video = videoRef.current;
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');

    if (!ctx) return null;

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    ctx.drawImage(video, 0, 0);

    // Base64 이미지 데이터 반환
    return canvas.toDataURL('image/jpeg', 0.8);
  };

  const sendFaceToAPI = useCallback(async (imageData: string) => {
    try {
      console.log('얼굴 인증 API 호출 시작');
      console.log('차량번호:', state.carNumber);
      console.log('결제금액:', getTotalAmount());
      console.log('이미지 데이터 크기:', imageData.length);

      // 1. Base64 → Blob 변환
      const byteString = atob(imageData.split(',')[1]);
      const mimeString = imageData.split(',')[0].split(':')[1].split(';')[0];
      const ab = new ArrayBuffer(byteString.length);
      const ia = new Uint8Array(ab);
      for (let i = 0; i < byteString.length; i++) {
        ia[i] = byteString.charCodeAt(i);
      }
      const blob = new Blob([ab], { type: mimeString });

      // 2. FormData 생성
      const formData = new FormData();
      formData.append("file", blob, "face.jpg");
      formData.append(
          "orderMenuRequest",
          new Blob(
              [
                JSON.stringify({
                  storeId: 1,
                  carNumber: state.carNumber,
                  cost: getTotalAmount()
                })
              ],
              { type: "application/json" }
          )
      );

      // 3. API 호출
      const response = await fetch(
          `${API_BASE_URL}/api/v1/plate-pays/${encodeURIComponent(state.carNumber)}/compare`,
          {
            method: "POST",
            body: formData
          }
      );

      const result = await response.json();

      if (response.ok && result === true) {
        return { success: true, message: "얼굴 인증이 완료되었습니다" };
      } else {
        return { success: false, message: "등록된 얼굴과 일치하지 않습니다" };
      }
    } catch (error) {
      console.error("API 호출 오류:", error);
      return { success: false, message: "서버와의 통신에 실패했습니다" };
    }
  }, [state.carNumber, 1, getTotalAmount]);


  // eslint-disable-next-line react-hooks/exhaustive-deps
  const initializeCamera = useCallback(async () => {
    try {
      setFaceState({
        status: 'initializing',
        message: '카메라를 준비하고 있습니다...'
      });

      const mediaStream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 },
          facingMode: 'user'
        }
      });

      setStream(mediaStream);

      if (videoRef.current) {
        videoRef.current.srcObject = mediaStream;
        videoRef.current.onloadedmetadata = () => {
          videoRef.current?.play();

          // 모델이 이미 준비되었다면 감지 시작
          if (modelsLoadedRef.current) {
            setFaceState({
              status: 'detecting',
              message: '얼굴을 타원 안에 맞춰주세요'
            });
            setTimeout(() => {
              console.log('카메라 준비 완료, 얼굴 감지 시작');
              startFaceDetection();
            }, 100);
          }
        };
      }
    } catch (error) {
      console.error('카메라 초기화 실패:', error);
      setFaceState({
        status: 'failed',
        message: '카메라에 접근할 수 없습니다'
      });
    }
  }, []);

  const startFaceDetection = useCallback(() => {
    console.log('startFaceDetection 호출됨, modelsLoaded:', modelsLoadedRef.current);
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
    }

    detectionIntervalRef.current = setInterval(() => {
      detectFaces();
    }, 500); // 0.5초마다 얼굴 감지
  }, [detectFaces]);

  const stopFaceDetection = () => {
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
  };

  const processFaceAuthentication = useCallback(async () => {
    if (!currentDetection) return;

    setFaceState({
      status: 'verifying',
      message: '얼굴을 인증하고 있습니다...'
    });

    stopFaceDetection();

    // 사진 캡처
    const imageData = await captureImage();
    if (!imageData) {
      setFaceState({
        status: 'failed',
        message: '사진 캡처에 실패했습니다'
      });
      return;
    }

    // API 호출
    const result = await sendFaceToAPI(imageData);

    if (result.success) {
      setFaceState({
        status: 'success',
        message: '인증이 완료되었습니다!'
      });

      setTimeout(() => {
        if (stream) {
          stream.getTracks().forEach(track => track.stop());
        }
        navigate('/payment-success');
      }, 1500);
    } else {
      setFaceState({
        status: 'failed',
        message: result.message
      });

      // 3초 후 재시도
      setTimeout(() => {
        setFaceState({
          status: 'detecting',
          message: '얼굴을 타원 안에 맞춰주세요'
        });
        startFaceDetection();
      }, 3000);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [navigate, stream, currentDetection, sendFaceToAPI]);

  useEffect(() => {
    initializeCamera();
    loadModels();

    return () => {
      stopFaceDetection();
      if (stream) {
        stream.getTracks().forEach(track => track.stop());
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);


  // 얼굴이 감지되면 2초 후 인증 시작
  useEffect(() => {
    let authTimer: NodeJS.Timeout;

    if (faceState.status === 'detected' && currentDetection) {
      authTimer = setTimeout(() => {
        processFaceAuthentication();
      }, 2000);
    }

    return () => {
      if (authTimer) clearTimeout(authTimer);
    };
  }, [faceState.status, currentDetection, processFaceAuthentication]);

  const handleCancel = () => {
    stopFaceDetection();
    if (stream) {
      stream.getTracks().forEach(track => track.stop());
    }
    navigate('/auth-method');
  };

  const getStatusMessage = () => {
    switch (faceState.status) {
      case 'initializing':
        return '카메라를 준비하고 있습니다...';
      case 'loading-models':
        return '얼굴 인식 모델을 로딩하고 있습니다...';
      case 'detecting':
        return '얼굴을 타원 안에 맞춰주세요';
      case 'detected':
        return '얼굴이 인식되었습니다. 잠시만 기다려주세요';
      case 'verifying':
        return '얼굴을 인증하고 있습니다...';
      case 'success':
        return '인증이 완료되었습니다!';
      case 'failed':
        return faceState.message || '인증에 실패했습니다. 다시 시도해주세요';
      default:
        return '';
    }
  };

  const getStatusColor = () => {
    switch (faceState.status) {
      case 'initializing':
      case 'loading-models':
      case 'detecting':
        return '#ffffff';
      case 'detected':
      case 'verifying':
        return '#ffd700';
      case 'success':
        return '#00ff00';
      case 'failed':
        return '#ff0000';
      default:
        return '#ffffff';
    }
  };

  return (
    <div className="face-recognition">
      <div className="face-recognition-modal">
        <ProgressBar currentStep="payment-method" />

        <h2 className="face-title">얼굴 인식</h2>

        <div className="camera-container">
          <video
            ref={videoRef}
            className="camera-video"
            autoPlay
            muted
            playsInline
          />

          <canvas
            ref={canvasRef}
            className="detection-canvas"
          />

          <div className="face-guide-overlay">
            <div className="face-guide-circle">
              <div className="face-guide-inner"></div>
            </div>
          </div>

          <div className="detection-status" style={{ color: getStatusColor() }}>
            {getStatusMessage()}
          </div>
        </div>

        <div className="face-summary">
          <div className="summary-row">
            <span>선택된 차량</span>
            <span className="selected-car">{state.carNumber}</span>
          </div>
          <div className="summary-row">
            <span>총 결제금액</span>
            <span className="total-amount">{getTotalAmount().toLocaleString()}원</span>
          </div>
        </div>

        <div className="face-actions">
          <button
            className="action-button back-button"
            onClick={handleCancel}
          >
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
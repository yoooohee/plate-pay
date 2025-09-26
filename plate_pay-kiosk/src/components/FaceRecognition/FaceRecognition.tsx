import React, { useState, useRef, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';
import * as faceapi from 'face-api.js';

interface FaceDetectionState {
  status: 'initializing' | 'loading-models' | 'detecting' | 'detected' | 'verifying' | 'success' | 'failed';
  message: string;
}

export default function FaceRecognition() {
  const navigate = useNavigate();
  const { state } = useApp();
  const videoRef = useRef<HTMLVideoElement>(null);
  const modelsLoadedRef = useRef(false);
  const [stream, setStream] = useState<MediaStream | null>(null);
  const [faceState, setFaceState] = useState<FaceDetectionState>({
    status: 'initializing',
    message: '카메라를 준비하고 있습니다...'
  });

  const getTotalAmount = useCallback(() => {
    return state.cart.reduce((total, item) => total + (item.product.price * item.quantity), 0);
  }, [state.cart]);

  const loadModels = useCallback(async () => {
    if (modelsLoadedRef.current) return;
    try {
      setFaceState({ status: 'loading-models', message: '얼굴 인식 모델을 로딩 중입니다...' });
      const modelPath = '/models/face-api.js/face-api.js-master/weights';
      await Promise.all([
        faceapi.nets.tinyFaceDetector.loadFromUri(modelPath),
        faceapi.nets.faceLandmark68Net.loadFromUri(modelPath),
        faceapi.nets.faceRecognitionNet.loadFromUri(modelPath)
      ]);
      modelsLoadedRef.current = true;
      if (videoRef.current && videoRef.current.readyState >= 2) {
        setFaceState({ status: 'detecting', message: '얼굴을 타원 안에 맞춰주세요' });
      }
    } catch (error) {
      console.error('모델 로딩 실패:', error);
      setFaceState({ status: 'failed', message: '모델 로딩에 실패했습니다.' });
    }
  }, []);

  const startFaceDetection = useCallback(async () => {
    if (!videoRef.current || !modelsLoadedRef.current) return;

    const video = videoRef.current;
    const detectionInterval = setInterval(async () => {
      const detections = await faceapi.detectAllFaces(video, new faceapi.TinyFaceDetectorOptions()).withFaceLandmarks();
      if (detections.length > 0) {
        clearInterval(detectionInterval);
        setFaceState({ status: 'detected', message: '얼굴이 인식되었습니다!' });
        
        // 인증 프로세스 시뮬레이션
        setTimeout(() => {
          setFaceState({ status: 'verifying', message: '얼굴을 인증하고 있습니다...' });
          // API 호출 시뮬레이션
          setTimeout(() => {
            const isSuccess = Math.random() > 0.2; // 80% 성공 확률
            if (isSuccess) {
              setFaceState({ status: 'success', message: '인증이 완료되었습니다!' });
              setTimeout(() => navigate('/payment-success'), 1500);
            } else {
              setFaceState({ status: 'failed', message: '등록된 얼굴과 일치하지 않습니다.' });
              setTimeout(() => {
                 setFaceState({ status: 'detecting', message: '얼굴을 타원 안에 맞춰주세요' });
                 startFaceDetection(); // 재시도
              }, 2000);
            }
          }, 1500);
        }, 1000);
      }
    }, 500); // 0.5초마다 감지

    return () => clearInterval(detectionInterval);
  }, [navigate]);

  useEffect(() => {
    async function setupCameraAndModels() {
      try {
        await loadModels();
        const mediaStream = await navigator.mediaDevices.getUserMedia({ video: { width: { ideal: 1280 }, height: { ideal: 720 }, facingMode: 'user' } });
        setStream(mediaStream);
        if (videoRef.current) {
          videoRef.current.srcObject = mediaStream;
          videoRef.current.onloadedmetadata = () => {
            videoRef.current?.play();
            if(modelsLoadedRef.current) {
                 setFaceState({ status: 'detecting', message: '얼굴을 타원 안에 맞춰주세요' });
                 startFaceDetection();
            }
          };
        }
      } catch (error) {
        console.error('카메라/모델 설정 실패:', error);
        setFaceState({ status: 'failed', message: '카메라에 접근할 수 없습니다.' });
      }
    }
    setupCameraAndModels();

    return () => {
      stream?.getTracks().forEach(track => track.stop());
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadModels, startFaceDetection]);

  const handleCancel = () => {
    navigate('/auth-method');
  };

  const getStatusColorClass = () => {
    switch (faceState.status) {
      case 'success': return 'status-success';
      case 'failed': return 'status-failed';
      default: return '';
    }
  };

  return (
    <div className="face-recognition">
      <div className="face-recognition-modal">
        <ProgressBar currentStep="payment-method" />
        <h2 className="face-title">얼굴 인식</h2>
        <div className="camera-container">
          <video ref={videoRef} className="camera-video" autoPlay muted playsInline />
          <div className="face-guide-overlay">
            <div className="face-guide-ellipse" />
          </div>
          <div className={`detection-status ${getStatusColorClass()}`}>
            {faceState.message}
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
          <button className="action-button back-button" onClick={handleCancel}>
            취소
          </button>
        </div>
      </div>
    </div>
  );
}
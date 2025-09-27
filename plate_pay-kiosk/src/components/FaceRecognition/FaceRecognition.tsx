import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as faceapi from 'face-api.js';
import { useApp } from '../../contexts/AppContext';
import ProgressBar from '../common/ProgressBar';
import styles from './FaceRecognition.module.css';

type Status = 'initializing' | 'detecting' | 'success' | 'failed';

const FaceRecognition = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const navigate = useNavigate();
  const { state } = useApp();
  const [status, setStatus] = useState<Status>('initializing');
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const totalAmount = state.cart.reduce((total, item) => total + item.product.price * item.quantity, 0);

  useEffect(() => {
    // 실제 파일 위치를 가리키는 정확한 경로로 수정합니다.
    const modelPath = '/models/face-api.js/face-api.js-master/weights';
    const loadModels = async () => {
      try {
        await Promise.all([
          faceapi.nets.tinyFaceDetector.loadFromUri(modelPath),
          faceapi.nets.faceLandmark68Net.loadFromUri(modelPath),
          faceapi.nets.faceRecognitionNet.loadFromUri(modelPath),
        ]);
        startVideo();
      } catch (err) {
        console.error("Model loading error:", err);
        setStatus('failed');
      }
    };
    loadModels();
  }, []);

  const startVideo = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: {} });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      console.error("Camera error:", err);
      setStatus('failed');
    }
  };

  const handleVideoPlay = () => {
    setStatus('detecting');
    intervalRef.current = setInterval(async () => {
      if (videoRef.current && !videoRef.current.paused) {
        const detections = await faceapi.detectSingleFace(
          videoRef.current,
          new faceapi.TinyFaceDetectorOptions()
        );
        if (detections) {
          setStatus('success');
          if (intervalRef.current) clearInterval(intervalRef.current);
          setTimeout(() => {
            navigate('/payment-success', { state: { isCarPay: true } });
          }, 1500);
        }
      }
    }, 500);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
      if (videoRef.current && videoRef.current.srcObject) {
        const stream = videoRef.current.srcObject as MediaStream;
        stream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  const getStatusMessage = () => {
    switch (status) {
      case 'initializing': return '모델 파일을 불러오는 중...';
      case 'detecting': return '얼굴을 타원 안에 맞춰주세요.';
      case 'success': return '인증이 완료되었습니다!';
      case 'failed': return '카메라/모델 로딩 실패';
      default: return '';
    }
  };

  const getStatusClass = () => {
    if (status === 'success') return styles.success;
    if (status === 'failed') return styles.error;
    return '';
  };

  return (
    <div className={styles.modalOverlay}>
      <div className={styles.modalContent}>
        <ProgressBar currentStep={'payment-method'} />
        <h2 className={styles.title}>얼굴 인식</h2>
        <div className={styles.cameraContainer}>
          <video 
            ref={videoRef} 
            className={styles.video} 
            onPlay={handleVideoPlay}
            autoPlay 
            muted 
            playsInline 
          />
          <div className={styles.overlay}>
            <div className={styles.faceOutline}></div>
            <div className={`${styles.statusMessage} ${getStatusClass()}`}>
              {getStatusMessage()}
            </div>
          </div>
        </div>
        <div className={styles.summary}>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>선택된 차량</span>
            <span className={styles.summaryValue}>{state.carNumber}</span>
          </div>
          <div className={styles.summaryRow}>
            <span className={styles.summaryLabel}>총 결제금액</span>
            <span className={styles.summaryValue}>{totalAmount.toLocaleString()}원</span>
          </div>
        </div>
        <div className={styles.actions}>
          <button onClick={() => navigate(-1)} className={styles.cancelBtn}>
            취소
          </button>
        </div>
      </div>
    </div>
  );
};

export default FaceRecognition;
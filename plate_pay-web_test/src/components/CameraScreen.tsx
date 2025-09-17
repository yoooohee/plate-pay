import React, { useState, useRef, useEffect, useCallback } from 'react';
import Webcam from 'react-webcam';
import { YOLOTensorflowDetector, Detection, LicensePlateDetection, getTensorflowDetector } from '../utils/yoloTensorflow';
import './CameraScreen.css';

type ParkingAction = 'enter' | 'leave';

const CameraScreen: React.FC = () => {
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [isModelLoading, setIsModelLoading] = useState(false);
  const [modelProgress, setModelProgress] = useState(0);
  const [detections, setDetections] = useState<Detection[]>([]);
  const [plateDetections, setPlateDetections] = useState<LicensePlateDetection[]>([]);
  const [outputText, setOutputText] = useState('YOLO 모델 초기화 중...');
  const [isDetecting, setIsDetecting] = useState(false);
  const [licensePlateNumber, setLicensePlateNumber] = useState<string | null>(null);

  // 새로 추가된 설정 상태들
  const [parkingAction, setParkingAction] = useState<ParkingAction>('enter');
  const [parkingLotName, setParkingLotName] = useState<string>('테스트 주차장');
  
  // 주차장 시스템 상태 - 안정화된 4단계
  const [parkingState, setParkingState] = useState<'waiting' | 'vehicle_detected' | 'processing' | 'completed'>('waiting');
  const [waitTimer, setWaitTimer] = useState(0);
  const [processedVehicles, setProcessedVehicles] = useState<string[]>([]);
  const waitTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const countdownIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const processingLockRef = useRef<boolean>(false);
  
  const webcamRef = useRef<Webcam>(null);
  const detectorRef = useRef<YOLOTensorflowDetector | null>(null);
  const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const isOCRProcessingRef = useRef<boolean>(false);

  // 번호판 영역을 크롭하는 함수
  const cropLicensePlateArea = useCallback((plateDetection: LicensePlateDetection): string | null => {
    const video = webcamRef.current?.video;
    if (!video) return null;

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    const [x1, y1, x2, y2] = plateDetection.bbox;
    const width = x2 - x1;
    const height = y2 - y1;

    // 최소 크기 보장
    if (width < 50 || height < 20) return null;

    canvas.width = width;
    canvas.height = height;

    // 비디오에서 번호판 영역만 크롭
    ctx.drawImage(video, x1, y1, width, height, 0, 0, width, height);
    
    return canvas.toDataURL('image/jpeg', 0.9);
  }, []);

  // OCR API에 이미지 전송 - CORS 프록시 사용
  const sendToOCR = useCallback(async (imageData: string): Promise<string | null> => {
    try {
      // base64를 blob으로 변환
      const response = await fetch(imageData);
      const blob = await response.blob();

      const formData = new FormData();
      formData.append('file', blob, 'license_plate.jpg');
      formData.append('action', parkingAction); // enter 또는 leave
      formData.append('parking_lot_name', parkingLotName); // 주차장 이름

      // package.json의 proxy 설정을 통해 CORS 우회
      const ocrResponse = await fetch('/api/v1/ocr/enter-ocr', {
        method: 'POST',
        body: formData,
        headers: {
          'Accept': 'application/json',
        },
      });

      if (ocrResponse.ok) {
        const result = await ocrResponse.json();
        if (result.success && result.plate_number) {
          console.log('OCR 응답:', result);
          console.log('전송된 정보 - 행동:', parkingAction, '주차장:', parkingLotName);
          return result.plate_number;
        }
      }
      return null;
    } catch (error) {
      console.error('OCR 요청 실패:', error);
      return null;
    }
  }, [parkingAction, parkingLotName]);

  // 안정화된 차량 감지 및 2초 대기 로직 - 다중 처리 방지
  const handleVehicleDetection = useCallback((detectedVehicles: Detection[]) => {
    // 이미 처리 중이면 무시
    if (processingLockRef.current) {
      return;
    }

    if (detectedVehicles.length === 0) {
      // 차량이 없으면 대기 상태로 리셋
      if (parkingState !== 'waiting') {
        setParkingState('waiting');
        setWaitTimer(0);
        setLicensePlateNumber(null);
        if (waitTimeoutRef.current) {
          clearTimeout(waitTimeoutRef.current);
          waitTimeoutRef.current = null;
        }
        if (countdownIntervalRef.current) {
          clearInterval(countdownIntervalRef.current);
          countdownIntervalRef.current = null;
        }
        processingLockRef.current = false;
      }
      return;
    }

    // 대기 상태에서 차량이 감지되면 2초 타이머 시작 (한 번만)
    if (parkingState === 'waiting') {
      console.log('🚗 차량 감지됨! 2초 후 YOLO 처리 시작...');
      processingLockRef.current = true; // 처리 잠금
      setParkingState('vehicle_detected');
      setWaitTimer(2);
      
      // 2초 후 YOLO 처리
      waitTimeoutRef.current = setTimeout(() => {
        processVehicleAfterWait();
      }, 2000);
      
      // 1초마다 타이머 UI 업데이트
      countdownIntervalRef.current = setInterval(() => {
        setWaitTimer(prev => {
          if (prev <= 1) {
            if (countdownIntervalRef.current) {
              clearInterval(countdownIntervalRef.current);
              countdownIntervalRef.current = null;
            }
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
  }, [parkingState]);

  // 2초 대기 후 새로운 YOLO 감지로 차량 확인 및 번호판 처리
  const processVehicleAfterWait = useCallback(async () => {
    if (isOCRProcessingRef.current || !detectorRef.current || !webcamRef.current?.video) {
      resetToWaiting();
      return;
    }
    
    setParkingState('processing');
    isOCRProcessingRef.current = true;
    console.log('⏰ 2초 대기 완료, 새로운 YOLO 감지로 차량 재확인 중...');

    try {
      // 2초 후 새로운 YOLO 감지 수행
      const video = webcamRef.current.video;
      const freshDetections = await detectorRef.current.detect(video, 1280, 1080);
      
      if (freshDetections.length === 0) {
        console.log('❌ 2초 후 차량이 감지되지 않음, 5초 후 대기 상태로 복귀');
        setTimeout(() => {
          resetToWaiting();
        }, 5000);
        return;
      }
      
      console.log(`✅ 새로운 YOLO 감지로 ${freshDetections.length}개 차량 확인됨`);
      
      // 번호판 영역 추정 및 처리
      const platePositions = detectorRef.current.detectLicensePlates(freshDetections);
      
      if (platePositions.length === 0) {
        console.log('❌ 번호판 영역을 찾을 수 없음, 5초 후 대기 상태로 복귀');
        setTimeout(() => {
          resetToWaiting();
        }, 5000);
        return;
      }
      
      // 가장 신뢰도 높은 번호판 처리
      const bestPlate = platePositions.reduce((prev, current) => 
        (prev.confidence > current.confidence) ? prev : current
      );

      const croppedImage = cropLicensePlateArea(bestPlate);
      if (!croppedImage) {
        console.log('❌ 번호판 이미지 크롭 실패, 5초 후 대기 상태로 복귀');
        setTimeout(() => {
          resetToWaiting();
        }, 5000);
        return;
      }

      console.log('📸 번호판 영역 크롭 완료, OCR 요청 중...');
      const plateNumber = await sendToOCR(croppedImage);
      
      if (plateNumber) {
        setLicensePlateNumber(plateNumber);
        setProcessedVehicles(prev => [...prev, plateNumber]);
        console.log('🎯 번호판 인식 완료:', plateNumber);
        setParkingState('completed');
        
        // 5초 후 다음 차량 대기 (중복 처리 방지)
        setTimeout(() => {
          resetToWaiting();
        }, 5000);
      } else {
        console.log('❌ OCR 실패, 5초 후 대기 상태로 복귀');
        setTimeout(() => {
          resetToWaiting();
        }, 5000);
      }
      
    } catch (error) {
      console.error('차량 처리 오류:', error);
      setTimeout(() => {
        resetToWaiting();
      }, 5000);
    } finally {
      isOCRProcessingRef.current = false;
    }
  }, [cropLicensePlateArea, sendToOCR]);
  
  // 대기 상태로 안전하게 리셋
  const resetToWaiting = useCallback(() => {
    setParkingState('waiting');
    setWaitTimer(0);
    setLicensePlateNumber(null);
    processingLockRef.current = false;
    
    if (waitTimeoutRef.current) {
      clearTimeout(waitTimeoutRef.current);
      waitTimeoutRef.current = null;
    }
    if (countdownIntervalRef.current) {
      clearInterval(countdownIntervalRef.current);
      countdownIntervalRef.current = null;
    }
    
    console.log('🔄 대기 상태로 리셋 완료');
  }, []);

  // YOLO 모델 초기화
  useEffect(() => {
    const initializeModel = async () => {
      try {
        setIsModelLoading(true);
        setOutputText('TensorFlow.js 모델 로딩 중...');
        
        const detector = await getTensorflowDetector((progress) => {
          setModelProgress(progress);
          setOutputText(`모델 로딩 중... ${progress}%`);
        });
        
        detectorRef.current = detector;
        
        setOutputText(`${detector.getModelInfo()} 로드 완료! 감지를 시작하려면 Start를 클릭하세요.`);
        setIsModelLoading(false);
        
      } catch (error) {
        console.error('모델 초기화 실패:', error);
        setOutputText(`모델 로드 실패: ${error}`);
        setIsModelLoading(false);
      }
    };

    initializeModel();
  }, []);

  // 실시간 객체 감지
  const startDetection = useCallback(async () => {
    if (!detectorRef.current || !webcamRef.current?.video) return;
    
    setIsDetecting(true);
    setOutputText('실시간 TensorFlow.js 객체 감지 시작...');
    
    const detectLoop = async () => {
      try {
        const video = webcamRef.current?.video;
        if (!video || !detectorRef.current) return;
        
        const detectedObjects = await detectorRef.current.detect(video, 1280, 1080);
        
        // 좌표를 화면 표시 크기(640x540)에 맞게 스케일링
        const scaledDetections = detectedObjects.map(detection => ({
          ...detection,
          bbox: [
            detection.bbox[0] * 0.5, // x1
            detection.bbox[1] * 0.5, // y1  
            detection.bbox[2] * 0.5, // x2
            detection.bbox[3] * 0.5  // y2
          ] as [number, number, number, number]
        }));
        
        setDetections(scaledDetections);
        
        // 차량에서 번호판 위치 추정 (원본 크기로)
        const platePositions = detectorRef.current.detectLicensePlates(detectedObjects);
        
        // 번호판 좌표도 화면 표시 크기에 맞게 스케일링
        const scaledPlateDetections = platePositions.map(plate => ({
          ...plate,
          bbox: [
            plate.bbox[0] * 0.5, // x1
            plate.bbox[1] * 0.5, // y1
            plate.bbox[2] * 0.5, // x2
            plate.bbox[3] * 0.5  // y2
          ] as [number, number, number, number]
        }));
        
        setPlateDetections(scaledPlateDetections);
        
        // 단순화된 주차장 시스템: 차량 감지 → 2초 대기 → YOLO 처리
        handleVehicleDetection(scaledDetections);
        
        // 단순화된 주차장 시스템 상태별 텍스트 업데이트
        let statusText = '';
        switch (parkingState) {
          case 'waiting':
            statusText = '🚗 차량 대기 중... (차량을 카메라 앞에 위치시켜 주세요)';
            break;
          case 'vehicle_detected':
            statusText = `🎯 차량 감지됨! ${waitTimer}초 후 YOLO 처리 시작...`;
            break;
          case 'processing':
            statusText = '🤖 YOLO로 차량 확인 및 번호판 인식 중...';
            break;
          case 'completed':
            statusText = `✅ 처리 완료! 번호판: ${licensePlateNumber} | 통과해 주세요`;
            break;
        }
        
        const vehicleCount = detectedObjects.length;
        const plateCount = platePositions.length;
        setOutputText(`${statusText} | 차량: ${vehicleCount}대, 번호판 영역: ${plateCount}개`);
        
      } catch (error) {
        console.error('감지 오류:', error);
        setOutputText(`감지 오류: ${error}`);
      }
    };
    
    // 200ms마다 감지 실행 (더 빠른 실시간 감지)
    detectionIntervalRef.current = setInterval(detectLoop, 200);
  }, []);

  const stopDetection = useCallback(() => {
    if (detectionIntervalRef.current) {
      clearInterval(detectionIntervalRef.current);
      detectionIntervalRef.current = null;
    }
    setIsDetecting(false);
    setDetections([]);
    setPlateDetections([]);
    setLicensePlateNumber(null);
    resetToWaiting();
    isOCRProcessingRef.current = false;
    setOutputText('감지 중지됨. Start 버튼을 클릭해서 다시 시작하세요.');
  }, []);

  // 컴포넌트 언마운트시 정리
  useEffect(() => {
    return () => {
      if (detectionIntervalRef.current) {
        clearInterval(detectionIntervalRef.current);
      }
      if (waitTimeoutRef.current) {
        clearTimeout(waitTimeoutRef.current);
      }
      if (countdownIntervalRef.current) {
        clearInterval(countdownIntervalRef.current);
      }
      if (detectorRef.current) {
        detectorRef.current.dispose();
      }
    };
  }, []);

  if (isModelLoading) {
    return (
      <div className="camera-screen">
        <div className="loading-container">
          <div className="loading-text">🤖 TensorFlow.js 모델 로딩 중...</div>
          <div className="loading-progress">{modelProgress}%</div>
        </div>
      </div>
    );
  }

  return (
    <div className="camera-screen">
      <div className="main-content">
        {/* 설정 패널을 카메라 왼쪽으로 이동 */}
        <div className="settings-panel-left">
          <div className="setting-group">
            <label className="setting-label">주차장 이름:</label>
            <input
              type="text"
              value={parkingLotName}
              onChange={(e) => setParkingLotName(e.target.value)}
              className="setting-input"
              placeholder="주차장 이름을 입력하세요"
              disabled={isDetecting}
            />
          </div>

          <div className="setting-group">
            <label className="setting-label">차량 행동:</label>
            <select
              value={parkingAction}
              onChange={(e) => setParkingAction(e.target.value as ParkingAction)}
              className="setting-select"
              disabled={isDetecting}
            >
              <option value="enter">입차</option>
              <option value="leave">출차</option>
            </select>
          </div>
        </div>

        <div className="camera-box">
          <Webcam
            ref={webcamRef}
            audio={false}
            screenshotFormat="image/jpeg"
            videoConstraints={{
              facingMode: 'user',
              width: 1280,
              height: 1080
            }}
            className="webcam"
          />

          {/* YOLO 감지 결과 오버레이 */}
          <div className="detections-overlay">
            {detections.map((detection, index) => (
              <div
                key={index}
                className="detection-box"
                style={{
                  left: Math.max(0, detection.bbox[0]),
                  top: Math.max(0, detection.bbox[1]),
                  width: Math.max(0, detection.bbox[2] - detection.bbox[0]),
                  height: Math.max(0, detection.bbox[3] - detection.bbox[1]),
                }}
              >
                <div className="detection-label">
                  {detection.class} {(detection.confidence * 100).toFixed(1)}%
                  <div className="detection-coords">
                    ({Math.round(detection.bbox[0])}, {Math.round(detection.bbox[1])})
                  </div>
                </div>
              </div>
            ))}

            {/* 번호판 감지 결과 오버레이 */}
            {plateDetections.map((plate, index) => (
              <div
                key={`plate-${index}`}
                className="plate-box"
                style={{
                  left: Math.max(0, plate.bbox[0]),
                  top: Math.max(0, plate.bbox[1]),
                  width: Math.max(0, plate.bbox[2] - plate.bbox[0]),
                  height: Math.max(0, plate.bbox[3] - plate.bbox[1]),
                }}
              >
                <div className="plate-label">
                  번호판 {(plate.confidence * 100).toFixed(1)}%
                  <div className="plate-coords">
                    ({Math.round(plate.bbox[0])}, {Math.round(plate.bbox[1])})
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* 디버깅용 가이드라인 */}
          <div className="debug-overlay">
            <div className="center-line vertical"></div>
            <div className="center-line horizontal"></div>
            <div className="debug-info">
              감지: 1280x1080 → 표시: 640x540
            </div>
          </div>

          {/* 제어 버튼들 */}
          <div className="control-buttons">
            <button
              className={`control-btn ${isDetecting ? 'stop' : 'start'}`}
              onClick={isDetecting ? stopDetection : startDetection}
              disabled={isModelLoading}
            >
              {isDetecting ? 'Stop' : 'Start'}
            </button>
          </div>
        </div>

        {/* 주차장 단계별 진행 상황 - 카메라 오른쪽 */}
        <div className="progress-container-right">
          <h3 className="progress-title">🚗 주차장 시스템 진행 단계</h3>

          <div className="steps-container-vertical">
            {/* 1단계: 차량 대기 */}
            <div className={`step-item-vertical ${parkingState === 'waiting' ? 'step-active' : 'step-inactive'}`}>
              <div className={`step-number ${parkingState === 'waiting' ? 'step-number-active' : 'step-number-inactive'}`}>
                1
              </div>
              <div className="step-content">
                <span className={`step-text ${parkingState === 'waiting' ? 'step-text-active' : 'step-text-inactive'}`}>
                  차량 대기
                </span>
                {parkingState === 'waiting' && (
                  <div className="step-progress">
                    <div className="step-progress-bar"></div>
                  </div>
                )}
              </div>
            </div>

            {/* 2단계: 차량 감지 및 2초 대기 */}
            <div className={`step-item-vertical ${parkingState === 'vehicle_detected' ? 'step-active' : 'step-inactive'}`}>
              <div className={`step-number ${parkingState === 'vehicle_detected' ? 'step-number-active' : 'step-number-inactive'}`}>
                2
              </div>
              <div className="step-content">
                <span className={`step-text ${parkingState === 'vehicle_detected' ? 'step-text-active' : 'step-text-inactive'}`}>
                  차량 감지 - {waitTimer}초 대기
                </span>
                {parkingState === 'vehicle_detected' && (
                  <div className="step-progress">
                    <div
                      className="step-progress-bar"
                      style={{ width: `${((2 - waitTimer) / 2) * 100}%` }}
                    ></div>
                  </div>
                )}
              </div>
            </div>

            {/* 3단계: YOLO 처리 및 번호판 OCR */}
            <div className={`step-item-vertical ${parkingState === 'processing' ? 'step-active' : 'step-inactive'}`}>
              <div className={`step-number ${parkingState === 'processing' ? 'step-number-active' : 'step-number-inactive'}`}>
                3
              </div>
              <div className="step-content">
                <span className={`step-text ${parkingState === 'processing' ? 'step-text-active' : 'step-text-inactive'}`}>
                  YOLO 처리 및 번호판 OCR
                </span>
                {parkingState === 'processing' && (
                  <div className="step-progress">
                    <div className="step-progress-bar"></div>
                  </div>
                )}
              </div>
            </div>

            {/* 4단계: 처리 완료 */}
            <div className={`step-item-vertical ${parkingState === 'completed' ? 'step-active' : 'step-inactive'}`}>
              <div className={`step-number ${parkingState === 'completed' ? 'step-number-active' : 'step-number-inactive'}`}>
                ✓
              </div>
              <div className="step-content">
                <span className={`step-text ${parkingState === 'completed' ? 'step-text-active' : 'step-text-inactive'}`}>
                  처리 완료
                </span>
                {parkingState === 'completed' && (
                  <div className="step-progress">
                    <div className="step-progress-bar step-progress-completed"></div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* 번호판 인식 결과 */}
          {licensePlateNumber && (
            <div className="license-plate-result">
              <strong>🎯 인식된 번호판:</strong>
              <div className="plate-number">{licensePlateNumber}</div>
            </div>
          )}
        </div>
      </div>
      
      <div className="text-area">
        <div className="text-output">
          <p>{outputText}</p>
          {processedVehicles.length > 0 && (
            <div className="processed-vehicles">
              <strong>처리된 차량:</strong> {processedVehicles.slice(-5).join(', ')}
              {processedVehicles.length > 5 && ` (총 ${processedVehicles.length}대)`}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default CameraScreen;
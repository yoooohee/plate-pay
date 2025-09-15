import * as tf from '@tensorflow/tfjs';
import '@tensorflow/tfjs-backend-webgl';
import '@tensorflow/tfjs-backend-cpu';
import * as cocoSsd from '@tensorflow-models/coco-ssd';

export interface Detection {
  bbox: [number, number, number, number]; // [x1, y1, x2, y2]
  class: string;
  confidence: number;
  classId: number;
}

export interface LicensePlateDetection {
  bbox: [number, number, number, number]; // [x1, y1, x2, y2]
  confidence: number;
  vehicleId: number;
  plateText?: string;
}

export class YOLOTensorflowDetector {
  private model: cocoSsd.ObjectDetection | tf.GraphModel | null = null;
  private isLoaded = false;
  private modelType: 'coco-ssd' | 'custom' = 'coco-ssd';

  async loadModel(onProgress?: (progress: number) => void): Promise<void> {
    try {
      console.log('🤖 TensorFlow.js 모델 로딩 시작...');
      
      // TensorFlow.js 백엔드 초기화
      await tf.ready();
      console.log('✅ TensorFlow.js 준비 완료');
      console.log('사용 가능한 백엔드:', tf.getBackend());
      
      if (onProgress) onProgress(20);
      
      // 먼저 COCO-SSD 모델 시도 (안정적)
      try {
        console.log('🔍 COCO-SSD 모델 로딩 중...');
        this.model = await cocoSsd.load();
        this.modelType = 'coco-ssd';
        console.log('✅ COCO-SSD 모델 로드 완료');
        
      } catch (cocoError) {
        console.warn('⚠️ COCO-SSD 로드 실패, 커스텀 모델 시도:', cocoError);
        
        if (onProgress) onProgress(50);
        
        // 커스텀 YOLOv8 모델 시도
        try {
          console.log('🔍 커스텀 YOLOv8 모델 로딩 중...');
          this.model = await tf.loadGraphModel('/yolov8n.json');
          this.modelType = 'custom';
          console.log('✅ 커스텀 YOLOv8 모델 로드 완료');
          
        } catch (customError) {
          console.error('❌ 커스텀 모델도 실패:', customError);
          throw new Error('모든 모델 로드 실패');
        }
      }
      
      if (onProgress) onProgress(100);
      
      this.isLoaded = true;
      console.log(`✅ ${this.modelType.toUpperCase()} 모델 준비 완료`);
      
    } catch (error) {
      console.error('❌ 모델 로드 실패:', error);
      throw error;
    }
  }

  async detect(videoElement: HTMLVideoElement, displayWidth: number = 1280, displayHeight: number = 1080): Promise<Detection[]> {
    if (!this.model || !this.isLoaded) {
      console.warn('⚠️ 모델이 아직 로드되지 않음');
      return [];
    }

    try {
      if (this.modelType === 'coco-ssd') {
        // 비디오 요소를 캔버스로 크롭해서 실제 보이는 영역만 분석
        const croppedCanvas = this.cropVideoToDisplayArea(videoElement, displayWidth, displayHeight);
        
        // 크롭된 캔버스에서 COCO-SSD 실행
        const predictions = await (this.model as cocoSsd.ObjectDetection).detect(croppedCanvas);
        return this.convertCocoSsdResults(predictions, displayWidth, displayHeight);
        
      } else {
        // 커스텀 YOLOv8 모델 사용
        return await this.detectWithCustomModel(videoElement, displayWidth, displayHeight);
      }
      
    } catch (error) {
      console.error('❌ 감지 오류:', error);
      return [];
    }
  }

  // 차량에서 번호판 위치 추정
  detectLicensePlates(vehicleDetections: Detection[]): LicensePlateDetection[] {
    const plateDetections: LicensePlateDetection[] = [];
    
    vehicleDetections.forEach((vehicle, index) => {
      // 차량이 아닌 경우 스킵 (더 넓은 범위 포함)
      if (!['car', 'truck', 'bus', 'motorcycle', 'motorbike'].includes(vehicle.class)) {
        return;
      }
      
      const [x1, y1, x2, y2] = vehicle.bbox;
      const vehicleWidth = x2 - x1;
      const vehicleHeight = y2 - y1;
      
      // 차량 종류별 번호판 위치 추정
      let plateRegions = this.estimatePlatePosition(vehicle.class, x1, y1, vehicleWidth, vehicleHeight);
      
      plateRegions.forEach((plateRegion, plateIndex) => {
        plateDetections.push({
          bbox: plateRegion.bbox,
          confidence: vehicle.confidence * plateRegion.confidence, // 차량 신뢰도 * 위치 신뢰도
          vehicleId: index,
          plateText: undefined
        });
      });
    });
    
    console.log(`🔍 ${vehicleDetections.length}개 차량에서 ${plateDetections.length}개 번호판 영역 추정`);
    return plateDetections;
  }

  private estimatePlatePosition(vehicleClass: string, x: number, y: number, width: number, height: number) {
    const plateRegions = [];
    
    // 하단 30% 영역, 좌우 15%씩 제외한 가운데 70% 영역을 번호판 영역으로 설정
    const plateAreaHeight = height * 0.3; // 차량 높이의 30%
    const plateAreaY = y + height * 0.7;   // 차량 상단에서 70% 지점부터 시작
    
    // 좌우 15%씩 제외한 가운데 70% 영역
    const horizontalMargin = width * 0.15; // 좌우 각 15%
    const plateAreaX = x + horizontalMargin; // 왼쪽 15% 제외
    const plateAreaWidth = width * 0.7; // 가운데 70%만 사용
    
    plateRegions.push({
      bbox: [plateAreaX, plateAreaY, plateAreaX + plateAreaWidth, plateAreaY + plateAreaHeight] as [number, number, number, number],
      confidence: 0.9, // 높은 신뢰도 
      position: 'bottom_center'
    });
    
    console.log(`📋 ${vehicleClass} 번호판 영역(하단30%+중앙70%): (${plateAreaX.toFixed(1)}, ${plateAreaY.toFixed(1)}) ~ (${(plateAreaX + plateAreaWidth).toFixed(1)}, ${(plateAreaY + plateAreaHeight).toFixed(1)})`);
    
    return plateRegions;
  }

  private cropVideoToDisplayArea(videoElement: HTMLVideoElement, displayWidth: number, displayHeight: number): HTMLCanvasElement {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d')!;
    
    canvas.width = displayWidth;
    canvas.height = displayHeight;
    
    // 비디오의 실제 크기
    const videoWidth = videoElement.videoWidth;
    const videoHeight = videoElement.videoHeight;
    
    // 비디오가 어떻게 화면에 맞춰지는지 계산 (object-fit: cover)
    const videoAspect = videoWidth / videoHeight;
    const displayAspect = displayWidth / displayHeight;
    
    let sourceX = 0, sourceY = 0, sourceWidth = videoWidth, sourceHeight = videoHeight;
    
    if (videoAspect > displayAspect) {
      // 비디오가 더 넓음 - 좌우가 잘림
      sourceWidth = videoHeight * displayAspect;
      sourceX = (videoWidth - sourceWidth) / 2;
    } else {
      // 비디오가 더 높음 - 상하가 잘림
      sourceHeight = videoWidth / displayAspect;
      sourceY = (videoHeight - sourceHeight) / 2;
    }
    
    // 실제 보이는 영역만 캔버스에 그리기
    ctx.drawImage(
      videoElement,
      sourceX, sourceY, sourceWidth, sourceHeight,  // 소스 영역
      0, 0, displayWidth, displayHeight             // 대상 영역
    );
    
    console.log(`📷 크롭 정보: 원본(${videoWidth}x${videoHeight}) → 표시(${displayWidth}x${displayHeight})`);
    console.log(`📷 소스 영역: x=${sourceX}, y=${sourceY}, w=${sourceWidth}, h=${sourceHeight}`);
    
    return canvas;
  }

  private convertCocoSsdResults(predictions: cocoSsd.DetectedObject[], videoWidth: number, videoHeight: number): Detection[] {
    // 차량과 관련된 클래스만 필터링 (더 넓은 범위)
    const vehicleClasses = ['car', 'motorcycle', 'bus', 'truck', 'bicycle', 'motorbike'];
    
    console.log(`📊 COCO-SSD 원본 결과: ${predictions.length}개 객체`);
    
    const results = predictions
      .filter(pred => vehicleClasses.includes(pred.class.toLowerCase()) && pred.score > 0.15) // 임계값 더 낮춤
      .map((pred, index) => {
        const [x, y, width, height] = pred.bbox;
        
        console.log(`🔍 원본 감지: ${pred.class} at (${x.toFixed(1)}, ${y.toFixed(1)}, ${width.toFixed(1)}, ${height.toFixed(1)}) conf=${pred.score.toFixed(3)}`);
        
        // 좌우 반전된 화면에 맞춰 좌표 조정
        const flippedX = videoWidth - (x + width);
        
        console.log(`🔄 반전 후: ${pred.class} at (${flippedX.toFixed(1)}, ${y.toFixed(1)}, ${width.toFixed(1)}, ${height.toFixed(1)})`);
        
        return {
          bbox: [flippedX, y, flippedX + width, y + height] as [number, number, number, number],
          class: pred.class.toLowerCase(),
          confidence: pred.score,
          classId: this.getClassId(pred.class.toLowerCase())
        };
      });
    
    console.log(`✅ 최종 결과: ${results.length}개 객체`);
    return results;
  }

  private async detectWithCustomModel(videoElement: HTMLVideoElement, displayWidth: number = 1280, displayHeight: number = 1080): Promise<Detection[]> {
    try {
      // 실제 보이는 영역만 크롭
      const croppedCanvas = this.cropVideoToDisplayArea(videoElement, displayWidth, displayHeight);
      
      // 크롭된 캔버스를 고해상도(1280x1280) 텐서로 변환하여 품질 향상
      const tensor = tf.browser.fromPixels(croppedCanvas)
        .resizeNearestNeighbor([1280, 1280])
        .expandDims(0)
        .div(255.0);

      console.log('📊 입력 텐서:', tensor.shape);

      // 모델 추론 실행
      const predictions = await (this.model as tf.GraphModel).predict(tensor) as tf.Tensor;
      
      // 결과 처리 (YOLOv8 출력 형태에 따라)
      const detections = await this.processCustomModelOutput(predictions, displayWidth, displayHeight);
      
      // 메모리 정리
      tensor.dispose();
      predictions.dispose();
      
      return detections;
      
    } catch (error) {
      console.error('❌ 커스텀 모델 추론 실패:', error);
      return [];
    }
  }

  private async processCustomModelOutput(predictions: tf.Tensor, videoWidth: number, videoHeight: number): Promise<Detection[]> {
    // YOLOv8 출력 처리 로직
    // 실제 구현은 모델 구조에 따라 달라짐
    
    try {
      const data = await predictions.data();
      console.log('📊 커스텀 모델 출력 크기:', data.length);
      
      // 여기서는 간단한 시뮬레이션으로 대체
      // 실제로는 YOLOv8 출력 형태에 맞게 파싱해야 함
      return this.simulateDetections(videoWidth, videoHeight);
      
    } catch (error) {
      console.error('❌ 출력 처리 오류:', error);
      return [];
    }
  }

  private simulateDetections(videoWidth: number, videoHeight: number): Detection[] {
    // 개발용 시뮬레이션
    const detections: Detection[] = [];
    
    if (Math.random() > 0.7) { // 30% 확률로 감지
      const classes = ['car', 'truck', 'bus', 'motorcycle'];
      const selectedClass = classes[Math.floor(Math.random() * classes.length)];
      
      const x1 = Math.random() * videoWidth * 0.3;
      const y1 = Math.random() * videoHeight * 0.3;
      const x2 = x1 + videoWidth * 0.4;
      const y2 = y1 + videoHeight * 0.4;
      
      // 좌우 반전된 화면에 맞춰 좌표 조정
      const flippedX1 = videoWidth - x2;
      const flippedX2 = videoWidth - x1;
      
      detections.push({
        bbox: [flippedX1, y1, flippedX2, y2] as [number, number, number, number],
        class: selectedClass,
        confidence: 0.6 + Math.random() * 0.3,
        classId: this.getClassId(selectedClass)
      });
    }
    
    return detections;
  }

  private getClassId(className: string): number {
    const classMap: { [key: string]: number } = {
      'bicycle': 1,
      'car': 2,
      'motorcycle': 3,
      'bus': 5,
      'truck': 7
    };
    return classMap[className] || -1;
  }

  getModelInfo(): string {
    if (!this.isLoaded) return '모델 없음';
    return this.modelType === 'coco-ssd' 
      ? 'COCO-SSD (TensorFlow.js)' 
      : 'YOLOv8 (Custom TensorFlow.js)';
  }

  dispose(): void {
    if (this.model) {
      // COCO-SSD는 dispose 메서드가 없음
      if (this.modelType === 'custom' && 'dispose' in this.model) {
        (this.model as tf.GraphModel).dispose();
      }
      this.model = null;
    }
    this.isLoaded = false;
  }
}

// 전역 인스턴스
let globalDetector: YOLOTensorflowDetector | null = null;

export async function getTensorflowDetector(onProgress?: (progress: number) => void): Promise<YOLOTensorflowDetector> {
  if (!globalDetector) {
    globalDetector = new YOLOTensorflowDetector();
    await globalDetector.loadModel(onProgress);
  }
  return globalDetector;
}
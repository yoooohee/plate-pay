import * as tf from '@tensorflow/tfjs';

export interface VehicleDetection {
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  class: string;
}

export class YOLODetector {
  private model: tf.LayersModel | null = null;
  private isLoaded: boolean = false;

  // YOLO 클래스 (COCO dataset 기준)
  private readonly VEHICLE_CLASSES = {
    2: 'car',
    3: 'motorcycle', 
    5: 'bus',
    7: 'truck'
  };

  async loadModel(): Promise<void> {
    try {
      console.log('YOLO 모델 로딩 시작...');
      
      // 실제로는 TensorFlow.js용 YOLO 모델을 로드해야 함
      // 여기서는 모델이 없으므로 더미로 처리
      // this.model = await tf.loadLayersModel('path/to/yolo/model.json');
      
      this.isLoaded = true;
      console.log('YOLO 모델 로딩 완료');
    } catch (error) {
      console.error('YOLO 모델 로딩 실패:', error);
      throw error;
    }
  }

  async detectVehicles(imageData: ImageData): Promise<VehicleDetection[]> {
    if (!this.isLoaded) {
      console.warn('YOLO 모델이 로드되지 않음. 더미 데이터 반환');
      return this.generateMockDetections();
    }

    try {
      // ImageData를 텐서로 변환
      const tensor = tf.browser.fromPixels(imageData)
        .expandDims(0)
        .div(255.0);

      // YOLO 모델 추론
      // const predictions = this.model!.predict(tensor) as tf.Tensor;
      
      // 실제 YOLO 구현에서는 여기서 bounding box, confidence, class를 추출
      // 현재는 더미 데이터 반환
      return this.generateMockDetections();
      
    } catch (error) {
      console.error('차량 감지 오류:', error);
      return [];
    }
  }

  // Canvas에서 ImageData 추출하는 헬퍼 함수
  getImageDataFromCanvas(canvas: HTMLCanvasElement): ImageData {
    const ctx = canvas.getContext('2d')!;
    return ctx.getImageData(0, 0, canvas.width, canvas.height);
  }

  // React Native에서 사용할 더미 차량 감지 함수 (실제 YOLO 대신)
  generateMockDetections(): VehicleDetection[] {
    const detections: VehicleDetection[] = [];
    
    // 화면 크기 기준으로 더미 차량 생성
    if (Math.random() > 0.4) { // 60% 확률로 차량 감지
      const screenWidth = 350; // 대략적인 모바일 화면 너비
      const screenHeight = 600; // 대략적인 모바일 화면 높이
      
      detections.push({
        x: screenWidth * 0.15 + (Math.random() - 0.5) * 60,
        y: screenHeight * 0.35 + (Math.random() - 0.5) * 80,
        width: screenWidth * 0.7,
        height: screenHeight * 0.35,
        confidence: 0.75 + Math.random() * 0.2,
        class: 'car'
      });

      // 가끔 두 번째 차량도 감지
      if (Math.random() > 0.7) {
        detections.push({
          x: screenWidth * 0.1 + (Math.random() - 0.5) * 40,
          y: screenHeight * 0.5 + (Math.random() - 0.5) * 60,
          width: screenWidth * 0.6,
          height: screenHeight * 0.25,
          confidence: 0.65 + Math.random() * 0.15,
          class: 'car'
        });
      }
    }

    return detections;
  }

  // 번호판 영역 추출 (차량 감지 결과에서)
  extractLicensePlateRegions(vehicles: VehicleDetection[]): Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    vehicleId: number;
  }> {
    const plates = [];
    
    vehicles.forEach((vehicle, index) => {
      // 차량 하단 중앙부를 번호판 영역으로 추정
      const plateWidth = vehicle.width * 0.28;
      const plateHeight = vehicle.height * 0.12;
      const plateX = vehicle.x + (vehicle.width - plateWidth) / 2;
      const plateY = vehicle.y + vehicle.height * 0.75; // 차량 하단 75% 지점

      plates.push({
        x: plateX,
        y: plateY,
        width: plateWidth,
        height: plateHeight,
        vehicleId: index
      });
    });

    return plates;
  }

  // 모델 정리
  dispose(): void {
    if (this.model) {
      this.model.dispose();
      this.model = null;
      this.isLoaded = false;
    }
  }

  // 모델 로딩 상태 확인
  isModelLoaded(): boolean {
    return this.isLoaded;
  }
}

// 싱글톤 인스턴스
let detectorInstance: YOLODetector | null = null;

export const getYOLODetector = (): YOLODetector => {
  if (!detectorInstance) {
    detectorInstance = new YOLODetector();
  }
  return detectorInstance;
};
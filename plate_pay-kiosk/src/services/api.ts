// API 베이스 URL (나중에 실제 백엔드 URL로 변경)
const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

// 차량 정보 타입 정의
export interface CarInfo {
  id: string;
  plateNumber: string;
  model?: string;
  color?: string;
}

// API 응답 타입
export interface CarSearchResponse {
  success: boolean;
  data: CarInfo[];
  message?: string;
}

// 결제 요청 타입
export interface PaymentRequest {
  amount: number;
  carNumber: string;
  password: string;
  orderItems: Array<{
    productId: string;
    productName: string;
    quantity: number;
    price: number;
  }>;
}

// 결제 응답 타입
export interface PaymentResponse {
  success: boolean;
  transactionId?: string;
  message?: string;
  errorCode?: string;
}


// 차량 번호 뒷자리로 차량 정보 검색
export const searchCarsByLastDigits = async (
    lastDigits: string,
    parkingLotId: number = 1
): Promise<CarSearchResponse> => {
  try {
    const response = await fetch(
        `${API_BASE_URL}/api/v1/plate-pays/${parkingLotId}/${lastDigits}`,
        {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
    );

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.error('차량 검색 API 오류:', error);

    // 개발용 목업 데이터 (실제 API 연결 전까지 사용)
    return {
      success: true,
      data: [
        { id: '1', plateNumber: `123가 ${lastDigits}` },
        { id: '2', plateNumber: `456나 ${lastDigits}` },
        { id: '3', plateNumber: `789다 ${lastDigits}` },
      ],
      message: '개발용 목업 데이터입니다.',
    };
  }
};

// 결제 요청
export const orderMenu = async (
    plateNum: string,
    password: string,
    cost: number,
    storeId: number = 1
): Promise<PaymentResponse> => {
  try {
    const response = await fetch(`${API_BASE_URL}/api/v1/plate-pays/${plateNum}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        password,
        cost,
        storeId,
      }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.error('결제 API 오류:', error);
    return {
      success: false,
      message: '결제 처리 중 오류가 발생했습니다.',
    };
  }
};

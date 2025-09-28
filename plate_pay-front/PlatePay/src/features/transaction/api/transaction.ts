// src/features/transaction/api/transaction.ts
import { axiosInstance } from '../../../shared/api/axiosInstance';

export type LastWeekOrder = {
  orderHistoryId: number;
  storeName: string;
  cost: number;
  isPaid: boolean;
};

export type LastWeekOrderHistory = {
  inOutHistoryId: number;
  parkingLotUid: number;
  parkingLotName: string;
  address: string;
  plateNum: string;
  bankName: string;
  accountNo: string;
  outTime: number[]; // [Y, M, D, h, m, s, nanos]
  orders: LastWeekOrder[];
  totalCost: number;
};

// ✅ 백엔드 DTO(OrderHistoryResponseDto.PaymentHistoryInfo)와 일치하는 타입 정의
export interface MonthlyHistoryItem {
  inOutHistoryId: number;
  parkingLotUid: number;
  parkingLotName: string;
  address: string;
  plateNum: string;
  bankName: string;
  accountNo: string;
  outTime: number[]; // [Y, M, D, h, m, s] 형식의 배열
  orders: {
    orderHistoryId: number;
    storeName: string;
    cost: number;
    isPaid: boolean;
  }[];
  totalCost: number;
  carModel: string;
}

export const getLastWeekOrderHistories = async (): Promise<
  LastWeekOrderHistory[]
> => {
  const res = await axiosInstance.get<LastWeekOrderHistory[]>(
    '/order-histories/last-week',
  );
  console.log('최근 일주일 거래 내역 응답:', res);
  // 일부 환경에서 인증이 꼬이면 HTML(로그인 페이지)이 돌아오는 케이스 방어
  if (typeof res.data === 'string') {
    throw new Error('인증이 만료되었거나 응답이 올바르지 않습니다.');
  }

  // 백엔드에서 ApiResponse 래핑이 아니라면 그대로 반환
  // 만약 ApiResponse<{ data: ... }> 형태라면 이 부분을 적절히 수정하세요.
  return Array.isArray(res.data) ? res.data : [];
};

/** 월별 거래내역 조회 */
export const getMonthlyOrderHistories = async (
  year: number,
  month: number,
): Promise<Record<string, MonthlyHistoryItem[]>> => {
  try {
    const response = await axiosInstance.get<
      Record<string, MonthlyHistoryItem[]>
    >('/order-histories', {
      params: { year, month },
    });
    console.log(
      `[API RESPONSE /order-histories] for ${year}-${month}:`,
      response,
    );
    
    // ✅ [수정] 서버가 보내준 데이터 객체를 그대로 반환 (배열이 아님)
    // response.data가 객체 형태이므로 isObject와 유사한 체크를 합니다.
    return typeof response.data === 'object' && response.data !== null
      ? response.data
      : {};
  } catch (error) {
    console.error(
      `[API] Failed to fetch monthly history for ${year}-${month}:`,
      error,
    );
    // ✅ [수정] 에러 발생 시 빈 객체를 반환
    return {};
  }
};

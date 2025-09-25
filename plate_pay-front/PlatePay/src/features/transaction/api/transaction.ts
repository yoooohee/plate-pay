// src/features/transaction/api/orderApi.ts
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

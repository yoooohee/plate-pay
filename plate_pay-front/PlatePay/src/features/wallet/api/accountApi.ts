import { axiosInstance } from '../../../shared/api/axiosInstance';
import { Account, ApiResponse } from '../../../types/type';

export const getAccounts = async (): Promise<Account[]> => {
  try {
    const res = await axiosInstance.get<ApiResponse<Account[]>>('/accounts');
    if (res.data.state !== 200 || res.data.result !== 'success') {
      console.error('계좌 목록 조회 API 응답 오류:', res.data); // 서버 응답 로깅
      throw new Error(res.data.message || '계좌 목록 조회 실패');
    }
    console.log('API response data:', res.data);
    return res.data.data;
  } catch (error: any) {
    console.error('계좌 목록 조회 요청 실패! 전체 응답:', error.response);
    throw error;
  }
};

export const registerAccount = async (accountNo: string): Promise<any> => {
  try {
    const res = await axiosInstance.post<ApiResponse<any>>('/accounts/register', {
      accountNo,
    });

    // 서버가 보낸 응답 내용 확인
    if (res.data.state !== 200 || res.data.result !== 'success') {
      console.error('계좌 등록 API 응답 오류:', res.data); // 서버 응답 로깅
      throw new Error(res.data.message || '계좌 등록 실패');
    }
    return res.data.data;
  } catch (error: any) {
    // Axios 요청 자체가 실패한 경우 (네트워크 오류, 4xx/5xx 상태 코드 등)
    console.error('계좌 등록 요청 실패! 전체 응답:', error.response);
    throw error;
  }
};

export const setPrimaryAccount = async (accountId: number): Promise<void> => {
  try {
    const res = await axiosInstance.patch<ApiResponse<null>>(
      `/accounts/${accountId}/primary`,
    );

    if (res.data.state !== 200 || res.data.result !== 'success') {
      throw new Error(res.data.message || '주 계좌 변경 실패');
    }
  } catch (error: any) {
    console.error(
      `주 계좌 변경 실패 (accountId: ${accountId}):`,
      error.response?.data || error.message,
    );
    throw error;
  }
};
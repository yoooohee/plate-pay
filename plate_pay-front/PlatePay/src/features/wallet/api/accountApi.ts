import { axiosInstance } from '../../../shared/api/axiosInstance';
import { Account, ApiResponse } from '../../../types/type';
import { useAuthStore } from '../../../shared/state/authStore';

export const getAccounts = async (): Promise<Account[]> => {
  const res = await axiosInstance.get<ApiResponse<Account[]>>('/accounts');

  if (res.status !== 200) {
    // HTTP 상태로 1차 판단
    throw new Error(`HTTP ${res.status}: ${res.data?.message ?? '요청 실패'}`);
  }
  console.log('계좌 목록 API 응답:', res); // 전체 응답 로깅
  // 서버 스키마 유연 처리
  const { state, result, message, data } = res.data ?? {};
  const okByBody =
    (state === 200 || state === '200' || state === undefined) &&
    (result === 'success' ||
      result === 'SUCCESS' ||
      result === true ||
      result === undefined);

  if (!okByBody) {
    throw new Error(message ?? 'API 응답 포맷이 예상과 다름');
  }

  if (!data) {
    throw new Error('응답에 data 필드가 없습니다');
  }

  return data as Account[];
};

export const registerAccount = async (accountNo: string): Promise<any> => {
  try {
    console.log('계좌 등록 요청, accountNo:', accountNo);
    const res = await axiosInstance.post<ApiResponse<any>>(
      '/accounts/register',
      {
        accountNo,
      },
    );
    console.log('계좌 등록 API 응답:', res);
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

export const verifyAccount = async (accountNo: string, authCode: string,accountName:string): Promise<any> => {
  try {
    console.log('계좌 등록 요청, accountNo:', accountNo ,'autoCode:', authCode,'accountName:', accountName);
    const res = await axiosInstance.post<ApiResponse<any>>(
      '/accounts/verify',
      {
        accountNo,
        authCode,
        accountName
      },
    );
    console.log('1원 인증 API 응답:', res);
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

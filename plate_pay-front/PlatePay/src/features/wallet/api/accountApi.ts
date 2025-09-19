import { axiosInstance } from '../../../shared/api/axiosInstance';
import { Account, ApiResponse } from '../../../types/type';
import { useAuthStore } from '../../../shared/state/authStore';

export const getAccounts = async (): Promise<Account[]> => {
  try {
    const { accessToken } = useAuthStore.getState();
    const headers = accessToken ? { Authorization: `Bearer ${accessToken}` } : undefined;

    const res = await axiosInstance.get<ApiResponse<Account[]>>('/accounts', {
      headers,
      // 4xx도 then으로 들어오게 해서 우리가 직접 판별
      validateStatus: () => true,
    });

    // 디버깅에 도움 (개발 중에만 쓰세요)
    // console.log('[getAccounts] status:', res.status, 'ct:', res.headers?.['content-type']);
    // if (typeof res.data === 'string') console.log('[getAccounts] snippet:', res.data.slice(0, 120));

    // 1) HTML(로그인 페이지) 응답 차단
    const ct = (res.headers as any)?.['content-type'] ?? '';
    if (ct.includes('text/html') || (typeof res.data === 'string' && res.data.includes('<!DOCTYPE html'))) {
      throw new Error('인증이 만료되었거나 로그인 필요합니다. 다시 로그인해주세요.');
    }

    // 2) 인증/권한 오류
    if (res.status === 401 || res.status === 403) {
      throw new Error('로그인이 필요합니다.');
    }

    // 3) HTTP 오류
    if (res.status < 200 || res.status >= 300) {
      throw new Error(`계좌 목록 조회 실패 (HTTP ${res.status})`);
    }

    // 4) 정상 응답 파싱 (result 대소문자 무시)
    const body = res.data as ApiResponse<Account[]> | any;

    // 서버가 배열을 직접 반환할 수도 있음
    if (Array.isArray(body)) return body as Account[];

    // 공통 래퍼 형태
    const ok =
      body?.state === 200 &&
      typeof body?.result === 'string' &&
      body.result.toLowerCase() === 'success';

    if (ok && Array.isArray(body?.data)) {
      return body.data as Account[];
    }

    throw new Error(body?.message || '계좌 목록 조회 실패');
  } catch (error) {
    console.error('Failed to fetch accounts:', error);
    throw error;
  }
};

export const registerAccount = async (accountNo: string): Promise<any> => {
  try {
    const res = await axiosInstance.post<ApiResponse<any>>('/accounts/register', {
      accountNo,
    });
    if (res.data.state !== 200 || res.data.result !== 'success') {
      throw new Error(res.data.message || '계좌 등록 실패');
    }
    return res.data.data;
  } catch (error) {
    console.error('Failed to register account:', error);
    throw error;
  }
};
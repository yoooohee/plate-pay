import { axiosInstance } from '../../../shared/api/axiosInstance';
import { Account, ApiResponse } from '../../../types/type';

export const getAccounts = async (): Promise<Account[]> => {
  try {
    const res = await axiosInstance.get<ApiResponse<Account[]>>('/accounts');
    if (res.data.state !== 200 || res.data.result !== 'success') {
      throw new Error(res.data.message || '계좌 목록 조회 실패');
    }
    console.log('API response data:', res.data);
    return res.data.data;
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
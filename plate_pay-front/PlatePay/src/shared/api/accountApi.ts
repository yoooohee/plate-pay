import { axiosInstance } from './axiosInstance';
import { Account, ApiResponse } from '../../types/type';

export const getAccounts = async (): Promise<Account[]> => {
  try {
    const response = await axiosInstance.get<ApiResponse<Account[]>>('/accounts');
    return response.data.data; // 실제 데이터는 'data' 키 안에 있습니다.
  } catch (error) {
    console.error("Failed to fetch accounts:", error);
    throw error;
  }
};

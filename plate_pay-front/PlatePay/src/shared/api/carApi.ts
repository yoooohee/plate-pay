// getMyCars 함수 아래에 추가
import { VehicleRegistrationRequest, VehicleRegistrationResponse } from '../../types/type';
import axiosInstance from './axiosInstance';


export const startVehicleRegistration = async (
  data: VehicleRegistrationRequest,
): Promise<VehicleRegistrationResponse> => {
  try {
    const response = await axiosInstance.post<VehicleRegistrationResponse>(
      '/cars/car-registration-a/issuance/initial',
      data,
    );
    return response.data;
  } catch (error) {
    console.error('Failed to start vehicle registration:', error);
    throw error;
  }
};

export const confirmVehicleRegistration = async (): Promise<void> => {
  try {
    // Request와 Response body가 없으므로, URL만으로 POST 요청
    await axiosInstance.post('/cars/car-registration-a/issuance/secondary');
  } catch (error) {
    console.error('Failed to confirm vehicle registration:', error);
    throw error;
  }
};
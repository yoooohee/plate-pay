import { axiosInstance } from "./axiosInstance";
import { PendingOrderHistory } from "../../types/type";

export const getPendingOrderHistory = async (plateNum: string): Promise<PendingOrderHistory> => {
  try {
    const response = await axiosInstance.get(`/order-histories/pending?plateNum=${plateNum}`);
    return response.data;
  } catch (error) {
    console.error("Failed to fetch pending order history:", error);
    throw error;
  }
};

export interface Order {
  orderHistoryId: number;
  storeName: string;
  cost: number;
  isPaid: boolean;
}

export interface PendingOrderHistory {
  inOutHistoryId: number;
  parkingLotUid: number;
  parkingLotName: string;
  address: string;
  plateNum: string;
  bankName: string;
  accountNo: string;
  outTime: string | null;
  orders: Order[];
  totalCost: number;
}

export interface ApiResponse<T> {
  state: number;
  result: string;
  message: string;
  data: T;
  error: any[];
}

export interface Account {
  accountId: number;
  bankName: string;
  accountName: string;
  accountNo: string;
  main: boolean;
}
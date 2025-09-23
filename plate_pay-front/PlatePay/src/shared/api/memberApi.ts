import { axiosInstance } from './axiosInstance';
import { MemberInfo } from '../state/authStore';
// authStore에서 상태를 직접 가져오기 위해 import 합니다.
import { useAuthStore } from '../state/authStore';

export interface UpdateMemberData {
  name: string | null;
  nickname: string | null;
  phoneNum: string | null;
  payPwd: string | null;
}

export const getMemberInfo = async (memberUid: number): Promise<MemberInfo> => {
  const response = await axiosInstance.get<MemberInfo>(`/members/${memberUid}`);
  return response.data;
};

export const deleteMember = async (memberUid: number): Promise<void> => {
  await axiosInstance.delete(`/members/${memberUid}`);
};

export const updateMemberInfo = async (
  memberUid: number,
  updateData: Partial<UpdateMemberData>,
): Promise<MemberInfo> => {
  // 서버에 물어보는 대신, 가장 최신 상태를 담고 있는 전역 스토어에서 데이터를 가져옵니다.
  const { memberInfo: latestUserInfo } = useAuthStore.getState();

  if (!latestUserInfo) {
    // 혹시 모를 예외 상황 방지
    throw new Error('User info not found in store. Cannot perform update.');
  }

  // 스토어 데이터에 새로운 변경 사항을 병합합니다.
  const combinedData: MemberInfo = {
    ...latestUserInfo,
    ...updateData,
  };

  // 서버에 보낼 payload를 생성합니다.
  const payload: UpdateMemberData = {
    name: combinedData.name,
    nickname: combinedData.nickname,
    phoneNum: combinedData.phoneNum,
    // 비밀번호는 'updateData'에 있을 때만 보내고, 그렇지 않으면 기존 값을 보내지 않습니다.
    payPwd: 'payPwd' in updateData ? updateData.payPwd : null,
  };
  console.log(`[API CALL] updateMemberInfo with memberUid: ${memberUid}`, payload);

  // 서버에 업데이트를 요청합니다.
  await axiosInstance.put(`/members/${memberUid}`, payload);

  // 서버에 다시 물어보지 않고, 우리가 방금 만든 최신 상태를
  // 즉시 반환하여 호출한 쪽에서 스토어를 업데이트하게 합니다.
  return combinedData;
};

import { create } from 'zustand';
import FCMService from '../../services/FCMService';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface MemberInfo {
  memberUid: number;
  name: string | null;
  nickname: string | null;
  email: string;
  phoneNum: string | null;
  loginType: 'kakao' | 'ssafy';
  isActive: boolean | null;
}

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  memberInfo: MemberInfo | null;
  isLoggedIn: boolean;
  setAuthData: (data: Partial<Omit<AuthState, 'setAuthData' | 'clearAuthData'>>) => void;
  clearAuthData: () => void;
}

export const useAuthStore = create<AuthState>()(set => ({
  accessToken: null,
  refreshToken: null,
  memberInfo: null,
  isLoggedIn: false,

  // 두 함수의 로직을 하나로 올바르게 합친 버전입니다.
  setAuthData: data =>
    set(state => {
      const newState = { ...state, ...data };

      if (data.isLoggedIn !== undefined) {
        // 1. isLoggedIn이 명시적으로 주어지면, 그 값을 최우선으로 사용합니다.
        newState.isLoggedIn = data.isLoggedIn;
      } else if (data.accessToken) {
        // 2. 새로운 accessToken이 들어오면, 로그인 된 것으로 간주합니다.
        newState.isLoggedIn = true;
      } else if (data.accessToken === null) {
        // 3. accessToken이 null로 설정되면, 로그아웃 된 것으로 간주합니다.
        newState.isLoggedIn = false;
      }

      // FCM 토큰 전송 로직: accessToken과 memberInfo가 있으면 로그인/회원가입 상태에 관계없이 전송
      if (newState.accessToken && newState.memberInfo) {
        console.log('🔥 AUTH: ===============================');
        console.log('🔥 AUTH: Auth data updated! Starting FCM token process...');
        console.log('🔥 AUTH: Member info:', JSON.stringify(newState.memberInfo, null, 2));
        console.log('🔥 AUTH: Is logged in:', newState.isLoggedIn);

        FCMService.getCurrentToken()
          .then(async (token) => {
            if (token) {
              console.log('🔥 AUTH: FCM token obtained, sending to server...');
              const result = await FCMService.sendTokenToServer(token);
              if (result.success) {
                console.log('🔥 AUTH: ✅ FCM token registration completed successfully!');
              } else {
                console.log('🔥 AUTH: ❌ FCM token registration failed:', result.error);
              }
            } else {
              console.log('🔥 AUTH: ⚠️ No FCM token available to send');
            }
          })
          .catch(error => {
            console.log('🔥 AUTH: ❌ Failed to get FCM token after login:', error);
          })
          .finally(() => {
            console.log('🔥 AUTH: ===============================');
          });
      }
      // 4. 위 모든 경우에 해당하지 않으면 (예: memberInfo만 업데이트),
      //    isLoggedIn 상태를 변경하지 않고 기존 상태를 유지합니다.

      return newState;
    }),

  clearAuthData: () =>
    set({
      accessToken: null,
      refreshToken: null,
      memberInfo: null,
      isLoggedIn: false,
    }),
}));
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

// 백엔드에서 받는 사용자 정보에 대한 타입 정의
interface MemberInfo {
  memberUid: number;
  name: string;
  nickname: string | null;
  email: string;
  phoneNum: string;
  loginType: 'kakao' | 'ssafy';
  isActive: boolean | null;
}

// 저장소에서 관리할 전체 상태에 대한 타입 정의
interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  memberInfo: MemberInfo | null;
  isLoggedIn: boolean;
  setAuthData: (data: { accessToken: string; refreshToken: string; memberInfo: MemberInfo }) => void;
  clearAuthData: () => void;
}

// Zustand를 사용하여 상태 저장소 생성
export const useAuthStore = create<AuthState>()(
  // persist 미들웨어를 사용하여 AsyncStorage에 상태를 자동으로 저장
  persist(
    (set) => ({
      // 초기 상태 값
      accessToken: null,
      refreshToken: null,
      memberInfo: null,
      isLoggedIn: false,
      // 로그인 성공 시 데이터를 저장하는 함수
      setAuthData: (data) => set({
        accessToken: data.accessToken,
        refreshToken: data.refreshToken,
        memberInfo: data.memberInfo,
        isLoggedIn: true,
      }),
      // 로그아웃 시 데이터를 초기화하는 함수
      clearAuthData: () => set({
        accessToken: null,
        refreshToken: null,
        memberInfo: null,
        isLoggedIn: false,
      }),
    }),
    {
      name: 'auth-storage', // AsyncStorage에 저장될 키 이름
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import {
  createNativeStackNavigator,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';

import LoginScreen from '../../features/auth/screens/LoginScreen';
import SignupScreen from '../../features/auth/screens/SignupScreen';
import PinSetupScreen from '../../features/auth/screens/PinSetupScreen';
import BottomTabNavigator from './BottomTabNavigator';

// 네비게이터가 관리할 화면들의 목록과 필요한 파라미터 타입을 정의합니다.
export type RootStackParamList = {
  Login: undefined; // Login 화면은 파라미터가 필요 없습니다.
  Signup: { authType: 'kakao' | 'ssafy' }; // Signup 화면은 authType 파라미터가 필요합니다.
  PinSetup: undefined;
  MainApp: undefined; // 메인 앱(하단 탭) 화면 추가
};

const Stack = createNativeStackNavigator<RootStackParamList>();

// App 전체의 화면 흐름을 정의하는 네비게이터 컴포넌트입니다.
export default function RootNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        <Stack.Screen name="Login" component={LoginScreen} />
        <Stack.Screen name="Signup" component={SignupScreen} />
        <Stack.Screen name="PinSetup" component={PinSetupScreen} />
        <Stack.Screen name="MainApp" component={BottomTabNavigator} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}

// 다른 화면에서 navigation, route prop의 타입을 쉽게 사용하기 위해 export 합니다.
export type ScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';

import HomeScreen from '../../features/home/screens/HomeScreen';
import WalletScreen from '../../features/wallet/screens/WalletScreen';
import CustomTabBar from './CustomTabBar';

// TODO: 나머지 3개 탭에 대한 실제 스크린 컴포넌트로 교체해야 합니다.
const PlaceholderScreen = () => null;

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      // tabBar prop에 우리가 만든 CustomTabBar를 전달합니다.
      tabBar={props => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="홈" component={HomeScreen} />
      <Tab.Screen name="제휴" component={PlaceholderScreen} />
      <Tab.Screen name="거래내역" component={PlaceholderScreen} />
      <Tab.Screen name="차량" component={PlaceholderScreen} />
      <Tab.Screen name="지갑" component={WalletScreen} />
      <Tab.Screen
        name="Partnership"
        component={PartnershipScreen}
        options={{ tabBarLabel: '제휴' }}
      />
    </Tab.Navigator>
  );
}

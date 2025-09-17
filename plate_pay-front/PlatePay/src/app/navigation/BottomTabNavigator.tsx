import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import Icon from 'react-native-vector-icons/Ionicons';

import HomeScreen from '../../features/home/screens/HomeScreen';
import WalletScreen from '../../features/wallet/screens/WalletScreen';

// TODO: 나머지 3개 탭에 대한 실제 스크린 컴포넌트로 교체해야 합니다.
const PlaceholderScreen = () => null; 

const Tab = createBottomTabNavigator();

export default function BottomTabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === '홈') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === '제휴') {
            iconName = focused ? 'business' : 'business-outline';
          } else if (route.name === '거래내역') {
            iconName = focused ? 'swap-vertical' : 'swap-vertical-outline';
          } else if (route.name === '차량') {
            iconName = focused ? 'car-sport' : 'car-sport-outline';
          } else if (route.name === '지갑') {
            iconName = focused ? 'wallet' : 'wallet-outline';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="홈" component={HomeScreen} />
      <Tab.Screen name="제휴" component={PlaceholderScreen} />
      <Tab.Screen name="거래내역" component={PlaceholderScreen} />
      <Tab.Screen name="차량" component={PlaceholderScreen} />
      <Tab.Screen name="지갑" component={WalletScreen} />
    </Tab.Navigator>
  );
}

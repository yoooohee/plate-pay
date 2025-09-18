import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Pressable,
  StyleSheet,
  Animated,
  Dimensions,
  LayoutChangeEvent,
  Text,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import LinearGradient from 'react-native-linear-gradient';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';

const { width } = Dimensions.get('window');

type Layout = { x: number; width: number };

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  const [layouts, setLayouts] = useState<Layout[]>([]);
  const translateX = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (layouts.length === state.routes.length) {
      const activeLayout = layouts[state.index];
      Animated.spring(translateX, {
        toValue: activeLayout.x,
        stiffness: 120,
        damping: 15,
        mass: 1,
        useNativeDriver: true,
      }).start();
    }
  }, [state.index, layouts, translateX]);

  const handleLayout = (event: LayoutChangeEvent, index: number) => {
    const { x, width } = event.nativeEvent.layout;
    setLayouts(prev => {
      const newLayouts = [...prev];
      newLayouts[index] = { x, width };
      return newLayouts;
    });
  };

  const getIconName = (routeName: string): string => {
    const icons = {
      홈: 'home',
      제휴: 'handshake',
      거래내역: 'exchange-alt',
      차량: 'car',
      지갑: 'wallet',
    };
    return icons[routeName] || 'question-circle';
  };

  return (
    <View style={styles.container}>
      <View style={styles.tabsContainer}>
        {/* 활성 탭을 따라 움직이는 인디케이터 */}
        {layouts.length === state.routes.length && (
          <Animated.View
            style={[
              styles.indicator,
              { width: layouts[state.index]?.width, transform: [{ translateX }] },
            ]}
          >
            {/* 파란색 빛 효과 (그라데이션) */}
            <LinearGradient
              colors={['rgba(49, 130, 247, 0.4)', 'rgba(49, 130, 247, 0)']}
              style={styles.gradient}
            />
            {/* 활성 탭 상단의 파란색 바 */}
            <View style={styles.topBar} />
          </Animated.View>
        )}

        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const color = isFocused ? '#3182F7' : '#AEAEB2';

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <Pressable
              key={route.key}
              onPress={onPress}
              onLayout={e => handleLayout(e, index)}
              style={styles.tab}
            >
              <Icon name={getIconName(route.name)} size={24} color={color} />
              <Text style={[styles.label, { color }]}>{route.name}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 25,
    left: width * 0.05,
    width: width * 0.9,
    height: 65,
    borderRadius: 32.5,
    backgroundColor: '#FFFFFF', // 흰색 배경
    elevation: 10,
    shadowColor: 'rgba(0, 0, 0, 0.1)', // 부드러운 그림자
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 1,
    shadowRadius: 25,
  },
  tabsContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  indicator: {
    position: 'absolute',
    height: '100%',
    alignItems: 'center',
  },
  topBar: {
    position: 'absolute',
    top: 0,
    height: '12%',
    width: '100%',
    backgroundColor: '#3182F7', // 파란색 상단 바
  },
  gradient: {
    position: 'absolute',
    top: '12%',
    height: '88%',
    width: '100%',
  },
  label: {
    fontSize: 12,
    marginTop: 4,
  },
});
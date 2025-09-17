import React from 'react';
import { View, Pressable, StyleSheet, Dimensions, Text } from 'react-native';
// Icon import를 FontAwesome5로 변경합니다.
import Icon from 'react-native-vector-icons/FontAwesome5';
import { BottomTabBarProps } from '@react-navigation/bottom-tabs';

const { width } = Dimensions.get('window');

export default function CustomTabBar({ state, descriptors, navigation }: BottomTabBarProps) {
  // FontAwesome5 아이콘 이름으로 교체합니다.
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
      {/* Tab Buttons */}
      <View style={styles.tabsContainer}>
        {state.routes.map((route, index) => {
          const { options } = descriptors[route.key];
          const isFocused = state.index === index;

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
            <Pressable key={route.key} onPress={onPress} style={styles.tab}>
              <View style={isFocused ? styles.focusedIconContainer : null}>
                <Icon
                  name={getIconName(route.name, isFocused)}
                  size={24}
                  color={isFocused ? '#3182F7' : '#8E8E93'}
                />
              </View>
              <Text style={styles.label}>{route.name}</Text>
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
    backgroundColor: '#FFFFFF',
    elevation: 10,
    shadowColor: '#171717',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 5,
  },
  tabsContainer: {
    flex: 1,
    flexDirection: 'row',
  },
  tab: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  focusedIconContainer: {
    shadowColor: '#3182F7',
    shadowOffset: {
      width: 0,
      height: 3,
    },
    shadowOpacity: 0.5,
    shadowRadius: 4,
    elevation: 8, // for android shadow
  },
  label: {
    color: '#8E8E93',
    fontSize: 12,
    marginTop: 4,
  },
});
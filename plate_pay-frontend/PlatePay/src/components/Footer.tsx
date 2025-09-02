import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface FooterProps {
  currentRoute: string;
  onNavigate: (route: string) => void;
}

const Footer: React.FC<FooterProps> = ({currentRoute, onNavigate}) => {
  const menuItems = [
    {key: 'Home', label: '홈', icon: 'home'},
    {key: 'Payment', label: '결제', icon: 'payment'},
    {key: 'Profile', label: '내 정보', icon: 'person'},
  ];

  return (
    <View style={styles.container}>
      {menuItems.map(item => (
        <TouchableOpacity
          key={item.key}
          style={styles.menuItem}
          onPress={() => onNavigate(item.key)}>
          <Icon
            name={item.icon}
            size={24}
            color={currentRoute === item.key ? '#2196F3' : '#666'}
          />
          <Text
            style={[
              styles.menuText,
              {color: currentRoute === item.key ? '#2196F3' : '#666'},
            ]}>
            {item.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 80,
    backgroundColor: 'white',
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    paddingBottom: 20,
  },
  menuItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
  },
  menuText: {
    fontSize: 12,
    marginTop: 4,
    fontWeight: '500',
  },
});

export default Footer;
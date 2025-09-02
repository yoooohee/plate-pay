import React from 'react';
import {View, Text, StyleSheet, TouchableOpacity} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface HeaderProps {
  isLoggedIn: boolean;
  plateNumber?: string;
  onLoginPress: () => void;
  onLogoutPress: () => void;
}

const Header: React.FC<HeaderProps> = ({
  isLoggedIn,
  plateNumber,
  onLoginPress,
  onLogoutPress,
}) => {
  return (
    <View style={styles.container}>
      <View style={styles.leftSection}>
        <Text style={styles.title}>🚗 PlatePay</Text>
      </View>
      
      <View style={styles.rightSection}>
        {isLoggedIn ? (
          <View style={styles.loginInfo}>
            <Text style={styles.plateNumber}>{plateNumber || '12가3456'}</Text>
            <TouchableOpacity onPress={onLogoutPress} style={styles.logoutButton}>
              <Icon name="logout" size={20} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : (
          <TouchableOpacity onPress={onLoginPress} style={styles.loginButton}>
            <Text style={styles.loginText}>로그인 해 주세요</Text>
            <Icon name="login" size={18} color="#2196F3" />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    height: 60,
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingTop: 20,
  },
  leftSection: {
    flex: 1,
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
  },
  rightSection: {
    alignItems: 'flex-end',
  },
  loginInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  plateNumber: {
    fontSize: 16,
    fontWeight: 'bold',
    color: 'white',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
  },
  logoutButton: {
    padding: 4,
  },
  loginButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    gap: 4,
  },
  loginText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
});

export default Header;
import React from 'react';
import {View, StyleSheet, SafeAreaView} from 'react-native';
import Header from './Header';
import Footer from './Footer';
import {useAuth} from '../context/AuthContext';

interface LayoutProps {
  children: React.ReactNode;
  currentRoute: string;
  onNavigate: (route: string) => void;
  onLoginPress: () => void;
}

const Layout: React.FC<LayoutProps> = ({
  children,
  currentRoute,
  onNavigate,
  onLoginPress,
}) => {
  const {isLoggedIn, plateNumber, logout} = useAuth();

  return (
    <SafeAreaView style={styles.container}>
      <Header
        isLoggedIn={isLoggedIn}
        plateNumber={plateNumber || undefined}
        onLoginPress={onLoginPress}
        onLogoutPress={logout}
      />
      <View style={styles.content}>{children}</View>
      <Footer currentRoute={currentRoute} onNavigate={onNavigate} />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
  },
});

export default Layout;
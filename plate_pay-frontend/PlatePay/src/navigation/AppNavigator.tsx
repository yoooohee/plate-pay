import React, {useState} from 'react';
import {NavigationContainer} from '@react-navigation/native';
import {createStackNavigator} from '@react-navigation/stack';
import {Alert, StyleSheet} from 'react-native';
import Layout from '../components/Layout';
import HomeScreen from '../screens/HomeScreen';
import PaymentScreen from '../screens/PaymentScreen';
import ProfileScreen from '../screens/ProfileScreen';
import LoginSelectionScreen from '../screens/LoginSelectionScreen';
import SSAFYLoginScreen from '../screens/SSAFYLoginScreen';
import KakaoLoginScreen from '../screens/KakaoLoginScreen';
import SplashScreen from '../screens/SplashScreen';
import {AuthProvider, useAuth} from '../context/AuthContext';

const Stack = createStackNavigator();

const MainContent = () => {
  const [currentRoute, setCurrentRoute] = useState('Home');
  const [loginRoute, setLoginRoute] = useState<'main' | 'ssafy' | 'kakao'>('main');
  const [showLogin, setShowLogin] = useState(false);
  const [showSplash, setShowSplash] = useState(true);

  const handleNavigate = (route: string) => {
    setCurrentRoute(route);
  };

  const handleLoginPress = () => {
    setShowLogin(true);
    setLoginRoute('main');
  };

  const handleLoginSuccess = () => {
    setShowLogin(false);
    setLoginRoute('main');
  };

  const handleCloseLogin = () => {
    setShowLogin(false);
    setLoginRoute('main');
  };

  const handleNavigateToSSAFY = () => {
    setLoginRoute('ssafy');
  };

  const handleNavigateToKakao = () => {
    setLoginRoute('kakao');
  };

  const handleBackToMain = () => {
    setLoginRoute('main');
  };

  const handleSplashFinish = () => {
    setShowSplash(false);
  };

  const renderLoginScreen = () => {
    switch (loginRoute) {
      case 'ssafy':
        return (
          <SSAFYLoginScreen
            onLoginSuccess={handleLoginSuccess}
            onBack={handleBackToMain}
          />
        );
      case 'kakao':
        return (
          <KakaoLoginScreen
            onLoginSuccess={handleLoginSuccess}
            onBack={handleBackToMain}
          />
        );
      default:
        return (
          <LoginSelectionScreen
            onNavigateToSSAFY={handleNavigateToSSAFY}
            onNavigateToKakao={handleNavigateToKakao}
            onBack={handleCloseLogin}
          />
        );
    }
  };

  const renderScreen = () => {
    if (showLogin) {
      return renderLoginScreen();
    }

    switch (currentRoute) {
      case 'Home':
        return <HomeScreen />;
      case 'Payment':
        return <PaymentScreen />;
      case 'Profile':
        return <ProfileScreen />;
      default:
        return <HomeScreen />;
    }
  };

  if (showSplash) {
    return <SplashScreen onFinish={handleSplashFinish} />;
  }

  if (showLogin) {
    return renderLoginScreen();
  }

  return (
    <Layout
      currentRoute={currentRoute}
      onNavigate={handleNavigate}
      onLoginPress={handleLoginPress}>
      {renderScreen()}
    </Layout>
  );
};

const AppNavigator = () => {
  return (
    <AuthProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{headerShown: false}}>
          <Stack.Screen name="Main" component={MainContent} />
        </Stack.Navigator>
      </NavigationContainer>
    </AuthProvider>
  );
};

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
  },
});

export default AppNavigator;
import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  Image,
  SafeAreaView,
  StatusBar,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { ScreenProps } from '../../../app/navigation/RootNavigator';

const KakaoIcon = () => (
  <Svg width="24" height="24" viewBox="0 0 38 38">
    <Path
      fill="#000000"
      d="M19 3c-8.837 0-16 5.894-16 13.125 0 4.963 3.58 9.281 8.531 11.547l-1.422 5.172c-.125.438.313.828.719.594l6.172-3.469c.656.078 1.328.125 2 .125 8.837 0 16-5.894 16-13.125S27.837 3 19 3z"
    />
  </Svg>
);

const ssafyLogo = require('../../../assets/images/ssafy_logo.png');

// SSAFY 로고 이미지를 사용하도록 수정
const SsafyIcon = () => <Image source={ssafyLogo} style={styles.ssafyIcon} />;

export default function LoginScreen({ navigation }: ScreenProps<'Login'>) {
  const handleKakaoLogin = () => {
    console.log('Kakao Login Pressed');
    // 'Signup' 화면으로 이동하며 'kakao' 파라미터를 전달합니다.
    navigation.navigate('Signup', { authType: 'kakao' });
  };

  const handleSsafyLogin = () => {
    console.log('SSAFY Login Pressed');
    // 'Signup' 화면으로 이동하며 'ssafy' 파라미터를 전달합니다.
    navigation.navigate('Signup', { authType: 'ssafy' });
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.logoContainer}>
        {/* <Image source={logo} style={styles.logo} /> */}
        <Text style={styles.logoText}>PlatePay</Text>
      </View>
      <View style={styles.buttonContainer}>
        <Pressable
          style={[styles.button, styles.kakaoButton]}
          onPress={handleKakaoLogin}
        >
          <KakaoIcon />
          <Text style={[styles.buttonText, styles.kakaoButtonText]}>
            카카오 로그인
          </Text>
        </Pressable>
        <Pressable
          style={[styles.button, styles.ssafyButton]}
          onPress={handleSsafyLogin}
        >
          <SsafyIcon />
          <Text style={[styles.buttonText, styles.ssafyButtonText]}>
            SSAFY 로그인
          </Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#7AC8FF', // Gradient의 밝은 부분으로 우선 적용
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logo: {
    width: 150,
    height: 150,
    resizeMode: 'contain',
  },
  logoText: {
    fontSize: 48,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 16,
  },
  buttonContainer: {
    width: '100%',
    paddingHorizontal: 32,
    paddingBottom: 48,
  },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 56,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  kakaoButton: {
    backgroundColor: '#FEE500',
  },
  ssafyButton: {
    backgroundColor: '#009DFF',
  },
  buttonText: {
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 12,
  },
  kakaoButtonText: {
    color: '#000000',
  },
  ssafyButtonText: {
    color: '#FFFFFF',
    marginLeft: 8, // SSAFY 버튼만 간격을 약간 좁게 조정
  },
  ssafyIcon: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
    borderRadius: 3,
  },
});

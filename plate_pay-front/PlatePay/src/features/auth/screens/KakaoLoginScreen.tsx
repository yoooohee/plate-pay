import React, { useRef } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { ScreenProps } from '../../../app/navigation/RootNavigator';
import { useAuthStore } from '../../../shared/state/authStore';
import { OAUTH_BASE_URL } from '../../../shared/api/api';
import { SafeAreaView } from 'react-native-safe-area-context';

const KakaoLoginScreen = ({ navigation }: ScreenProps<'KakaoLogin'>) => {
  const { setAuthData } = useAuthStore();
  const webViewRef = useRef(null);
  const kakaoLoginUrl = `${OAUTH_BASE_URL}/oauth2/authorization/kakao`;

  const handleMessage = (event: any) => {
    try {
      const response = JSON.parse(event.nativeEvent.data);
      if (response.success && response.data.accessToken) {
        setAuthData({
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken,
          memberInfo: response.data.memberInfo,
        });
        // PinSetup으로 이동 (나중에 구현 필요)
        navigation.replace('MainApp');
      } else {
        console.error('Kakao Login Failed:', response.message);
        navigation.goBack();
      }
    } catch (error) {
      console.error('Failed to parse message from WebView', error);
      navigation.goBack();
    }
  };

  const handleNavigationStateChange = (navState: any) => {
    const isSuccessUrl = navState.url.includes('/login/success');
    if (isSuccessUrl && webViewRef.current) {
      const script = `
        (function() {
          const pre = document.querySelector('pre');
          if (pre) {
            window.ReactNativeWebView.postMessage(pre.textContent);
          } else {
            window.ReactNativeWebView.postMessage(document.body.innerText);
          }
          return true;
        })();
      `;
      webViewRef.current.injectJavaScript(script);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ uri: kakaoLoginUrl }}
        onMessage={handleMessage}
        onNavigationStateChange={handleNavigationStateChange}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
  },
});

export default KakaoLoginScreen;

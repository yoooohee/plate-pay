import React, { useRef } from 'react';
import { SafeAreaView, StyleSheet, View, ActivityIndicator } from 'react-native';
import { WebView } from 'react-native-webview';
import { ScreenProps } from '../../../app/navigation/RootNavigator';
import { useAuthStore } from '../../../shared/state/authStore';
import { OAUTH_BASE_URL } from '../../../shared/api/api';

const SsafyLoginScreen = ({ navigation }: ScreenProps<'SsafyLogin'>) => {
  const { setAuthData } = useAuthStore();
  const webViewRef = useRef(null);
  const ssafyLoginUrl = `${OAUTH_BASE_URL}/oauth2/authorization/ssafy`;

  const handleMessage = (event: any) => {
    try {
      const response = JSON.parse(event.nativeEvent.data);
      if (response.success && response.data.accessToken) {
        setAuthData({
          accessToken: response.data.accessToken,
          refreshToken: response.data.refreshToken,
          memberInfo: response.data.memberInfo,
        });
        navigation.replace('PinSetup'); // PinSetup 화면으로 이동
      } else {
        console.error('SSAFY Login Failed:', response.message);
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

  // 페이지가 로드되기 전에 모바일 뷰포트를 설정하는 스크립트
  const injectedJavaScriptBeforeContentLoaded = `
    const meta = document.createElement('meta');
    meta.setAttribute('content', 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no');
    meta.setAttribute('name', 'viewport');
    document.getElementsByTagName('head')[0].appendChild(meta);
    true;
  `;

  return (
    <SafeAreaView style={styles.container}>
      <WebView
        ref={webViewRef}
        source={{ uri: ssafyLoginUrl }}
        onMessage={handleMessage}
        onNavigationStateChange={handleNavigationStateChange}
        startInLoadingState={true}
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
          </View>
        )}
        // 뷰포트 스크립트 주입
        injectedJavaScriptBeforeContentLoaded={injectedJavaScriptBeforeContentLoaded}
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

export default SsafyLoginScreen;

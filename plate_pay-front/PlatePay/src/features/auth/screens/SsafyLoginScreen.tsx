// SsafyLoginScreen.tsx
import React, { useRef, useState } from 'react';
import { StyleSheet, View, ActivityIndicator } from 'react-native';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { AuthScreenProps } from '../navigation/AuthNavigator';
import { useAuthStore } from '../../../shared/state/authStore';
import { OAUTH_BASE_URL } from '../../../shared/api/api';
import { SafeAreaView } from 'react-native-safe-area-context';

const MOBILE_UA =
  'Mozilla/5.0 (Linux; Android 13; Pixel 6) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36';

const SsafyLoginScreen = ({ navigation }: AuthScreenProps<'SsafyLogin'>) => {
  const { setAuthData } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const webViewRef = useRef<WebView>(null);

  const ssafyLoginUrl = `${OAUTH_BASE_URL}/oauth2/authorization/ssafy?random=${Math.random()}`;

  const handleMessage = async (event: WebViewMessageEvent) => {
    setIsLoading(true);
    try {
      const response = JSON.parse(event.nativeEvent.data);
      if (response.success === true && response.data.accessToken) {
        if (response.data.statusCode === 201) {
          setAuthData({
            accessToken: response.data.accessToken,
            refreshToken: response.data.refreshToken,
            memberInfo: response.data.memberInfo,
            isLoggedIn: false,
          });
          navigation.replace('SsafySignup', { memberInfo: response.data.memberInfo });
        } else {
          setAuthData({
            accessToken: response.data.accessToken,
            refreshToken: response.data.refreshToken,
            memberInfo: response.data.memberInfo,
            isLoggedIn: true,
          });
        }
      } else {
        setIsLoading(false);
      }
    } catch {
      setIsLoading(false);
    }
  };

  // 1) 뷰포트 + 기본 반응형 CSS 주입 (로드 전에)
  const injectedJavaScriptBeforeContentLoaded = `
    (function() {
      try {
        // 기존 viewport 제거 후 재설정
        var metas = document.querySelectorAll('meta[name="viewport"]');
        metas.forEach(m => m.parentNode && m.parentNode.removeChild(m));
        var meta = document.createElement('meta');
        meta.setAttribute('name', 'viewport');
        meta.setAttribute('content', 'width=device-width, initial-scale=1.0, viewport-fit=cover');
        document.head.appendChild(meta);

        // 기본 반응형 스타일 (클래스 몰라도 적용되게 범용 셀렉터)
        var style = document.createElement('style');
        style.innerHTML = \`
          html, body { width:100% !important; max-width:100% !important; overflow-x:hidden !important; }
          * { box-sizing:border-box; }
          img, canvas, iframe, video { max-width:100% !important; height:auto !important; }
          table { width:100% !important; max-width:100% !important; border-collapse:collapse; display:block; overflow-x:auto; }
          pre, code { white-space:pre-wrap !important; word-break:break-word !important; }
          input, select, textarea, button { max-width:100% !important; }
          /* 양옆 여백/폰트 크기 살짝 손봄 */
          body { padding: 8px !important; font-size: 16px; line-height: 1.4; }
          /* 로그인 폼류 추정 요소들을 세로 정렬 */
          form, .form, .login, .content, .container, .wrap, .layout {
            width:100% !important; max-width: 640px !important; margin: 0 auto !important;
          }
          label { display:block; margin: 10px 0 6px; }
          input[type="text"], input[type="email"], input[type="password"], .input, textarea, select {
            width:100% !important; padding: 12px; border: 1px solid #ddd; border-radius: 8px;
          }
          button, .btn {
            width:100% !important; padding: 14px; border-radius: 10px;
          }
          /* 로고 이미지가 너무 크면 줄임 */
          header img, .logo img, img[alt*="SAMSUNG"], img[alt*="SSAFY"] { max-width: 220px !important; height:auto !important; }
        \`;
        document.head.appendChild(style);
      } catch(e) {}
      true;
    })();
  `;

  // 2) 로드 후: 고정폭 요소를 강제로 반응형으로 보정 + JSON 응답 감지
  const injectedAfterLoad = `
    (function() {
      try {
        var deviceWidth = Math.max(360, Math.min(window.innerWidth || 360, 1080));

        // 폭이 장치보다 큰 요소를 100%로 교정
        function normalizeWidths() {
          var all = document.querySelectorAll('body *');
          for (var i = 0; i < all.length; i++) {
            var el = all[i];
            // 스크롤 컨테이너 제외
            if (el.tagName === 'HTML' || el.tagName === 'BODY') continue;
            var rect = el.getBoundingClientRect();
            if (rect.width > deviceWidth) {
              el.style.maxWidth = '100%';
              el.style.width = '100%';
              el.style.overflowX = 'auto';
            }
          }
        }

        // 테이블/코드블럭 보호
        function wrapWideBlocks() {
          var blocks = document.querySelectorAll('table, pre, code');
          blocks.forEach(function(el){
            var rect = el.getBoundingClientRect();
            if (rect.width > deviceWidth) {
              el.style.display = 'block';
              el.style.overflowX = 'auto';
              el.style.width = '100%';
              el.style.maxWidth = '100%';
            }
          });
        }

        // 초기 1회 적용
        normalizeWidths();
        wrapWideBlocks();

        // 동적으로 변하는 레이아웃 대응 (SPA/리다이렉트/탭 이동)
        var ro = new (window.ResizeObserver || function(cb){ return { observe: function(){}, disconnect:function(){} }; })(function(){ 
          normalizeWidths(); wrapWideBlocks();
        });
        ro.observe(document.documentElement);

        // DOM 변경에도 재적용
        var mo = new MutationObserver(function() {
          normalizeWidths(); wrapWideBlocks();
        });
        mo.observe(document.documentElement, { childList:true, subtree:true, attributes:true });

        // 혹시나 남는 가로 스크롤이 있으면 최후의 수단으로 스케일링
        setTimeout(function(){
          var contentWidth = Math.max(document.documentElement.scrollWidth, document.body ? document.body.scrollWidth : 0);
          if (contentWidth > deviceWidth * 1.02) { // 살짝 여유
            var scale = deviceWidth / contentWidth;
            var meta = document.querySelector('meta[name="viewport"]') || (function(){
              var m = document.createElement('meta');
              m.setAttribute('name', 'viewport');
              document.head.appendChild(m);
              return m;
            })();
            meta.setAttribute('content', 'width=' + contentWidth + ', initial-scale=' + scale + ', minimum-scale=' + scale + ', maximum-scale=' + Math.max(1, scale) + ', viewport-fit=cover');
          }
        }, 150);

        // ====== 로그인 성공 JSON 응답 감지 ======
        try {
          const pre = document.querySelector('pre');
          const content = pre ? pre.textContent : document.body.innerText;
          JSON.parse(content);
          document.body.style.display = 'none';
          window.ReactNativeWebView.postMessage(content);
        } catch (_) {}
      } catch (e) {}
      true;
    })();
  `;

  return (
    <SafeAreaView style={styles.container}>
      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
        </View>
      )}
      <WebView
        ref={webViewRef}
        source={{ uri: ssafyLoginUrl }}
        userAgent={MOBILE_UA}
        javaScriptEnabled
        domStorageEnabled
        setSupportMultipleWindows={false}
        incognito
        cacheEnabled={false}
        sharedCookiesEnabled={false}
        injectedJavaScriptBeforeContentLoaded={injectedJavaScriptBeforeContentLoaded}
        injectedJavaScript={injectedAfterLoad}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#007AFF" />
          </View>
        )}
        onMessage={handleMessage}
        onError={(e) => console.error('WebView 에러:', e.nativeEvent)}
        textZoom={100}
        setBuiltInZoomControls={true}     // (선택) 핀치줌 허용
        setDisplayZoomControls={false}    // 확대/축소 버튼 숨김
        overScrollMode="never"
        {...({} as any)}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  loadingContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.8)',
  },
});

export default SsafyLoginScreen;

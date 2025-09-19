// components/MapViewKakao.tsx
import React, { useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';
import type { Partner } from '../data/partners';

type Props = {
  jsKey: string;
  partners: Partner[];
  style?: ViewStyle;
  onReady?: () => void;
  onMarkerClick?: (id: string) => void;
  onLocateOk?: (coords: { latitude: number; longitude: number }) => void;
  onLocateError?: (reason: string | number) => void;

  /** ✅ ready 시 자동으로 내 위치로 이동: 'if-granted' | 'always' | false */
  autoLocateOnReady?: 'if-granted' | 'always' | false;
  /** ✅ 네이티브 권한이 이미 허용된 상태인지(선택) */
  hasNativeLocationPermission?: boolean;
};

export type MapViewKakaoHandle = {
  locateMe: () => void;
  setCenter: (lat: number, lng: number, level?: number) => void;
};

const makeHtml = (JS_KEY: string, partners: Partner[]) => `
<!doctype html><html lang="ko"><head>
<meta charset="utf-8"/><meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"/>
<style>html,body,#map{height:100%;margin:0;padding:0}</style>
</head><body><div id="map"></div>
<script src="https://dapi.kakao.com/v2/maps/sdk.js?appkey=${JS_KEY}&autoload=false"></script>
<script>
  const partners = ${JSON.stringify(partners)};
  let map, myMarker;

  kakao.maps.load(function() {
    map = new kakao.maps.Map(document.getElementById('map'), {
      center: new kakao.maps.LatLng(37.4979,127.0276), level: 6
    });

    const zoomControl = new kakao.maps.ZoomControl();
    map.addControl(zoomControl, kakao.maps.ControlPosition.CENTERRIGHT);

    partners.forEach(p=>{
      const m = new kakao.maps.Marker({ position: new kakao.maps.LatLng(p.lat,p.lng), clickable:true });
      m.setMap(map);
      const info = new kakao.maps.InfoWindow({ content:'<div style="padding:6px 8px;font-size:13px;">'+p.name+'</div>' });
      kakao.maps.event.addListener(m,'click',function(){
        info.open(map,m); postMsg({ type:'markerClick', id:p.id });
      });
    });

    window.setCenter = function(lat, lng, level){
      const ll = new kakao.maps.LatLng(lat, lng);
      map.setCenter(ll); map.setLevel(level ?? 3, { animate:{ duration:200 }});
    };

    window.locateMe = function(){
      if (!navigator.geolocation) { postMsg({ type:'locError', reason:'no_geolocation' }); return; }
      navigator.geolocation.getCurrentPosition(
        pos => {
          const { latitude, longitude } = pos.coords;
          const ll = new kakao.maps.LatLng(latitude, longitude);
          if (!myMarker) { myMarker = new kakao.maps.Marker({ position: ll }); myMarker.setMap(map); }
          else { myMarker.setPosition(ll); }
          map.setCenter(ll); map.setLevel(3,{ animate:{ duration:200 }});
          postMsg({ type:'locOk', coords:{ latitude, longitude } });
        },
        err => { postMsg({ type:'locError', reason: err.code || 'denied' }); },
        { enableHighAccuracy:true, timeout:8000, maximumAge:0 }
      );
    };

    postMsg({ type:'ready' });
  });

  function postMsg(payload){
    if (window.ReactNativeWebView) {
      window.ReactNativeWebView.postMessage(JSON.stringify(payload));
    }
  }
</script></body></html>
`;

const MapViewKakao = React.forwardRef<MapViewKakaoHandle, Props>(({
  jsKey,
  partners,
  style,
  onReady,
  onMarkerClick,
  onLocateOk,
  onLocateError,
  autoLocateOnReady = 'if-granted',
  hasNativeLocationPermission,
}, ref) => {
  const webRef = useRef<WebView>(null);
  const html = useMemo(() => makeHtml(jsKey, partners), [jsKey, partners]);

  // ✅ ready에서 중복 호출 방지
  const didAutoLocateRef = useRef(false);

  useImperativeHandle(ref, () => ({
    locateMe: () => webRef.current?.injectJavaScript('window.locateMe && window.locateMe(); true;'),
    setCenter: (lat: number, lng: number, level?: number) =>
      webRef.current?.injectJavaScript(`window.setCenter && window.setCenter(${lat}, ${lng}, ${level ?? 3}); true;`),
  }), []);

  return (
    <WebView
      ref={webRef}
      originWhitelist={['*']}
      source={{ html }}
      javaScriptEnabled
      domStorageEnabled
      geolocationEnabled
      // ⚠️ 필요시 안드로이드에서 WebView 권한 팝업 자동 수락:
      // onGeolocationPermissionsShowPrompt={(e: any) => {
      //   // RN WebView 버전에 따라 이벤트 형태가 다를 수 있어 안전하게 분기
      //   const grant = e?.grant || e?.nativeEvent?.grant || e?.nativeEvent?.permissionHandler;
      //   if (typeof grant === 'function') {
      //     // 최신 grant(): void, 구버전 permissionHandler(allow, retain)
      //     try { grant(true, false); } catch { grant(); }
      //   }
      // }}
      onMessage={(evt) => {
        try {
          const data = JSON.parse(evt.nativeEvent.data || '{}');

          if (data?.type === 'ready') {
            onReady?.();

            if (!didAutoLocateRef.current) {
              const shouldAuto =
                autoLocateOnReady === 'always' ||
                (autoLocateOnReady === 'if-granted' && hasNativeLocationPermission);

              if (shouldAuto) {
                didAutoLocateRef.current = true;
                // 살짝 지연해 WebView 측 준비를 보장
                setTimeout(() => {
                  webRef.current?.injectJavaScript('window.locateMe && window.locateMe(); true;');
                }, 0);
              }
            }
          }

          if (data?.type === 'markerClick') onMarkerClick?.(data.id);
          if (data?.type === 'locOk') onLocateOk?.(data.coords);
          if (data?.type === 'locError') onLocateError?.(String(data.reason));
        } catch {}
      }}
      style={style}
    />
  );
});

export default MapViewKakao;
const s = StyleSheet.create({});

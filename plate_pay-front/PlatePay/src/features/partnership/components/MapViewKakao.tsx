// components/MapViewKakao.tsx
import React, { useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { StyleSheet, ViewStyle } from 'react-native';
import { WebView } from 'react-native-webview';

export type MapMarker = { id: string; lat: number; lng: number; name?: string };

type Props = {
  jsKey: string;
  markers?: MapMarker[] | { markers: MapMarker[] };
  style?: ViewStyle;
  onReady?: () => void;
  onMarkerClick?: (id: string) => void;
  onLocateOk?: (coords: { latitude: number; longitude: number }) => void;
  onLocateError?: (reason: string | number) => void;
  autoLocateOnReady?: 'if-granted' | 'always' | false;
  hasNativeLocationPermission?: boolean;
  /** Kakao 콘솔 '웹' 플랫폼에 등록한 도메인(예: 'http://localhost', 'http://10.0.2.2:8081') */
  baseUrl?: string;
};

export type MapViewKakaoHandle = {
  locateMe: () => void;
  setCenter: (lat: number, lng: number, level?: number) => void;
  highlightMarker?: (id: string) => void;
  clearMarkers?: () => void;
  setMarkersDirect?: (markers: MapMarker[]) => void;
};

function normalizeMarkers(input?: MapMarker[] | { markers: MapMarker[] }): MapMarker[] {
  if (Array.isArray(input)) return input;
  if (input && Array.isArray((input as any).markers)) return (input as any).markers;
  return [];
}

const makeHtml = (JS_KEY: string) => `
<!doctype html><html lang="ko"><head>
<meta charset="utf-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1"/>
<style>
  html,body,#map{height:100%;margin:0;padding:0}
</style>
</head><body><div id="map"></div>
<script>
  // ====== 상태 ======
  var map, myMarker;
  var markerList = [];     // kakao.maps.Marker[]
  var markerIndex = {};    // id -> kakao.maps.Marker
  var posIndex = {};       // id -> kakao.maps.LatLng
  var _sdkReady = false;

  // 디바운스/청크 생성 관련
  var _queuedMarkers = null;   // 마지막 setMarkers 입력 (정규화된 배열)
  var _raf = 0;
  var _creating = false;       // 생성 중 여부
  var _pendingAfterCreate = false; // 생성 중 새 요청 플래그
  var _clearing = false;       // 삭제(클리어) 중 여부

  // 화면 맞춤 계획(rAF에서 1회 실행)
  var _fitPlan = null;         // { type:'single'|'bounds', p|pts }
  var _fitRaf = 0;

  // 동일 데이터 디듀프용
  var _lastJson = '';

  // 튜닝 파라미터 (디바이스 따라 조절)
  var CHUNK_CREATE = 12; // 생성 배치
  var CHUNK_CLEAR  = 12; // 삭제 배치

  function postMsg(p){
    try {
      var s = JSON.stringify(p);
      if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
        window.ReactNativeWebView.postMessage(s);
      }
    } catch(e){}
  }
  window.onerror = function(msg, src, line, col){
    try { postMsg({ type:'jsError', msg: String(msg), src: String(src||''), line: line||0, col: col||0 }); } catch(e){}
  };

  // ----- 마커 삭제(청크) -----
  function clearMarkersChunked(done){
    if (_clearing) { // 이미 삭제중이면 다음 프레임에 재시도
      return requestAnimationFrame(function(){ clearMarkersChunked(done); });
    }
    _clearing = true;
    try {
      var i = 0;
      var total = markerList.length;

      function step(){
        try {
          var end = Math.min(i + CHUNK_CLEAR, total);
          for (; i < end; i++){
            var m = markerList[i];
            if (!m) continue;
            try { m.setMap(null); } catch(e){}
          }
          if (i < total) {
            return setTimeout(step, 0); // 콜스택 비우기
          }
          // 모두 해제 완료
          markerList.length = 0;
          markerIndex = {};
          posIndex = {};
          _clearing = false;
          if (typeof done === 'function') done();
        } catch(e){
          _clearing = false;
          throw e;
        }
      }
      step();
    } catch(e){
      _clearing = false;
      throw e; // 바깥 try에서 잡도록
    }
  }

  // ----- 화면 맞춤 -----
  function planFit(valid){
    if (valid.length === 1) {
      _fitPlan = { type: 'single', p: valid[0] };
    } else if (valid.length > 1) {
      var pts = [];
      for (var i=0;i<valid.length;i++) {
        pts.push(new kakao.maps.LatLng(valid[i].lat, valid[i].lng));
      }
      _fitPlan = { type: 'bounds', pts: pts };
    } else {
      _fitPlan = null;
    }

    if (_fitRaf) cancelAnimationFrame(_fitRaf);
    _fitRaf = requestAnimationFrame(function(){
      _fitRaf = 0;
      if (!_fitPlan) return;
      try {
        if (_fitPlan.type === 'single') {
          var p = _fitPlan.p;
          map.setCenter(new kakao.maps.LatLng(p.lat, p.lng));
          map.setLevel(3, { animate: { duration: 200 } });
        } else if (_fitPlan.type === 'bounds') {
          var b = new kakao.maps.LatLngBounds();
          for (var j=0;j<_fitPlan.pts.length;j++) b.extend(_fitPlan.pts[j]);
          map.setBounds(b);
        }
      } catch(e){
        postMsg({ type:'jsError', msg:String(e), where:'fit' });
      } finally {
        _fitPlan = null;
      }
    });
  }

  // ----- 마커 생성(청크) -----
  function createMarkersChunked(list){
    if (_creating) return;
    _creating = true;
    _pendingAfterCreate = false;

    try {
      // 먼저 삭제를 청크로 수행한 뒤 생성 시작
      clearMarkersChunked(function(){
        var arr = Array.isArray(list) ? list : [];
        var valid = [];
        var i = 0;

        function step(){
          try {
            var end = Math.min(i + CHUNK_CREATE, arr.length);
            for (; i < end; i++){
              var p = arr[i] || {};
              var id = String(p.id || '');
              var lat = Number(p.lat);
              var lng = Number(p.lng);
              if (!id || !isFinite(lat) || !isFinite(lng)) continue;

              var pos = new kakao.maps.LatLng(lat, lng);
              posIndex[id] = pos;
              valid.push({ id:id, lat:lat, lng:lng });

              var m = new kakao.maps.Marker({ position: pos, clickable: true });
              m.setMap(map);
              (function(_id, _marker){
                kakao.maps.event.addListener(_marker, 'click', function(){
                  postMsg({ type:'markerClick', id:_id });
                });
              })(id, m);
              markerList.push(m);
              markerIndex[id] = m;
            }

            if (i < arr.length) {
              return setTimeout(step, 0); // 콜스택 비우며 다음 배치
            }

            // 생성 완료
            planFit(valid);
            postMsg({ type:'markersSet', count: valid.length });
            _creating = false;

            // 생성 중 새 setMarkers가 들어왔다면 다시 적용
            if (_pendingAfterCreate && _queuedMarkers) {
              scheduleApply();
            }
          } catch(e) {
            _creating = false;
            postMsg({ type:'jsError', msg:String(e), where:'createMarkersChunked.step' });
          }
        }
        step();
      });
    } catch(e){
      _creating = false;
      postMsg({ type:'jsError', msg: String(e), where:'createMarkersOuter' });
    }
  }

  // ----- 적용 스케줄 -----
  function scheduleApply(){
    if (!_sdkReady || !map || !_queuedMarkers) return;
    if (_creating || _clearing) { _pendingAfterCreate = true; return; }
    if (_raf) cancelAnimationFrame(_raf);
    _raf = requestAnimationFrame(function(){
      _raf = 0;
      var data = _queuedMarkers; // 스냅샷
      _queuedMarkers = null;
      createMarkersChunked(data);
    });
  }

  // ----- RN -> WV API -----
  window.setMarkers = function(list){
    try {
      // 문자열로 올 수도 있음
      if (typeof list === 'string') {
        try { list = JSON.parse(list); } catch(e){ list = []; }
      }
      var arr = Array.isArray(list) ? list
              : (list && Array.isArray(list.markers) ? list.markers : []);
      // 디듀프: 동일한 콘텐츠면 스킵
      var json = '';
      try { json = JSON.stringify(arr); } catch(e){ json = ''; }
      if (json && json === _lastJson) {
        return; // 동일 데이터
      }
      _lastJson = json;

      _queuedMarkers = arr;
      scheduleApply();
    } catch(e){
      postMsg({ type:'jsError', msg:String(e), where:'setMarkers' });
    }
  };

  window.highlightMarker = function(id){
    var pos = posIndex[id];
    if (!pos) { postMsg({ type:'highlightMiss', id:id }); return; }
    map.setCenter(pos);
    map.setLevel(3, { animate: { duration: 200 } });
  };

  window.setCenter = function(lat, lng, level){
    var ll = new kakao.maps.LatLng(Number(lat), Number(lng));
    map.setCenter(ll); map.setLevel(level || 3, { animate: { duration: 200 } });
  };

  window.clearMarkers = function(){
    // 외부에서 강제 클리어 요청 시
    _lastJson = '';
    _queuedMarkers = null;
    if (_creating) { _pendingAfterCreate = false; }
    clearMarkersChunked(function(){
      postMsg({ type:'markersSet', count: 0 });
    });
  };

  window.locateMe = function(){
    if (!navigator.geolocation) { postMsg({ type:'locError', reason:'no_geolocation' }); return; }
    navigator.geolocation.getCurrentPosition(
      function(pos){
        var latitude = pos.coords.latitude, longitude = pos.coords.longitude;
        var ll = new kakao.maps.LatLng(latitude, longitude);
        if (!myMarker) { myMarker = new kakao.maps.Marker({ position: ll }); myMarker.setMap(map); }
        else { myMarker.setPosition(ll); }
        map.setCenter(ll); map.setLevel(3,{ animate:{ duration:200 }});
        postMsg({ type:'locOk', coords:{ latitude: latitude, longitude: longitude } });
      },
      function(err){ postMsg({ type:'locError', reason: err && (err.code || err.message) || 'denied' }); },
      { enableHighAccuracy:true, timeout:8000, maximumAge:0 }
    );
  };

  // ====== Kakao SDK 동적 로딩 ======
  (function injectKakao(){
    var url = "https://dapi.kakao.com/v2/maps/sdk.js?autoload=false&appkey=${JS_KEY}";
    var s = document.createElement('script');
    s.src = url;
    s.onload = function(){
      postMsg({ type:'sdk', ok:true });
      if (typeof kakao === 'undefined' || !kakao.maps) {
        postMsg({ type:'jsError', msg:'kakao object missing after load', src: location.href });
        return;
      }
      kakao.maps.load(init);
    };
    s.onerror = function(){
      postMsg({ type:'sdk', ok:false, reason:'load_failed', url: url });
    };
    document.head.appendChild(s);
  })();

  function init(){
    try {
      map = new kakao.maps.Map(document.getElementById('map'), {
        center: new kakao.maps.LatLng(37.4979, 127.0276),
        level: 6
      });
      _sdkReady = true;
      postMsg({ type:'ready' });
      scheduleApply(); // 대기중 마커 적용
    } catch(e){
      postMsg({ type:'jsError', msg: String(e), where:'init' });
    }
  }
</script></body></html>
`;

const MapViewKakao = React.forwardRef<MapViewKakaoHandle, Props>(({
  jsKey,
  markers,
  style,
  onReady,
  onMarkerClick,
  onLocateOk,
  onLocateError,
  autoLocateOnReady = 'if-granted',
  hasNativeLocationPermission,
  baseUrl,
}, ref) => {
  const webRef = useRef<WebView>(null);
  const html = useMemo(() => makeHtml(jsKey), [jsKey]);

  // RN 측에서도 동일 데이터면 inject 생략 (이중 디듀프)
  const lastMarkersJsonRef = useRef<string>('');
  const didAutoLocateRef = useRef(false);

  useImperativeHandle(ref, () => ({
    locateMe: () => webRef.current?.injectJavaScript('window.locateMe && window.locateMe(); true;'),
    setCenter: (lat, lng, level) =>
      webRef.current?.injectJavaScript(`window.setCenter && window.setCenter(${lat}, ${lng}, ${level ?? 3}); true;`),
    highlightMarker: (id) =>
      webRef.current?.injectJavaScript(`window.highlightMarker && window.highlightMarker(${JSON.stringify(id)}); true;`),
    clearMarkers: () =>
      webRef.current?.injectJavaScript('window.clearMarkers && window.clearMarkers(); true;'),
    setMarkersDirect: (mks) => {
      const json = JSON.stringify(Array.isArray(mks) ? mks : []);
      if (json === lastMarkersJsonRef.current) return;
      lastMarkersJsonRef.current = json;
      webRef.current?.injectJavaScript(`window.setMarkers && window.setMarkers(${json}); true;`);
    },
  }), []);

  // markers 변경 시 한 번만 주입 (동일 데이터면 생략)
  useEffect(() => {
    const arr = normalizeMarkers(markers);
    const json = JSON.stringify(arr);
    if (json === lastMarkersJsonRef.current) return;
    lastMarkersJsonRef.current = json;
    webRef.current?.injectJavaScript(`window.setMarkers && window.setMarkers(${json}); true;`);
  }, [markers]);

  return (
    <WebView
      ref={webRef}
      originWhitelist={['*']}
      source={{ html, baseUrl: baseUrl || 'http://localhost' }}
      javaScriptEnabled
      geolocationEnabled
      domStorageEnabled
      mixedContentMode="always"
      androidLayerType="hardware"
      onMessage={(evt) => {
        try {
          const data = JSON.parse(evt.nativeEvent.data || '{}');
          if (__DEV__) console.log('[WV]', data);

          if (data?.type === 'ready') {
            onReady?.();
            // ready 시점에 마지막 markers를 한번 더 보장 주입 (동일 데이터면 WV 내부에서 스킵)
            const json = lastMarkersJsonRef.current || JSON.stringify(normalizeMarkers(markers));
            webRef.current?.injectJavaScript(`window.setMarkers && window.setMarkers(${json}); true;`);

            if (!didAutoLocateRef.current) {
              const should = autoLocateOnReady === 'always' ||
                (autoLocateOnReady === 'if-granted' && hasNativeLocationPermission);
              if (should) {
                didAutoLocateRef.current = true;
                setTimeout(() => {
                  webRef.current?.injectJavaScript('window.locateMe && window.locateMe(); true;');
                }, 0);
              }
            }
          }

          if (data?.type === 'markerClick') onMarkerClick?.(data.id);
          if (data?.type === 'locOk') onLocateOk?.(data.coords);
          if (data?.type === 'locError') onLocateError?.(String(data.reason));
          // sdk/jsError 등은 콘솔만 확인해도 충분
        } catch {}
      }}
      style={style}
    />
  );
});

export default MapViewKakao;
const s = StyleSheet.create({});

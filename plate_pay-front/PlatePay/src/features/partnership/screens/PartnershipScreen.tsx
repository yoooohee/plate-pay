// screens/PartnershipScreen.tsx
import React, { useMemo, useRef, useState } from 'react';
import { View, StyleSheet } from 'react-native';
import MapViewKakao, { MapViewKakaoHandle } from '../components/MapViewKakao';

import SearchBarButton from '../components/SearchBarButton';
import SearchOverlay from '../components/SearchOverlay';

import MyLocationFAB from '../components/MyLocationFAB';
import BottomSheet from '../components/BottomSheet';              // ✅ 기본 바텀시트
import TabbedBottomSheet from '../components/TabbedBottomSheet';  // ✅ 탭형 바텀시트

import { PARTNERS, type Partner } from '../data/partners';
import { haversine } from '../utils/geo';
import { useAndroidLocationPermission } from '../hooks/useAndroidLocationPermission';

type Tab = 'shop' | 'parking';

export default function PartnershipScreen() {
  useAndroidLocationPermission();

  const mapRef = useRef<MapViewKakaoHandle>(null);

  // 검색 상태
  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [overlayKey, setOverlayKey] = useState(0);
  const [category, setCategory] = useState<string | undefined>(undefined);
  const [activeTab, setActiveTab] = useState<Tab>('shop');

  // 내 위치 & 거리
  const [myLoc, setMyLoc] = useState<{ lat: number; lng: number } | null>(null);
  const distances = useMemo(() => {
    if (!myLoc) return {};
    const obj: Record<string, number> = {};
    PARTNERS.forEach(p => (obj[p.id] = haversine(myLoc, { lat: p.lat, lng: p.lng })));
    return obj;
  }, [myLoc]);

  // 리스트(데모로 동일 데이터 사용)
  const shops = useMemo<Partner[]>(
    () => PARTNERS.filter(p => p.name.includes(query) || p.addr.includes(query)),
    [query]
  );
  const parkings = useMemo<Partner[]>(
    () => PARTNERS.filter(p => p.name.includes(query) || p.addr.includes(query)),
    [query]
  );

  const JS_KEY = '05c2c22a5febba0b6528a07f5928e1cf';

  // 검색 실행 → 오버레이 닫기 + 탭을 매장으로
  const performSearch = (text: string) => {
    const t = text.trim();
    setQuery(t);
    if (t) setActiveTab('shop');
    setSearchOpen(false);
    setOverlayKey(k => k + 1); // 다음 오픈 때 입력 초기화
  };

  const searched = query.trim().length > 0; // ✅ 조건

  return (
    <View style={s.container}>
      {/* 지도 */}
      <MapViewKakao
        ref={mapRef}
        jsKey={JS_KEY}
        partners={PARTNERS}
        onLocateOk={({ latitude, longitude }) => setMyLoc({ lat: latitude, lng: longitude })}
        onMarkerClick={(id) => {
          const p = PARTNERS.find(x => x.id === id);
          if (p) mapRef.current?.setCenter(p.lat, p.lng, 3);
        }}
      />

      {/* 터치형 검색바 */}
      <SearchBarButton
        placeholder="검색"
        onPress={() => setSearchOpen(true)}
        style={s.search}
      />

      {/* 내 위치 버튼 */}
      <MyLocationFAB onPress={() => mapRef.current?.locateMe()} />

      {/* ✅ 조건부 바텀시트 */}
      {searched ? (
        <TabbedBottomSheet
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          shopItems={shops}
          parkingItems={parkings}
          distances={distances}
          onPressShop={(p: Partner) => mapRef.current?.setCenter(p.lat, p.lng, 3)}
          onPressParking={(p: Partner) => mapRef.current?.setCenter(p.lat, p.lng, 3)}
        />
      ) : (
        <BottomSheet
          items={PARTNERS}
          distances={distances}
          onItemPress={(p: Partner) => mapRef.current?.setCenter(p.lat, p.lng, 3)}
        />
      )}

      {/* 검색 오버레이 */}
      <SearchOverlay
        key={overlayKey}
        visible={searchOpen}
        onClose={() => { setSearchOpen(false); setOverlayKey(k => k + 1); }}
        initialCategory={category}
        onSelectCategory={(c) => setCategory(c)}
        onSearch={performSearch}
      />
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  search: { position: 'absolute', left: 16, right: 16, top: 16 },
});

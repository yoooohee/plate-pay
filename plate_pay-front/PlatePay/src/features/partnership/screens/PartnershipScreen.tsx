import React, { useMemo, useRef, useState, useEffect, useCallback } from 'react';
import { View, StyleSheet, Text } from 'react-native';
import MapViewKakao, { MapViewKakaoHandle } from '../components/MapViewKakao';
import SearchBarButton from '../components/SearchBarButton';
import SearchOverlay from '../components/SearchOverlay';
import MyLocationFAB from '../components/MyLocationFAB';
import BottomSheet from '../components/BottomSheet';

import { PARTNERS, type Partner } from '../data/partners';
import { haversine } from '../utils/geo';
import { useAndroidLocationPermission } from '../hooks/useAndroidLocationPermission';
import { searchShops } from '../api/search';

// BottomSheet의 ShopItem과 호환되는 로컬 타입
type ShopListItem = Partner & {
  hours?: string;
  tag?: string;
  thumb?: string;
  parkingName?: string;
  phone?: string;
};

export default function PartnershipScreen() {
  useAndroidLocationPermission();

  const mapRef = useRef<MapViewKakaoHandle>(null);

  const [query, setQuery] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [overlayKey, setOverlayKey] = useState(0);

  // ✅ API 검색 결과 상태 (BottomSheet/지도에 내려보낼 리스트)
  const [searchItems, setSearchItems] = useState<ShopListItem[]>([]);

  // 내 위치
  const [myLoc, setMyLoc] = useState<{ lat: number; lng: number } | null>(null);

  // (데모용) 거리 맵 — 필요 없으면 제거 가능
  const distances = useMemo(() => {
    if (!myLoc) return {};
    const obj: Record<string, number> = {};
    PARTNERS.forEach(p => (obj[p.id] = haversine(myLoc, { lat: p.lat, lng: p.lng })));
    return obj;
  }, [myLoc]);

  const JS_KEY = '05c2c22a5febba0b6528a07f5928e1cf';

  const performSearch = (text: string) => {
    const t = text.trim();
    setQuery(t);
    setSearchOpen(false);
    setOverlayKey(k => k + 1);
  };

  // 지도 마운트 시 현재 위치 요청
  useEffect(() => {
    mapRef.current?.locateMe();
  }, []);

  useEffect(() => {
    if (myLoc) console.log('현재 위치:', myLoc.lat, myLoc.lng);
  }, [myLoc]);

  // ✅ API → BottomSheet/지도용 아이템으로 변환
  const mapApiToShopItem = useCallback((s: any): ShopListItem => {
    const km = typeof s.distanceKm === 'number' ? s.distanceKm : 0;

    // 태그 한글화
    const tag =
      s.storeType === 'CAFE' ? '카페' :
      s.storeType === 'RESTAURANT' ? '식당' :
      s.storeType ?? undefined;

    // 주차 정보 변환(문자/불린 대응)
    let parkingName: string | undefined;
    if (typeof s.parkingLot === 'string' && s.parkingLot.trim()) {
      parkingName = s.parkingLot;
    } else if (typeof s.parkingLot === 'boolean') {
      parkingName = s.parkingLot ? '주차 가능' : undefined;
    }

    return {
      id: String(s.storeUid),
      name: s.storeName,
      addr: s.roadAddress || s.address || '',
      lat: s.latitude,             // ← 지도 마커에 쓰이는 위도
      lng: s.longitude,            // ← 지도 마커에 쓰이는 경도
      dis: Math.round(km * 1000),  // m 단위(필수 number)
      tag,
      phone: s.storePhoneNum || undefined,
      parkingName,
      thumb: s.thumbnailUrl || s.imageUrl || s.storeImageUrl || undefined,
      // hours: s.openTime && s.closeTime ? `${s.openTime} - ${s.closeTime}` : undefined,
    };
  }, []);

  // ✅ 현재 위치가 생기면 1회 검색 호출해서 searchItems 채움
  const didSearchOnceRef = useRef(false);
  useEffect(() => {
    if (didSearchOnceRef.current) return;
    (async () => {
      try {
        const lat = myLoc?.lat ?? 35.147;
        const lon = myLoc?.lng ?? 126.917;
        console.log('[검색 호출] lat:', lat, 'lng:', lon);
        const res = await searchShops(lat, lon, null, null, 5, 0);
        const content = res?.data?.content ?? res?.content ?? [];
        const items = content.map(mapApiToShopItem);
        setSearchItems(items);

        // 첫 번째 결과로 지도 이동(선택)
        if (items.length > 0) {
          mapRef.current?.setCenter(items[0].lat, items[0].lng, 4);
        }

        didSearchOnceRef.current = true;
      } catch (e) {
        console.warn('초기 매장 검색 실패:', e);
      }
    })();
  }, [myLoc, mapApiToShopItem]);

  // ✅ 지도에 찍을 마커 목록: 검색 결과가 있으면 그걸, 없으면 기본 PARTNERS
  const mapMarkers: Partner[] = (searchItems.length ? searchItems : PARTNERS) as Partner[];

  return (
    <View style={s.container}>
      {/* 지도 */}
      <MapViewKakao
        ref={mapRef}
        jsKey={JS_KEY}
        partners={mapMarkers}  // ← 여기로 넘기는 배열의 각 항목 lat/lng로 마커 생성됨
        onLocateOk={({ latitude, longitude }) => setMyLoc({ lat: latitude, lng: longitude })}
        onLocateError={reason => console.warn('loc error:', reason)}
      />

      {/* 검색바 */}
      <SearchBarButton placeholder="검색" onPress={() => setSearchOpen(true)} style={s.search} />

      {/* 내 위치 버튼 */}
      <MyLocationFAB onPress={() => mapRef.current?.locateMe()} />

      {/* BottomSheet: 검색 결과 표시 */}
      <BottomSheet
        activeTab="shop"
        onChangeTab={() => {}}
        shopItems={searchItems}
        onPressShop={(p: ShopListItem) => mapRef.current?.setCenter(p.lat, p.lng, 3)}
      />

      {/* 검색 오버레이 */}
      <SearchOverlay
        key={overlayKey}
        visible={searchOpen}
        onClose={() => { setSearchOpen(false); setOverlayKey(k => k + 1); }}
        initialCategory={undefined}
        onSelectCategory={() => {}}
        onSearch={performSearch}
      />

      {/* (선택) 현재 위치 오버레이 */}
      {myLoc && (
        <View style={s.locChip}>
          <Text style={s.locText}>lat: {myLoc.lat.toFixed(6)}</Text>
          <Text style={s.locText}>lng: {myLoc.lng.toFixed(6)}</Text>
        </View>
      )}
    </View>
  );
}

const s = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#fff' },
  search: { position: 'absolute', left: 16, right: 16, top: 16 },
  locChip: {
    position: 'absolute',
    left: 16,
    bottom: 180,
    backgroundColor: 'rgba(0,0,0,0.4)',
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
  },
  locText: { color: '#fff', fontSize: 12, fontWeight: '700' },
});

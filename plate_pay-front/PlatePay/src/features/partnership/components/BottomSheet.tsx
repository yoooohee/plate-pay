// import React, { useRef, useState } from 'react';
// import {
//   Animated,
//   Dimensions,
//   FlatList,
//   Pressable,
//   StyleSheet,
//   Text,
//   View,
//   PanResponder,
// } from 'react-native';
// import type { Partner } from '../data/partners';
// import { fmtDist } from '../utils/geo';

// const { height: H } = Dimensions.get('window');
// const SNAP = { open: 80, mid: H * 0.45, closed: H - 140 };
// const THRESH = 6;

// // 거리 텍스트가 차지할 폭(타이틀 우측 패딩 확보)
// const DIST_W = 80;

// type SheetItem = Partner & { dis?: number };

// type Props = {
//   items: SheetItem[];
//   distances?: Record<string, number>;
//   onItemPress: (p: SheetItem) => void;
// };

// export default function BottomSheet({ items, distances, onItemPress }: Props) {
//   const sheetY = useRef(new Animated.Value(SNAP.mid)).current;
//   const startY = useRef(SNAP.mid);
//   const [listScrollEnabled, setListScrollEnabled] = useState(true);

//   const clamp = (v: number) => Math.min(SNAP.closed, Math.max(SNAP.open, v));
//   const snapTo = (y: number) =>
//     [SNAP.open, SNAP.mid, SNAP.closed].reduce((p, c) =>
//       Math.abs(c - y) < Math.abs(p - y) ? c : p
//     );

//   const pan = useRef(
//     PanResponder.create({
//       onStartShouldSetPanResponder: () => false,
//       onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > THRESH,
//       onStartShouldSetPanResponderCapture: () => false,
//       onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dy) > THRESH,
//       onPanResponderGrant: () => {
//         sheetY.stopAnimation((val: number) => (startY.current = val));
//         setListScrollEnabled(false);
//       },
//       onPanResponderMove: (_, g) => sheetY.setValue(clamp(startY.current + g.dy)),
//       onPanResponderRelease: (_, g) => {
//         const target = snapTo(clamp(startY.current + g.dy));
//         Animated.spring(sheetY, {
//           toValue: target,
//           useNativeDriver: true,
//           bounciness: 0,
//         }).start(() => setListScrollEnabled(true));
//       },
//       onPanResponderTerminate: () => setListScrollEnabled(true),
//     })
//   ).current;

//   return (
//     <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetY }] }]} {...pan.panHandlers}>
//       <View style={styles.grabber} pointerEvents="box-none">
//         <View style={styles.grabberBar} />
//       </View>

//       <FlatList
//         data={items}
//         keyExtractor={(item) => item.id}
//         contentContainerStyle={{ paddingBottom: 18, paddingTop: 2, paddingHorizontal: 12 }}
//         ItemSeparatorComponent={() => <View style={styles.sep} />}
//         scrollEnabled={listScrollEnabled}
//         renderItem={({ item }) => {
//           const d = item.dis ?? distances?.[item.id];
//           const priceText = `${item.price?.toLocaleString() ?? '-'}원`;

//           return (
//             <View style={styles.itemPadding}>
//               <Pressable onPress={() => onItemPress(item)} style={styles.row}>
//                 {/* ▲ TOP: 타이틀/거리 + 주소 */}
//                 <View style={styles.topGroup}>
//                   <View style={styles.headerRow}>
//                     <Text style={styles.title}>{item.name}</Text>
//                     <Text style={styles.distTop}>{fmtDist(d)}</Text>
//                   </View>
//                   <Text style={styles.addr}>{item.addr}</Text>
//                 </View>

//                 {/* 공간 채우기 → 가격표를 아래로 밀어냄 */}
//                 <View style={{ flex: 1 }} />

//                 {/* ▼ BOTTOM: 가격표(오른쪽 아래로 몰기) */}
//                 <View style={styles.bottomGroup}>
//                   <View style={styles.priceTable}>
//                     <View style={styles.priceRow}>
//                       <Text style={styles.priceLabel}>기본(30분)</Text>
//                       <Text style={styles.priceValue}>{priceText}</Text>
//                     </View>
//                     <View style={styles.priceRow}>
//                       <Text style={[styles.priceLabel, styles.priceLabelBold]}>30분당</Text>
//                       <Text style={styles.priceValue}>{priceText}</Text>
//                     </View>
//                   </View>
//                 </View>
//               </Pressable>
//             </View>
//           );
//         }}
//         showsVerticalScrollIndicator={false}
//       />
//     </Animated.View>
//   );
// }

// const styles = StyleSheet.create({
//   sheet: {
//     position: 'absolute',
//     left: 0, right: 0, top: 0, height: H,
//     backgroundColor: '#fff',
//     borderTopLeftRadius: 24,
//     borderTopRightRadius: 24,
//     paddingTop: 8,
//     shadowColor: '#000',
//     shadowOpacity: 0.2,
//     shadowRadius: 10,
//     shadowOffset: { width: 0, height: -2 },
//     elevation: 12,
//   },
//   grabber: { alignItems: 'center', paddingBottom: 6 },
//   grabberBar: { width: 64, height: 6, borderRadius: 99, backgroundColor: '#DDE1E6' },

//   itemPadding: { paddingHorizontal: 8, paddingVertical: 4 },

//   row: {
//     flexDirection: 'column',
//     paddingHorizontal: 16,
//     paddingVertical: 14,
//     minHeight: 140,
//     gap: 8,
//     borderBottomWidth: 1,
//     borderBottomColor: '#E0E0E0',
//   },

//   // ▲ TOP
//   topGroup: { gap: 6 },
//   headerRow: { position: 'relative', paddingRight: DIST_W },
//   title: {
//     fontSize: 16, fontWeight: '700', color: '#111',
//     lineHeight: 22, width: '100%', flexWrap: 'wrap',
//   },
//   distTop: {
//     position: 'absolute', right: 0, top: 0,
//     minWidth: DIST_W - 8, textAlign: 'right',
//     fontSize: 12, color: '#6B7280',
//   },
//   addr: { fontSize: 13, color: '#111', lineHeight: 19, width: '100%', flexWrap: 'wrap' },

//   // ▼ BOTTOM
//   bottomGroup: {
//     alignSelf: 'flex-end',
//     alignItems: 'flex-end',
//     justifyContent: 'flex-end',
//     width: '100%',
//   },

//   // 🔧 오른쪽으로 몰기
//   priceTable: {
//     alignItems: 'flex-end',  // 테이블 자체를 오른쪽 정렬
//     gap: 4,
//   },
//   priceRow: {
//     flexDirection: 'row',
//     alignItems: 'center',
//     justifyContent: 'flex-end', // ← 왼/오 간격을 벌리지 않고 오른쪽으로 몰기
//     width: '100%',
//   },
//   priceLabel: {
//     textAlign: 'right',
//     fontSize: 11,
//     color: '#111',
//     marginRight: 14,           // 라벨-값 사이 간격
//     // minWidth 제거 → 내용 길이에 맞게
//   },
//   priceLabelBold: { fontWeight: '600' },
//   priceValue: {
//     fontSize: 12,
//     fontWeight: '700',
//     color: '#111',
//     textAlign: 'right',
//   },

//   sep: { height: 0 },
// });

import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  PanResponder,
  Image,
  LayoutChangeEvent,
  Modal,
  Linking,
  Platform,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import { fmtDist } from '../utils/geo';
import type { Partner } from '../data/partners';

const { height: H, width: W } = Dimensions.get('window');
const SNAP = { open: 84, mid: H * 0.45, closed: H - 140 };
const THRESH = 6;
const PADDING = 16;
// const DIST_W = 80; // ▽ parking UI에서만 사용하던 상수 → 주석 처리

type Tab = 'shop' /* | 'parking' */;

type ShopItem = Partner & {
  hours?: string;
  tag?: string;
  thumb?: string;
  parkingName?: string;
  phone?: string;            // ✅ 전화번호(표시/호출에 사용)
};
// type ParkingItem = Partner & { price?: number }; // ▽ parking 타입 주석

type Props = {
  activeTab: Tab;
  onChangeTab: (t: Tab) => void;

  shopItems?: ShopItem[];
  // parkingItems?: ParkingItem[]; // ▽ 주석 처리



  onPressShop?: (p: ShopItem) => void;
  // onPressParking?: (p: ParkingItem) => void; // ▽ 주석 처리
};

/** -------------------- DUMMY DATA -------------------- **/
const DUMMY_SHOPS: ShopItem[] = [
  {
    id: 's1',
    name: '틈새라면 장덕점',
    addr: '광주광역시 광산구 오선동 549-1',
    lat: 37.4979,
    lng: 127.0276,
    dis: 60,
    hours: '11:00 - 24:00',
    tag: '식당',
    parkingName: '하남2지구 임시공영주차장',
    phone: '010-1234-5678',
    thumb:
      'https://images.unsplash.com/photo-1550547660-d9450f859349?w=640&h=480&fit=crop&q=60',
  },
  {
    id: 's2',
    name: '라면상회 본점',
    addr: '서울특별시 강남구 테헤란로 123',
    lat: 37.504,
    lng: 127.024,
    dis: 120,
    hours: '10:30 - 22:00',
    tag: '식당',
    parkingName: '시청 공영주차장',
    phone: '02-555-8888',
    thumb:
      'https://images.unsplash.com/photo-1542831371-29b0f74f9713?w=640&h=480&fit=crop&q=60',
  },
  {
    id: 's3',
    name: '카페 블루밍',
    addr: '서울특별시 서초구 서초대로 456',
    lat: 37.51,
    lng: 127.03,
    dis: 240,
    hours: '09:00 - 21:00',
    tag: '카페',
    parkingName: '강남 공영주차장',
    phone: '010-9876-5432',
    thumb:
      'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=640&h=480&fit=crop&q=60',
  },
];

// const DUMMY_PARKINGS: ParkingItem[] = [ ... ]; // ▽ parking 더미 주석

/** -------------------- COMPONENT -------------------- **/
export default function BottomSheet({
  activeTab,
  onChangeTab,
  shopItems,
  // parkingItems,
  onPressShop,
  // onPressParking,
}: Props) {
  const sheetY = useRef(new Animated.Value(SNAP.mid)).current;
  const startY = useRef(SNAP.mid);
  const [listScrollEnabled, setListScrollEnabled] = useState(true);

  // Tabs animation (이제 단일 탭이므로 이동 애니메이션은 0 고정)
  const tabAnim = useRef(new Animated.Value(0)).current;
  const contentAnim = useRef(new Animated.Value(1)).current;
  const [tabsWidth, setTabsWidth] = useState(0);
  const onTabsLayout = (e: LayoutChangeEvent) => setTabsWidth(e.nativeEvent.layout.width);

  // ✅ 전화 모달 상태
  const [dial, setDial] = useState<{ visible: boolean; display?: string; number?: string }>({
    visible: false,
  });

  useEffect(() => {
    // activeTab 변해도 이제 항상 'shop'만 사용
    contentAnim.setValue(0);
    Animated.timing(contentAnim, {
      toValue: 1,
      duration: 220,
      useNativeDriver: true,
    }).start();
  }, [activeTab]);

  const clamp = (v: number) => Math.min(SNAP.closed, Math.max(SNAP.open, v));
  const snapTo = (y: number) =>
    [SNAP.open, SNAP.mid, SNAP.closed].reduce((p, c) =>
      Math.abs(c - y) < Math.abs(p - y) ? c : p,
    );

  const pan = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => false,
      onMoveShouldSetPanResponder: (_, g) => Math.abs(g.dy) > THRESH,
      onStartShouldSetPanResponderCapture: () => false,
      onMoveShouldSetPanResponderCapture: (_, g) => Math.abs(g.dy) > THRESH,
      onPanResponderGrant: () => {
        sheetY.stopAnimation((val: number) => (startY.current = val));
        setListScrollEnabled(false);
      },
      onPanResponderMove: (_, g) => sheetY.setValue(clamp(startY.current + g.dy)),
      onPanResponderRelease: (_, g) => {
        const target = snapTo(clamp(startY.current + g.dy));
        Animated.spring(sheetY, {
          toValue: target,
          useNativeDriver: true,
          bounciness: 0,
        }).start(() => setListScrollEnabled(true));
      },
      onPanResponderTerminate: () => setListScrollEnabled(true),
    }),
  ).current;

  const shops = (shopItems?.length ? shopItems : DUMMY_SHOPS) as ShopItem[];
  // const parks = (parkingItems?.length ? parkingItems : DUMMY_PARKINGS) as ParkingItem[];
  const data = shops; // ← 항상 매장 리스트만 노출

  // indicator (단일 탭: 전체 폭 사용 + 이동 없음)
  const innerW = Math.max(0, tabsWidth - PADDING * 2);
  const indicatorTranslateX = 0;

  // ✅ 전화 모달 열기
  const openDialModal = (raw?: string) => {
    const display = raw && raw.trim().length > 0 ? raw : '010-1234-5678';
    const number = display.replace(/[^0-9+]/g, '');
    setDial({ visible: true, display, number });
  };

  // ✅ 전화앱 열기 (번호 입력된 상태)
  const callNow = async () => {
    if (!dial.number) return;
    const url = Platform.select({
      ios: `telprompt:${dial.number}`,
      android: `tel:${dial.number}`, // 안드로이드는 다이얼러에 번호만 채워짐
    })!;
    try {
      await Linking.openURL(url);
    } finally {
      setDial({ visible: false });
    }
  };

  return (
    <>
      <Animated.View
        style={[styles.sheet, { transform: [{ translateY: sheetY }] }]}
        {...pan.panHandlers}
      >
        <View style={styles.grabber} pointerEvents="box-none">
          <View style={styles.grabberBar} />
        </View>

        {/* Tabs (매장만 표시) */}
        <View style={styles.tabsWrap} onLayout={onTabsLayout}>
          <Animated.View
            pointerEvents="none"
            style={[
              styles.tabsIndicator,
              { left: PADDING, width: innerW, transform: [{ translateX: indicatorTranslateX }] },
            ]}
          />
          <Pressable style={styles.tabBtn} onPress={() => onChangeTab('shop')}>
            <Text style={[styles.tabText, styles.tabTextActive]}>매장</Text>
          </Pressable>

          {/* ▽ 주차 탭 전체 주석
          <Pressable style={styles.tabBtn} onPress={() => onChangeTab('parking')}>
            <Text style={[styles.tabText, activeTab === 'parking' && styles.tabTextActive]}>주차장</Text>
          </Pressable>
          */}
        </View>

        {/* List with fade+slide animation */}
        <Animated.View
          style={{
            flex: 1,
            opacity: contentAnim,
            transform: [
              {
                translateY: contentAnim.interpolate({
                  inputRange: [0, 1],
                  outputRange: [8, 0],
                }),
              },
            ],
          }}
        >
          <FlatList
            data={data}
            keyExtractor={(item) => item.id}
            scrollEnabled={listScrollEnabled}
            contentContainerStyle={{ paddingBottom: 24 }}
            ItemSeparatorComponent={() => <View style={{ height: 10 }} />}
            renderItem={({ item }) => (
              <ShopRow
                item={item as ShopItem}
                onPress={() => onPressShop?.(item as ShopItem)}
                dist={fmtDist(item.dis)}
                onPressCall={openDialModal} // ✅ 전화 모달 오픈
              />
            )}
            showsVerticalScrollIndicator={false}
          />
        </Animated.View>
      </Animated.View>

      {/* ✅ 전화번호 모달 */}
      <Modal
        visible={dial.visible}
        transparent
        animationType="fade"
        onRequestClose={() => setDial({ visible: false })}
      >
        <Pressable style={styles.modalBackdrop} onPress={() => setDial({ visible: false })}>
          <Pressable style={styles.modalCard} onPress={callNow}>
            <Text style={styles.modalNumber}>{dial.display ?? ''}</Text>
            <Text style={styles.modalAction}>전화 걸기</Text>
          </Pressable>
        </Pressable>
      </Modal>
    </>
  );
}

/** -------------------- Rows -------------------- **/
function ShopRow({
  item,
  dist,
  onPress,
  onPressCall,
}: {
  item: ShopItem;
  dist?: string;
  onPress?: () => void;
  onPressCall?: (phone?: string) => void; // ✅
}) {
  console.log('item.thumb', item);
  return (
    <Pressable style={styles.row} onPress={onPress}>
      {item.thumb ? (
        <Image source={{ uri: item.thumb }} style={styles.thumb} />
      ) : (
        <View style={[styles.thumb, { backgroundColor: '#F3F4F6' }]} />
      )}

      <View style={styles.shopInfo}>
        <View style={styles.titleWrap}>
          <Text numberOfLines={1} style={styles.title}>{item.name}</Text>
          {!!item.tag && (
            <View style={styles.pillWrap}>
              <Text style={styles.pillText}>{item.tag}</Text>
            </View>
          )}
          {!!dist && <Text style={styles.distTop}>{dist}</Text>}
        </View>

        <Text numberOfLines={1} style={styles.addr}>{item.addr}</Text>
        {item.hours ? <Text style={styles.hours}>{item.hours}</Text> : null}

        <View style={styles.shopBottomRow}>
          <Pressable style={styles.phoneBtn} onPress={() => onPressCall?.(item.phone)}>
            <Icon name="phone" size={14} color="#3B82F6" />
            <Text style={styles.phoneBtnText}>전화</Text>
          </Pressable>

          {item.parkingName ? (
            <Text style={styles.parkingText}>
              <Text style={styles.parkingLabel}>주차 </Text>
              {item.parkingName}
            </Text>
          ) : null}
        </View>
      </View>
    </Pressable>
  );
}

/* ▽ ParkingRow 전체 주석
function ParkingRow({
  item,
  dist,
  onPress,
}: {
  item: ParkingItem;
  dist?: string;
  onPress?: () => void;
}) {
  const priceText = `${item.price?.toLocaleString() ?? '-'}원`;

  return (
    <Pressable style={styles.rowCol} onPress={onPress}>
      ...
    </Pressable>
  );
}
*/

/** -------------------- Styles -------------------- **/
const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0, right: 0, top: 0, height: H,
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: -2 },
    elevation: 12,
  },
  grabber: { alignItems: 'center', paddingBottom: 6 },
  grabberBar: { width: 64, height: 6, borderRadius: 99, backgroundColor: '#DDE1E6' },

  /* Tabs */
  tabsWrap: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    position: 'relative',
    paddingHorizontal: PADDING,
    marginBottom: 6,
  },
  tabsIndicator: {
    position: 'absolute',
    bottom: 0,
    height: 2,
    backgroundColor: '#3B82F6',
    borderRadius: 2,
  },
  tabBtn: { flex: 1, alignItems: 'center', paddingTop: 8, paddingBottom: 8 },
  tabText: { fontSize: 15, color: '#6B7280' },
  tabTextActive: { color: '#111', fontWeight: '700' },

  /* Shop row (좌우) */
  row: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  thumb: { width: 96, height: 96, borderRadius: 14, backgroundColor: '#EEE' },
  shopInfo: { flex: 1, minWidth: 0, position: 'relative' },
  titleWrap: { position: 'relative', paddingRight: 64, flexDirection: 'row', alignItems: 'center' },
  title: { flexShrink: 1, fontSize: 18, fontWeight: '800', color: '#111', marginRight: 8 },
  pillWrap: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999, backgroundColor: '#E9D5FF' },
  pillText: { color: '#5B21B6', fontSize: 12, fontWeight: '700' },
  distTop: { position: 'absolute', right: 0, top: 2, fontSize: 14, fontWeight: '700', color: '#111' },
  addr: { marginTop: 8, fontSize: 13, color: '#111' },
  hours: { marginTop: 10, fontSize: 12, color: '#111' },
  shopBottomRow: { marginTop: 10, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  phoneBtn: { height: 36, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, borderColor: '#3B82F6', flexDirection: 'row', alignItems: 'center', gap: 8 },
  phoneBtnText: { fontSize: 14, color: '#3B82F6', fontWeight: '700' },
  parkingText: { fontSize: 13, color: '#111' },
  parkingLabel: { color: '#6B7280', fontWeight: '700' },

  /* ▽ Parking 전용 스타일들은 제거/주석 (rowCol, priceTable 등) */

  /* 기타 */
  dist: { marginLeft: 8, fontSize: 12, color: '#6B7280' },

  /* ✅ 전화번호 모달 스타일 */
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  modalCard: {
    minWidth: 240,
    paddingVertical: 14,
    paddingHorizontal: 16,
    backgroundColor: '#fff',
    borderRadius: 12,
    alignItems: 'center',
  },
  modalNumber: { fontSize: 16, fontWeight: '700', color: '#111', marginBottom: 6 },
  modalAction: { fontSize: 14, fontWeight: '700', color: '#3B82F6' },
});

import React, { useRef, useState } from 'react';
import {
  Animated,
  Dimensions,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
  PanResponder,
} from 'react-native';
import type { Partner } from '../data/partners';
import { fmtDist } from '../utils/geo';

const { height: H } = Dimensions.get('window');
const SNAP = { open: 80, mid: H * 0.45, closed: H - 140 };
const THRESH = 6;

// 거리 텍스트가 차지할 폭(타이틀 우측 패딩 확보)
const DIST_W = 80;

type SheetItem = Partner & { dis?: number };

type Props = {
  items: SheetItem[];
  distances?: Record<string, number>;
  onItemPress: (p: SheetItem) => void;
};

export default function BottomSheet({ items, distances, onItemPress }: Props) {
  const sheetY = useRef(new Animated.Value(SNAP.mid)).current;
  const startY = useRef(SNAP.mid);
  const [listScrollEnabled, setListScrollEnabled] = useState(true);

  const clamp = (v: number) => Math.min(SNAP.closed, Math.max(SNAP.open, v));
  const snapTo = (y: number) =>
    [SNAP.open, SNAP.mid, SNAP.closed].reduce((p, c) =>
      Math.abs(c - y) < Math.abs(p - y) ? c : p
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
    })
  ).current;

  return (
    <Animated.View style={[styles.sheet, { transform: [{ translateY: sheetY }] }]} {...pan.panHandlers}>
      <View style={styles.grabber} pointerEvents="box-none">
        <View style={styles.grabberBar} />
      </View>

      <FlatList
        data={items}
        keyExtractor={(item) => item.id}
        contentContainerStyle={{ paddingBottom: 18, paddingTop: 2, paddingHorizontal: 12 }}
        ItemSeparatorComponent={() => <View style={styles.sep} />}
        scrollEnabled={listScrollEnabled}
        renderItem={({ item }) => {
          const d = item.dis ?? distances?.[item.id];
          const priceText = `${item.price?.toLocaleString() ?? '-'}원`;

          return (
            <View style={styles.itemPadding}>
              <Pressable onPress={() => onItemPress(item)} style={styles.row}>
                {/* ▲ TOP: 타이틀/거리 + 주소 */}
                <View style={styles.topGroup}>
                  <View style={styles.headerRow}>
                    <Text style={styles.title}>{item.name}</Text>
                    <Text style={styles.distTop}>{fmtDist(d)}</Text>
                  </View>
                  <Text style={styles.addr}>{item.addr}</Text>
                </View>

                {/* 공간 채우기 → 가격표를 아래로 밀어냄 */}
                <View style={{ flex: 1 }} />

                {/* ▼ BOTTOM: 가격표(오른쪽 아래로 몰기) */}
                <View style={styles.bottomGroup}>
                  <View style={styles.priceTable}>
                    <View style={styles.priceRow}>
                      <Text style={styles.priceLabel}>기본(30분)</Text>
                      <Text style={styles.priceValue}>{priceText}</Text>
                    </View>
                    <View style={styles.priceRow}>
                      <Text style={[styles.priceLabel, styles.priceLabelBold]}>30분당</Text>
                      <Text style={styles.priceValue}>{priceText}</Text>
                    </View>
                  </View>
                </View>
              </Pressable>
            </View>
          );
        }}
        showsVerticalScrollIndicator={false}
      />
    </Animated.View>
  );
}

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

  itemPadding: { paddingHorizontal: 8, paddingVertical: 4 },

  row: {
    flexDirection: 'column',
    paddingHorizontal: 16,
    paddingVertical: 14,
    minHeight: 140,
    gap: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },

  // ▲ TOP
  topGroup: { gap: 6 },
  headerRow: { position: 'relative', paddingRight: DIST_W },
  title: {
    fontSize: 16, fontWeight: '700', color: '#111',
    lineHeight: 22, width: '100%', flexWrap: 'wrap',
  },
  distTop: {
    position: 'absolute', right: 0, top: 0,
    minWidth: DIST_W - 8, textAlign: 'right',
    fontSize: 12, color: '#6B7280',
  },
  addr: { fontSize: 13, color: '#111', lineHeight: 19, width: '100%', flexWrap: 'wrap' },

  // ▼ BOTTOM
  bottomGroup: {
    alignSelf: 'flex-end',
    alignItems: 'flex-end',
    justifyContent: 'flex-end',
    width: '100%',
  },

  // 🔧 오른쪽으로 몰기
  priceTable: {
    alignItems: 'flex-end',  // 테이블 자체를 오른쪽 정렬
    gap: 4,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end', // ← 왼/오 간격을 벌리지 않고 오른쪽으로 몰기
    width: '100%',
  },
  priceLabel: {
    textAlign: 'right',
    fontSize: 11,
    color: '#111',
    marginRight: 14,           // 라벨-값 사이 간격
    // minWidth 제거 → 내용 길이에 맞게
  },
  priceLabelBold: { fontWeight: '600' },
  priceValue: {
    fontSize: 12,
    fontWeight: '700',
    color: '#111',
    textAlign: 'right',
  },

  sep: { height: 0 },
});

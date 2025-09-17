import React, { useEffect, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CardCarousel } from '../components/CardCarousel';
import { SkiaDonutChart } from '../components/SkiaDonutChart';
import { useTabStore } from '../../../shared/state/tabStore';

export default function WalletScreen() {
  const hide = useTabStore(s => s.hide);
  const show = useTabStore(s => s.show);
  useEffect(() => {
    hide();
    return () => show();
  }, [hide, show]);

  // 현재 보이는 카드 & 주계좌(항상 하나)
  const [currentIndex, setCurrentIndex] = useState(0);
  const [primaryIndex, setPrimaryIndex] = useState(0);

  // 스크롤 중인지(= Skia 일시 중지/언마운트 신호)
  const [isScrolling, setIsScrolling] = useState(false);

  const chart = useMemo(
    () => [
      { label: 'Expenses', value: 46 },
      { label: 'Income', value: 20 },
      { label: 'Savings', value: 48 },
      { label: 'Investments', value: 32 },
    ],
    [],
  );

  const isPrimary = currentIndex === primaryIndex;

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Wallet</Text>
        <Pressable style={styles.iconBtn}>
          <Text style={styles.icon}>👤</Text>
        </Pressable>
      </View>

      {/* Carousel */}
      <CardCarousel
        onIndexChange={setCurrentIndex}
        onScrollStateChange={setIsScrolling}
      />

      {/* CTA: 현재 카드 기준 */}
      {isPrimary ? (
        <View style={[styles.cta, { backgroundColor: '#9CA3AF' }]}>
          <Text style={styles.ctaText}>사용중</Text>
        </View>
      ) : (
        <Pressable
          style={styles.cta}
          onPress={() => setPrimaryIndex(currentIndex)}
          android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
        >
          <Text style={styles.ctaText}>주계좌 선택</Text>
        </Pressable>
      )}

      {/* Stats */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>통계</Text>
          <Text style={styles.sectionSub}>2023 January</Text>
        </View>

        {/* 🔐 스크롤 중엔 Skia 언마운트 → GL 충돌 회피 */}
        {isScrolling ? (
          // placeholder: 동일 영역을 유지해 레이아웃 점프 방지
          <View style={{ width: 160, height: 160, alignSelf: 'center' }} />
        ) : (
          <SkiaDonutChart
            data={[
              { label: 'Expenses', value: 46, color: '#4F46E5' },
              { label: 'Income', value: 52, color: '#0F172A' },
              { label: 'Savings', value: 48, color: '#2E7D6B' },
            ]}
            radius={60}
            strokeWidth={16}
            gap={6}
          />
        )}

        <View style={{ height: 12 }} />
        {chart.map((s, i) => (
          <View key={s.label} style={styles.legendRow}>
            <View
              style={[
                styles.dot,
                { backgroundColor: ['#4F46E5', '#0F172A', '#2E7D6B'][i % 3] },
              ]}
            />
            <Text style={styles.legendLabel}>{s.label}</Text>
            <View style={{ flex: 1 }} />
            <Text style={styles.legendVal}>{s.value}%</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    paddingTop: 12,
    paddingHorizontal: 16,
    paddingBottom: 8,
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center', // 👈 제목 중앙
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  icon: { fontSize: 16 },
  headerTitle: { fontSize: 18, fontWeight: '700' },

  cta: {
    marginHorizontal: 24,
    marginTop: 12,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#4F46E5',
  },
  ctaText: { color: 'white', fontSize: 16, fontWeight: '700' },

  section: { paddingHorizontal: 20, paddingTop: 12 },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  sectionSub: { color: '#6B7280' },

  legendRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  legendLabel: { fontSize: 14, color: '#111827' },
  legendVal: { fontWeight: '600' },
});

import React from 'react';
import { View, Text, StyleSheet, Pressable } from 'react-native';
import { CardCarousel } from '../components/CardCarousel';
import { DonutChart } from '../components/DonutChart';

export default function WalletScreen() {
  const chart = [
    { label: 'Expenses', value: 46 },
    { label: 'Income', value: 52 },
    { label: 'Savings', value: 48 },
  ];

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.iconBtn}><Text style={styles.icon}>{'<'}</Text></Pressable>
        <Text style={styles.headerTitle}>Wallet</Text>
        <Pressable style={styles.iconBtn}><Text style={styles.icon}>{'👤'}</Text></Pressable>
      </View>

      {/* Carousel */}
      <CardCarousel />

      {/* CTA */}
      <Pressable style={styles.cta}>
        <Text style={styles.ctaText}>주계좌 선택</Text>
      </Pressable>

      {/* Stats */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>통계</Text>
          <Text style={styles.sectionSub}>2023 January</Text>
        </View>
        {/* <DonutChart data={chart} /> */}
        <View style={{ height: 12 }} />
        {chart.map((s, i) => (
          <View key={s.label} style={styles.legendRow}>
            <View style={[styles.dot, { backgroundColor: ['#4F46E5','#0F172A','#2E7D6B'][i%3] }]} />
            <Text style={styles.legendLabel}>{s.label}</Text>
            <View style={{ flex: 1 }} />
            <Text style={styles.legendVal}>{s.value}%</Text>
          </View>
        ))}
      </View>

      {/* Bottom tab placeholder */}
      <View style={styles.tabbar}>
        {['홈','제휴','거래내역','차량','지갑'].map((t, i) => (
          <View key={t} style={[styles.tabItem, i===0 && styles.tabActive]}>
            <Text style={[styles.tabText, i===0 && styles.tabTextActive]}>{t}</Text>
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
    height: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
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
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  sectionSub: { color: '#6B7280' },

  legendRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  legendLabel: { fontSize: 14, color: '#111827' },
  legendVal: { fontWeight: '600' },

  tabbar: {
    height: 64,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#E5E7EB',
    flexDirection: 'row',
    paddingHorizontal: 8,
    justifyContent: 'space-around',
    alignItems: 'center',
    marginTop: 8,
  },
  tabItem: { paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  tabActive: { backgroundColor: '#EEF2FF' },
  tabText: { color: '#6B7280', fontSize: 12 },
  tabTextActive: { color: '#4F46E5', fontWeight: '700' },
});

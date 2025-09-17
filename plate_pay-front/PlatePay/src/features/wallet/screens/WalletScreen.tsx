import React, { useMemo, useState, useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CardCarousel } from '../components/CardCarousel';
import { AccountDonutChart } from '../components/AccountDonutChart';
import { useTabStore } from '../../../shared/state/tabStore';
import { YearMonthModal } from '../components/modals/YearMonthModal';
import { useNavigation } from '@react-navigation/native';

type Account = {
  title: string;
  owner: string;
  last4: string;
  gradient: string[];
  stats: { label: string; value: number; color: string }[];
};

export default function WalletScreen() {
  const hide = useTabStore(s => s.hide);
  const show = useTabStore(s => s.show);
  React.useEffect(() => { hide(); return () => show(); }, [hide, show]);

  const nav = useNavigation<any>();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [primaryIndex, setPrimaryIndex] = useState(0);
  const [isAddSlideActive, setIsAddSlideActive] = useState(false); // ★ 추가 카드 활성 여부

  // ▼ 년/월 선택 상태 (기본: 오늘)
  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1); // 1~12
  const [ymVisible, setYmVisible] = useState(false);

  // 초기 계좌 목록
  const initialAccounts: Account[] = useMemo(() => ([
    {
      title: 'Vacation',
      owner: '윤경호',
      last4: '1121',
      gradient: ['#010813','#050F1D','#10213D','#132A4E','#1F4785'],
      stats: [
        { label: 'Expenses', value: 46, color: '#4F46E5' },
        { label: 'Income',   value: 32, color: '#0F172A' },
        { label: 'Savings',  value: 22, color: '#2E7D6B' },
      ],
    },
    {
      title: 'Clothes',
      owner: '윤경호',
      last4: '3421',
      gradient: ['#2E7D6B','#1F5F52'],
      stats: [
        { label: 'Expenses', value: 55, color: '#4F46E5' },
        { label: 'Income',   value: 25, color: '#0F172A' },
        { label: 'Savings',  value: 20, color: '#2E7D6B' },
      ],
    },
    // 필요시 계좌를 더 추가
  ]), []);

  // 계좌 상태
  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);

  const current = accounts[currentIndex] ?? accounts[0];
  const isPrimary = currentIndex === primaryIndex;

  const onPickPrimary = useCallback(() => {
    setPrimaryIndex(currentIndex);
  }, [currentIndex]);

  const ymLabel = `${selectedYear}.${String(selectedMonth).padStart(2, '0')}`;

  const handlePressAdd = useCallback(() => {
    nav.navigate('AddAccount', {
      ownerName: '윤경호',
      onSubmit: (acc: { title: string; owner: string; last4: string; gradient: string[] }) => {
        setAccounts(prev => prev.concat({
          ...acc,
          stats: [
            { label: 'Expenses', value: 40, color: '#4F46E5' },
            { label: 'Income',   value: 40, color: '#0F172A' },
            { label: 'Savings',  value: 20, color: '#2E7D6B' },
          ],
        }).slice(0, 4));
      },
    });
  }, [nav]);

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.iconBtn} />
        <Text style={styles.headerTitle}>Wallet</Text>
        <Pressable style={styles.iconBtn}><Text style={styles.icon}>👤</Text></Pressable>
      </View>

      {/* Carousel */}
      <CardCarousel
        onIndexChange={setCurrentIndex}
        onPressAdd={handlePressAdd}
        items={accounts}
        onActiveSlideChange={({ type }) => setIsAddSlideActive(type === 'add')} // ★ 타입 감지
      />

      {/* CTA: 추가 카드가 활성화되어 있으면 숨김 */}
      {!isAddSlideActive && (
        isPrimary ? (
          <View style={[styles.cta, { backgroundColor: '#9CA3AF' }]}>
            <Text style={styles.ctaText}>사용중</Text>
          </View>
        ) : (
          <Pressable
            style={styles.cta}
            onPress={onPickPrimary}
            android_ripple={{ color: 'rgba(255,255,255,0.2)' }}
          >
            <Text style={styles.ctaText}>주계좌 선택</Text>
          </Pressable>
        )
      )}

      {/* 통계 섹션 */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>통계</Text>

        {/* 추가 카드일 때는 년/월 선택도 가리는 게 자연스러우면 아래를 조건부 처리 */}
          {!isAddSlideActive && (
            <Pressable onPress={() => setYmVisible(true)} hitSlop={8}>
              <Text style={styles.sectionSub}>{ymLabel}</Text>
            </Pressable>
          )}
        </View>

        {/* 통계 차트/리스트도 추가 카드일 땐 가릴 수 있음. 여기서는 보여주되 데이터는 현재 카드 기준 */}
        {!isAddSlideActive && (
          <>
            <AccountDonutChart data={current.stats} size={160} donutRadius={36} />
            <View style={{ height: 12 }} />
            {current.stats.map((s) => (
              <View key={s.label} style={styles.legendRow}>
                <View style={[styles.dot, { backgroundColor: s.color }]} />
                <Text style={styles.legendLabel}>{s.label}</Text>
                <View style={{ flex: 1 }} />
                <Text style={styles.legendVal}>{s.value}%</Text>
              </View>
            ))}
          </>
        )}
      </View>

      {/* 년/월 선택 모달 */}
      <YearMonthModal
        visible={ymVisible}
        year={selectedYear}
        month={selectedMonth}
        onClose={() => setYmVisible(false)}
        onConfirm={(y, m) => {
          setSelectedYear(y);
          setSelectedMonth(m);
          setYmVisible(false);
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    paddingTop: 12, paddingHorizontal: 16, paddingBottom: 5, height: 150,
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  iconBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  icon: { fontSize: 16 },
  headerTitle: { fontSize: 18, fontWeight: '700' },

  cta: {
    marginHorizontal: 24, marginTop: 30, height: 55, borderRadius: 25, padding: 14,
    alignItems: 'center', justifyContent: 'center', alignSelf: 'center', backgroundColor: '#0064FF',
    width: 160,
  },
  ctaText: { color: 'white', fontSize: 16, fontWeight: '700' },

  section: { paddingHorizontal: 40, paddingTop: 40 },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  sectionTitle: { fontSize: 18, fontWeight: '700' },
  sectionSub: { color: '#6B7280' },

  legendRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  dot: { width: 10, height: 10, borderRadius: 5, marginRight: 8 },
  legendLabel: { fontSize: 14, color: '#111827', fontWeight: '700'},
  legendVal: { fontWeight: '600' },
});

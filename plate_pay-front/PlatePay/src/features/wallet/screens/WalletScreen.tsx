import React, { useMemo, useState, useCallback, useEffect } from 'react'; // ✅ useEffect 추가
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { CardCarousel } from '../components/CardCarousel';
import { AccountDonutChart } from '../components/AccountDonutChart';
import { useTabStore } from '../../../shared/state/tabStore';
import { YearMonthModal } from '../components/modals/YearMonthModal';
import { useNavigation } from '@react-navigation/native';

// ✅ API 함수 import
import { getAccounts, setPrimaryAccount } from '../api/accountApi';

type Account = {
  accountId: number;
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
  const [isAddSlideActive, setIsAddSlideActive] = useState(false);

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [ymVisible, setYmVisible] = useState(false);

  const initialAccounts: Account[] = useMemo(
    () => [
      {
        accountId: 1,
        title: 'Vacation',
        owner: '윤경호',
        last4: '1234',
        gradient: ['#010813', '#050F1D', '#10213D', '#132A4E', '#1F4785'],
        stats: [
          { label: 'Expenses', value: 46, color: '#4F46E5' },
          { label: 'Income', value: 32, color: '#0F172A' },
          { label: 'Savings', value: 22, color: '#2E7D6B' },
        ],
      },
      {
        accountId: 2,
        title: 'Clothes',
        owner: '윤경호',
        last4: '3421',
        gradient: ['#2E7D6B', '#1F5F52'],
        stats: [
          { label: 'Expenses', value: 40, color: '#4F46E5' },
          { label: 'Income', value: 40, color: '#0F172A' },
          { label: 'Savings', value: 20, color: '#2E7D6B' },
        ],
      },
      {
        accountId: 3,
        title: 'Food',
        owner: '윤경호',
        last4: '5678',
        gradient: ['#4F46E5', '#3C34B1'],
        stats: [
          { label: 'Expenses', value: 40, color: '#4F46E5' },
          { label: 'Income', value: 40, color: '#0F172A' },
          { label: 'Savings', value: 20, color: '#2E7D6B' },
        ],
      },
      {
        accountId: 4,
        title: 'Transportation',
        owner: '윤경호',
        last4: '9012',
        gradient: ['#0F172A', '#0A0F1C'],
        stats: [
          { label: 'Expenses', value: 40, color: '#4F46E5' },
          { label: 'Income', value: 40, color: '#0F172A' },
          { label: 'Savings', value: 20, color: '#2E7D6B' },
        ],
      },
    ],
    [],
  );

  const [accounts, setAccounts] = useState<Account[]>(initialAccounts);

  const current = accounts[currentIndex] ?? accounts[0];
  const isPrimary = currentIndex === primaryIndex;
  const ymLabel = `${selectedYear}.${String(selectedMonth).padStart(2, '0')}`;

  const onPickPrimary = useCallback(async () => {
    const selectedAccount = accounts[currentIndex];
    if (!selectedAccount) return;

    try {
      await setPrimaryAccount(selectedAccount.accountId);
      setPrimaryIndex(currentIndex);
    } catch (error) {
      console.error('주 계좌 변경에 실패했습니다.', error);
      // 사용자에게 오류 메시지를 표시하는 로직을 추가할 수 있습니다.
    }
  }, [currentIndex, accounts]);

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

  // ✅ 마운트 시 한 번 API 호출해서 콘솔 출력
  useEffect(() => {
    (async () => {
      try {
        const list = await getAccounts();
        console.log('👉 서버에서 받아온 계좌 목록:', list);

        const gradients = [
          ['#010813', '#050F1D', '#10213D', '#132A4E', '#1F4785'],
          ['#2E7D6B', '#1F5F52'],
          ['#4F46E5', '#3C34B1'],
          ['#0F172A', '#0A0F1C'],
        ];

        const mappedAccounts = list.map((acc, index) => ({
          accountId: acc.accountId, // Add accountId
          title: acc.accountName,
          owner: '윤경호', // API 응답에 소유자 정보가 없어서 임시로 하드코딩
          last4: acc.accountNo.slice(-4),
          gradient: gradients[index % gradients.length],
          stats: [
            { label: 'Expenses', value: 46, color: '#4F46E5' },
            { label: 'Income', value: 32, color: '#0F172A' },
            { label: 'Savings', value: 22, color: '#2E7D6B' },
          ],
        }));

        setAccounts(mappedAccounts);
      } catch (err) {
        console.error('❌ 계좌 불러오기 실패:', err);
      }
    })();
  }, []);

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
        onActiveSlideChange={({ type }) => setIsAddSlideActive(type === 'add')}
      />

      {/* CTA */}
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

      {/* 통계 */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>통계</Text>
          {!isAddSlideActive && (
            <Pressable onPress={() => setYmVisible(true)} hitSlop={8}>
              <Text style={styles.sectionSub}>{ymLabel}</Text>
            </Pressable>
          )}
        </View>
        {!isAddSlideActive && current && (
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

// screens/WalletScreen.tsx
import React, { useMemo, useState, useCallback } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from 'react-native';
import { CardCarousel } from '../components/CardCarousel';
import { AccountDonutChart } from '../components/AccountDonutChart';
import { useTabStore } from '../../../shared/state/tabStore';
import { YearMonthModal } from '../components/modals/YearMonthModal';
import { useNavigation, useFocusEffect } from '@react-navigation/native';

import { getAccounts } from '../api/accountApi';
import { useAuthStore } from '../../../shared/state/authStore';
import type { Account as ApiAccount } from '../../../types/type';

type UiAccount = {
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
  const { memberInfo } = useAuthStore();

  const [currentIndex, setCurrentIndex] = useState(0);
  const [primaryIndex, setPrimaryIndex] = useState(0);
  const [isAddSlideActive, setIsAddSlideActive] = useState(false);

  const now = new Date();
  const [selectedYear, setSelectedYear] = useState(now.getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(now.getMonth() + 1);
  const [ymVisible, setYmVisible] = useState(false);

  // ---------- 🔹 API 상태 ----------
  const [loading, setLoading] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [accounts, setAccounts] = useState<UiAccount[]>([]);

  // ---------- 🔹 매핑 유틸 ----------
  const bankGradient = (bankName?: string): string[] => {
    switch (bankName) {
      case '국민은행':
        return ['#FFD54F', '#FBC02D'];
      case '신한은행':
        return ['#0D47A1', '#1976D2'];
      case '우리은행':
        return ['#0288D1', '#03A9F4'];
      case '하나은행':
        return ['#2E7D6B', '#1F5F52'];
      case '농협은행':
        return ['#FBC02D', '#1976D2'];
      default:
        return ['#0F172A', '#111827'];
    }
  };

  const toUiAccounts = (apiList: ApiAccount[], ownerFallback: string): UiAccount[] =>
    apiList.map((a, idx) => ({
      title: a.accountName,                          // 별칭(계좌명)
      owner: ownerFallback,                          // 소유자 표시
      last4: a.accountNo?.slice(-4) || '****',       // 마지막 4자리
      gradient: bankGradient(a.bankName),
      // 차트는 API 미정이라 더미값으로 구성 (원하면 서버 숫자 붙여 교체)
      stats: [
        { label: 'Expenses', value: 40 + ((idx * 7) % 20), color: '#4F46E5' },
        { label: 'Income',   value: 35,                  color: '#0F172A' },
        { label: 'Savings',  value: 25 - ((idx * 5) % 10), color: '#2E7D6B' },
      ],
    }));

  // ---------- 🔹 가져오기 ----------
  const fetchAndSetAccounts = useCallback(async () => {
    try {
      setLoading(true);
      setErr(null);
      const list = await getAccounts(); // axiosInstance + 토큰 자동 주입
      console.log('Fetched accounts:', list);
      const ownerName = memberInfo?.nickname || memberInfo?.name || '소유자';
      const ui = toUiAccounts(list, ownerName);
      setAccounts(ui);
      // 주계좌(primary) 동기화: 백엔드의 main=true를 우선 주계좌로
      const firstMainIdx = list.findIndex(a => a.main);
      if (firstMainIdx >= 0) setPrimaryIndex(firstMainIdx);
    } catch (e: any) {
      setErr(e?.message ?? '계좌 목록 조회 실패');
    } finally {
      setLoading(false);
    }
  }, [memberInfo?.nickname, memberInfo?.name]);

  // 화면 포커스 시마다 재요청 (뒤로가기 등으로 돌아와도 최신화)
  useFocusEffect(
    useCallback(() => {
      fetchAndSetAccounts();
    }, [fetchAndSetAccounts])
  );

  // ---------- 🔹 파생값 ----------
  const current = accounts[currentIndex] ?? accounts[0];
  const isPrimary = currentIndex === primaryIndex;
  const ymLabel = `${selectedYear}.${String(selectedMonth).padStart(2, '0')}`;

  const onPickPrimary = useCallback(() => {
    setPrimaryIndex(currentIndex);
    // TODO: 주계좌 변경 API가 있으면 호출 (예: PATCH /accounts/:id/main)
  }, [currentIndex]);

  const handlePressAdd = useCallback(() => {
    nav.navigate('AddAccount', {
      ownerName: memberInfo?.nickname || memberInfo?.name || '소유자',
      onSubmit: () => {
        // 계좌 등록 완료 후 목록 새로고침
        fetchAndSetAccounts();
      },
    });
  }, [nav, memberInfo?.nickname, memberInfo?.name, fetchAndSetAccounts]);

  // ---------- 🔹 로딩/에러 UI ----------
  if (loading) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <ActivityIndicator />
        <Text style={{ marginTop: 8 }}>계좌 목록을 불러오는 중…</Text>
      </View>
    );
  }

  if (err) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center', padding: 16 }]}>
        <Text style={{ color: 'red', textAlign: 'center', marginBottom: 12 }}>{err}</Text>
        <Pressable style={[styles.cta]} onPress={fetchAndSetAccounts}>
          <Text style={styles.ctaText}>다시 시도</Text>
        </Pressable>
      </View>
    );
  }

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
        items={accounts.map(a => ({ title: a.title, owner: a.owner, last4: a.last4, gradient: a.gradient }))}
        onActiveSlideChange={({ type }) => setIsAddSlideActive(type === 'add')}
      />

      {/* CTA: 추가 카드 활성 시 숨김 */}
      {!isAddSlideActive && accounts.length > 0 && (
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
  legendLabel: { fontSize: 14, color: '#111827', fontWeight: '700' },
  legendVal: { fontWeight: '600' },
});

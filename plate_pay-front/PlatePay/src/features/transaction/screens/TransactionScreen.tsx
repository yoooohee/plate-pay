// src/features/transaction/screens/TransactionScreen.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SectionList,
  RefreshControl,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Icon from 'react-native-vector-icons/Ionicons';
import { useNavigation } from '@react-navigation/native';
import TransactionItem from '../components/TransactionItem';
import TransactionDetailModal from '../components/TransactionDetailModal';
import { getLastWeekOrderHistories, type LastWeekOrderHistory } from '../api/transaction';

type SectionRow = {
  id: string;
  store: string;
  amount: number;
  type: string; // '주차'
  // 상세 모달용
  address?: string;
  datetime?: string;
  accountName?: string;
  carNumber?: string;
  breakdown?: { item: string; type: string; amount: number }[];
};

type Section = {
  title: string; // 예: '9월 11일 목요일'
  data: SectionRow[];
};

// 날짜 포맷 유틸
const toDate = (outTime: number[]) => {
  // [year, month, day, hour, minute, second, nanos]
  const [y, m, d, hh = 0, mm = 0, ss = 0] = outTime ?? [];
  return new Date(y, (m || 1) - 1, d, hh, mm, ss);
};
const formatKDateTitle = (date: Date) => {
  const month = date.getMonth() + 1;
  const day = date.getDate();
  const yoil = date.toLocaleDateString('ko-KR', { weekday: 'long' });
  return `${month}월 ${day}일 ${yoil}`;
};
const formatDateTime = (date: Date) => {
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
};
const maskAccount = (no?: string) => {
  if (!no) return '';
  const last4 = no.slice(-4);
  return `· ${last4}`;
};

export default function TransactionScreen() {
  const navigation = useNavigation();
  const [sections, setSections] = useState<Section[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedTransaction, setSelectedTransaction] = useState<SectionRow | null>(null);

  const buildSections = useCallback((list: LastWeekOrderHistory[]): Section[] => {
    // 날짜별 그룹핑
    const map = new Map<string, SectionRow[]>();

    list.forEach((row) => {
      const date = toDate(row.outTime);
      const key = formatKDateTitle(date);

      const detailBreakdown = (row.orders ?? []).map((o) => ({
        item: o.storeName,
        type: '쇼핑',
        amount: o.cost ?? 0,
      }));

      const dataRow: SectionRow = {
        id: String(row.inOutHistoryId),
        store: row.parkingLotName ?? '주차장',
        amount: row.totalCost ?? 0,
        type: '주차',
        address: row.address,
        datetime: formatDateTime(date),
        accountName: `${row.bankName ?? ''} ${maskAccount(row.accountNo)}`.trim(),
        carNumber: row.plateNum,
        breakdown: detailBreakdown,
      };

      const arr = map.get(key) ?? [];
      arr.push(dataRow);
      map.set(key, arr);
    });

    // 날짜 최신순 정렬
    const titles = Array.from(map.keys());
    titles.sort((a, b) => {
      // 키를 다시 Date로 파싱해서 비교 (월/일만 있는 포맷이므로 연도는 올해로 가정해도 무방)
      // 실제 비교는 각 섹션 첫 아이템의 datetime 기준으로 하는 것이 안전
      const firstA = map.get(a)?.[0]?.datetime ?? '';
      const firstB = map.get(b)?.[0]?.datetime ?? '';
      return firstB.localeCompare(firstA); // 내림차순
    });

    return titles.map((title) => ({
      title,
      data: map.get(title) ?? [],
    }));
  }, []);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getLastWeekOrderHistories();
      const secs = buildSections(res);
      setSections(secs);
    } catch (e: any) {
      console.error('최근 일주일 거래 조회 실패:', e?.response?.data ?? e?.message ?? e);
      setError('거래 내역을 불러오지 못했습니다.');
      setSections([]);
    } finally {
      setLoading(false);
    }
  }, [buildSections]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const res = await getLastWeekOrderHistories();
      const secs = buildSections(res);
      setSections(secs);
    } catch (e) {
      setError('새로고침에 실패했습니다.');
    } finally {
      setRefreshing(false);
    }
  }, [buildSections]);

  useEffect(() => {
    load();
  }, [load]);

  const handleItemPress = (item: SectionRow) => {
    setSelectedTransaction(item);
    setModalVisible(true);
  };

  const listHeader = useMemo(() => {
    if (loading) {
      return (
        <View style={{ paddingVertical: 16 }}>
          <ActivityIndicator />
        </View>
      );
    }
    if (error) {
      return (
        <Text style={{ color: '#EF4444', paddingHorizontal: 20, paddingVertical: 8 }}>
          {error}
        </Text>
      );
    }
    return null;
  }, [loading, error]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ width: 30 }} />
        <Text style={styles.headerTitle}>최근 거래 내역</Text>
        <TouchableOpacity>
          <Icon name="person-circle-outline" size={30} color="#333" />
        </TouchableOpacity>
      </View>

      <View style={styles.buttonContainer}>
        <TouchableOpacity
          style={styles.button}
          onPress={() => navigation.navigate('MonthlyTransaction' as never)}
        >
          <Text style={styles.buttonText}>월별 내역</Text>
        </TouchableOpacity>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TransactionItem
            store={item.store}
            amount={item.amount}
            type={item.type}
            onPress={() => handleItemPress(item)}
          />
        )}
        renderSectionHeader={({ section: { title } }) => (
          <Text style={styles.sectionHeader}>{title}</Text>
        )}
        ListHeaderComponent={listHeader}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 12 }}
      />

      {selectedTransaction && (
        <TransactionDetailModal
          visible={modalVisible}
          onClose={() => setModalVisible(false)}
          transaction={{
            store: selectedTransaction.store,
            amount: selectedTransaction.amount,
            type: selectedTransaction.type,
            address: selectedTransaction.address,
            datetime: selectedTransaction.datetime,
            accountName: selectedTransaction.accountName,
            carNumber: selectedTransaction.carNumber,
            breakdown: selectedTransaction.breakdown,
          }}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    paddingHorizontal: 16, paddingVertical: 12,
  },
  headerTitle: { fontSize: 18, fontWeight: '600', color: '#000000' },
  buttonContainer: { paddingVertical: 12, alignItems: 'center' },
  button: {
    backgroundColor: '#0064FF', borderRadius: 20, paddingVertical: 8, paddingHorizontal: 20,
  },
  buttonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '600' },
  sectionHeader: {
    paddingHorizontal: 21, paddingTop: 16, paddingBottom: 8,
    fontSize: 15, fontWeight: '600', color: '#C5C5C5', backgroundColor: '#FFFFFF',
  },
});

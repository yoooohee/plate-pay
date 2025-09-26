import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { getPendingOrderHistory } from '../../../shared/api/orderApi';
import { PendingOrderHistory } from '../../../types/type';
import AppHeader from '../../../shared/ui/AppHeader';

export default function HomeScreen() {
  const navigation = useNavigation();
  const [pendingOrder, setPendingOrder] = useState<PendingOrderHistory | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const pendingOrderData = await getPendingOrderHistory();
      setPendingOrder(pendingOrderData);
    } catch (e: any) {
      if (e.response && e.response.status !== 200) {
        setPendingOrder(null);
      } else {
        console.error('Failed to fetch pending order history:', e);
        setError('데이터를 불러오는 데 실패했습니다.');
      }
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchData();
    }, []),
  );

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat('ko-KR').format(amount) + '원';

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 40 }} />
      );
    }

    if (error) {
      return <Text style={styles.errorText}>{error}</Text>;
    }

    const hasPendingOrder =
      !!pendingOrder && !!pendingOrder.orders && pendingOrder.orders.length > 0;

    return (
      <>
        {/* ===== 주문 중 박스 ===== */}
        <View style={styles.section}>
          {hasPendingOrder ? (
            <View style={styles.ordersBox}>
              {/* 헤더: 좌측 제목 / 우측 주차장이름 */}
              <View style={styles.ordersHeaderRow}>
                <Text style={styles.ordersTitle}>주문 중</Text>
                <Text style={styles.parkingName}>{pendingOrder!.parkingLotName}</Text>
              </View>

              {/* 주문 항목들 (필카드 스타일) */}
              {pendingOrder!.orders.map(order => (
                <TouchableOpacity
                  key={order.orderHistoryId}
                  activeOpacity={0.85}
                  style={styles.orderItem}
                  onPress={() => {
                    // navigation.navigate('OrderDetail', { id: order.orderHistoryId });
                  }}
                >
                  {/* minWidth:0 이 있어야 가로축에서 공간을 양보하며 ... 이 동작합니다 */}
                  <View style={{ flex: 1, minWidth: 0, paddingRight: 10 }}>
                    <Text
                      style={styles.orderStore}
                      numberOfLines={2}                 // ✅ 최대 2줄
                      ellipsizeMode="tail"              // ✅ 넘치면 …
                    >
                      {order.storeName}
                    </Text>
                  </View>
                  <View style={{ alignItems: 'flex-end' }}>
                    <Text style={styles.orderPrice}>{formatCurrency(order.cost)}</Text>
                  </View>
                </TouchableOpacity>
              ))}

              {/* 총액 푸터 */}
              <View style={styles.totalRow}>
                <Text style={styles.totalLabel}>총액</Text>
                <Text style={styles.totalValue}>
                  {formatCurrency(
                    typeof pendingOrder!.totalCost === 'number'
                      ? pendingOrder!.totalCost
                      : pendingOrder!.orders.reduce((s, o) => s + (o?.cost || 0), 0)
                  )}
                </Text>
              </View>
            </View>
          ) : (
            <View style={styles.ordersBox}>
              <View style={styles.ordersHeaderRow}>
                <Text style={styles.ordersTitle}>주문 중</Text>
                <Text style={styles.parkingName}>—</Text>
              </View>
              <View style={[styles.orderItem, { justifyContent: 'center' }]}>
                <Text style={styles.emptyText}>주문 내역이 없습니다.</Text>
              </View>
            </View>
          )}
        </View>

        {/* ===== 결제 계좌 ===== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>결제 계좌</Text>
          {pendingOrder ? (
            <View style={[styles.card, styles.rowBetween]}>
              <View style={styles.row}>
                <View style={styles.bankIcon} />
                <View>
                  <Text style={styles.bankName}>{pendingOrder.bankName}</Text>
                  <Text style={styles.accountNumber}>{pendingOrder.accountNo}</Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color="#8E8E93" />
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={styles.text}>진행중인 결제가 없어 표시할 계좌가 없습니다.</Text>
            </View>
          )}
        </View>

        {/* ===== 결제 차량 ===== */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>결제 차량</Text>
          {pendingOrder ? (
            <View style={[styles.card, styles.rowBetween]}>
              <Text style={styles.carNumber}>{pendingOrder.plateNum}</Text>
            </View>
          ) : (
            <View style={styles.card}>
              <Text style={styles.text}>진행중인 결제가 없어 표시할 차량이 없습니다.</Text>
            </View>
          )}
        </View>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <AppHeader title="홈" rightType="profile" rightNavigateTo="ProfileStack" />
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
}

const CARD_BG = '#FFFFFF';
const CHIP_BG = '#F3F4F6';
const BORDER = '#E5E7EB';
const TITLE = '#0F172A';
const SUB = '#8E8E93';
const PRICE = '#0B1020';
const PRIMARY = '#0064FF';

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9F9' },
  scrollContent: { padding: 16 },

  section: { marginTop: 24 },

  /* ===== 주문 중 박스 ===== */
  ordersBox: {
    backgroundColor: CARD_BG,
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: BORDER,
  },
  ordersHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
    paddingLeft: 10,
    paddingRight: 10,
  },
  ordersTitle: { fontSize: 16, fontWeight: '700', color: TITLE },
  parkingName: { fontSize: 12, color: SUB },

  orderItem: {
    backgroundColor: CHIP_BG,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
    minHeight: 55,                 // ✅ 고정 높이 → 최소 높이
  },
  orderStore: {
    fontSize: 15,
    fontWeight: '700',
    color: TITLE,
    lineHeight: 20,
    flexShrink: 1,                 // ✅ 가로 공간 부족 시 줄임표 허용
  },
  orderPrice: { fontSize: 15, fontWeight: '700', color: PRICE },

  /* 총액 푸터 */
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderTopWidth: 1,
    borderTopColor: BORDER,
    marginTop: 12,
    paddingTop: 12,
    paddingHorizontal: 10,
  },
  totalLabel: { fontSize: 14, fontWeight: '700', color: TITLE },
  totalValue: { fontSize: 16, fontWeight: '800', color: PRICE },

  emptyText: { color: SUB, fontSize: 13 },

  /* ===== 공통 카드/섹션 ===== */
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12, color: '#000' },
  text: { fontSize: 14, color: '#555' },

  card: {
    backgroundColor: CARD_BG,
    borderRadius: 12,
    padding: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 3,
  },

  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { justifyContent: 'space-between' },

  bankIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E0E0E0',
    marginRight: 12,
  },
  bankName: { fontSize: 16, fontWeight: '500', color: '#000' },
  accountNumber: { fontSize: 12, color: SUB, marginTop: 5 },

  carNumber: { fontSize: 16, fontWeight: '500', color: '#000' },

  errorText: { textAlign: 'center', marginTop: 20, color: 'red', fontSize: 16 },
});

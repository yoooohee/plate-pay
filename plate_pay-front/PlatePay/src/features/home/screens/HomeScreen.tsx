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

export default function HomeScreen() {
  const navigation = useNavigation();
  const [pendingOrder, setPendingOrder] = useState<PendingOrderHistory | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      // 파라미터 없이 pending API만 호출합니다.
      const pendingOrderData = await getPendingOrderHistory();
      setPendingOrder(pendingOrderData);
    } catch (e: any) {
      // 404 등 미결제 내역이 없는 경우를 정상 처리합니다.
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

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR').format(amount) + '원';
  };

  const renderContent = () => {
    if (loading) {
      return (
        <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 40 }} />
      );
    }

    if (error) {
      return <Text style={styles.errorText}>{error}</Text>;
    }

    // 모든 정보는 pendingOrder 상태 하나에서 가져옵니다.
    const hasPendingOrder =
      pendingOrder && pendingOrder.orders && pendingOrder.orders.length > 0;

    return (
      <>
        {/* Orders Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>주문 중</Text>
          {hasPendingOrder ? (
            pendingOrder.orders.map(order => (
              <View key={order.orderHistoryId} style={styles.card}>
                <View>
                  <Text style={styles.orderStore}>{order.storeName}</Text>
                  <Text style={styles.orderTime}>
                    {pendingOrder.parkingLotName}
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.orderPrice}>
                    {formatCurrency(order.cost)}
                  </Text>
                  <Text style={styles.orderType}>상품구매</Text>
                </View>
              </View>
            ))
          ) : (
            <View style={styles.card}>
              <Text>주문 내역이 없습니다.</Text>
            </View>
          )}
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>결제 계좌</Text>
          {pendingOrder ? (
            <View style={[styles.card, styles.rowBetween]}>
              <View style={styles.row}>
                <View style={styles.bankIcon} />
                <View>
                  <Text style={styles.bankName}>{pendingOrder.bankName}</Text>
                  <Text style={styles.accountNumber}>
                    {pendingOrder.accountNo}
                  </Text>
                </View>
              </View>
              <Icon name="chevron-forward" size={20} color="#8E8E93" />
            </View>
          ) : (
            <View style={styles.card}>
              <Text>진행중인 결제가 없어 표시할 계좌가 없습니다.</Text>
            </View>
          )}
        </View>

        {/* Vehicle Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>결제 차량</Text>
          {pendingOrder ? (
            <View style={[styles.card, styles.rowBetween]}>
              <Text style={styles.carNumber}>{pendingOrder.plateNum}</Text>
              {/* API 응답에 차량 모델이 없으므로 해당 UI는 제거합니다. */}
            </View>
          ) : (
            <View style={styles.card}>
              <Text>진행중인 결제가 없어 표시할 차량이 없습니다.</Text>
            </View>
          )}
        </View>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={{ width: 30 }} />
        <Text style={styles.headerTitle}>홈</Text>
        <TouchableOpacity onPress={() => navigation.navigate('ProfileStack' as never)}>
          <Icon name="person-circle-outline" size={30} color="#333" />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9F9' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#EFEFEF',
  },
  headerTitle: { flex: 1, textAlign: 'center', fontSize: 22, fontWeight: 'bold' },
  scrollContent: { padding: 16 },
  section: { marginTop: 24 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  card: {
    backgroundColor: 'white',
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
  orderStore: { fontSize: 16, fontWeight: 'bold', color: '#111' },
  orderTime: { fontSize: 12, color: '#8E8E93', marginTop: 4 },
  orderPrice: { fontSize: 16, fontWeight: 'bold' },
  orderType: { fontSize: 12, color: '#8E8E93', marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { justifyContent: 'space-between' },
  bankIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E0E0E0',
    marginRight: 12,
  },
  bankName: { fontSize: 16, fontWeight: '500' },
  accountNumber: { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  carNumber: { fontSize: 16, fontWeight: '500' },
  carName: { fontSize: 16, color: '#555' }, // 이 스타일은 더 이상 사용되지 않습니다.
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    color: 'red',
    fontSize: 16,
  },
});

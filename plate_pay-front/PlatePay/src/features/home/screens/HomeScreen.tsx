import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  Switch,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';
import { getPendingOrderHistory } from '../../../shared/api/orderApi';
import { PendingOrderHistory } from '../../../types/type';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function HomeScreen() {
  const [isActivated, setIsActivated] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<PendingOrderHistory | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPendingOrder = async () => {
      if (isActivated) {
        setLoading(true);
        setError(null);
        try {
          // TODO: This should be replaced with the actual registered vehicle number.
          const plateNum = '227루1837';
          const data = await getPendingOrderHistory(plateNum);
          setPendingOrder(data);
        } catch (e) {
          setError('결제 내역을 불러오는 데 실패했습니다.');
        } finally {
          setLoading(false);
        }
      } else {
        setPendingOrder(null);
      }
    };

    fetchPendingOrder();
  }, [isActivated]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ko-KR').format(amount) + '원';
  }

  const renderContent = () => {
    if (loading) {
      return <ActivityIndicator size="large" color="#007AFF" style={{ marginTop: 20 }} />;
    }

    if (error) {
      return <Text style={styles.errorText}>{error}</Text>;
    }

    if (!pendingOrder) {
      return null;
    }

    return (
      <>
        {/* Orders Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>주문 중</Text>
          {/* ▼▼▼▼▼ 이 부분을 수정해주세요 ▼▼▼▼▼ */}
          {pendingOrder.orders && pendingOrder.orders.length > 0 ? (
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
          {/* ▲▲▲▲▲ 여기까지 수정해주세요 ▲▲▲▲▲ */}
        </View>

        {/* Account Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>결제 계좌</Text>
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
        </View>
        
        {/* Vehicle Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>결제 차량</Text>
          <View style={[styles.card, styles.rowBetween]}>
              <Text style={styles.carNumber}>{pendingOrder.plateNum}</Text>
          </View>
        </View>
      </>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>홈</Text>
        <Icon name="person-circle-outline" size={30} color="#333" />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Toggle Section */}
        <View style={styles.toggleContainer}>
          <Text style={styles.toggleText}>
            PlatePay {isActivated ? '활성화' : '비활성화'}
          </Text>
          <Switch
            trackColor={{ false: '#767577', true: '#81b0ff' }}
            thumbColor={isActivated ? '#007AFF' : '#f4f3f4'}
            onValueChange={() => setIsActivated(previousState => !previousState)}
            value={isActivated}
          />
        </View>

        {isActivated && renderContent()}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9F9F9' },
  header: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    padding: 16, backgroundColor: 'white',
    borderBottomWidth: 1, borderBottomColor: '#EFEFEF'
  },
  headerTitle: { fontSize: 22, fontWeight: 'bold' },
  scrollContent: { padding: 16, },
  toggleContainer: {
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    backgroundColor: 'white', borderRadius: 12,
    padding: 16, elevation: 2, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 5
  },
  toggleText: { fontSize: 16, fontWeight: '500', color: '#333' },
  section: { marginTop: 24, },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 12 },
  card: {
    backgroundColor: 'white', borderRadius: 12, padding: 16,
    flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center',
    marginBottom: 8, elevation: 1, shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 3
  },
  orderStore: { fontSize: 16, fontWeight: 'bold', color: '#111' },
  orderTime: { fontSize: 12, color: '#8E8E93', marginTop: 4 },
  orderPrice: { fontSize: 16, fontWeight: 'bold' },
  orderType: { fontSize: 12, color: '#8E8E93', marginTop: 4 },
  row: { flexDirection: 'row', alignItems: 'center' },
  rowBetween: { justifyContent: 'space-between' },
  bankIcon: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#E0E0E0', marginRight: 12 },
  bankName: { fontSize: 16, fontWeight: '500' },
  accountNumber: { fontSize: 12, color: '#8E8E93', marginTop: 2 },
  carNumber: { fontSize: 16, fontWeight: '500' },
  carName: { fontSize: 16, color: '#555' },
  errorText: {
    textAlign: 'center',
    marginTop: 20,
    color: 'red',
    fontSize: 16,
  },
});

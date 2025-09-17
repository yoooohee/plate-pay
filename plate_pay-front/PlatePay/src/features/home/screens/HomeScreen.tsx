import React, { useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  Switch,
  StyleSheet,
  ScrollView,
} from 'react-native';
import Icon from 'react-native-vector-icons/Ionicons';

const MOCK_ORDERS = [
  { store: '채선네 과일', time: '어제 19:20', price: '2,500원', type: '상품구매' },
  { store: '올리브영', time: '어제 19:20', price: '2,500원', type: '상품구매' },
  { store: '한강공원 주차장', time: '어제 19:20', price: '2,500원', type: '주차요금' },
];

export default function HomeScreen() {
  const [isActivated, setIsActivated] = useState(false);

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

        {isActivated && (
          <>
            {/* Orders Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>주문 중</Text>
              {MOCK_ORDERS.map((order, index) => (
                <View key={index} style={styles.card}>
                  <View>
                    <Text style={styles.orderStore}>{order.store}</Text>
                    <Text style={styles.orderTime}>{order.time}</Text>
                  </View>
                  <View style={{alignItems: 'flex-end'}}>
                    <Text style={styles.orderPrice}>{order.price}</Text>
                    <Text style={styles.orderType}>{order.type}</Text>
                  </View>
                </View>
              ))}
            </View>

            {/* Account Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>결제 계좌</Text>
              <View style={[styles.card, styles.rowBetween]}>
                <View style={styles.row}>
                  <View style={styles.bankIcon} />
                  <View>
                    <Text style={styles.bankName}>KB국민은행</Text>
                    <Text style={styles.accountNumber}>1234-56-****789 (홍길동)</Text>
                  </View>
                </View>
                <Icon name="chevron-forward" size={20} color="#8E8E93" />
              </View>
            </View>
            
            {/* Vehicle Section */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>결제 차량</Text>
              <View style={[styles.card, styles.rowBetween]}>
                  <Text style={styles.carNumber}>12가 3456</Text>
                  <Text style={styles.carName}>AVANTE</Text>
              </View>
            </View>
          </>
        )}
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
});

import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';

const PaymentScreen = () => {
  const [selectedMethod, setSelectedMethod] = useState('card');

  const paymentMethods = [
    { id: 'card', name: '신용카드', icon: '💳' },
    { id: 'kakao', name: '카카오페이', icon: '💛' },
    { id: 'naver', name: '네이버페이', icon: '💚' },
    { id: 'bank', name: '계좌이체', icon: '🏦' },
  ];

  const handleMethodSelect = (methodId: string) => {
    setSelectedMethod(methodId);
    Alert.alert('결제수단 변경', `${paymentMethods.find(m => m.id === methodId)?.name}이 선택되었습니다.`);
  };

  return (
    <ScrollView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>💳 결제 수단</Text>
        <Text style={styles.subtitle}>원하는 결제 방법을 선택하세요</Text>
      </View>

      <View style={styles.methodsContainer}>
        <Text style={styles.sectionTitle}>결제 수단 선택</Text>
        {paymentMethods.map((method) => (
          <TouchableOpacity
            key={method.id}
            style={[
              styles.methodItem,
              selectedMethod === method.id && styles.selectedMethod,
            ]}
            onPress={() => handleMethodSelect(method.id)}
          >
            <Text style={styles.methodIcon}>{method.icon}</Text>
            <Text style={styles.methodName}>{method.name}</Text>
            {selectedMethod === method.id && (
              <Text style={styles.checkmark}>✓</Text>
            )}
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.infoContainer}>
        <Text style={styles.sectionTitle}>결제 정보</Text>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>수수료</Text>
          <Text style={styles.infoValue}>무료</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>결제 한도</Text>
          <Text style={styles.infoValue}>1회 50만원</Text>
        </View>
        <View style={styles.infoItem}>
          <Text style={styles.infoLabel}>환불 처리</Text>
          <Text style={styles.infoValue}>즉시 처리</Text>
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#4CAF50',
    padding: 30,
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#E8F5E8',
  },
  methodsContainer: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  methodItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    marginBottom: 12,
  },
  selectedMethod: {
    borderColor: '#4CAF50',
    backgroundColor: '#f8fff8',
  },
  methodIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  methodName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    flex: 1,
  },
  checkmark: {
    fontSize: 20,
    color: '#4CAF50',
    fontWeight: 'bold',
  },
  infoContainer: {
    backgroundColor: 'white',
    margin: 16,
    padding: 20,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  infoItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  infoLabel: {
    fontSize: 16,
    color: '#666',
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
});

export default PaymentScreen;
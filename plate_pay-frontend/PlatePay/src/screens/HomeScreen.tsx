import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';
import {useAuth} from '../context/AuthContext';

const HomeScreen = () => {
  const {isLoggedIn} = useAuth();

  return (
    <ScrollView style={styles.container}>
      {/* Car Info Card or Login Prompt */}
      {isLoggedIn ? (
        <View style={styles.carInfoCard}>
          <View style={styles.carInfoLeft}>
            <View style={styles.carIconContainer}>
              <Icon name="directions-car" size={28} color="white" />
            </View>
            <View style={styles.plateInfo}>
              <Text style={styles.plateNumber}>12가 3456</Text>
              <Text style={styles.ownerInfo}>김철수님의 차량</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.activeButton}>
            <Text style={styles.activeButtonText}>활성</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.loginPromptCard}>
          <View style={styles.carInfoLeft}>
            <View style={styles.carIconContainer}>
              <Icon name="directions-car" size={28} color="white" />
            </View>
            <View style={styles.plateInfo}>
              <Text style={styles.plateNumber}>로그인이 필요합니다</Text>
              <Text style={styles.ownerInfo}>PlatePay를 이용하려면 로그인해주세요</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.loginCardButton}>
            <Text style={styles.loginCardButtonText}>로그인</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Welcome Section */}
      {isLoggedIn && (
        <View style={styles.welcomeCard}>
          <View style={styles.locationIcon}>
            <Icon name="location-on" size={24} color="#2196F3" />
          </View>
          <View style={styles.welcomeContent}>
            <Text style={styles.welcomeTitle}>경부고속도로 천안휴게소</Text>
            <Text style={styles.welcomeSubtitle}>
              반갑습니다. Plate-Pay가 활성화{'\n'}되었습니다.
            </Text>
            <Text style={styles.welcomeTime}>입차: 14:25</Text>
          </View>
          <TouchableOpacity style={styles.detailButton}>
            <Text style={styles.detailButtonText}>상세보기</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Quick Actions */}
      {isLoggedIn && (
        <View style={styles.quickActions}>
          <TouchableOpacity style={styles.actionButton}>
            <Icon name="search" size={24} color="#666" />
            <Text style={styles.actionText}>매장 찾기</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.actionButton}>
            <Icon name="history" size={24} color="#666" />
            <Text style={styles.actionText}>결제 내역</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Recent Payments */}
      <View style={styles.recentPayments}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>최근 결제 내역</Text>
          <TouchableOpacity>
            <Text style={styles.viewAllText}>전체보기</Text>
          </TouchableOpacity>
        </View>
        
        {isLoggedIn ? (
          <>
            <View style={styles.paymentItem}>
              <View>
                <Text style={styles.paymentStore}>경부고속도로 천안휴게소</Text>
                <Text style={styles.paymentDetail}>아메리카노, 주차요금</Text>
                <Text style={styles.paymentDate}>2시간 전</Text>
              </View>
              <Text style={styles.paymentAmount}>18,500원</Text>
            </View>
            <View style={styles.paymentItem}>
              <View>
                <Text style={styles.paymentStore}>롯데마트 주차장</Text>
                <Text style={styles.paymentDetail}>주차요금</Text>
                <Text style={styles.paymentDate}>1일 전</Text>
              </View>
              <Text style={styles.paymentAmount}>3,000원</Text>
            </View>
            <View style={styles.paymentItem}>
              <View>
                <Text style={styles.paymentStore}>스타벅스 DT 강남점</Text>
                <Text style={styles.paymentDetail}>카페라떼, 샌드위치</Text>
                <Text style={styles.paymentDate}>3일 전</Text>
              </View>
              <Text style={styles.paymentAmount}>12,000원</Text>
            </View>
          </>
        ) : (
          <View style={styles.loginPrompt}>
            <Text style={styles.loginPromptText}>
              결제내역을 보려면 로그인이 필요합니다
            </Text>
          </View>
        )}
      </View>

      {/* Monthly Stats */}
      {isLoggedIn && (
        <View style={styles.monthlyStats}>
          <Text style={styles.statsTitle}>이번 달 사용 현황</Text>
          <View style={styles.statsContainer}>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>27</Text>
              <Text style={styles.statLabel}>결제 횟수</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={styles.statNumber}>485,000</Text>
              <Text style={styles.statLabel}>총 결제액</Text>
            </View>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, {color: '#4CAF50'}]}>15,200</Text>
              <Text style={styles.statLabel}>절약된 시간(초)</Text>
            </View>
          </View>
        </View>
      )}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  // Car Info Card
  carInfoCard: {
    backgroundColor: '#3B4A5C',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    margin: 16,
    marginBottom: 8,
  },
  loginPromptCard: {
    backgroundColor: '#6B7C93',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 16,
    margin: 16,
    marginBottom: 8,
  },
  carInfoLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  carIconContainer: {
    backgroundColor: 'rgba(255,255,255,0.2)',
    padding: 12,
    borderRadius: 50,
    marginRight: 16,
  },
  plateInfo: {
    flex: 1,
  },
  plateNumber: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 4,
  },
  ownerInfo: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  activeButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  activeButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  loginCardButton: {
    backgroundColor: '#2196F3',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  loginCardButtonText: {
    color: 'white',
    fontSize: 14,
    fontWeight: 'bold',
  },
  // Welcome Card
  welcomeCard: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  locationIcon: {
    marginRight: 12,
  },
  welcomeContent: {
    flex: 1,
  },
  welcomeTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 14,
    color: '#666',
    lineHeight: 20,
    marginBottom: 4,
  },
  welcomeTime: {
    fontSize: 12,
    color: '#999',
  },
  detailButton: {
    backgroundColor: '#4CAF50',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  detailButtonText: {
    color: 'white',
    fontSize: 12,
    fontWeight: 'bold',
  },
  // Quick Actions
  quickActions: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 8,
    gap: 8,
  },
  actionButton: {
    flex: 1,
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center',
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  actionText: {
    fontSize: 14,
    color: '#333',
    fontWeight: '600',
    marginTop: 8,
  },
  // Recent Payments
  recentPayments: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  viewAllText: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '600',
  },
  paymentItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  paymentStore: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
    marginBottom: 2,
  },
  paymentDetail: {
    fontSize: 12,
    color: '#666',
    marginBottom: 2,
  },
  paymentDate: {
    fontSize: 12,
    color: '#999',
  },
  paymentAmount: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
  },
  loginPrompt: {
    padding: 20,
    alignItems: 'center',
  },
  loginPromptText: {
    fontSize: 16,
    color: '#666',
    textAlign: 'center',
  },
  // Monthly Stats
  monthlyStats: {
    backgroundColor: 'white',
    margin: 16,
    marginTop: 8,
    padding: 16,
    borderRadius: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  statsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 16,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 12,
    color: '#666',
    textAlign: 'center',
  },
});

export default HomeScreen;
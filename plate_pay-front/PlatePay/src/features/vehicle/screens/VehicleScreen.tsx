import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Modal,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import Ionicons from 'react-native-vector-icons/Ionicons';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { Car } from '../../../types/type';
import { getMyCars, deleteCar } from '../../../shared/api/carApi';

// registrationContent는 컴포넌트 바깥에 정의하는 것이 좋습니다.
const RegistrationContent = ({ navigation }) => (
  <>
    <TouchableOpacity
      style={styles.addButton}
      onPress={() => navigation.navigate('VehicleRegistration')}
    >
      <Text style={styles.addButtonText}>+ 새 차량 등록</Text>
    </TouchableOpacity>
    <View style={styles.infoBox}>
      <Text style={styles.infoTitle}>차량 등록 안내</Text>
      <Text style={styles.infoText}>
        • 한 명의 사용자가 여러 차량을 등록할 수 있습니다
      </Text>
      <Text style={styles.infoText}>
        • 동일한 차량 번호는 한 명만 등록 가능합니다
      </Text>
    </View>
  </>
);


const VehicleScreen = ({ navigation }) => {
  const [vehicles, setVehicles] = useState<Car[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Car | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const fetchVehicles = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getMyCars();
      setVehicles(data);
    } catch (err) {
      setError('차량 목록을 불러오는 데 실패했습니다.');
    } finally {
      setIsLoading(false);
    }
  };

  useFocusEffect(
    React.useCallback(() => {
      fetchVehicles();
    }, []),
  );

  const handleDeletePress = (vehicle: Car) => {
    setSelectedVehicle(vehicle);
    setModalVisible(true);
  };

  const handleConfirmDelete = async () => {
    if (selectedVehicle) {
      setIsDeleting(true);
      try {
        await deleteCar(selectedVehicle.carUid);
        await fetchVehicles();
        Alert.alert('성공', '차량이 삭제되었습니다.');
      } catch (err) {
        Alert.alert('오류', '차량 삭제에 실패했습니다.');
      } finally {
        setIsDeleting(false);
        setModalVisible(false);
        setSelectedVehicle(null);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View style={{ width: 30 }} />
        <Text style={styles.headerTitle}>차량</Text>
        <TouchableOpacity
          onPress={() => navigation.navigate('ProfileStack' as never)}
        >
          <Ionicons name="person-circle-outline" size={30} color="#333" />
        </TouchableOpacity>
      </View>

      {/* --- renderContent 함수의 로직이 바로 여기로 들어옵니다 --- */}
      {isLoading ? (
        <ActivityIndicator size="large" style={styles.centered} />
      ) : error ? (
        <Text style={styles.centered}>{error}</Text>
      ) : vehicles.length === 0 ? (
        <View style={styles.emptyContainer}>
          <RegistrationContent navigation={navigation} />
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.listContainer}>
          {vehicles.map(vehicle => (
            <View key={vehicle.carUid} style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.carNickname}>{vehicle.nickName}</Text>
              </View>
              <View style={styles.cardBody}>
                <Text style={styles.plateNumber}>{vehicle.plateNum}</Text>
                <Text style={styles.modelText}>{vehicle.carModel}</Text>
              </View>
              <View style={styles.cardFooter}>
                <TouchableOpacity onPress={() => handleDeletePress(vehicle)}>
                  <Icon name="trash" size={24} color="#555" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
          <RegistrationContent navigation={navigation} />
        </ScrollView>
      )}

      <Modal
        animationType="fade"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>삭제하시겠습니까?</Text>
            <Text style={styles.modalSubtitle}>
              이 작업은 되돌릴 수 없습니다
            </Text>
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[
                  styles.modalButton,
                  styles.deleteButton,
                  isDeleting && styles.buttonDisabled,
                ]}
                onPress={handleConfirmDelete}
                disabled={isDeleting}
              >
                {isDeleting ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.deleteButtonText}>삭제</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F9FAFB' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#FFFFFF',
    shadowColor: 'rgba(0, 0, 0, 0.25)',
    shadowOffset: { width: 0, height: 0.5 },
    shadowOpacity: 1,
    shadowRadius: 4,
    elevation: 2,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    color: '#1A3366',
  },
  listContainer: { padding: 20, paddingBottom: 100 },
  emptyContainer: { flex: 1, justifyContent: 'center', padding: 20 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.08)',
    marginBottom: 20,
    overflow: 'hidden',
  },
  cardHeader: {
    padding: 15,
    backgroundColor: '#F0F8FF',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.08)',
  },
  carNickname: { fontSize: 18, fontWeight: 'bold', color: '#007AFF' },
  cardBody: { padding: 20, alignItems: 'center' },
  plateNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1A365D',
    marginBottom: 10,
  },
  modelText: { fontSize: 18, color: '#61616B' },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    padding: 15,
    borderTopWidth: 1,
    borderTopColor: 'rgba(0, 0, 0, 0.08)',
  },
  addButton: {
    backgroundColor: '#0064FF',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 20,
  },
  addButtonText: { color: '#FFFFFF', fontSize: 12, fontWeight: '700' },
  infoBox: {
    borderWidth: 1,
    borderColor: '#1A3366',
    backgroundColor: '#F0FAFF',
    borderRadius: 8,
    padding: 15,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A3366',
    marginBottom: 10,
  },
  infoText: { fontSize: 11, color: '#61616B', lineHeight: 13 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 20,
    width: '85%',
    alignItems: 'center',
  },
  modalTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 10 },
  modalSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 25,
    textAlign: 'center',
  },
  modalButtonContainer: { flexDirection: 'row', width: '100%' },
  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  cancelButton: {
    backgroundColor: '#FFF',
    borderWidth: 1,
    borderColor: '#CCC',
    marginRight: 10,
  },
  cancelButtonText: { color: '#333', fontSize: 16, fontWeight: '600' },
  deleteButton: { backgroundColor: '#FF3B30' },
  deleteButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '600' },
  buttonDisabled: { backgroundColor: '#A9A9A9' },
});

export default VehicleScreen;

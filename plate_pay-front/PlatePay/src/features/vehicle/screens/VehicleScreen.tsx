import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  ScrollView,
  Modal,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome';
import { SafeAreaView } from 'react-native-safe-area-context';

interface Vehicle {
  id: number;
  plateNumber: string;
  model: string;
  year: number;
  registrationDate: string;
  imageUrl: string;
}

// 차량이 없을 때 UI를 테스트하기 위해 초기 데이터를 비워둡니다.
const initialVehicles: Vehicle[] = [];

const VehicleScreen = ({ navigation }) => {
  const [vehicles, setVehicles] = useState<Vehicle[]>(initialVehicles);
  const [isModalVisible, setModalVisible] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);

  const handleDeletePress = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setModalVisible(true);
  };

  const handleConfirmDelete = () => {
    if (selectedVehicle) {
      setVehicles(vehicles.filter(v => v.id !== selectedVehicle.id));
      setModalVisible(false);
      setSelectedVehicle(null);
    }
  };

  // "새 차량 등록" 버튼과 안내창을 재사용 가능한 컴포넌트로 분리합니다.
  const registrationContent = (
    <>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate('VehicleRegistration')}
      >
        <Text style={styles.addButtonText}>+ 새 차량 등록</Text>
      </TouchableOpacity>
      <View style={styles.infoBox}>
        <Text style={styles.infoTitle}>차량 등록 안내</Text>
        <Text style={styles.infoText}> • 한 명의 사용자가 여러 차량을 등록할 수 있습니다</Text>
        <Text style={styles.infoText}> • 동일한 차량 번호는 한 명만 등록 가능합니다</Text>
      </View>
    </>
  );

  return (
    <SafeAreaView style={styles.container}>
      {vehicles.length > 0 ? (
        // 차량이 있을 경우: 스크롤 뷰를 사용
        <ScrollView contentContainerStyle={styles.listContainer}>
          {vehicles.map(vehicle => (
            <View key={vehicle.id} style={styles.card}>
              <Image source={{ uri: vehicle.imageUrl }} style={styles.carImage} />
              <View style={styles.cardFooter}>
                <View>
                  <Text style={styles.plateNumber}>{vehicle.plateNumber}</Text>
                  <Text style={styles.modelText}>{`${vehicle.model} (${vehicle.year}년)`}</Text>
                  <Text style={styles.dateText}>{`등록일: ${vehicle.registrationDate}`}</Text>
                </View>
                <TouchableOpacity onPress={() => handleDeletePress(vehicle)}>
                  <Icon name="trash" size={24} color="#555" />
                </TouchableOpacity>
              </View>
            </View>
          ))}
          {registrationContent}
        </ScrollView>
      ) : (
        // 차량이 없을 경우: 가운데 정렬을 위한 뷰를 사용
        <View style={styles.emptyContainer}>{registrationContent}</View>
      )}

      {/* 삭제 확인 모달 */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>삭제하시겠습니까?</Text>
            <Text style={styles.modalSubtitle}>이 작업은 되돌릴 수 없습니다</Text>
            <View style={styles.modalButtonContainer}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.cancelButtonText}>취소</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.deleteButton]}
                onPress={handleConfirmDelete}
              >
                <Text style={styles.deleteButtonText}>삭제</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F7F7F7',
  },
  listContainer: {
    padding: 20,
    paddingBottom: 100, // 하단 탭 바와의 겹침 방지
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center', // 세로 가운데 정렬
    padding: 20,
  },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5E5EA',
    marginBottom: 20,
    overflow: 'hidden',
  },
  carImage: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
  },
  plateNumber: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#000',
  },
  modelText: {
    fontSize: 16,
    color: '#333',
    marginTop: 4,
  },
  dateText: {
    fontSize: 14,
    color: '#888',
    marginTop: 4,
  },
  addButton: {
    backgroundColor: '#007AFF',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  addButtonText: {
    color: '#FFFFFF',
    fontSize: 18,
    fontWeight: '600',
  },
  infoBox: {
    borderWidth: 1,
    borderColor: '#007AFF',
    backgroundColor: '#F0F8FF',
    borderRadius: 12,
    padding: 15,
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000',
    marginBottom: 10,
  },
  infoText: {
    fontSize: 14,
    color: '#333',
    lineHeight: 22,
  },
  // Modal Styles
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
  modalTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  modalSubtitle: {
    fontSize: 16,
    color: '#666',
    marginBottom: 25,
    textAlign: 'center',
  },
  modalButtonContainer: {
    flexDirection: 'row',
    width: '100%',
  },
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
  cancelButtonText: {
    color: '#333',
    fontSize: 16,
    fontWeight: '600',
  },
  deleteButton: {
    backgroundColor: '#FF3B30',
  },
  deleteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default VehicleScreen;

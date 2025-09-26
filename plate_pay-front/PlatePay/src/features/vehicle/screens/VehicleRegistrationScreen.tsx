import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
  ActivityIndicator,
  Alert,
} from 'react-native';
import Icon from 'react-native-vector-icons/FontAwesome5';
import Ionicons from 'react-native-vector-icons/Ionicons';
import {
  startVehicleRegistration,
  confirmVehicleRegistration,
} from '../../../shared/api/carApi';
import { VehicleRegistrationRequest } from '../../../types/type';
import { SafeAreaView } from 'react-native-safe-area-context';

const PRIMARY = '#0064FF';

const StepIndicator = ({ currentStep }: { currentStep: number }) => {
  return (
    <View style={styles.stepIndicatorContainer}>
      {[1, 2, 3].map((step, index) => (
        <React.Fragment key={step}>
          <View
            style={[
              styles.step,
              currentStep === step && styles.stepActive,
              currentStep > step && styles.stepCompleted,
            ]}
          >
            {currentStep > step ? (
              <Icon name="check" size={14} color="#FFF" />
            ) : (
              <Text
                style={[
                  styles.stepText,
                  currentStep >= step && styles.stepTextActive,
                ]}
              >
                {step}
              </Text>
            )}
          </View>
          {index < 2 && (
            <View
              style={[
                styles.stepConnector,
                currentStep > step && styles.stepConnectorActive,
              ]}
            />
          )}
        </React.Fragment>
      ))}
    </View>
  );
};

const InfoBox = () => (
  <View style={styles.infoBox}>
    <Text style={styles.infoTitle}>차량 소유주 확인</Text>
    <Text style={styles.infoText}>
      입력하신 차량 번호의 소유주 확인을 위해 간단한 인증 절차가 진행됩니다.
      차량번호와 주민등록번호로 본인 확인이 가능합니다.
    </Text>
  </View>
);

const VehicleRegistrationScreen = ({ navigation }) => {
  const [step, setStep] = useState(1);
  const [plateNumber, setPlateNumber] = useState('');
  const [nickname, setNickname] = useState('');
  const [name, setName] = useState('');
  const [rrn, setRrn] = useState('');
  const [rrnBack, setRrnBack] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // ✅ VerifyAccountScreen과 동일하게: 완료 화면에서 자동 복귀
  useEffect(() => {
    if (step === 4) {
      const t = setTimeout(() => navigation.popToTop(), 1500);
      return () => clearTimeout(t);
    }
  }, [step, navigation]);

  const handleNext = async () => {
    if (step === 1) {
      if (!plateNumber || !nickname) {
        Alert.alert('입력 오류', '차량 번호와 닉네임을 모두 입력해주세요.');
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (!name || !rrn || !rrnBack) {
        Alert.alert('입력 오류', '이름과 주민등록번호를 모두 입력해주세요.');
        return;
      }
      setIsLoading(true);
      try {
        const registrationData: VehicleRegistrationRequest = {
          name: name,
          nickname: nickname,
          plateNum: plateNumber,
          ssn: `${rrn}${rrnBack}`,
        };
        await startVehicleRegistration(registrationData);
        setStep(3);
      } catch (error) {
        Alert.alert(
          '오류',
          '차량 소유주 확인에 실패했습니다. 입력 정보를 확인해주세요.',
        );
        setStep(5);
      } finally {
        setIsLoading(false);
      }
    }
  };

  const handleFinalRegistration = async () => {
    setIsLoading(true);
    try {
      await confirmVehicleRegistration();
      setStep(4); // ✅ 완료 화면으로
    } catch (error) {
      Alert.alert('등록 실패', '차량 등록 최종 확인에 실패했습니다.');
      setStep(5);
    } finally {
      setIsLoading(false);
    }
  };

  const Header = () => (
    <View style={styles.header}>
      <TouchableOpacity onPress={() => (step === 1 ? navigation.goBack() : setStep(prev => prev - 1))}>
        <Ionicons name="arrow-back" size={24} color="#1A365D" />
      </TouchableOpacity>
      <Text style={styles.headerTitle}>차량 등록</Text>
      <View style={{ width: 24 }} />
    </View>
  );

  const renderContent = () => {
    switch (step) {
      case 1:
        return (
          <>
            <Text style={styles.title}>차량 정보를 입력하세요</Text>
            <Text style={styles.subtitle}>
              등록된 차량 정보로 자동 결제가 진행됩니다
            </Text>
            <View style={styles.inputCard}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>차량 번호</Text>
                <TextInput
                  style={styles.input}
                  value={plateNumber}
                  onChangeText={setPlateNumber}
                  placeholder="12가3456"
                  placeholderTextColor="#999999"
                />
              </View>
              <View style={[styles.inputGroup, { marginBottom: 0 }]}>
                <Text style={styles.label}>차량 닉네임 (별칭)</Text>
                <TextInput
                  style={styles.input}
                  value={nickname}
                  onChangeText={setNickname}
                  placeholder="예: 아빠차, 파란 아반떼"
                  placeholderTextColor="#999999"
                />
              </View>
            </View>
          </>
        );
      case 2:
        return (
          <>
            <Text style={styles.title}>본인인증을 진행해주세요</Text>
            <Text style={styles.subtitle}>차량 소유주인지 확인합니다</Text>
            <View style={styles.inputCard}>
              <View style={styles.inputGroup}>
                <Text style={styles.label}>이름</Text>
                <TextInput
                  style={styles.input}
                  value={name}
                  onChangeText={setName}
                  placeholder="홍길동"
                  placeholderTextColor="#999999"
                />
              </View>
              <View style={[styles.inputGroup, { marginBottom: 0 }]}>
                <Text style={styles.label}>주민등록번호</Text>
                <View style={styles.rrnContainer}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    value={rrn}
                    onChangeText={setRrn}
                    keyboardType="number-pad"
                    maxLength={6}
                  />
                  <Text style={styles.rrnDash}>-</Text>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    value={rrnBack}
                    onChangeText={setRrnBack}
                    keyboardType="number-pad"
                    maxLength={7}
                    secureTextEntry
                  />
                </View>
              </View>
            </View>
          </>
        );
      case 3:
        return (
          <>
            <Text style={styles.title}>카카오 인증</Text>
            <Text style={styles.subtitle}>
              카카오톡에서 인증 요청을 확인하고 승인해 주세요. 인증 완료 후
              '내 차 등록하기' 버튼을 눌러주세요
            </Text>
            <InfoBox />
          </>
        );
      case 4:
        // ✅ VerifyAccountScreen의 완료 화면과 동일한 UI
        return (
          <View style={styles.completeContainer}>
            <View style={styles.checkCircle}>
              <Text style={styles.checkMark}>✓</Text>
            </View>
            <Text style={styles.completeText}>등록 완료!</Text>
          </View>
        );
      case 5:
        return (
          <View style={styles.resultContainer}>
            <View style={styles.failIconContainer}>
               <Icon name="exclamation" size={40} color="#FFFFFF" />
            </View>
            <Text style={styles.resultTitle}>등록에 실패했어요.</Text>
            <Text style={styles.resultSubtitle}>
              차량등록 상태가 유효하지 않습니다.
            </Text>
            <TouchableOpacity
              style={[styles.button, styles.resultButton]}
              onPress={() => setStep(1)}
            >
              <Text style={styles.buttonText}>다시 시도</Text>
            </TouchableOpacity>
          </View>
        );
      default:
        return null;
    }
  };

  const getButtonText = () => {
    if (step === 3) return '내 차 등록하기';
    return '다음';
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      {step < 4 && <Header />}
      {step <= 3 ? (
        <ScrollView contentContainerStyle={styles.container}>
          <View style={styles.contentWrapper}>
            <View>
              <StepIndicator currentStep={step} />
              {renderContent()}
            </View>
            <View>
              {step < 3 && <InfoBox />}
              <TouchableOpacity
                style={[styles.button, isLoading && styles.buttonDisabled]}
                onPress={step === 3 ? handleFinalRegistration : handleNext}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFF" />
                ) : (
                  <Text style={styles.buttonText}>{getButtonText()}</Text>
                )}
              </TouchableOpacity>
              <Text style={styles.footerText}>
                차량 번호 입력에 어려움이 있으신가요?{' '}
                <Text style={styles.footerLink}>도움말 보기</Text>
              </Text>
            </View>
          </View>
        </ScrollView>
      ) : (
        renderContent()
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FFFFFF' },
  container: { flexGrow: 1, backgroundColor: '#FFFFFF' },
  contentWrapper: {
    flex: 1,
    justifyContent: 'space-between',
    padding: 20,
    minHeight: Dimensions.get('window').height - 120,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 60,
    borderBottomWidth: 1,
    borderBottomColor: '#E6E6E6',
    paddingHorizontal: 16,
  },
  headerTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 18,
    fontWeight: '600',
    color: '#1A3366',
  },

  // step indicator
  stepIndicatorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 30,
    width: 200,
    alignSelf: 'center',
  },
  step: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#CCCCCC',
  },
  stepActive: {
    borderColor: '#1A3366',
    backgroundColor: '#648FDB'
  },
  stepCompleted: {
    backgroundColor: '#648FDB',
    borderColor: '#648FDB',
  },
  stepText: { fontSize: 14, fontWeight: '600', color: '#CCCCCC' },
  stepTextActive: { color: '#FFFFFF' },
  stepConnector: {
    flex: 1,
    height: 2,
    backgroundColor: '#D9D9D9',
  },
  stepConnectorActive: { backgroundColor: '#648FDB' },

  title: {
    textAlign: 'center',
    fontSize: 24,
    fontWeight: '700',
    color: '#1A3366',
    marginBottom: 16,
  },
  subtitle: {
    textAlign: 'center',
    fontSize: 14,
    color: '#999999',
    marginBottom: 30,
  },
  inputCard: {
    borderWidth: 1,
    borderColor: '#E6E6E6',
    borderRadius: 8,
    padding: 16,
    paddingTop: 24,
  },
  inputGroup: { marginBottom: 24 },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A3366',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#CCCCCC',
    borderRadius: 6,
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 18,
    color: '#333',
  },
  rrnContainer: { flexDirection: 'row', alignItems: 'center' },
  rrnDash: { marginHorizontal: 10, fontSize: 20, color: '#CCCCCC' },

  infoBox: {
    borderWidth: 1,
    borderColor: '#1A3366',
    backgroundColor: '#F0FAFF',
    borderRadius: 8,
    padding: 16,
    marginTop: 20,
  },
  infoTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#1A3366',
    marginBottom: 8,
  },
  infoText: { fontSize: 12, lineHeight: 15, color: '#61616B' },

  button: {
    backgroundColor: '#0064FF',
    height: 67,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
  },
  buttonDisabled: { backgroundColor: '#A9A9A9' },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 20,
    fontWeight: '700',
  },
  footerText: {
    textAlign: 'center',
    marginTop: 24,
    fontSize: 12,
    color: '#808080',
  },
  footerLink: { textDecorationLine: 'underline' },

  // ✅ 완료/실패 화면
  //   - 완료(step 4): VerifyAccountScreen과 동일한 스타일
  completeContainer: {
    flex: 1,
    backgroundColor: PRIMARY,
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  checkMark: { fontSize: 40, color: PRIMARY },
  completeText: { color: 'white', fontSize: 28, fontWeight: 'bold' },

  //   - 실패(step 5): 기존 실패 카드 유지
  resultContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: '#FFFFFF',
  },
  failIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 40,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FF5858',
    marginBottom: 40,
  },
  resultTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#1A3366',
    marginBottom: 16,
    textAlign: 'center',
  },
  resultSubtitle: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    marginBottom: 40,
    paddingHorizontal: 20,
  },
  resultButton: { width: '100%', height: 52 },
});

export default VehicleRegistrationScreen;

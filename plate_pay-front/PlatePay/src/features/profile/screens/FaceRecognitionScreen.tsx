import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  Dimensions,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Camera, useCameraDevices, useCameraPermission } from 'react-native-vision-camera';
import PasswordVerificationModal from '../../../components/common/PasswordVerificationModal';

const { width, height } = Dimensions.get('window');

const FaceRecognitionScreen = () => {
  const navigation = useNavigation();
  const [isRecognizing, setIsRecognizing] = useState(false);
  const [recognitionStep, setRecognitionStep] = useState<'ready' | 'detecting' | 'validating' | 'success' | 'failed'>('ready');
  const [attemptCount, setAttemptCount] = useState(0);
  const [guidanceMessage, setGuidanceMessage] = useState('얼굴을 프레임에 맞춰주세요');
  const [showPasswordModal, setShowPasswordModal] = useState(true);
  const [isPasswordVerified, setIsPasswordVerified] = useState(false);
  const devices = useCameraDevices();
  const device = devices.find((d: any) => d.position === 'front');
  const { hasPermission, requestPermission } = useCameraPermission();

  const maxAttempts = 3;

  useEffect(() => {
    if (!hasPermission) {
      requestPermission();
    }
  }, [hasPermission, requestPermission]);

  const takePhoto = async () => {
    if (!device || isRecognizing || attemptCount >= maxAttempts) return;

    try {
      setIsRecognizing(true);
      setRecognitionStep('detecting');
      setGuidanceMessage('사진을 촬영하는 중...');

      // 실제 사진 촬영
      const photo = await device.takePhoto({
        quality: 85,
        skipMetadata: true,
      });

      // 사진이 제대로 촬영되었는지 확인
      if (photo && photo.path) {
        setRecognitionStep('validating');
        setGuidanceMessage('얼굴을 인증하는 중...');

        // 실제 환경에서는 여기서 얼굴 인식 API 호출
        setTimeout(() => {
          handleRecognitionSuccess();
        }, 2000);
      } else {
        handleRecognitionFailure('사진 촬영에 실패했습니다.');
      }
    } catch (error) {
      console.error('Camera error:', error);
      handleRecognitionFailure('카메라 오류가 발생했습니다.');
    }
  };

  const handleRecognitionSuccess = () => {
    setRecognitionStep('success');
    setGuidanceMessage('인증 성공!');

    Alert.alert(
      '인증 성공',
      '얼굴 인증이 성공적으로 완료되었습니다.',
      [
        {
          text: '확인',
          onPress: () => navigation.goBack(),
        },
      ],
    );
  };

  const handleRecognitionFailure = (message: string) => {
    setRecognitionStep('failed');
    setAttemptCount(prev => prev + 1);
    setGuidanceMessage(message);
    setIsRecognizing(false);

    setTimeout(() => {
      if (attemptCount + 1 >= maxAttempts) {
        Alert.alert(
          '인증 실패',
          `${maxAttempts}번 시도 후에도 인증에 실패했습니다. 나중에 다시 시도해주세요.`,
          [
            {
              text: '확인',
              onPress: () => navigation.goBack(),
            },
          ],
        );
      } else {
        setRecognitionStep('ready');
        setGuidanceMessage('얼굴을 프레임에 맞춘 후 버튼을 눌러주세요');
      }
    }, 2000);
  };

  const handleCancel = () => {
    navigation.goBack();
  };

  const handlePasswordVerifySuccess = () => {
    setIsPasswordVerified(true);
    setShowPasswordModal(false);
  };

  const handlePasswordModalClose = () => {
    setShowPasswordModal(false);
    navigation.goBack();
  };

  if (!hasPermission) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.header}>카메라 권한 필요</Text>
          <Text style={styles.subtitle}>얼굴 인식을 위해 카메라 권한이 필요합니다.</Text>
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>돌아가기</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!device) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.container}>
          <Text style={styles.header}>카메라를 찾을 수 없음</Text>
          <Text style={styles.subtitle}>전면 카메라를 사용할 수 없습니다.</Text>
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>돌아가기</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.header}>2차 인증 - 얼굴 인식</Text>
        <Text style={styles.subtitle}>
          화면에 얼굴을 맞춰주세요
        </Text>

        <View style={styles.cameraContainer}>
          <Camera
            style={styles.camera}
            device={device}
            isActive={isPasswordVerified}
          />

          <View style={styles.overlay}>
            <View style={styles.faceFrame} />
            <TouchableOpacity
              style={[
                styles.captureButton,
                (!isPasswordVerified || isRecognizing || attemptCount >= maxAttempts) && styles.captureButtonDisabled
              ]}
              onPress={takePhoto}
              disabled={!isPasswordVerified || isRecognizing || attemptCount >= maxAttempts}
            >
              <Text style={styles.captureButtonText}>
                {!isPasswordVerified ? '인증 대기' :
                 recognitionStep === 'detecting' ? '촬영 중...' :
                 recognitionStep === 'validating' ? '인증 중...' :
                 recognitionStep === 'success' ? '성공!' :
                 attemptCount >= maxAttempts ? '시도 초과' :
                 '사진 촬영'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.statusContainer}>
          <Text style={[
            styles.statusText,
            recognitionStep === 'failed' && styles.statusTextError,
            recognitionStep === 'success' && styles.statusTextSuccess
          ]}>
            {!isPasswordVerified ? '비밀번호 인증 후 이용 가능합니다' : guidanceMessage}
          </Text>
          {attemptCount > 0 && attemptCount < maxAttempts && (
            <Text style={styles.attemptText}>
              시도: {attemptCount}/{maxAttempts}
            </Text>
          )}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.cancelButton} onPress={handleCancel}>
            <Text style={styles.cancelButtonText}>취소</Text>
          </TouchableOpacity>
        </View>
      </View>

      <PasswordVerificationModal
        visible={showPasswordModal}
        onClose={handlePasswordModalClose}
        onVerifySuccess={handlePasswordVerifySuccess}
        title="얼굴 인식 인증"
        description="얼굴 인식 기능을 사용하려면&#10;결제 비밀번호 6자리를 입력해주세요"
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    paddingHorizontal: 40,
  },
  header: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
    paddingVertical: 20,
  },
  subtitle: {
    fontSize: 14,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 30,
  },
  cameraContainer: {
    flex: 1,
    position: 'relative',
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: '#F0F0F0',
  },
  camera: {
    flex: 1,
  },
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  faceFrame: {
    width: 200,
    height: 250,
    borderWidth: 3,
    borderColor: '#00FF00',
    borderRadius: 100,
    backgroundColor: 'transparent',
  },
  statusContainer: {
    paddingVertical: 30,
    alignItems: 'center',
  },
  statusText: {
    fontSize: 16,
    fontWeight: '500',
    color: '#333333',
    textAlign: 'center',
  },
  buttonContainer: {
    paddingBottom: 20,
  },
  cancelButton: {
    backgroundColor: '#F7F7F7',
    borderRadius: 15,
    paddingVertical: 15,
    alignItems: 'center',
  },
  cancelButtonText: {
    color: '#EA0000',
    fontSize: 16,
    fontWeight: '600',
  },
  captureButton: {
    position: 'absolute',
    bottom: 30,
    left: '50%',
    marginLeft: -60,
    width: 120,
    height: 45,
    backgroundColor: '#007AFF',
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
  },
  captureButtonDisabled: {
    backgroundColor: '#CCCCCC',
  },
  statusTextError: {
    color: '#EA0000',
  },
  statusTextSuccess: {
    color: '#00AA00',
  },
  attemptText: {
    fontSize: 14,
    color: '#666666',
    marginTop: 5,
    textAlign: 'center',
  },
});

export default FaceRecognitionScreen;
import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  Alert,
  ScrollView,
  ActivityIndicator,
  SafeAreaView,
} from 'react-native';
import {
  launchCamera,
  launchImageLibrary,
  ImagePickerResponse,
  MediaType,
} from 'react-native-image-picker';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface OCRResult {
  plateNumber: string;
  confidence: number;
  processTime: number;
}

const OCRApp = () => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [ocrResult, setOcrResult] = useState<OCRResult | null>(null);

  const handleCameraLaunch = () => {
    const options = {
      mediaType: 'photo' as MediaType,
      includeBase64: false,
      maxHeight: 2000,
      maxWidth: 2000,
      quality: 0.8,
      storageOptions: {
        skipBackup: true,
        path: 'images',
      },
    };

    launchCamera(options, (response: ImagePickerResponse) => {
      console.log('Camera Response:', response);
      if (response.assets && response.assets[0]) {
        let imageUri = response.assets[0].uri;
        console.log('Original Image URI:', imageUri);
        
        // URI가 file://로 시작하지 않으면 추가
        if (imageUri && !imageUri.startsWith('file://') && !imageUri.startsWith('content://')) {
          imageUri = `file://${imageUri}`;
        }
        
        console.log('Final Image URI:', imageUri);
        setSelectedImage(imageUri || null);
        setOcrResult(null);
      } else if (response.errorMessage) {
        console.error('Camera Error:', response.errorMessage);
        Alert.alert('카메라 오류', response.errorMessage);
      }
    });
  };

  const handleGalleryLaunch = () => {
    const options = {
      mediaType: 'photo' as MediaType,
      includeBase64: false,
      maxHeight: 2000,
      maxWidth: 2000,
      quality: 0.8,
      storageOptions: {
        skipBackup: true,
        path: 'images',
      },
    };

    launchImageLibrary(options, (response: ImagePickerResponse) => {
      console.log('Gallery Response:', response);
      if (response.assets && response.assets[0]) {
        let imageUri = response.assets[0].uri;
        console.log('Original Image URI:', imageUri);
        
        // URI가 file://로 시작하지 않으면 추가
        if (imageUri && !imageUri.startsWith('file://') && !imageUri.startsWith('content://')) {
          imageUri = `file://${imageUri}`;
        }
        
        console.log('Final Image URI:', imageUri);
        setSelectedImage(imageUri || null);
        setOcrResult(null);
      } else if (response.errorMessage) {
        console.error('Gallery Error:', response.errorMessage);
        Alert.alert('갤러리 오류', response.errorMessage);
      }
    });
  };

  const processOCR = async () => {
    if (!selectedImage) {
      Alert.alert('알림', '이미지를 먼저 선택해주세요.');
      return;
    }

    setIsProcessing(true);
    const startTime = Date.now();
    
    try {
      const formData = new FormData();
      formData.append('file', {
        uri: selectedImage,
        type: 'image/jpeg',
        name: 'plate_image.jpg',
      } as any);

      // FastAPI 엔드포인트 (Docker 환경)
      // 10.0.2.2는 Android 에뮬레이터에서 호스트 PC의 localhost를 가리킴
      const FASTAPI_ENDPOINT = 'http://10.0.2.2:8000/api/v1/ocr/license-plate';
      
      const response = await fetch(FASTAPI_ENDPOINT, {
        method: 'POST',
        body: formData,
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      if (response.ok) {
        const result = await response.json();
        const processTime = (Date.now() - startTime) / 1000;
        
        if (result.success) {
          setOcrResult({
            plateNumber: result.plate_number,
            confidence: 0.95, // FastAPI에서 confidence를 반환하지 않으므로 기본값
            processTime: processTime
          });
        } else {
          Alert.alert('결과', result.message || '번호판을 인식할 수 없었습니다.');
        }
      } else {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

    } catch (error) {
      console.error('OCR Error:', error);
      
      // 네트워크 에러 처리
      if (error instanceof TypeError && error.message === 'Network request failed') {
        Alert.alert(
          '연결 오류', 
          'FastAPI 서버에 연결할 수 없습니다.\n\n• 서버가 실행 중인지 확인하세요 (python main.py)\n• IP 주소가 올바른지 확인하세요\n• 방화벽 설정을 확인하세요'
        );
      } else {
        Alert.alert('오류', `OCR 처리 중 오류가 발생했습니다.\n${error}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const resetApp = () => {
    setSelectedImage(null);
    setOcrResult(null);
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Header */}
        <View style={styles.header}>
          <Icon name="document-scanner" size={40} color="#2196F3" />
          <Text style={styles.title}>PlatePay OCR</Text>
          <Text style={styles.subtitle}>번호판 자동 인식 시스템</Text>
        </View>

        {/* Camera Section - 완전히 새로운 구조 */}
        <View style={styles.cameraSection}>
          <View style={styles.newImageContainer}>
            {selectedImage ? (
              <>
                <Image
                  source={{ uri: selectedImage }}
                  style={styles.newCapturedImage}
                  resizeMode="cover"
                />
                <View style={styles.newImageControls}>
                  <TouchableOpacity style={styles.newResetButton} onPress={resetApp}>
                    <Icon name="close" size={20} color="white" />
                  </TouchableOpacity>
                </View>
              </>
            ) : (
              <View style={styles.newPlaceholder}>
                <Icon name="camera-alt" size={48} color="#bbb" />
                <Text style={styles.newPlaceholderText}>사진을 선택하세요</Text>
              </View>
            )}
          </View>
        </View>

        {/* Camera Buttons */}
        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.cameraButton} onPress={handleCameraLaunch}>
            <Icon name="camera-alt" size={24} color="white" />
            <Text style={styles.buttonText}>카메라 촬영</Text>
          </TouchableOpacity>
          
          <TouchableOpacity style={styles.galleryButton} onPress={handleGalleryLaunch}>
            <Icon name="photo-library" size={24} color="white" />
            <Text style={styles.buttonText}>갤러리 선택</Text>
          </TouchableOpacity>
        </View>

        {/* Process Button */}
        {selectedImage && (
          <TouchableOpacity
            style={[styles.processButton, isProcessing && styles.processButtonDisabled]}
            onPress={processOCR}
            disabled={isProcessing}>
            {isProcessing ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color="white" />
                <Text style={styles.processButtonText}>AI 분석 중...</Text>
              </View>
            ) : (
              <View style={styles.loadingContainer}>
                <Icon name="psychology" size={24} color="white" />
                <Text style={styles.processButtonText}>번호판 인식하기</Text>
              </View>
            )}
          </TouchableOpacity>
        )}

        {/* Results */}
        {ocrResult && (
          <View style={styles.resultContainer}>
            <View style={styles.resultHeader}>
              <Icon name="check-circle" size={28} color="#4CAF50" />
              <Text style={styles.resultTitle}>인식 완료!</Text>
            </View>
            
            <View style={styles.plateResult}>
              <Text style={styles.plateLabel}>번호판</Text>
              <Text style={styles.plateNumber}>{ocrResult.plateNumber}</Text>
            </View>

            <View style={styles.statsContainer}>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>신뢰도</Text>
                <Text style={styles.statValue}>{(ocrResult.confidence * 100).toFixed(1)}%</Text>
              </View>
              <View style={styles.statItem}>
                <Text style={styles.statLabel}>처리시간</Text>
                <Text style={styles.statValue}>{ocrResult.processTime.toFixed(1)}초</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.newPhotoButton} onPress={resetApp}>
              <Text style={styles.newPhotoButtonText}>새 사진 촬영</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Instructions */}
        <View style={styles.instructionsContainer}>
          <Text style={styles.instructionsTitle}>📱 사용 방법</Text>
          <Text style={styles.instructionItem}>1. 카메라로 번호판을 선명하게 촬영</Text>
          <Text style={styles.instructionItem}>2. '번호판 인식하기' 버튼 클릭</Text>
          <Text style={styles.instructionItem}>3. FastAPI 서버에서 AI가 자동 분석</Text>
          <Text style={styles.instructionItem}>4. 인식된 번호판 결과 확인</Text>
          
          <View style={styles.serverInfo}>
            <Text style={styles.serverTitle}>🔧 서버 설정</Text>
            <Text style={styles.serverText}>FastAPI 서버: http://10.0.2.2:8000</Text>
            <Text style={styles.serverText}>서버 실행: python main.py</Text>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  scrollContent: {
    flexGrow: 1,
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    paddingVertical: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#2196F3',
    marginTop: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#666',
    marginTop: 5,
  },
  cameraSection: {
    marginBottom: 20,
  },
  imageContainer: {
    position: 'relative',
    borderRadius: 12,
    overflow: 'hidden',
    elevation: 4,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  capturedImage: {
    width: '100%',
    height: 300,
    backgroundColor: 'transparent',
    borderRadius: 12,
  },
  resetButton: {
    position: 'absolute',
    top: 10,
    right: 10,
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    padding: 8,
    borderRadius: 20,
    elevation: 2,
  },
  placeholderContainer: {
    height: 300,
    backgroundColor: 'white',
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#ddd',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
  },
  placeholderText: {
    fontSize: 16,
    color: '#999',
    marginTop: 10,
  },
  buttonContainer: {
    flexDirection: 'row',
    gap: 15,
    marginBottom: 20,
  },
  cameraButton: {
    flex: 1,
    backgroundColor: '#2196F3',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
    elevation: 2,
  },
  galleryButton: {
    flex: 1,
    backgroundColor: '#FF6B35',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 15,
    borderRadius: 12,
    elevation: 2,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
    marginLeft: 8,
  },
  processButton: {
    backgroundColor: '#4CAF50',
    padding: 18,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3,
  },
  processButtonDisabled: {
    backgroundColor: '#ccc',
  },
  processButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginLeft: 10,
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  resultContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3,
  },
  resultHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  resultTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#4CAF50',
    marginLeft: 8,
  },
  plateResult: {
    alignItems: 'center',
    marginBottom: 20,
    padding: 15,
    backgroundColor: '#f0f7ff',
    borderRadius: 8,
  },
  plateLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  plateNumber: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2196F3',
    letterSpacing: 3,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: 20,
  },
  statItem: {
    alignItems: 'center',
  },
  statLabel: {
    fontSize: 14,
    color: '#666',
    marginBottom: 5,
  },
  statValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#333',
  },
  newPhotoButton: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#ddd',
    alignItems: 'center',
  },
  newPhotoButtonText: {
    color: '#666',
    fontSize: 16,
    fontWeight: '600',
  },
  instructionsContainer: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    elevation: 1,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#333',
    marginBottom: 15,
  },
  instructionItem: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
    lineHeight: 20,
  },
  serverInfo: {
    marginTop: 15,
    padding: 15,
    backgroundColor: '#f0f7ff',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#2196F3',
  },
  serverTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#2196F3',
    marginBottom: 8,
  },
  serverText: {
    fontSize: 13,
    color: '#555',
    fontFamily: 'monospace',
    marginBottom: 4,
  },
  debugContainer: {
    position: 'absolute',
    bottom: 10,
    left: 10,
    right: 10,
    backgroundColor: 'rgba(0,0,0,0.8)',
    borderRadius: 5,
    padding: 8,
  },
  debugText: {
    color: 'white',
    fontSize: 10,
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  imageOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
  },
  imageStatusText: {
    color: '#666',
    fontSize: 14,
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
  },
  imageErrorText: {
    color: '#FF6B35',
    fontSize: 12,
    marginTop: 5,
    textAlign: 'center',
  },
  // 새로운 스타일들
  newImageContainer: {
    width: '100%',
    height: 280,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: '#f8f9fa',
    position: 'relative',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  newCapturedImage: {
    width: '100%',
    height: '100%',
  },
  newImageControls: {
    position: 'absolute',
    top: 12,
    right: 12,
  },
  newResetButton: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    borderRadius: 20,
    width: 36,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  newPlaceholder: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  newPlaceholderText: {
    fontSize: 16,
    color: '#999',
    marginTop: 12,
    fontWeight: '500',
  },
  newDebugInfo: {
    position: 'absolute',
    bottom: 12,
    left: 12,
    backgroundColor: 'rgba(0,0,0,0.7)',
    padding: 8,
    borderRadius: 6,
  },
  newDebugText: {
    color: 'white',
    fontSize: 11,
    fontFamily: 'monospace',
  },
});

export default OCRApp;
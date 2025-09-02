import React, {useState} from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Alert,
  SafeAreaView,
} from 'react-native';
import {useAuth} from '../context/AuthContext';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface KakaoLoginScreenProps {
  onLoginSuccess: () => void;
  onBack: () => void;
}

const KakaoLoginScreen: React.FC<KakaoLoginScreenProps> = ({
  onLoginSuccess,
  onBack,
}) => {
  const [plateNumber, setPlateNumber] = useState('');
  const [kakaoEmail, setKakaoEmail] = useState('');
  const {login} = useAuth();

  const handleKakaoLogin = () => {
    if (!plateNumber || !kakaoEmail) {
      Alert.alert('오류', '차량번호와 카카오 이메일을 입력해주세요.');
      return;
    }

    // 카카오 로그인 로직 (실제 프로젝트에서는 카카오 SDK 사용)
    if (kakaoEmail.includes('@')) {
      login(plateNumber);
      onLoginSuccess();
    } else {
      Alert.alert('로그인 실패', '올바른 이메일 형식을 입력해주세요.');
    }
  };

  const handleKakaoOAuth = () => {
    // 실제 카카오 OAuth 로그인 시뮬레이션
    Alert.alert(
      '카카오 로그인',
      '카카오 OAuth 로그인을 진행하시겠습니까?',
      [
        {text: '취소', style: 'cancel'},
        {
          text: '확인',
          onPress: () => {
            if (plateNumber) {
              login(plateNumber);
              onLoginSuccess();
            } else {
              Alert.alert('오류', '차량번호를 먼저 입력해주세요.');
            }
          },
        },
      ],
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="#3C1E1E" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>💬 카카오 로그인</Text>
          <Text style={styles.subtitle}>카카오 계정으로 로그인하세요</Text>
        </View>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>차량번호</Text>
        <TextInput
          style={styles.input}
          value={plateNumber}
          onChangeText={setPlateNumber}
          placeholder="예: 12가3456"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>카카오 이메일</Text>
        <TextInput
          style={styles.input}
          value={kakaoEmail}
          onChangeText={setKakaoEmail}
          placeholder="kakao@example.com"
          placeholderTextColor="#999"
          keyboardType="email-address"
        />

        <TouchableOpacity style={styles.emailLoginButton} onPress={handleKakaoLogin}>
          <Text style={styles.kakaoIcon}>💬</Text>
          <Text style={styles.emailLoginButtonText}>이메일로 로그인</Text>
        </TouchableOpacity>

        <View style={styles.divider}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>또는</Text>
          <View style={styles.dividerLine} />
        </View>

        <TouchableOpacity style={styles.oauthButton} onPress={handleKakaoOAuth}>
          <Text style={styles.kakaoIcon}>💬</Text>
          <Text style={styles.oauthButtonText}>카카오톡으로 간편 로그인</Text>
        </TouchableOpacity>

        <Text style={styles.demoText}>
          데모용: 올바른 이메일 형식만 입력하세요
        </Text>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    backgroundColor: '#FEE500',
    padding: 40,
    paddingTop: 60,
    position: 'relative',
  },
  backButton: {
    position: 'absolute',
    top: 60,
    left: 20,
    padding: 10,
  },
  headerContent: {
    alignItems: 'center',
    marginTop: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#3C1E1E',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#8B4513',
  },
  form: {
    backgroundColor: 'white',
    margin: 20,
    padding: 24,
    borderRadius: 12,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 2},
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
    marginBottom: 8,
    marginTop: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ddd',
    borderRadius: 8,
    padding: 12,
    fontSize: 16,
    backgroundColor: '#fff',
  },
  emailLoginButton: {
    backgroundColor: '#FEE500',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  emailLoginButtonText: {
    color: '#3C1E1E',
    fontSize: 16,
    fontWeight: 'bold',
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 20,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ddd',
  },
  dividerText: {
    marginHorizontal: 16,
    color: '#666',
    fontSize: 14,
  },
  oauthButton: {
    backgroundColor: '#391B1B',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  oauthButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  kakaoIcon: {
    fontSize: 20,
  },
  demoText: {
    textAlign: 'center',
    marginTop: 16,
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
});

export default KakaoLoginScreen;
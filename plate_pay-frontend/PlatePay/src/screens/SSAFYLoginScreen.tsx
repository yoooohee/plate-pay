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

interface SSAFYLoginScreenProps {
  onLoginSuccess: () => void;
  onBack: () => void;
}

const SSAFYLoginScreen: React.FC<SSAFYLoginScreenProps> = ({
  onLoginSuccess,
  onBack,
}) => {
  const [plateNumber, setPlateNumber] = useState('');
  const [password, setPassword] = useState('');
  const {login} = useAuth();

  const handleLogin = () => {
    if (!plateNumber || !password) {
      Alert.alert('오류', '차량번호와 비밀번호를 입력해주세요.');
      return;
    }

    // SSAFY 로그인 로직 (실제 프로젝트에서는 서버 API 호출)
    if (password === '1234') {
      login(plateNumber);
      onLoginSuccess();
    } else {
      Alert.alert('로그인 실패', '비밀번호를 확인해주세요.');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Icon name="arrow-back" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>🏫 SSAFY 로그인</Text>
          <Text style={styles.subtitle}>SSAFY 계정으로 로그인하세요</Text>
        </View>
      </View>

      <View style={styles.form}>
        <Text style={styles.label}>이메일</Text>
        <TextInput
          style={styles.input}
          value={plateNumber}
          onChangeText={setPlateNumber}
          placeholder="예: abc@example.com"
          placeholderTextColor="#999"
        />

        <Text style={styles.label}>비밀번호</Text>
        <TextInput
          style={styles.input}
          value={password}
          onChangeText={setPassword}
          placeholder="SSAFY 비밀번호를 입력하세요"
          placeholderTextColor="#999"
          secureTextEntry
        />

        <TouchableOpacity style={styles.loginButton} onPress={handleLogin}>
          <Icon name="school" size={20} color="white" />
          <Text style={styles.loginButtonText}>SSAFY 로그인</Text>
        </TouchableOpacity>

        <Text style={styles.demoText}>
          데모용 비밀번호: 1234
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
    backgroundColor: '#2196F3',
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
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#E3F2FD',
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
  loginButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 24,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  loginButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
  demoText: {
    textAlign: 'center',
    marginTop: 16,
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
});

export default SSAFYLoginScreen;
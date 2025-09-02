import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import Icon from 'react-native-vector-icons/MaterialIcons';

interface LoginSelectionScreenProps {
  onNavigateToSSAFY: () => void;
  onNavigateToKakao: () => void;
  onBack: () => void;
}

const LoginSelectionScreen: React.FC<LoginSelectionScreenProps> = ({
  onNavigateToSSAFY,
  onNavigateToKakao,
  onBack,
}) => {
  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={onBack} style={styles.backButton}>
          <Icon name="close" size={24} color="white" />
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.title}>🚗 PlatePay</Text>
          <Text style={styles.subtitle}>로그인</Text>
        </View>
      </View>

      <View style={styles.form}>
        <Text style={styles.welcomeText}>
          PlatePay에 오신 것을 환영합니다!{'\n'}
          로그인 방법을 선택해 주세요.
        </Text>

        <TouchableOpacity style={styles.ssafyButton} onPress={onNavigateToSSAFY}>
          <Icon name="school" size={24} color="white" />
          <Text style={styles.buttonText}>SSAFY계정으로 시작하기</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.kakaoButton} onPress={onNavigateToKakao}>
          <Text style={styles.kakaoIcon}>💬</Text>
          <Text style={styles.kakaoButtonText}>카카오로 시작하기</Text>
        </TouchableOpacity>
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
    right: 20,
    padding: 10,
  },
  headerContent: {
    alignItems: 'center',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 18,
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
  welcomeText: {
    fontSize: 16,
    color: '#333',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  ssafyButton: {
    backgroundColor: '#2196F3',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  kakaoButton: {
    backgroundColor: '#FEE500',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 12,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: {width: 0, height: 1},
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  buttonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
  kakaoIcon: {
    fontSize: 24,
  },
  kakaoButtonText: {
    color: '#3C1E1E',
    fontSize: 16,
    fontWeight: '600',
  },
});

export default LoginSelectionScreen;
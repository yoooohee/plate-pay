import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Alert,
} from 'react-native';
import {useNavigation, useRoute} from '@react-navigation/native';
import {updateMemberInfo, UpdateMemberData} from '../../../shared/api/memberApi';
import {useAuthStore, MemberInfo} from '../../../shared/state/authStore';
import {SafeAreaView} from 'react-native-safe-area-context';

const EditPasswordScreen = () => {
  const navigation = useNavigation();
  const route = useRoute(); // route 추가
  const [currentPassword, setCurrentPassword] = useState('');

  const handleNext = () => {
    if (currentPassword.length < 6) {
      Alert.alert('오류', '기존 결제 비밀번호 6자리를 입력해주세요.');
      return;
    }
    // @ts-ignore
    navigation.navigate('SetNewPassword' as never, { userInfo: route.params?.userInfo } as never);
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={styles.backButton}>{'<'}</Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.label}>기존 결제 비밀번호</Text>
        <TextInput
          style={styles.input}
          value={currentPassword}
          onChangeText={setCurrentPassword}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={6}
        />

        <TouchableOpacity style={styles.button} onPress={handleNext}>
          <Text style={styles.buttonText}>다음</Text>
        </TouchableOpacity>
      </View>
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
    paddingHorizontal: 20,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 15,
    position: 'relative',
  },
  backButton: {
    fontSize: 24,
    color: '#000000',
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000000',
    marginTop: 40,
    marginBottom: 10,
    marginLeft: 28,
  },
  input: {
    width: '85%',
    alignSelf: 'center',
    height: 47,
    borderBottomWidth: 1,
    borderColor: '#0064FF',
    fontSize: 22,
    paddingHorizontal: 5,
    textAlign: 'center',
    letterSpacing: 10,
    color: '#000', 
  },
  button: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0064FF',
    height: 45,
    justifyContent: 'center',
    alignItems: 'center',
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '600',
  },
});

export default EditPasswordScreen;

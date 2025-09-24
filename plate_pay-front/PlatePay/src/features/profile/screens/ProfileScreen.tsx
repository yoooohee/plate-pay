import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator, // ActivityIndicator를 import합니다.
} from 'react-native';
import { useAuthStore } from '../../../shared/state/authStore';
import { deleteMember } from '../../../shared/api/memberApi';
import { logout } from '../../../shared/api/authApi';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

const ProfileScreen = () => {
  const { memberInfo, clearAuthData } = useAuthStore();
  const navigation = useNavigation();

  // memberInfo가 아직 로드되지 않았거나 로그아웃 직후 null일 수 있는
  // 엣지 케이스를 처리하기 위한 가드(guard) 코드를 추가합니다.
  // 이 return은 모든 Hook이 호출된 *이후에* 위치하므로 Hook 규칙에 위배되지 않습니다.
  if (!memberInfo) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" />
        </View>
      </SafeAreaView>
    );
  }

  const handleLogout = async () => {
    try {
      console.log('[API CALL] logout');
      await logout();
      console.log('[API SUCCESS] logout');
      clearAuthData();
    } catch (error) {
      console.error('[API ERROR] Logout failed:', error);
      Alert.alert('오류', '로그아웃에 실패했습니다.');
    }
  };

  const handleDeleteMember = () => {
    Alert.alert(
      '회원 탈퇴',
      '정말로 탈퇴하시겠습니까? 이 작업은 되돌릴 수 없습니다.',
      [
        {
          text: '취소',
          style: 'cancel',
        },
        {
          text: '탈퇴',
          onPress: async () => {
            if (memberInfo?.memberUid) {
              try {
                console.log(
                  `[API CALL] deleteMember with memberUid: ${memberInfo.memberUid}`,
                );
                await deleteMember(memberInfo.memberUid);
                console.log('[API SUCCESS] deleteMember');
                clearAuthData();
                Alert.alert('성공', '회원 탈퇴가 완료되었습니다.');
              } catch (error) {
                console.error('[API ERROR] Failed to delete member:', error);
                Alert.alert('오류', '회원 탈퇴에 실패했습니다.');
              }
            }
          },
          style: 'destructive',
        },
      ],
      {cancelable: false},
    );
  };

  // 데이터 소스를 로컬 userInfo에서 전역 memberInfo로 변경합니다.
  const menuItems = [
    {
      label: '닉네임',
      value: memberInfo?.nickname,
      screen: 'EditNickname',
      params: {userInfo: memberInfo},
    },
    {
      label: '연락처',
      value: memberInfo?.phoneNum,
      screen: 'EditPhone',
      params: {userInfo: memberInfo},
    },
    {
      label: '결제 비밀번호',
      value: '******', // 6자리로 표시
      screen: 'EditPassword',
      params: {userInfo: memberInfo},
    },
    {
      label: '2차 인증',
      value: '얼굴 인식',
      screen: 'FaceRecognition',
      params: {},
    },
  ];

  // 로딩 상태가 필요 없어졌으므로 관련 코드를 제거합니다.
  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <View style={styles.headerContainer}>
          <TouchableOpacity
            style={styles.backButton}
            onPress={() => navigation.goBack()}
          >
            <Text style={styles.backButtonText}>&lt;</Text>
          </TouchableOpacity>
          <Text style={styles.header}>내 정보</Text>
          <View style={styles.placeholder} />
        </View>

        <View style={styles.infoContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity
              key={index}
              style={styles.infoRow}
              onPress={() =>
                navigation.navigate(item.screen as never, item.params as never)
              }>
              <Text style={styles.label}>{item.label}</Text>
              <View style={styles.valueContainer}>
                <Text style={styles.value}>{item.value || '정보 없음'}</Text>
                <Text style={styles.arrow}>&gt;</Text>
              </View>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.buttonContainer}>
          <TouchableOpacity style={styles.button} onPress={handleLogout}>
            <Text style={styles.buttonTextAction}>로그아웃</Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.button} onPress={handleDeleteMember}>
            <Text style={styles.buttonTextAction}>회원 탈퇴</Text>
          </TouchableOpacity>
        </View>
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
    paddingHorizontal: 40,
  },
  headerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 20,
  },
  backButton: {
    width: 40,
    height: 40,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backButtonText: {
    fontSize: 24,
    color: '#000000',
    fontWeight: '600',
  },
  header: {
    fontSize: 18,
    fontWeight: '600',
    color: '#000000',
  },
  placeholder: {
    width: 40,
  },
  infoContainer: {
    marginTop: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 20,
  },
  label: {
    fontSize: 15,
    fontWeight: '600',
    color: '#AFAFAF',
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  value: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000000',
    marginRight: 15,
  },
  arrow: {
    fontSize: 15,
    fontWeight: '600',
    color: '#000000',
  },
  buttonContainer: {
    marginTop: 30,
  },
  button: {
    backgroundColor: '#F7F7F7',
    borderRadius: 15,
    paddingVertical: 12,
    marginVertical: 5,
    paddingHorizontal: 20,
  },
  buttonTextAction: {
    color: '#EA0000',
    fontSize: 13,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});

export default ProfileScreen;

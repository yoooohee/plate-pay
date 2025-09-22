import messaging from '@react-native-firebase/messaging';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { axiosInstance } from '../shared/api/axiosInstance';
import firebase from '@react-native-firebase/app';

class FCMService {
  constructor() {
    this.init();
  }

  async init() {
    await this.requestPermission();
    await this.getToken();
    this.setupMessageHandlers();
    this.setupTokenRefreshHandler();
  }

  async requestPermission() {
    try {
      const authStatus = await messaging().requestPermission();
      const enabled =
        authStatus === messaging.AuthorizationStatus.AUTHORIZED ||
        authStatus === messaging.AuthorizationStatus.PROVISIONAL;

      if (enabled) {
        console.log('Authorization status:', authStatus);
      }
    } catch (error) {
      console.log('Permission request error:', error);
    }
  }

  async getToken() {
    try {
      const token = await messaging().getToken();
      console.log('FCM Token:', token);
      await AsyncStorage.setItem('fcm_token', token);
      return token;
    } catch (error) {
      console.log('Get token error:', error);
    }
  }

  // 로그인 후 호출할 메소드
  async getCurrentToken() {
    try {
      // Firebase 앱 초기화 확인
      console.log('🔥 FCM: Checking Firebase apps:', firebase.apps.length);

      if (firebase.apps.length === 0) {
        console.log('🔥 FCM: No Firebase app found, cannot get token');
        return null;
      }

      console.log('🔥 FCM: Getting FCM token...');
      const token = await messaging().getToken();
      console.log('🔥 FCM: Token retrieved successfully');
      return token;
    } catch (error) {
      console.log('🔥 FCM: Get current token error:', error);
      return null;
    }
  }

  setupMessageHandlers() {
    // Foreground message handler
    messaging().onMessage(async remoteMessage => {
      console.log('Foreground message received:', remoteMessage);
      // Handle foreground message
    });

    // Background/Quit state message handler
    messaging().setBackgroundMessageHandler(async remoteMessage => {
      console.log('Background message received:', remoteMessage);
      // Handle background message
    });

    // Notification opened app
    messaging().onNotificationOpenedApp(remoteMessage => {
      console.log('Notification opened app:', remoteMessage);
      // Handle notification tap
    });

    // Check if app was opened from notification
    messaging()
      .getInitialNotification()
      .then(remoteMessage => {
        if (remoteMessage) {
          console.log('App opened from notification:', remoteMessage);
          // Handle app opened from notification
        }
      });
  }

  // 토큰 갱신 감지 설정
  setupTokenRefreshHandler() {
    messaging().onTokenRefresh(async token => {
      console.log('FCM Token refreshed:', token);
      await AsyncStorage.setItem('fcm_token', token);
      // 토큰이 갱신되면 서버에 업데이트 전송
      await this.sendTokenToServer(token);
    });
  }

  // 로그인 후 서버에 토큰 전송
  async sendTokenToServer(token) {
    try {
      console.log('🔥 FCM: Starting to send token to server');
      console.log('🔥 FCM: Token:', token);
      console.log('🔥 FCM: URL:', 'http://192.168.100.128:8080/api/v1/fcms/send');

      const payload = {
        token: token,
        title: 'Test Notification',
        body: 'FCM 토큰 등록 테스트'
      };
      console.log('🔥 FCM: Payload:', payload);

      const response = await axiosInstance.post('http://192.168.100.128:8080/api/v1/fcms/send', payload);

      console.log('🔥 FCM: Response status:', response.status);
      console.log('🔥 FCM: Response data:', response.data);
      console.log('🔥 FCM: Token sent successfully!');
    } catch (error) {
      console.log('🔥 FCM: Error occurred while sending token');
      console.log('🔥 FCM: Error message:', error.message);
      console.log('🔥 FCM: Error response:', error.response?.data);
      console.log('🔥 FCM: Error status:', error.response?.status);
    }
  }

}

export default new FCMService();

import React, { useEffect } from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { enableScreens } from "react-native-screens";
import RootNavigator from './src/app/navigation/RootNavigator';
import PartnershipScreen from "./src/features/partnership/screens/PartnershipScreen";
import FCMService from './src/services/FCMService';
import firebase from '@react-native-firebase/app';

enableScreens();

export default function App() {
  useEffect(() => {
    const initializeFirebase = async () => {
      console.log('Firebase apps:', firebase.apps);
      if (firebase.apps.length === 0) {
        console.log('No Firebase apps found, manually initializing...');
        try {
          // Firebase 수동 초기화
          await firebase.initializeApp();
          console.log('Firebase app manually initialized');
        } catch (error) {
          console.log('Firebase manual initialization error:', error);
        }
      } else {
        console.log('Firebase app already initialized');
      }
      console.log('FCM Service initialized');
    };

    initializeFirebase();
  }, []);

  return (
    <SafeAreaProvider>
      <RootNavigator />
      {/* <PartnershipScreen/> */}

    </SafeAreaProvider>
  );
}

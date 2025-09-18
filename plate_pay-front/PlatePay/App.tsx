
import React from "react";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { enableScreens } from "react-native-screens";
import RootNavigator from './src/app/navigation/RootNavigator';
import PartnershipScreen from "./src/features/partnership/screens/PartnershipScreen";

enableScreens();

export default function App() {
  return (
    <SafeAreaProvider>
      <RootNavigator />
      {/* <PartnershipScreen/> */}
    
    </SafeAreaProvider>
  );
}

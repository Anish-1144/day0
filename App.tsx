import React, { useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import AppNavigator from './src/navigation/AppNavigator';
import { useSettingsStore } from './src/store/useSettingsStore';
import { useSpecialDaysStore } from './src/store/useSpecialDaysStore';
import { useTestDateStore } from './src/store/useTestDateStore';
import { syncWallpaperPayloadToNative } from './src/services/wallpaperNativeSync';

export default function App() {
  const loadSettings = useSettingsStore(s => s.loadSettings);
  const loadSpecialDays = useSpecialDaysStore(s => s.loadSpecialDays);
  const loadTestDate = useTestDateStore(s => s.load);
  const settingsLoaded = useSettingsStore(s => s.isLoaded);
  const specialLoaded = useSpecialDaysStore(s => s.isLoaded);
  const testDateLoaded = useTestDateStore(s => s.isLoaded);

  useEffect(() => {
    loadSettings();
    loadSpecialDays();
    void loadTestDate();
  }, []);

  useEffect(() => {
    if (!settingsLoaded || !specialLoaded || !testDateLoaded) return;
    const { dot, text } = useSettingsStore.getState();
    syncWallpaperPayloadToNative(
      dot,
      text,
      useSpecialDaysStore.getState().specialDays,
    );
  }, [settingsLoaded, specialLoaded, testDateLoaded]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <NavigationContainer>
          <AppNavigator />
        </NavigationContainer>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

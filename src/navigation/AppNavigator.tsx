import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  Home,
  Palette,
  CalendarDays,
  Settings,
} from 'lucide-react-native';
import { RootTabParamList } from '../types';

import HomeScreen from '../screens/HomeScreen';
import CustomizeScreen from '../screens/CustomizeScreen';
import SpecialDaysScreen from '../screens/SpecialDaysScreen';
import ExportScreen from '../screens/ExportScreen';

const Tab = createBottomTabNavigator<RootTabParamList>();

const ACCENT = '#c9a227';
const INACTIVE = '#6b6b70';
const BAR_BG = '#0c0c0e';
const BAR_BORDER = '#2a2a2e';

const TAB_BAR_MIN_CONTENT = 56;

function TabBarIcon({
  routeName,
  color,
  focused,
}: {
  routeName: keyof RootTabParamList;
  color: string;
  focused: boolean;
}) {
  const size = focused ? 24 : 22;
  const strokeWidth = focused ? 2.5 : 2;
  const common = { size, color, strokeWidth };

  switch (routeName) {
    case 'Home':
      return <Home {...common} />;
    case 'Customize':
      return <Palette {...common} />;
    case 'SpecialDays':
      return <CalendarDays {...common} />;
    case 'Settings':
      return <Settings {...common} />;
    default:
      return null;
  }
}

export default function AppNavigator() {
  const insets = useSafeAreaInsets();
  const bottomPad = Math.max(insets.bottom, Platform.OS === 'android' ? 10 : 8);
  const tabBarHeight = TAB_BAR_MIN_CONTENT + bottomPad;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarStyle: {
          backgroundColor: BAR_BG,
          borderTopColor: BAR_BORDER,
          borderTopWidth: StyleSheet.hairlineWidth,
          height: tabBarHeight,
          paddingBottom: bottomPad,
          paddingTop: 8,
          elevation: 0,
          shadowOpacity: 0,
        },
        tabBarActiveTintColor: ACCENT,
        tabBarInactiveTintColor: INACTIVE,
        tabBarLabel:
          route.name === 'SpecialDays' ? 'Days' : route.name,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          letterSpacing: 0.2,
          marginTop: 4,
        },
        tabBarIcon: ({ color, focused }) => (
          <View style={styles.iconWrap}>
            <TabBarIcon
              routeName={route.name as keyof RootTabParamList}
              color={color}
              focused={focused}
            />
          </View>
        ),
      })}>
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Customize" component={CustomizeScreen} />
      <Tab.Screen name="SpecialDays" component={SpecialDaysScreen} />
      <Tab.Screen name="Settings" component={ExportScreen} />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});

import React, { useRef, useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  StatusBar,
  Switch,
  ScrollView,
  Platform,
  type LayoutChangeEvent,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import ViewShot from 'react-native-view-shot';
import DotGrid from '../components/DotGrid';
import WallpaperCaptureHost from '../components/WallpaperCaptureHost';
import LayoutControls from '../components/LayoutControls';
import { useDots } from '../hooks/useDots';
import { useSettingsStore } from '../store/useSettingsStore';
import { setWallpaper } from '../services/wallpaperService';
import {
  getCurrentDayOfYear,
  getDaysInYear,
  getEffectiveDate,
} from '../utils/dateUtils';
import { UI_THEME as theme } from '../constants/uiTheme';

/** 60% preview / 40% controls (flex 3 : 2) */
const PREVIEW_FLEX = 3;
const PANEL_FLEX = 2;

export default function HomeScreen() {
  const insets = useSafeAreaInsets();
  const { dots } = useDots();
  const showProgress = useSettingsStore(s => s.text.showProgress);
  const setShowProgress = useSettingsStore(s => s.setShowProgress);
  const wallpaperShotRef = useRef<ViewShot>(null);
  const [loading, setLoading] = useState(false);
  const [gridSize, setGridSize] = useState<{ w: number; h: number } | null>(
    null,
  );

  const onGridLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setGridSize(s =>
        s?.w === width && s?.h === height ? s : { w: width, h: height },
      );
    }
  }, []);

  const currentDay = getCurrentDayOfYear();
  const totalDays = getDaysInYear();
  const percent = ((currentDay / totalDays) * 100).toFixed(1);
  const remaining = totalDays - currentDay;

  const handleSetLockScreen = async () => {
    try {
      setLoading(true);
      const base64 = await wallpaperShotRef.current?.capture?.();
      if (!base64) throw new Error('Capture failed');
      await setWallpaper(base64, 'lock');
      Alert.alert('Wallpaper updated', 'Your lock screen now shows this year.');
    } catch (e: any) {
      Alert.alert('Something went wrong', e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.bg} />

      {/* Top ~60%: live wallpaper preview (dot calendar) */}
      <View style={[styles.previewSection, { flex: PREVIEW_FLEX }]}>
        <Text style={styles.previewLabel}>Preview</Text>
        <View style={styles.previewCard}>
          <View style={styles.viewShot}>
            <View style={styles.gridMeasure} onLayout={onGridLayout}>
              <DotGrid
                dots={dots}
                width={gridSize?.w}
                height={gridSize?.h}
              />
            </View>
          </View>
        </View>
      </View>

      {Platform.OS === 'android' ? (
        <WallpaperCaptureHost ref={wallpaperShotRef} dots={dots} />
      ) : null}

      {/* Bottom ~40%: calendar context + actions */}
      <View style={[styles.bottomSection, { flex: PANEL_FLEX }]}>
        <ScrollView
          style={styles.bottomScroll}
          contentContainerStyle={[
            styles.bottomScrollContent,
            { paddingBottom: Math.max(insets.bottom, 12) + 8 },
          ]}
          showsVerticalScrollIndicator={false}
          bounces={false}>
          <View style={styles.statsBlock}>
            <Text style={styles.eyebrow}>Today in the year</Text>
            <View style={styles.dayRow}>
              <Text style={styles.dayNumber}>{currentDay}</Text>
              <Text style={styles.dayNumberSuffix}> / {totalDays}</Text>
            </View>
            <Text style={styles.muted}>
              {remaining} days remaining · {percent}% of{' '}
              {getEffectiveDate().getFullYear()}
            </Text>
          </View>

          <View style={styles.toggleRow}>
            <View style={styles.toggleCopy}>
              <Text style={styles.toggleTitle}>Show % on wallpaper</Text>
              <Text style={styles.toggleHint}>
                Matches what you set in Customize → Text
              </Text>
            </View>
            <Switch
              value={showProgress}
              onValueChange={setShowProgress}
              trackColor={{ true: theme.accentMuted, false: theme.border }}
              thumbColor={showProgress ? theme.accent : theme.muted}
            />
          </View>

          {loading ? (
            <ActivityIndicator color={theme.accent} style={styles.spinner} />
          ) : (
            <TouchableOpacity
              style={styles.primaryBtn}
              onPress={handleSetLockScreen}
              activeOpacity={0.88}>
              <Text style={styles.primaryBtnText}>
                Set as lock screen wallpaper
              </Text>
            </TouchableOpacity>
          )}

          <LayoutControls />
        </ScrollView>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: theme.bg },
  previewSection: {
    paddingHorizontal: 16,
    paddingTop: 4,
    paddingBottom: 8,
  },
  previewLabel: {
    color: theme.muted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 8,
    marginLeft: 4,
  },
  previewCard: {
    flex: 1,
    borderRadius: 20,
    overflow: 'hidden',
    backgroundColor: theme.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.border,
  },
  viewShot: { flex: 1 },
  gridMeasure: { flex: 1 },
  bottomSection: {
    minHeight: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.border,
    backgroundColor: theme.bg,
  },
  bottomScroll: { flex: 1 },
  bottomScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 18,
    paddingBottom: 8,
  },
  statsBlock: { marginBottom: 20 },
  eyebrow: {
    color: theme.muted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 6,
  },
  dayRow: { flexDirection: 'row', alignItems: 'baseline', flexWrap: 'wrap' },
  dayNumber: {
    color: theme.text,
    fontSize: 40,
    fontWeight: '700',
    letterSpacing: -1,
  },
  dayNumberSuffix: {
    color: theme.muted,
    fontSize: 22,
    fontWeight: '500',
    marginLeft: 4,
  },
  muted: {
    color: theme.muted,
    fontSize: 15,
    lineHeight: 22,
    marginTop: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.surface,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.border,
    gap: 12,
  },
  toggleCopy: { flex: 1, paddingRight: 8 },
  toggleTitle: {
    color: theme.text,
    fontSize: 15,
    fontWeight: '600',
  },
  toggleHint: {
    color: theme.muted,
    fontSize: 12,
    marginTop: 2,
    lineHeight: 16,
  },
  spinner: { paddingVertical: 18 },
  primaryBtn: {
    marginHorizontal: 0,
    marginTop: 8,
    marginBottom: 0,
    backgroundColor: theme.accent,
    paddingVertical: 16,
    borderRadius: 999,
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#0c0c0e',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
});

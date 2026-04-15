import React, { useCallback, useRef, useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  Share,
  Platform,
  Switch,
  ScrollView,
  type LayoutChangeEvent,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import ViewShot from 'react-native-view-shot';
import RNFS from 'react-native-fs';
import DotGrid from '../components/DotGrid';
import WallpaperCaptureHost from '../components/WallpaperCaptureHost';
import TestDateSection from '../components/TestDateSection';
import { useDots } from '../hooks/useDots';
import {
  setWallpaper,
  setMidnightAutoWallpaper,
  getMidnightAutoWallpaper,
  canScheduleExactAlarms,
  openExactAlarmSettings,
  applyLockWallpaperFromSavedSettings,
} from '../services/wallpaperService';
import { getCurrentDayOfYear, getDaysInYear, getYearProgress } from '../utils/dateUtils';
import { useTestDateStore } from '../store/useTestDateStore';

export default function ExportScreen() {
  const testDateEnabled = useTestDateStore(s => s.enabled);
  const testIsoDate = useTestDateStore(s => s.isoDate);
  useTestDateStore(s => `${s.enabled}:${s.isoDate}`);
  const { dots } = useDots();
  const wallpaperShotRef = useRef<ViewShot>(null);
  const [loading, setLoading] = useState<string | null>(null);
  const [midnightEnabled, setMidnightEnabled] = useState(false);
  const [exactAlarmsOk, setExactAlarmsOk] = useState(true);
  const [gridSize, setGridSize] = useState<{ w: number; h: number } | null>(null);

  const onGridLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setGridSize(s => (s?.w === width && s?.h === height ? s : { w: width, h: height }));
    }
  }, []);

  const currentDay = getCurrentDayOfYear();
  const totalDays = getDaysInYear();
  const percent = (getYearProgress() * 100).toFixed(1);

  const refreshMidnightState = useCallback(async () => {
    if (Platform.OS !== 'android') return;
    const s = await getMidnightAutoWallpaper();
    setMidnightEnabled(s.enabled);
    setExactAlarmsOk(await canScheduleExactAlarms());
    if (s.enabled && s.target !== 'lock') {
      await setMidnightAutoWallpaper(true, 'lock');
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      refreshMidnightState();
    }, [refreshMidnightState]),
  );

  const applyLockScreenFromFullBleed = useCallback(async () => {
    if (Platform.OS !== 'android') return;
    try {
      const base64 = await wallpaperShotRef.current?.capture?.();
      if (!base64) return;
      await setWallpaper(base64, 'lock');
    } catch {
      // Silent: test-mode auto refresh
    }
  }, []);

  useEffect(() => {
    if (!testDateEnabled || Platform.OS !== 'android') return;
    const id = setTimeout(() => {
      void applyLockScreenFromFullBleed();
    }, 550);
    return () => clearTimeout(id);
  }, [testDateEnabled, testIsoDate, dots, applyLockScreenFromFullBleed]);

  /** Lock screen shows test “today” dot (JS capture). */
  const applyTestDateLockWallpaper = useCallback(async () => {
    await new Promise<void>(resolve =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    const base64 = await wallpaperShotRef.current?.capture?.();
    if (!base64) throw new Error('Capture failed');
    await setWallpaper(base64, 'lock');
  }, []);

  /** Lock screen shows real calendar “today” dot (native generator). */
  const applyRealDateLockWallpaper = useCallback(async () => {
    await applyLockWallpaperFromSavedSettings();
  }, []);

  const capture = async (): Promise<string> => {
    const base64 = await wallpaperShotRef.current?.capture?.();
    if (!base64) throw new Error('Capture failed');
    return base64;
  };

  const handleSetLockScreen = async () => {
    try {
      setLoading('lock');
      const base64 = await capture();
      await setWallpaper(base64, 'lock');
      Alert.alert('Done', 'Lock screen wallpaper set.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(null);
    }
  };

  const handleSaveToGallery = async () => {
    try {
      setLoading('save');
      const base64 = await capture();
      const fileName = `dotyear_${Date.now()}.png`;
      const filePath = `${RNFS.DownloadDirectoryPath}/${fileName}`;
      await RNFS.writeFile(filePath, base64, 'base64');
      Alert.alert('Saved', 'Image saved to Downloads folder.');
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(null);
    }
  };

  const handleShare = async () => {
    try {
      setLoading('share');
      const base64 = await capture();
      const filePath = `${RNFS.CachesDirectoryPath}/dotyear_share.png`;
      await RNFS.writeFile(filePath, base64, 'base64');
      await Share.share({ message: `file://${filePath}` });
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(null);
    }
  };

  const onToggleMidnight = async (value: boolean) => {
    if (Platform.OS !== 'android') return;
    if (value) {
      const ok = await canScheduleExactAlarms();
      if (!ok) {
        Alert.alert(
          'Allow exact alarms',
          'So the lock screen can update at midnight, allow Alarms & reminders (exact alarms) for this app in system settings.',
          [
            { text: 'Not now', style: 'cancel' },
            { text: 'Open settings', onPress: () => openExactAlarmSettings() },
          ],
        );
        return;
      }
    }
    try {
      setLoading('midnight');
      await setMidnightAutoWallpaper(value, 'lock');
      setMidnightEnabled(value);
    } catch (e: any) {
      Alert.alert('Error', e.message);
    } finally {
      setLoading(null);
    }
  };

  const btn = (label: string, key: string, onPress: () => void, color = '#1a1a1a', textColor = '#fff') => (
    <TouchableOpacity
      key={key}
      style={[styles.actionBtn, { backgroundColor: color }, loading === key && styles.btnDisabled]}
      onPress={onPress}
      disabled={loading !== null}>
      {loading === key ? (
        <ActivityIndicator color={textColor} />
      ) : (
        <Text style={[styles.actionBtnText, { color: textColor }]}>{label}</Text>
      )}
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.preview}>
        <View style={styles.previewMeasure} onLayout={onGridLayout}>
          <DotGrid
            dots={dots}
            width={gridSize?.w}
            height={gridSize?.h}
          />
        </View>
      </View>

      <WallpaperCaptureHost ref={wallpaperShotRef} dots={dots} />

      <View style={styles.statsRow}>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{currentDay}</Text>
          <Text style={styles.statLabel}>Day</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statValue}>{totalDays - currentDay}</Text>
          <Text style={styles.statLabel}>Left</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={[styles.statValue, { color: '#FFD700' }]}>{percent}%</Text>
          <Text style={styles.statLabel}>Year</Text>
        </View>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled">
        <View style={styles.actions}>
          <TestDateSection
            onApplyTestDateLockWallpaper={applyTestDateLockWallpaper}
            onApplyRealDateLockWallpaper={applyRealDateLockWallpaper}
          />

          {Platform.OS === 'android' && (
            <>
              <Text style={styles.sectionLabel}>AUTO AT MIDNIGHT</Text>
              <View style={styles.midnightRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.midnightTitle}>Update lock screen nightly</Text>
                  <Text style={styles.midnightHint}>
                    Refreshes the dot calendar on your lock screen after midnight (local time).
                  </Text>
                </View>
                {loading === 'midnight' ? (
                  <ActivityIndicator color="#FFD700" style={{ marginLeft: 8 }} />
                ) : (
                  <Switch
                    value={midnightEnabled}
                    onValueChange={onToggleMidnight}
                    trackColor={{ true: '#3d3510', false: '#333' }}
                    thumbColor={midnightEnabled ? '#FFD700' : '#888'}
                  />
                )}
              </View>
              {!exactAlarmsOk && (
                <TouchableOpacity
                  style={styles.warningBanner}
                  onPress={() => openExactAlarmSettings()}>
                  <Text style={styles.warningText}>
                    Exact alarms are off — tap to open settings so midnight updates can run.
                  </Text>
                </TouchableOpacity>
              )}
            </>
          )}

          <Text style={styles.sectionLabel}>LOCK SCREEN</Text>
          {btn('Set as lock screen', 'lock', handleSetLockScreen, '#FFD700', '#000')}

          <Text style={styles.sectionLabel}>SAVE & SHARE</Text>
          <View style={styles.wallpaperRow}>
            {btn('Save to Gallery', 'save', handleSaveToGallery)}
            {btn('Share Image', 'share', handleShare)}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  preview: { flex: 1, maxHeight: '42%', overflow: 'hidden' },
  previewMeasure: { flex: 1 },
  scroll: { flex: 1 },
  scrollContent: { flexGrow: 1, paddingBottom: 24 },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    paddingVertical: 16,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#111',
  },
  statBox: { alignItems: 'center' },
  statValue: { color: '#fff', fontSize: 22, fontWeight: '700' },
  statLabel: { color: '#444', fontSize: 11, marginTop: 2, letterSpacing: 0.5 },
  actions: { paddingHorizontal: 20, paddingTop: 4 },
  midnightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
    paddingVertical: 4,
  },
  midnightTitle: { color: '#eee', fontSize: 15, fontWeight: '600' },
  midnightHint: { color: '#555', fontSize: 12, marginTop: 4, lineHeight: 17 },
  warningBanner: {
    backgroundColor: '#2a2210',
    borderRadius: 10,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: '#5c4a12',
  },
  warningText: { color: '#e8c84a', fontSize: 12, lineHeight: 17 },
  sectionLabel: {
    color: '#444',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 16,
    marginBottom: 10,
  },
  wallpaperRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  actionBtn: {
    flex: 1,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1e1e1e',
    marginBottom: 8,
  },
  actionBtnText: { fontSize: 14, fontWeight: '600' },
  btnDisabled: { opacity: 0.5 },
});

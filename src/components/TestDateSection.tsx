import React, { useEffect, useState, useCallback, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TextInput,
  TouchableOpacity,
  Platform,
  Alert,
} from 'react-native';
import { UI_THEME as theme } from '../constants/uiTheme';
import { useTestDateStore } from '../store/useTestDateStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { useSpecialDaysStore } from '../store/useSpecialDaysStore';
import { syncWallpaperPayloadToNativeAsync } from '../services/wallpaperNativeSync';
import {
  scheduleLockScreenTestInOneMinute,
  cancelLockScreenTestAlarm,
  canScheduleExactAlarms,
  openExactAlarmSettings,
} from '../services/wallpaperService';

export type TestDateSectionProps = {
  /**
   * Apply lock screen from JS capture (respects test date — gold “today” dot).
   * Required on Settings tab (Android) for the 1-minute test.
   */
  onApplyTestDateLockWallpaper?: () => Promise<void>;
  /**
   * Restore lock screen using native bitmap (real calendar “today” dot).
   */
  onApplyRealDateLockWallpaper?: () => Promise<void>;
};

const sw = {
  true: theme.accentMuted,
  false: theme.border,
} as const;

function formatMmSs(totalSec: number): string {
  const m = Math.floor(totalSec / 60);
  const s = totalSec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function formatIsoDateShort(iso: string): string {
  const d = new Date(`${iso.trim()}T12:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function TestDateSection({
  onApplyTestDateLockWallpaper,
  onApplyRealDateLockWallpaper,
}: TestDateSectionProps) {
  const enabled = useTestDateStore(s => s.enabled);
  const isoDate = useTestDateStore(s => s.isoDate);
  const setEnabled = useTestDateStore(s => s.setEnabled);
  const setIsoDate = useTestDateStore(s => s.setIsoDate);
  const addDays = useTestDateStore(s => s.addDays);
  const clear = useTestDateStore(s => s.clear);
  const [draft, setDraft] = useState(isoDate);
  /** Wall-clock time when the 1-min native alarm should fire */
  const [lockTestDeadlineMs, setLockTestDeadlineMs] = useState<number | null>(null);
  const [, forceTick] = useState(0);

  useEffect(() => {
    setDraft(isoDate);
  }, [isoDate]);

  const secLeft =
    lockTestDeadlineMs != null
      ? Math.max(0, Math.ceil((lockTestDeadlineMs - Date.now()) / 1000))
      : 0;

  useEffect(() => {
    if (!lockTestDeadlineMs) return;
    const id = setInterval(() => forceTick(t => t + 1), 200);
    const stop = setTimeout(() => clearInterval(id), 65_000);
    return () => {
      clearInterval(id);
      clearTimeout(stop);
    };
  }, [lockTestDeadlineMs]);

  useEffect(() => {
    if (!enabled) {
      void cancelLockScreenTestAlarm();
      setLockTestDeadlineMs(null);
    }
  }, [enabled]);

  const prevEnabledRef = useRef<boolean | null>(null);
  useEffect(() => {
    if (
      prevEnabledRef.current === true &&
      !enabled &&
      Platform.OS === 'android' &&
      onApplyRealDateLockWallpaper
    ) {
      void onApplyRealDateLockWallpaper();
    }
    prevEnabledRef.current = enabled;
  }, [enabled, onApplyRealDateLockWallpaper]);

  const onBlurApply = () => {
    void setIsoDate(draft);
  };

  const onScheduleLockScreenTest = useCallback(async () => {
    if (Platform.OS !== 'android') return;
    try {
      const exactOk = await canScheduleExactAlarms();
      if (!exactOk) {
        Alert.alert(
          'Exact alarms',
          'Allow exact alarms for this app so the 1-minute test can run while the app is closed.',
          [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open settings', onPress: () => void openExactAlarmSettings() },
          ],
        );
        return;
      }
      const { dot, text } = useSettingsStore.getState();
      const { specialDays } = useSpecialDaysStore.getState();
      await syncWallpaperPayloadToNativeAsync(dot, text, specialDays);
      if (onApplyTestDateLockWallpaper) {
        await onApplyTestDateLockWallpaper();
      }
      await scheduleLockScreenTestInOneMinute();
      setLockTestDeadlineMs(Date.now() + 60_000);
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : String(e);
      Alert.alert('Could not schedule test', msg);
    }
  }, [onApplyTestDateLockWallpaper]);

  const onCancelLockTest = useCallback(async () => {
    await cancelLockScreenTestAlarm();
    setLockTestDeadlineMs(null);
    if (onApplyRealDateLockWallpaper) {
      try {
        await onApplyRealDateLockWallpaper();
      } catch {
        // ignore
      }
    }
  }, [onApplyRealDateLockWallpaper]);

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>Test date</Text>
      <Text style={styles.hint}>
        Pretend “today” is another calendar day. The gold “today” dot and stats
        update so you can check the year grid without waiting for midnight.
      </Text>
      <View style={styles.toggleRow}>
        <View style={styles.toggleCopy}>
          <Text style={styles.toggleTitle}>Use test date</Text>
        </View>
        <Switch
          value={enabled}
          onValueChange={v => void setEnabled(v)}
          trackColor={sw}
          thumbColor={enabled ? theme.accent : theme.muted}
        />
      </View>

      {enabled ? (
        <>
          <Text style={styles.subLabel}>Date (YYYY-MM-DD)</Text>
          <TextInput
            style={styles.input}
            value={draft}
            onChangeText={setDraft}
            onBlur={onBlurApply}
            onSubmitEditing={onBlurApply}
            placeholder="2026-06-15"
            placeholderTextColor={theme.muted}
            autoCapitalize="none"
            autoCorrect={false}
            keyboardType="numbers-and-punctuation"
          />
          <View style={styles.rowBtns}>
            <TouchableOpacity
              style={styles.smallBtn}
              onPress={() => void addDays(-1)}
              activeOpacity={0.85}>
              <Text style={styles.smallBtnText}>−1 day</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.smallBtn}
              onPress={() => void addDays(1)}
              activeOpacity={0.85}>
              <Text style={styles.smallBtnText}>+1 day</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.smallBtn}
              onPress={() => void addDays(7)}
              activeOpacity={0.85}>
              <Text style={styles.smallBtnText}>+7 days</Text>
            </TouchableOpacity>
          </View>

          {Platform.OS === 'android' ? (
            <View style={styles.lockTestBlock}>
              <Text style={styles.subLabel}>Lock screen (1-minute test)</Text>
              <Text style={styles.hintSmall}>
                Sets the lock screen to your test “today” dot ({formatIsoDateShort(isoDate)})
                right away. When the timer ends, it switches to the real calendar “today” dot.
                Cancel restores the real date dot immediately.
              </Text>
              {lockTestDeadlineMs != null && secLeft > 0 ? (
                <View style={styles.timerBox}>
                  <Text style={styles.timerDateLine}>
                    Test “today” dot: {formatIsoDateShort(isoDate)}
                  </Text>
                  <Text style={styles.timerLabel}>Real date dot returns in</Text>
                  <Text style={styles.timerDigits}>{formatMmSs(secLeft)}</Text>
                  <TouchableOpacity
                    style={styles.cancelScheduleBtn}
                    onPress={() => void onCancelLockTest()}
                    activeOpacity={0.85}>
                    <Text style={styles.cancelScheduleText}>Cancel scheduled update</Text>
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  style={styles.primaryTestBtn}
                  onPress={() => void onScheduleLockScreenTest()}
                  activeOpacity={0.88}>
                  <Text style={styles.primaryTestBtnText}>
                    Start 1 min lock screen test
                  </Text>
                </TouchableOpacity>
              )}
              {lockTestDeadlineMs != null && secLeft <= 0 ? (
                <Text style={styles.doneHint}>
                  Timer finished — lock screen should show today’s real “today” dot. The
                  in-app preview can still follow test date while test mode is on.
                </Text>
              ) : null}
            </View>
          ) : null}

          <TouchableOpacity
            style={styles.resetBtn}
            onPress={() => void clear()}
            activeOpacity={0.85}>
            <Text style={styles.resetBtnText}>Use real today and turn off</Text>
          </TouchableOpacity>
        </>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 12,
    paddingTop: 18,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.border,
  },
  eyebrow: {
    color: theme.muted,
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  hint: {
    color: theme.muted,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
  },
  hintSmall: {
    color: theme.muted,
    fontSize: 12,
    lineHeight: 17,
    marginBottom: 12,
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
  subLabel: {
    color: theme.muted,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 8,
  },
  input: {
    backgroundColor: theme.surface,
    color: theme.text,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.border,
  },
  rowBtns: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginTop: 10,
  },
  smallBtn: {
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 999,
    backgroundColor: theme.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.border,
  },
  smallBtnText: {
    color: theme.text,
    fontSize: 13,
    fontWeight: '600',
  },
  lockTestBlock: {
    marginTop: 16,
    paddingTop: 16,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.border,
  },
  timerBox: {
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.border,
  },
  timerDateLine: {
    color: theme.text,
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 10,
  },
  timerLabel: {
    color: theme.muted,
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 6,
  },
  timerDigits: {
    color: theme.accent,
    fontSize: 36,
    fontWeight: '700',
    letterSpacing: 2,
  },
  cancelScheduleBtn: {
    marginTop: 12,
    paddingVertical: 6,
  },
  cancelScheduleText: {
    color: theme.muted,
    fontSize: 14,
    fontWeight: '600',
  },
  primaryTestBtn: {
    backgroundColor: theme.accent,
    paddingVertical: 14,
    borderRadius: 999,
    alignItems: 'center',
  },
  primaryTestBtnText: {
    color: '#0c0c0e',
    fontSize: 15,
    fontWeight: '700',
  },
  doneHint: {
    color: theme.muted,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 12,
    textAlign: 'center',
  },
  resetBtn: {
    marginTop: 12,
    alignSelf: 'flex-start',
    paddingVertical: 8,
  },
  resetBtnText: {
    color: theme.accent,
    fontSize: 14,
    fontWeight: '600',
  },
});

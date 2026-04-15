import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Switch,
  TextInput,
  StatusBar,
  type LayoutChangeEvent,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import WheelColorPicker from 'react-native-wheel-color-picker';
import DotGrid from '../components/DotGrid';
import SliderControl from '../components/SliderControl';
import SegmentControl from '../components/SegmentControl';
import ColorSwatch from '../components/ColorSwatch';
import { useDots } from '../hooks/useDots';
import { useSettingsStore } from '../store/useSettingsStore';
import { useSpecialDaysStore } from '../store/useSpecialDaysStore';
import { TextPosition } from '../types';
import { CALENDAR_THEMES } from '../constants/themes';
import AddSpecialDayModal from '../components/AddSpecialDayModal';
import { UI_THEME as theme } from '../constants/uiTheme';

type Tab = 'Theme' | 'Colors' | 'Text' | 'Days';

const PREVIEW_FLEX = 3;
const PANEL_FLEX = 2;

export default function CustomizeScreen() {
  const insets = useSafeAreaInsets();
  const [activeTab, setActiveTab] = useState<Tab>('Theme');
  const [colorTarget, setColorTarget] = useState<string | null>(null);
  const [pickerColor, setPickerColor] = useState('#ffffff');
  const [showAddModal, setShowAddModal] = useState(false);
  const [previewSize, setPreviewSize] = useState<{ w: number; h: number } | null>(
    null,
  );

  const onPreviewLayout = useCallback((e: LayoutChangeEvent) => {
    const { width, height } = e.nativeEvent.layout;
    if (width > 0 && height > 0) {
      setPreviewSize(s =>
        s?.w === width && s?.h === height ? s : { w: width, h: height },
      );
    }
  }, []);

  const { dots } = useDots();
  const {
    dot,
    text,
    setDotColor,
    applyThemePreset,
    setCenterText,
    setShowTopLine,
    setFontSize,
    setTextColor,
    setTextPosition,
  } = useSettingsStore();

  const { specialDays, removeSpecialDay } = useSpecialDaysStore();

  const tabs: Tab[] = ['Theme', 'Colors', 'Text', 'Days'];

  const openColorPicker = (target: string, currentColor: string) => {
    setColorTarget(target);
    setPickerColor(currentColor);
  };

  const applyColor = (color: string) => {
    if (!colorTarget) return;
    setPickerColor(color);
    switch (colorTarget) {
      case 'passed':
        setDotColor('passedColor', color);
        break;
      case 'today':
        setDotColor('todayColor', color);
        break;
      case 'remaining':
        setDotColor('remainingColor', color);
        break;
      case 'bg':
        setDotColor('backgroundColor', color);
        break;
      case 'text':
        setTextColor(color);
        break;
    }
  };

  const sw = {
    true: theme.accentMuted,
    false: theme.border,
  } as const;

  const renderThemeTab = () => (
    <>
      <Text style={styles.sectionLabel}>Dot calendar themes</Text>
      <Text style={styles.hintText}>
        Tap a theme to apply colors. Edit individual colors in the Colors tab (switches
        you to Custom).
      </Text>
      {CALENDAR_THEMES.map(t => {
        const selected = dot.themeId === t.id;
        return (
          <TouchableOpacity
            key={t.id}
            style={[styles.themeCard, selected && styles.themeCardSelected]}
            onPress={() => applyThemePreset(t.id)}
            activeOpacity={0.85}>
            <View style={styles.themeCardTop}>
              <Text style={styles.themeEmoji}>{t.emoji}</Text>
              <View style={styles.themeCardTitles}>
                <Text style={styles.themeName}>{t.name}</Text>
                <Text style={styles.themeTagline}>{t.tagline}</Text>
              </View>
            </View>
            <View style={styles.themeSwatches}>
              <View
                style={[styles.themeSwatch, { backgroundColor: t.dot.backgroundColor }]}
              />
              <View
                style={[styles.themeSwatch, { backgroundColor: t.dot.remainingColor }]}
              />
              <View
                style={[styles.themeSwatch, { backgroundColor: t.dot.passedColor }]}
              />
              <View
                style={[
                  styles.themeSwatch,
                  styles.themeSwatchToday,
                  { backgroundColor: t.dot.todayColor },
                ]}
              />
              <View
                style={[
                  styles.themeSwatch,
                  styles.themeSwatchText,
                  { backgroundColor: t.text.textColor },
                ]}
              />
            </View>
            {selected ? (
              <Text style={styles.themeSelectedLabel}>Active</Text>
            ) : null}
          </TouchableOpacity>
        );
      })}
    </>
  );

  const renderColorsTab = () => (
    <>
      {dot.themeId === 'custom' ? (
        <Text style={styles.customThemeBanner}>
          Custom colors — pick a Theme to use a preset again.
        </Text>
      ) : null}
      <Text style={styles.sectionLabel}>Dot colors</Text>
      {[
        { label: 'Passed days', key: 'passed', color: dot.passedColor },
        { label: 'Today', key: 'today', color: dot.todayColor },
        { label: 'Remaining days', key: 'remaining', color: dot.remainingColor },
        { label: 'Background', key: 'bg', color: dot.backgroundColor },
      ].map(item => (
        <View key={item.key} style={styles.row}>
          <Text style={styles.rowLabel}>{item.label}</Text>
          <ColorSwatch
            color={item.color}
            onPress={() => openColorPicker(item.key, item.color)}
          />
        </View>
      ))}

      {colorTarget ? (
        <>
          <Text style={styles.sectionLabel}>Color picker</Text>
          <View style={styles.pickerWrapper}>
            <WheelColorPicker
              color={pickerColor}
              onColorChange={applyColor}
              thumbSize={28}
              sliderSize={28}
              noSnap={true}
              row={false}
            />
          </View>
        </>
      ) : null}
    </>
  );

  const renderTextTab = () => (
    <>
      <Text style={styles.sectionLabel}>Top line</Text>
      <TextInput
        style={styles.textInput}
        placeholder="Your name, goal, word…"
        placeholderTextColor={theme.muted}
        value={text.centerText}
        onChangeText={setCenterText}
      />
      <View style={styles.toggleRow}>
        <View style={styles.toggleCopy}>
          <Text style={styles.toggleTitle}>Show top line</Text>
        </View>
        <Switch
          value={text.showTopLine}
          onValueChange={setShowTopLine}
          trackColor={sw}
          thumbColor={text.showTopLine ? theme.accent : theme.muted}
        />
      </View>

      <Text style={styles.sectionLabel}>Font size</Text>
      <SliderControl
        label="Size"
        value={text.fontSize}
        min={10}
        max={40}
        step={1}
        onValueChange={setFontSize}
        unit="px"
      />

      <Text style={styles.sectionLabel}>Text color</Text>
      <View style={styles.row}>
        <Text style={styles.rowLabel}>Color</Text>
        <ColorSwatch
          color={text.textColor}
          onPress={() => openColorPicker('text', text.textColor)}
        />
      </View>
      {colorTarget === 'text' ? (
        <View style={styles.pickerWrapper}>
          <WheelColorPicker
            color={pickerColor}
            onColorChange={applyColor}
            thumbSize={28}
            sliderSize={28}
            noSnap
            row={false}
          />
        </View>
      ) : null}

      <Text style={styles.sectionLabel}>Text position</Text>
      <SegmentControl
        options={['top', 'center', 'bottom']}
        selected={text.textPosition}
        onSelect={v => setTextPosition(v as TextPosition)}
      />
    </>
  );

  const renderDaysTab = () => (
    <>
      <Text style={styles.sectionLabel}>Special days</Text>
      <TouchableOpacity style={styles.addBtn} onPress={() => setShowAddModal(true)}>
        <Text style={styles.addBtnText}>+ Add special day</Text>
      </TouchableOpacity>

      {specialDays.length === 0 ? (
        <Text style={styles.emptyText}>No special days yet</Text>
      ) : null}

      {specialDays.map(day => (
        <View key={day.id} style={styles.dayCard}>
          <View style={[styles.dayDot, { backgroundColor: day.color }]} />
          <View style={styles.dayInfo}>
            <Text style={styles.dayLabel}>{day.label}</Text>
            <Text style={styles.dayDate}>
              {day.date} · {day.type}
            </Text>
          </View>
          <TouchableOpacity onPress={() => removeSpecialDay(day.id)}>
            <Text style={styles.removeText}>✕</Text>
          </TouchableOpacity>
        </View>
      ))}
    </>
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <StatusBar barStyle="light-content" backgroundColor={theme.bg} />

      <View style={[styles.previewSection, { flex: PREVIEW_FLEX }]}>
        <Text style={styles.previewLabel}>Preview</Text>
        <View style={styles.previewCard}>
          <View style={styles.gridMeasure} onLayout={onPreviewLayout}>
            <DotGrid
              dots={dots}
              width={previewSize?.w}
              height={previewSize?.h}
            />
          </View>
        </View>
      </View>

      <View style={[styles.bottomSection, { flex: PANEL_FLEX }]}>
        <View style={styles.bottomHeader}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.tabScrollInner}
            style={styles.tabScroll}>
            {tabs.map(tab => (
              <TouchableOpacity
                key={tab}
                style={[styles.tabPill, activeTab === tab && styles.tabPillActive]}
                onPress={() => setActiveTab(tab)}
                activeOpacity={0.85}>
                <Text
                  style={[
                    styles.tabPillText,
                    activeTab === tab && styles.tabPillTextActive,
                  ]}>
                  {tab}
                </Text>
              </TouchableOpacity>
            ))}
          </ScrollView>
        </View>
        <ScrollView
          style={styles.bottomScroll}
          contentContainerStyle={[
            styles.bottomScrollContent,
            { paddingBottom: Math.max(insets.bottom, 12) + 8 },
          ]}
          showsVerticalScrollIndicator={false}
          bounces={false}>
          <View style={styles.tabBody}>
            {activeTab === 'Theme' && renderThemeTab()}
            {activeTab === 'Colors' && renderColorsTab()}
            {activeTab === 'Text' && renderTextTab()}
            {activeTab === 'Days' && renderDaysTab()}
          </View>
        </ScrollView>
      </View>

      <AddSpecialDayModal
        visible={showAddModal}
        onClose={() => setShowAddModal(false)}
      />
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
  gridMeasure: { flex: 1 },
  bottomSection: {
    minHeight: 0,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: theme.border,
    backgroundColor: theme.bg,
  },
  bottomHeader: {
    paddingHorizontal: 20,
    paddingTop: 14,
    paddingBottom: 6,
  },
  bottomScroll: { flex: 1 },
  bottomScrollContent: {
    paddingHorizontal: 20,
    paddingTop: 4,
  },
  tabScroll: { marginBottom: 0 },
  tabScrollInner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 4,
    paddingRight: 8,
  },
  tabPill: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 999,
    backgroundColor: theme.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.border,
  },
  tabPillActive: {
    backgroundColor: theme.accentMuted,
    borderColor: theme.accent,
  },
  tabPillText: {
    color: theme.muted,
    fontSize: 13,
    fontWeight: '600',
  },
  tabPillTextActive: {
    color: theme.accent,
  },
  tabBody: {
    paddingBottom: 8,
  },
  sectionLabel: {
    color: theme.muted,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 18,
    marginBottom: 10,
  },
  hintText: {
    color: theme.muted,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 12,
    marginTop: -4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  rowLabel: { color: theme.text, fontSize: 15 },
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
    marginBottom: 8,
  },
  toggleCopy: { flex: 1, paddingRight: 8 },
  toggleTitle: {
    color: theme.text,
    fontSize: 15,
    fontWeight: '600',
  },
  removeText: { color: '#e85d5d', fontSize: 13, fontWeight: '600' },
  pickerWrapper: { height: 280, marginVertical: 12 },
  textInput: {
    backgroundColor: theme.surface,
    color: theme.text,
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.border,
    marginBottom: 10,
  },
  addBtn: {
    backgroundColor: theme.surface,
    borderRadius: 999,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.accent,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 14,
  },
  addBtnText: { color: theme.accent, fontSize: 15, fontWeight: '700' },
  emptyText: {
    color: theme.muted,
    fontSize: 14,
    textAlign: 'center',
    marginTop: 16,
    marginBottom: 8,
  },
  dayCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.surface,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.border,
  },
  dayDot: { width: 14, height: 14, borderRadius: 7, marginRight: 12 },
  dayInfo: { flex: 1 },
  dayLabel: { color: theme.text, fontSize: 15, fontWeight: '600' },
  dayDate: { color: theme.muted, fontSize: 13, marginTop: 2 },
  customThemeBanner: {
    color: theme.accent,
    fontSize: 13,
    lineHeight: 19,
    marginBottom: 10,
    marginTop: 4,
    opacity: 0.9,
  },
  themeCard: {
    backgroundColor: theme.surface,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.border,
  },
  themeCardSelected: {
    borderColor: theme.accent,
    backgroundColor: theme.accentMuted,
  },
  themeCardTop: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  themeEmoji: { fontSize: 28, marginRight: 12 },
  themeCardTitles: { flex: 1 },
  themeName: { color: theme.text, fontSize: 17, fontWeight: '700' },
  themeTagline: { color: theme.muted, fontSize: 13, marginTop: 4, lineHeight: 18 },
  themeSwatches: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
  },
  themeSwatch: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: theme.border,
    marginRight: 8,
  },
  themeSwatchToday: {
    width: 26,
    height: 26,
    borderRadius: 13,
  },
  themeSwatchText: {
    borderRadius: 4,
    width: 20,
    height: 20,
  },
  themeSelectedLabel: {
    color: theme.accent,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 12,
    letterSpacing: 0.3,
  },
});

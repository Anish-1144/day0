import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import SliderControl from './SliderControl';
import SegmentControl from './SegmentControl';
import { useSettingsStore } from '../store/useSettingsStore';
import { GridAlignment } from '../types';

export default function LayoutControls() {
  const dot = useSettingsStore(s => s.dot);
  const setDotSize = useSettingsStore(s => s.setDotSize);
  const setDotSpacing = useSettingsStore(s => s.setDotSpacing);
  const setColumns = useSettingsStore(s => s.setColumns);
  const setGridAlignment = useSettingsStore(s => s.setGridAlignment);
  const setTopOffset = useSettingsStore(s => s.setTopOffset);

  return (
    <View style={styles.wrap}>
      <Text style={styles.eyebrow}>Layout</Text>

      <Text style={styles.sectionLabel}>Dot size & spacing</Text>
      <SliderControl
        label="Dot size"
        value={dot.dotSize}
        min={2}
        max={10}
        step={0.5}
        onValueChange={setDotSize}
        unit="px"
      />
      <SliderControl
        label="Spacing"
        value={dot.dotSpacing}
        min={10}
        max={40}
        step={1}
        onValueChange={setDotSpacing}
        unit="px"
      />
      <SliderControl
        label="Columns"
        value={dot.columns}
        min={10}
        max={25}
        step={1}
        onValueChange={setColumns}
      />

      <Text style={styles.sectionLabel}>Grid alignment</Text>
      <SegmentControl
        options={['top', 'center', 'bottom']}
        selected={dot.gridAlignment}
        onSelect={v => setGridAlignment(v as GridAlignment)}
      />

      <Text style={styles.sectionLabel}>Top offset (avoid clock)</Text>
      <SliderControl
        label="Offset"
        value={dot.topOffset}
        min={0}
        max={50}
        step={1}
        onValueChange={setTopOffset}
        unit="%"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 8,
    paddingTop: 20,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: '#2a2a2e',
  },
  eyebrow: {
    color: '#8e8e93',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 14,
  },
  sectionLabel: {
    color: '#8e8e93',
    fontSize: 12,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 10,
  },
});

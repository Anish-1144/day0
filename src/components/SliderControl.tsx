import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Slider from '@react-native-community/slider';

interface Props {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  onValueChange: (v: number) => void;
  unit?: string;
}

export default function SliderControl({
  label,
  value,
  min,
  max,
  step = 1,
  onValueChange,
  unit = '',
}: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.labelRow}>
        <Text style={styles.label}>{label}</Text>
        <Text style={styles.value}>
          {Number.isInteger(value) ? value : value.toFixed(1)}{unit}
        </Text>
      </View>
      <Slider
        style={styles.slider}
        value={value}
        minimumValue={min}
        maximumValue={max}
        step={step}
        onValueChange={onValueChange}
        minimumTrackTintColor="#c9a227"
        maximumTrackTintColor="#2a2a2e"
        thumbTintColor="#c9a227"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginBottom: 12 },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 2,
  },
  label: { color: '#f5f5f7', fontSize: 14 },
  value: { color: '#c9a227', fontSize: 13, fontWeight: '600' },
  slider: { width: '100%', height: 36 },
});

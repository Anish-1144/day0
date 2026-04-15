import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';

interface Props {
  options: string[];
  selected: string;
  onSelect: (value: string) => void;
}

export default function SegmentControl({ options, selected, onSelect }: Props) {
  return (
    <View style={styles.container}>
      {options.map(opt => (
        <TouchableOpacity
          key={opt}
          style={[styles.segment, selected === opt && styles.activeSegment]}
          onPress={() => onSelect(opt)}>
          <Text style={[styles.segmentText, selected === opt && styles.activeText]}>
            {opt.charAt(0).toUpperCase() + opt.slice(1)}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: '#141416',
    borderRadius: 14,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: '#2a2a2e',
    marginBottom: 12,
    overflow: 'hidden',
  },
  segment: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  activeSegment: {
    backgroundColor: '#3d3420',
    borderRadius: 10,
  },
  segmentText: { color: '#8e8e93', fontSize: 13, fontWeight: '500', textTransform: 'capitalize' },
  activeText: { color: '#c9a227', fontWeight: '700' },
});

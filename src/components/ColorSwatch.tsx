import React from 'react';
import { TouchableOpacity, View, StyleSheet } from 'react-native';

interface Props {
  color: string;
  onPress: () => void;
  size?: number;
}

export default function ColorSwatch({ color, onPress, size = 30 }: Props) {
  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.8}>
      <View
        style={[
          styles.swatch,
          { width: size, height: size, borderRadius: size / 2, backgroundColor: color },
        ]}
      />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  swatch: {
    borderWidth: 2,
    borderColor: '#2a2a2a',
  },
});

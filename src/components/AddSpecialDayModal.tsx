import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Modal,
  TouchableOpacity,
  TextInput,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import WheelColorPicker from 'react-native-wheel-color-picker';
import { useSpecialDaysStore } from '../store/useSpecialDaysStore';
import { SpecialDayType, DotShape } from '../types';

interface Props {
  visible: boolean;
  onClose: () => void;
}

const TYPES: SpecialDayType[] = ['birthday', 'anniversary', 'goal', 'custom'];
const TYPE_ICONS: Record<SpecialDayType, string> = {
  birthday: '🎂',
  anniversary: '💍',
  goal: '🎯',
  custom: '⭐',
};

export default function AddSpecialDayModal({ visible, onClose }: Props) {
  const { addSpecialDay } = useSpecialDaysStore();

  const [label, setLabel] = useState('');
  const [month, setMonth] = useState('');
  const [day, setDay] = useState('');
  const [type, setType] = useState<SpecialDayType>('custom');
  const [color, setColor] = useState('#FF6B6B');
  const [showColorPicker, setShowColorPicker] = useState(false);

  const reset = () => {
    setLabel('');
    setMonth('');
    setDay('');
    setType('custom');
    setColor('#FF6B6B');
    setShowColorPicker(false);
  };

  const handleClose = () => {
    reset();
    onClose();
  };

  const handleSave = () => {
    if (!label.trim()) {
      Alert.alert('Missing', 'Please enter a label.');
      return;
    }
    const m = parseInt(month, 10);
    const d = parseInt(day, 10);
    if (isNaN(m) || m < 1 || m > 12 || isNaN(d) || d < 1 || d > 31) {
      Alert.alert('Invalid date', 'Enter a valid month (1-12) and day (1-31).');
      return;
    }
    const dateStr = `${String(m).padStart(2, '0')}/${String(d).padStart(2, '0')}`;
    addSpecialDay({
      id: Date.now().toString(),
      date: dateStr,
      label: label.trim(),
      type,
      color,
      shape: 'circle',
      showCountdown: false,
    });
    handleClose();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleClose}>
      <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity onPress={handleClose}>
            <Text style={styles.cancelText}>Cancel</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Add Special Day</Text>
          <TouchableOpacity onPress={handleSave}>
            <Text style={styles.saveText}>Save</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.body} showsVerticalScrollIndicator={false}>
          {/* Label */}
          <Text style={styles.fieldLabel}>LABEL</Text>
          <TextInput
            style={styles.input}
            placeholder="e.g. Mom's Birthday"
            placeholderTextColor="#444"
            value={label}
            onChangeText={setLabel}
          />

          {/* Date */}
          <Text style={styles.fieldLabel}>DATE</Text>
          <View style={styles.dateRow}>
            <View style={styles.dateField}>
              <Text style={styles.dateHint}>Month</Text>
              <TextInput
                style={styles.dateInput}
                placeholder="MM"
                placeholderTextColor="#444"
                keyboardType="numeric"
                maxLength={2}
                value={month}
                onChangeText={setMonth}
              />
            </View>
            <Text style={styles.dateSep}>/</Text>
            <View style={styles.dateField}>
              <Text style={styles.dateHint}>Day</Text>
              <TextInput
                style={styles.dateInput}
                placeholder="DD"
                placeholderTextColor="#444"
                keyboardType="numeric"
                maxLength={2}
                value={day}
                onChangeText={setDay}
              />
            </View>
          </View>

          {/* Type */}
          <Text style={styles.fieldLabel}>TYPE</Text>
          <View style={styles.typeRow}>
            {TYPES.map(t => (
              <TouchableOpacity
                key={t}
                style={[styles.typeBtn, type === t && styles.typeBtnActive]}
                onPress={() => setType(t)}>
                <Text style={styles.typeIcon}>{TYPE_ICONS[t]}</Text>
                <Text style={[styles.typeName, type === t && styles.typeNameActive]}>
                  {t}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* Color */}
          <Text style={styles.fieldLabel}>DOT COLOR</Text>
          <TouchableOpacity
            style={styles.colorPreviewRow}
            onPress={() => setShowColorPicker(v => !v)}>
            <View style={[styles.colorCircle, { backgroundColor: color }]} />
            <Text style={styles.colorHex}>{color.toUpperCase()}</Text>
            <Text style={styles.colorToggle}>{showColorPicker ? 'Hide' : 'Pick'}</Text>
          </TouchableOpacity>

          {showColorPicker && (
            <View style={styles.pickerWrapper}>
              <WheelColorPicker
                color={color}
                onColorChange={setColor}
                thumbSize={26}
                sliderSize={26}
                noSnap
                row={false}
              />
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#111',
  },
  title: { color: '#fff', fontSize: 16, fontWeight: '600' },
  cancelText: { color: '#666', fontSize: 15 },
  saveText: { color: '#FFD700', fontSize: 15, fontWeight: '600' },
  body: { paddingHorizontal: 20 },
  fieldLabel: {
    color: '#444',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1.2,
    marginTop: 20,
    marginBottom: 10,
  },
  input: {
    backgroundColor: '#0f0f0f',
    color: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 15,
    borderWidth: 1,
    borderColor: '#1e1e1e',
  },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dateField: { flex: 1 },
  dateHint: { color: '#444', fontSize: 11, marginBottom: 6 },
  dateInput: {
    backgroundColor: '#0f0f0f',
    color: '#fff',
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 13,
    fontSize: 18,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: '#1e1e1e',
    fontWeight: '600',
  },
  dateSep: { color: '#555', fontSize: 20, marginTop: 14 },
  typeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  typeBtn: {
    flex: 1,
    minWidth: '22%',
    backgroundColor: '#0f0f0f',
    borderRadius: 10,
    paddingVertical: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#1e1e1e',
  },
  typeBtnActive: { borderColor: '#FFD700', backgroundColor: '#1a1500' },
  typeIcon: { fontSize: 20, marginBottom: 4 },
  typeName: { color: '#555', fontSize: 10, fontWeight: '600', textTransform: 'capitalize' },
  typeNameActive: { color: '#FFD700' },
  colorPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f0f0f',
    borderRadius: 10,
    padding: 14,
    borderWidth: 1,
    borderColor: '#1e1e1e',
    gap: 12,
  },
  colorCircle: { width: 28, height: 28, borderRadius: 14 },
  colorHex: { flex: 1, color: '#aaa', fontSize: 14, fontFamily: 'monospace' },
  colorToggle: { color: '#FFD700', fontSize: 13, fontWeight: '600' },
  pickerWrapper: { height: 280, marginTop: 12 },
});

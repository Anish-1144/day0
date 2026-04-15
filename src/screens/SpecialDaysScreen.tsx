import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  FlatList,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useSpecialDaysStore } from '../store/useSpecialDaysStore';
import AddSpecialDayModal from '../components/AddSpecialDayModal';
import { useState } from 'react';
import { SpecialDay } from '../types';

const TYPE_LABELS: Record<string, string> = {
  birthday: '🎂',
  anniversary: '💍',
  goal: '🎯',
  custom: '⭐',
};

export default function SpecialDaysScreen() {
  const { specialDays, removeSpecialDay } = useSpecialDaysStore();
  const [showModal, setShowModal] = useState(false);

  const confirmDelete = (day: SpecialDay) => {
    Alert.alert('Remove', `Remove "${day.label}"?`, [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Remove', style: 'destructive', onPress: () => removeSpecialDay(day.id) },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top', 'bottom']}>
      <View style={styles.header}>
        <Text style={styles.title}>Special Days</Text>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
          <Text style={styles.addBtnText}>+ Add</Text>
        </TouchableOpacity>
      </View>

      {specialDays.length === 0 ? (
        <View style={styles.empty}>
          <Text style={styles.emptyIcon}>⭐</Text>
          <Text style={styles.emptyTitle}>No special days yet</Text>
          <Text style={styles.emptySubtitle}>
            Mark birthdays, anniversaries, and important dates with custom colors on your dot grid.
          </Text>
          <TouchableOpacity style={styles.emptyBtn} onPress={() => setShowModal(true)}>
            <Text style={styles.emptyBtnText}>Add Your First</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <FlatList
          data={specialDays}
          keyExtractor={d => d.id}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={[styles.dotMark, { backgroundColor: item.color }]} />
              <View style={styles.cardInfo}>
                <Text style={styles.cardLabel}>{item.label}</Text>
                <Text style={styles.cardMeta}>
                  {TYPE_LABELS[item.type] ?? '⭐'} {item.date} · {item.type}
                </Text>
              </View>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => confirmDelete(item)}>
                <Text style={styles.deleteText}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      <AddSpecialDayModal visible={showModal} onClose={() => setShowModal(false)} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#111',
  },
  title: { color: '#fff', fontSize: 20, fontWeight: '700' },
  addBtn: {
    backgroundColor: '#1a1a1a',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  addBtnText: { color: '#FFD700', fontSize: 13, fontWeight: '600' },
  list: { paddingHorizontal: 20, paddingTop: 12 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0f0f0f',
    borderRadius: 12,
    padding: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: '#1a1a1a',
  },
  dotMark: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginRight: 14,
  },
  cardInfo: { flex: 1 },
  cardLabel: { color: '#fff', fontSize: 15, fontWeight: '500' },
  cardMeta: { color: '#555', fontSize: 12, marginTop: 3 },
  deleteBtn: {
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteText: { color: '#FF6B6B', fontSize: 15 },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  emptyIcon: { fontSize: 48, marginBottom: 16 },
  emptyTitle: { color: '#fff', fontSize: 18, fontWeight: '600', marginBottom: 10 },
  emptySubtitle: { color: '#444', fontSize: 14, textAlign: 'center', lineHeight: 20 },
  emptyBtn: {
    marginTop: 24,
    backgroundColor: '#1a1a1a',
    borderRadius: 24,
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#FFD700',
  },
  emptyBtnText: { color: '#FFD700', fontSize: 14, fontWeight: '600' },
});

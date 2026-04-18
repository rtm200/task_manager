import React, { useState } from 'react';
import { View, StyleSheet, FlatList, TouchableOpacity, useColorScheme, TextInput } from 'react-native';
import { Colors } from '@/constants/theme';
import { Task } from '@/constants/types';
import TaskCard from './TaskCard';
import { ThemedText } from './themed-text';
import { Ionicons } from '@expo/vector-icons';

interface KanbanColumnProps {
  title: string;
  id: string;
  tasks: Task[];
  onTaskPress: (task: Task) => void;
  onAddTask: (status: string, title: string) => void;
}

export default function KanbanColumn({ title, id, tasks, onTaskPress, onAddTask }: KanbanColumnProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const [isAdding, setIsAdding] = useState(false);
  const [newTitle, setNewTitle] = useState('');

  const handleAdd = () => {
    if (newTitle.trim()) {
      onAddTask(id, newTitle.trim());
      setNewTitle('');
      setIsAdding(false);
    }
  };

  return (
    <View style={[styles.column, { backgroundColor: colors.muted, borderColor: colors.border }]}>
      <View style={styles.header}>
        <View style={styles.titleContainer}>
          <ThemedText style={[styles.title, { color: colors.mutedText }]}>{title}</ThemedText>
          <View style={[styles.badge, { backgroundColor: colors.border }]}>
            <ThemedText style={styles.badgeText}>{tasks.length}</ThemedText>
          </View>
        </View>
      </View>

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TaskCard task={item} onPress={() => onTaskPress(item)} />}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
      />

      {isAdding ? (
        <View style={[styles.inputContainer, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <TextInput
            autoFocus
            style={[styles.input, { color: colors.text }]}
            placeholder="What needs to be done?"
            placeholderTextColor={colors.mutedText}
            value={newTitle}
            onChangeText={setNewTitle}
            onBlur={() => {
                if (!newTitle) setIsAdding(false);
            }}
          />
          <View style={styles.inputActions}>
            <TouchableOpacity style={[styles.addButton, { backgroundColor: colors.primary }]} onPress={handleAdd}>
              <ThemedText style={{ color: colors.background, fontWeight: '600', fontSize: 12 }}>Add</ThemedText>
            </TouchableOpacity>
            <TouchableOpacity onPress={() => setIsAdding(false)}>
              <ThemedText style={{ color: colors.mutedText, fontSize: 12 }}>Cancel</ThemedText>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <TouchableOpacity 
          style={styles.addTrigger} 
          onPress={() => setIsAdding(true)}
        >
          <Ionicons name="add" size={20} color={colors.mutedText} />
          <ThemedText style={[styles.addText, { color: colors.mutedText }]}>Create</ThemedText>
        </TouchableOpacity>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  column: {
    width: 280,
    borderRadius: 12,
    marginRight: 12,
    padding: 12,
    borderWidth: 1,
    maxHeight: '100%',
  },
  header: {
    marginBottom: 16,
  },
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  title: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  badge: {
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
  },
  badgeText: {
    minWidth: 16,
    textAlign: 'center',
    fontSize: 10,
    fontWeight: 'bold',
  },
  listContent: {
    paddingBottom: 8,
  },
  addTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 8,
    marginTop: 4,
  },
  addText: {
    fontSize: 14,
    fontWeight: '500',
  },
  inputContainer: {
    padding: 8,
    borderRadius: 8,
    borderWidth: 1,
    marginTop: 8,
    gap: 8,
  },
  input: {
    fontSize: 14,
    padding: 4,
  },
  inputActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  addButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
});

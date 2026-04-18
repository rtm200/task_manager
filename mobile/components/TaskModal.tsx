import React, { useState } from 'react';
import { Modal, StyleSheet, View, TextInput, TouchableOpacity, ScrollView, useColorScheme } from 'react-native';
import { Colors } from '@/constants/theme';
import { Task } from '@/constants/types';
import { ThemedText } from './themed-text';
import { Ionicons } from '@expo/vector-icons';

interface TaskModalProps {
  task: Task | null;
  isVisible: boolean;
  onClose: () => void;
  onUpdate: (updatedTask: Task) => void;
  onDelete: (id: string) => void;
}

export default function TaskModal({ task, isVisible, onClose, onUpdate, onDelete }: TaskModalProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [priority, setPriority] = useState(task?.priority || 'medium');
  const [status, setStatus] = useState(task?.status || 'TODO');

  React.useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || '');
      setPriority(task.priority);
      setStatus(task.status);
    }
  }, [task]);

  const handleSave = () => {
    if (task && title.trim()) {
      onUpdate({
        ...task,
        title: title.trim(),
        description: description.trim() || null,
        priority,
        status,
      });
      onClose();
    }
  };

  if (!task) return null;

  return (
    <Modal
      visible={isVisible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <View style={styles.header}>
          <TouchableOpacity onPress={onClose}>
            <ThemedText style={{ color: colors.mutedText }}>Cancel</ThemedText>
          </TouchableOpacity>
          <ThemedText style={styles.headerTitle}>Edit Task</ThemedText>
          <TouchableOpacity onPress={handleSave}>
            <ThemedText style={{ color: colors.primary, fontWeight: '700' }}>Save</ThemedText>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content}>
          <View style={styles.section}>
            <ThemedText style={[styles.label, { color: colors.mutedText }]}>STATUS</ThemedText>
            <View style={styles.statusContainer}>
              {['TODO', 'IN_PROGRESS', 'DONE'].map((s) => (
                <TouchableOpacity
                  key={s}
                  onPress={() => setStatus(s)}
                  style={[
                    styles.statusChip,
                    { backgroundColor: colors.muted },
                    status === s && { backgroundColor: colors.primary }
                  ]}
                >
                  <ThemedText style={[
                      styles.statusChipText,
                      status === s && { color: colors.background }
                  ]}>
                    {s.replace('_', ' ')}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TextInput
            style={[styles.titleInput, { color: colors.text }]}
            placeholder="Task title"
            placeholderTextColor={colors.mutedText}
            value={title}
            onChangeText={setTitle}
            multiline
          />

          <View style={styles.section}>
            <ThemedText style={[styles.label, { color: colors.mutedText }]}>DESCRIPTION</ThemedText>
            <TextInput
              style={[styles.descInput, { color: colors.text, borderColor: colors.border }]}
              placeholder="Add a description..."
              placeholderTextColor={colors.mutedText}
              value={description}
              onChangeText={setDescription}
              multiline
              numberOfLines={4}
            />
          </View>

          <View style={styles.section}>
            <ThemedText style={[styles.label, { color: colors.mutedText }]}>PRIORITY</ThemedText>
            <View style={styles.priorityContainer}>
              {['low', 'medium', 'high'].map((p) => (
                <TouchableOpacity
                  key={p}
                  onPress={() => setPriority(p)}
                  style={[
                    styles.priorityChip,
                    { borderColor: colors.border },
                    priority === p && { backgroundColor: colors.muted, borderColor: colors.primary }
                  ]}
                >
                  <ThemedText style={[
                      styles.priorityText,
                      priority === p && { fontWeight: '700' }
                  ]}>
                    {p.toUpperCase()}
                  </ThemedText>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          <TouchableOpacity 
            style={[styles.deleteButton, { borderTopColor: colors.border }]}
            onPress={() => {
                onDelete(task.id);
                onClose();
            }}
          >
            <Ionicons name="trash-outline" size={20} color={colors.destructive} />
            <ThemedText style={{ color: colors.destructive, fontWeight: '600' }}>Delete Task</ThemedText>
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    padding: 20,
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#eee',
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '700',
  },
  content: {
    padding: 20,
  },
  section: {
    marginBottom: 24,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  titleInput: {
    fontSize: 22,
    fontWeight: '700',
    marginBottom: 24,
    padding: 0,
  },
  descInput: {
    borderWidth: 1,
    borderRadius: 8,
    padding: 12,
    fontSize: 15,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  statusContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  statusChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  statusChipText: {
    fontSize: 12,
    fontWeight: '600',
  },
  priorityContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  priorityChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: 'center',
  },
  priorityText: {
    fontSize: 12,
  },
  deleteButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 40,
    paddingTop: 20,
    borderTopWidth: 1,
  },
});

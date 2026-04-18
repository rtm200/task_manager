import React from 'react';
import { View, StyleSheet, TouchableOpacity, useColorScheme } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors } from '@/constants/theme';
import { Task } from '@/constants/types';
import { ThemedText } from './themed-text';

interface TaskCardProps {
  task: Task;
  onPress?: () => void;
}

export default function TaskCard({ task, onPress }: TaskCardProps) {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];

  const priorityIcons = {
    low: { name: 'chevron-down' as const, color: '#3b82f6' },
    medium: { name: 'chevron-up' as const, color: '#eab308' },
    high: { name: 'chevron-up-outline' as const, color: '#ef4444' }, // Or double chevron if available
  };

  const priority = (task.priority as keyof typeof priorityIcons) || 'medium';
  const icon = priorityIcons[priority] || priorityIcons.medium;

  const priorityColors = {
    low: '#3b82f6',
    medium: '#eab308',
    high: '#ef4444',
  };

  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={onPress}
      style={[
        styles.card,
        {
          backgroundColor: colors.card,
          borderColor: colors.border,
          borderLeftWidth: 4,
          borderLeftColor: priorityColors[priority] || priorityColors.medium,
          opacity: task.status === 'DONE' ? 0.7 : 1,
        },
      ]}
    >
      <View style={styles.content}>
        <ThemedText
          style={[
            styles.title,
            task.status === 'DONE' && styles.titleDone,
            task.status === 'DONE' && { color: colors.mutedText },
          ]}
          numberOfLines={2}
        >
          {task.title}
        </ThemedText>

        <View style={styles.footer}>
          <View style={styles.taskKeyContainer}>
            <View style={[styles.taskIcon, { backgroundColor: colors.primary }]}>
                <View style={styles.minusIcon} />
            </View>
            <ThemedText style={[styles.taskKey, { color: colors.mutedText }]}>
              TASK-{task.id.slice(-4).toUpperCase()}
            </ThemedText>
          </View>

          <View style={styles.priorityContainer}>
            <Ionicons name={icon.name} size={14} color={icon.color} />
            {priority === 'high' && <Ionicons name={icon.name} size={14} color={icon.color} style={{ marginLeft: -8 }} />}
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 8,
    borderWidth: 1,
    padding: 12,
    marginBottom: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  content: {
    gap: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '500',
    lineHeight: 20,
  },
  titleDone: {
    textDecorationLine: 'line-through',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 4,
    paddingTop: 8,
  },
  taskKeyContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  taskIcon: {
    width: 14,
    height: 14,
    borderRadius: 2,
    justifyContent: 'center',
    alignItems: 'center',
  },
  minusIcon: {
      width: 8,
      height: 2,
      backgroundColor: 'white',
  },
  taskKey: {
    fontSize: 11,
    fontWeight: '600',
  },
  priorityContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

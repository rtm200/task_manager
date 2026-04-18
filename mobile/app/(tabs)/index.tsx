import React, { useState } from 'react';
import { StyleSheet, View, ScrollView, useColorScheme, TouchableOpacity, RefreshControl, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { useTasks } from '@/constants/TaskContext';
import KanbanColumn from '@/components/KanbanColumn';
import TaskModal from '@/components/TaskModal';
import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';
import { Task } from '@/constants/types';

const COLUMNS = [
  { id: 'TODO', title: 'TO DO' },
  { id: 'IN_PROGRESS', title: 'IN PROGRESS' },
  { id: 'DONE', title: 'DONE' },
];

export default function HomeScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  
  const { tasks, addTask, updateTask, deleteTask, isLoading } = useTasks();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [isModalVisible, setIsModalVisible] = useState(false);

  const activeTasks = tasks.filter(t => !t.deletedAt);

  const handleTaskPress = (task: Task) => {
    setSelectedTask(task);
    setIsModalVisible(true);
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
            <ThemedText style={[styles.title, { color: colors.text }]}>Project Board</ThemedText>
            <ThemedText style={[styles.subtitle, { color: colors.mutedText }]}>Beta</ThemedText>
        </View>
        <View style={styles.headerActions}>
            <TouchableOpacity 
              style={[styles.headerBtn, { borderColor: colors.border }]} 
            >
                {isLoading ? (
                  <ActivityIndicator size="small" color={colors.primary} />
                ) : (
                  <Ionicons name="shield-checkmark-outline" size={18} color={colors.mutedText} />
                )}
            </TouchableOpacity>
        </View>
      </View>

      {isLoading ? (
          <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
            <ActivityIndicator size="large" color={colors.primary} />
            <ThemedText style={{ marginTop: 12 }}>Loading your tasks...</ThemedText>
          </View>
      ) : (
      <ScrollView 
        horizontal 
        pagingEnabled={false} 
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.boardContent}
      >
        {COLUMNS.map((col) => (
          <KanbanColumn
            key={col.id}
            id={col.id}
            title={col.title}
            tasks={activeTasks
                .filter((t) => t.status === col.id)
                .sort((a, b) => a.position - b.position)
            }
            onTaskPress={handleTaskPress}
            onAddTask={addTask}
          />
        ))}
      </ScrollView>
      )}

      <TaskModal
        task={selectedTask}
        isVisible={isModalVisible}
        onClose={() => setIsModalVisible(false)}
        onUpdate={updateTask}
        onDelete={deleteTask}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    marginTop: 8,
  },
  title: {
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: -2,
  },
  headerActions: {
      flexDirection: 'row',
      gap: 10,
  },
  headerBtn: {
    padding: 10,
    borderRadius: 10,
    borderWidth: 1,
  },
  boardContent: {
    paddingLeft: 20,
    paddingRight: 8,
    paddingBottom: 20,
  },
});

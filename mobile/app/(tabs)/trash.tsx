import React from 'react';
import { StyleSheet, FlatList, View, TouchableOpacity, useColorScheme, Alert } from 'react-native';
import { Colors } from '@/constants/theme';
import { useTasks } from '@/constants/TaskContext';
import { ThemedText } from '@/components/themed-text';
import { Ionicons } from '@expo/vector-icons';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TrashScreen() {
  const colorScheme = useColorScheme() ?? 'light';
  const colors = Colors[colorScheme];
  const { tasks, clearTrash, restoreTask, restoreAll } = useTasks();

  const deletedTasks = tasks.filter(t => t.deletedAt);

  const handleClearAll = () => {
    Alert.alert(
      "Confirm Clear",
      "This will permanently delete all items in the trash. This action cannot be undone.",
      [
        { text: "Cancel", style: "cancel" },
        { text: "Delete All", style: "destructive", onPress: clearTrash }
      ]
    );
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <View style={styles.header}>
        <View>
            <ThemedText style={styles.title}>Trash Bin</ThemedText>
            <ThemedText style={[styles.subtitle, { color: colors.mutedText }]}>Deleted Items</ThemedText>
        </View>
        <TouchableOpacity 
          style={[styles.clearBtn, { borderColor: colors.border }]}
          onPress={handleClearAll}
          disabled={deletedTasks.length === 0}
        >
          <ThemedText style={{ color: deletedTasks.length > 0 ? colors.destructive : colors.border, fontSize: 12, fontWeight: '700' }}>Clear All</ThemedText>
        </TouchableOpacity>
      </View>

      {deletedTasks.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="trash-outline" size={64} color={colors.border} />
          <ThemedText style={[styles.emptyText, { color: colors.mutedText }]}>Your trash is empty</ThemedText>
        </View>
      ) : (
        <FlatList
          data={deletedTasks}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          renderItem={({ item }) => (
            <View style={[styles.trashCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
               <View style={{ flex: 1 }}>
                 <ThemedText style={styles.taskTitle}>{item.title}</ThemedText>
                 <ThemedText style={[styles.taskMeta, { color: colors.mutedText }]}>
                   Deleted {new Date(item.deletedAt!).toLocaleDateString()}
                 </ThemedText>
               </View>
               <TouchableOpacity 
                 style={styles.restoreBtn}
                 onPress={() => restoreTask(item.id)}
               >
                 <Ionicons name="refresh" size={20} color={colors.primary} />
               </TouchableOpacity>
            </View>
          )}
        />
      )}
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
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
      fontSize: 12,
      fontWeight: '600',
      marginTop: -2,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingBottom: 100,
  },
  emptyText: {
    marginTop: 16,
    fontSize: 16,
    fontWeight: '500',
  },
  listContent: {
    padding: 20,
  },
  trashCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    marginBottom: 12,
  },
  taskTitle: {
    fontSize: 15,
    fontWeight: '600',
  },
  taskMeta: {
    fontSize: 12,
    marginTop: 2,
  },
  restoreBtn: {
    padding: 8,
  }
});

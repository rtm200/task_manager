import React, { createContext, useContext, useState, useEffect } from 'react';
import { Task } from './types';
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_KEY = '@tasks_data';

interface TaskContextType {
  tasks: Task[];
  addTask: (status: string, title: string) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;
  restoreTask: (id: string) => void;
  clearTrash: () => void;
  restoreAll: () => void;
  isLoading: boolean;
  exportToWeb: (ip: string) => Promise<{ success: boolean; inserted: number; updated: number }>;
  importFromWeb: (ip: string) => Promise<{ success: boolean; inserted: number; updated: number }>;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

/**
 * Merges two task arrays using "last-write-wins" by updatedAt.
 * Never deletes tasks — only adds or updates if the incoming task is newer.
 */
function mergeTasks(local: Task[], incoming: Task[]): Task[] {
  const merged = new Map<string, Task>(local.map(t => [t.id, t]));

  for (const task of incoming) {
    const existing = merged.get(task.id);
    if (!existing) {
      // New task not present locally — add it
      merged.set(task.id, task);
    } else {
      // Both exist: keep the one with the latest updatedAt
      const existingTime = new Date(existing.updatedAt ?? existing.createdAt).getTime();
      const incomingTime = new Date(task.updatedAt ?? task.createdAt).getTime();
      if (incomingTime > existingTime) {
        merged.set(task.id, task);
      }
      // else: local is newer — keep local, skip incoming
    }
  }

  return Array.from(merged.values());
}

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadLocalTasks();
  }, []);

  const loadLocalTasks = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setTasks(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load tasks', e);
    } finally {
      setIsLoading(false);
    }
  };

  const saveLocalTasks = async (newTasks: Task[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(newTasks));
      setTasks(newTasks);
    } catch (e) {
      console.error('Failed to save tasks', e);
    }
  };

  const now = () => new Date().toISOString();

  const addTask = (status: string, title: string) => {
    const timestamp = now();
    const newTask: Task = {
      id: Math.random().toString(36).substr(2, 9) + Date.now().toString(36),
      title,
      description: '',
      status,
      priority: 'medium',
      position: tasks.filter(t => t.status === status && !t.deletedAt).length,
      deletedAt: null,
      createdAt: timestamp,
      updatedAt: timestamp,
    };
    saveLocalTasks([...tasks, newTask]);
  };

  const updateTask = (updatedTask: Task) => {
    saveLocalTasks(
      tasks.map(t =>
        t.id === updatedTask.id ? { ...updatedTask, updatedAt: now() } : t
      )
    );
  };

  const deleteTask = (id: string) => {
    saveLocalTasks(
      tasks.map(t =>
        t.id === id ? { ...t, deletedAt: now(), updatedAt: now() } : t
      )
    );
  };

  const restoreTask = (id: string) => {
    saveLocalTasks(
      tasks.map(t =>
        t.id === id ? { ...t, deletedAt: null, updatedAt: now() } : t
      )
    );
  };

  const clearTrash = () => {
    saveLocalTasks(tasks.filter(t => !t.deletedAt));
  };

  const restoreAll = () => {
    saveLocalTasks(tasks.map(t => ({ ...t, deletedAt: null, updatedAt: now() })));
  };

  /**
   * Upload mobile tasks to web.
   * Uses PATCH /api/sync on the web which upserts each task (never deletes).
   */
  const exportToWeb = async (ip: string): Promise<{ success: boolean; inserted: number; updated: number }> => {
    try {
      const response = await fetch(`http://${ip}:3000/api/sync`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(tasks),
      });
      if (!response.ok) throw new Error(`Server responded with ${response.status}`);
      const result = await response.json();
      return { success: true, inserted: result.inserted ?? 0, updated: result.updated ?? 0 };
    } catch (e) {
      console.error('Export failed', e);
      return { success: false, inserted: 0, updated: 0 };
    }
  };

  /**
   * Download web tasks and merge with local tasks.
   * Never replaces local data — merges using last-write-wins by updatedAt.
   */
  const importFromWeb = async (ip: string): Promise<{ success: boolean; inserted: number; updated: number }> => {
    try {
      const response = await fetch(`http://${ip}:3000/api/tasks`);
      if (!response.ok) throw new Error(`Server responded with ${response.status}`);
      const webTasks: Task[] = await response.json();

      if (!Array.isArray(webTasks)) return { success: false, inserted: 0, updated: 0 };

      const localIds = new Set(tasks.map(t => t.id));
      let inserted = 0;
      let updated = 0;

      const merged = mergeTasks(tasks, webTasks);

      // Count stats
      for (const task of webTasks) {
        if (!localIds.has(task.id)) {
          inserted++;
        } else {
          const local = tasks.find(t => t.id === task.id)!;
          const localTime = new Date(local.updatedAt ?? local.createdAt).getTime();
          const webTime = new Date(task.updatedAt ?? task.createdAt).getTime();
          if (webTime > localTime) updated++;
        }
      }

      await saveLocalTasks(merged);
      return { success: true, inserted, updated };
    } catch (e) {
      console.error('Import failed', e);
      return { success: false, inserted: 0, updated: 0 };
    }
  };

  return (
    <TaskContext.Provider value={{
      tasks,
      addTask,
      updateTask,
      deleteTask,
      restoreTask,
      clearTrash,
      restoreAll,
      isLoading,
      exportToWeb,
      importFromWeb,
    }}>
      {children}
    </TaskContext.Provider>
  );
}

export function useTasks() {
  const context = useContext(TaskContext);
  if (context === undefined) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return context;
}

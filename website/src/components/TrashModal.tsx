"use client";

import { useEffect, useState } from "react";
import { X, RotateCcw, Trash2 } from "lucide-react";
import { getDeletedTasks, restoreTask, permanentDeleteTask } from "@/app/actions";
import type { Task } from "../types/types";
import { useRouter } from "next/navigation";

interface TrashModalProps {
  onClose: () => void;
}

export default function TrashModal({ onClose }: TrashModalProps) {
  const router = useRouter();
  const [deletedTasks, setDeletedTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadTasks() {
      const tasks = await getDeletedTasks();
      setDeletedTasks(tasks);
      setIsLoading(false);
    }
    loadTasks();
  }, []);

  const handleRestore = async (id: string) => {
    await restoreTask(id);
    setDeletedTasks(prev => prev.filter(t => t.id !== id));
    router.refresh();
  };

  const handlePermanentDelete = async (id: string) => {
    if (confirm("Are you sure you want to permanently delete this task?")) {
      await permanentDeleteTask(id);
      setDeletedTasks(prev => prev.filter(t => t.id !== id));
      router.refresh();
    }
  };

  // Close on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  return (
    <div onClick={onClose} className="fixed inset-0 z-[110] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-2xl bg-background rounded-md shadow-2xl flex flex-col max-h-[80vh] overflow-hidden border border-border"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <Trash2 size={18} className="text-muted-foreground" />
            <h2 className="text-lg font-bold">Trash Bin</h2>
          </div>
          <button onClick={onClose} className="p-2 text-muted-foreground hover:bg-muted rounded transition-colors cursor-pointer">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {isLoading ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : deletedTasks.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <p>Your trash is empty.</p>
            </div>
          ) : (
            <div className="space-y-3">
              {deletedTasks.map((task) => (
                <div 
                  key={task.id} 
                  className="flex items-center justify-between p-3 bg-muted/30 border border-border rounded-md hover:bg-muted/50 transition-colors"
                >
                  <div className="flex flex-col gap-0.5">
                    <span className="text-sm font-medium">{task.title}</span>
                    <span className="text-[10px] text-muted-foreground uppercase tracking-wider">
                      Deleted {new Date(task.deletedAt!).toLocaleDateString()}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleRestore(task.id)}
                      className="p-1.5 text-muted-foreground hover:text-primary hover:bg-primary/10 rounded transition-colors cursor-pointer"
                      title="Restore Task"
                    >
                      <RotateCcw size={16} />
                    </button>
                    <button
                      onClick={() => handlePermanentDelete(task.id)}
                      className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-colors cursor-pointer"
                      title="Permanently Delete"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        
        <div className="p-4 border-t border-border bg-muted/20 text-xs text-muted-foreground">
          Restored tasks will return to their original column.
        </div>
      </div>
    </div>
  );
}

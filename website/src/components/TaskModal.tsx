"use client";

import { X, Check, ChevronUp, ChevronsUp, ChevronDown } from "lucide-react";
import type { Task } from "../types/types";
import { updateTaskDetails, deleteTask } from "@/app/actions";
import { useEffect, useState } from "react";

interface TaskModalProps {
  task: Task;
  onClose: () => void;
}

export default function TaskModal({ task, onClose }: TaskModalProps) {
  const [isDeleting, setIsDeleting] = useState(false);
  
  // Close on escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleDelete = async () => {
    setIsDeleting(true);
    await deleteTask(task.id);
    onClose();
  };

  return (
    <div onClick={onClose} className="fixed inset-0 z-100 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div 
        className="w-full max-w-4xl bg-background rounded-md shadow-2xl flex flex-col max-h-[90vh] overflow-hidden border border-border border-t-4 border-l-0 border-r-0 border-t-primary"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between p-4 pb-2 border-border/50">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-6 h-6 bg-primary/20 text-primary rounded-[3px] text-xs font-bold">
              TJ
            </div>
            <div className="text-sm text-muted-foreground hover:underline cursor-pointer">
              TASK-{task.id.slice(15).toUpperCase()}
            </div>
          </div>
          <button onClick={onClose} className="cursor-pointer p-2 text-muted-foreground hover:bg-muted rounded text-sm transition-colors">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 pb-6">
          <form 
            action={async (formData) => {
              await updateTaskDetails(task.id, formData);
              onClose();
            }}
            id="task-form"
            className="flex flex-col md:flex-row gap-8"
          >
            <div className="flex-1 flex flex-col gap-6 pt-2">
              <input
                type="text"
                name="title"
                defaultValue={task.title}
                required
                className="text-[28px] font-medium leading-tight bg-transparent border border-transparent hover:border-border focus:bg-background focus:border-primary outline-none px-2 py-1 -ml-2 rounded transition-colors"
                placeholder="Task Title"
              />
              
              <div className="flex flex-col gap-2">
                <label className="text-sm font-semibold">Description</label>
                <textarea
                  name="description"
                  defaultValue={task.description || ""}
                  rows={8}
                  className="w-full resize-y bg-transparent hover:bg-muted/30 border border-transparent hover:border-border rounded p-3 text-sm focus:border-primary focus:bg-background outline-none transition-colors"
                  placeholder="Add a description... (Click to edit)"
                />
              </div>
            </div>

            <div className="w-full md:w-72 flex flex-col gap-6 pt-4">
              <div className="flex flex-col gap-2 border border-border rounded-md p-4 bg-muted/20">
                <div className="flex justify-between items-center group  p-1 -mx-1 rounded transition-colors">
                  <label className="text-xs font-bold text-muted-foreground">STATUS</label>
                  <select
                    name="status"
                    defaultValue={task.status}
                    className="bg-muted text-foreground border border-border text-xs font-bold px-2 py-1 rounded outline-none cursor-pointer transition-colors"
                  >
                    <option value="TODO">TO DO</option>
                    <option value="IN_PROGRESS">IN PROGRESS</option>
                    <option value="DONE">DONE</option>
                  </select>
                </div>

                <div className="flex justify-between items-center group mt-2 pt-2 border-t border-border/50 p-1 -mx-1 rounded transition-colors">
                  <label className="text-xs font-bold text-muted-foreground">PRIORITY</label>
                  <div className="flex items-center gap-2">
                    {task.priority === 'high' && <ChevronsUp className="text-red-500" size={14} strokeWidth={3} />}
                    {task.priority === 'medium' && <ChevronUp className="text-yellow-500" size={14} strokeWidth={3} />}
                    {task.priority === 'low' && <ChevronDown className="text-blue-500" size={14} strokeWidth={3} />}
                    <select
                      name="priority"
                      defaultValue={task.priority}
                      className="bg-muted text-foreground border border-border text-xs font-bold px-2 py-1 rounded outline-none cursor-pointer transition-colors"
                    >
                      <option value="low">Low</option>
                      <option value="medium">Medium</option>
                      <option value="high">High</option>
                    </select>
                  </div>
                </div>
              </div>

              <div className="text-xs text-muted-foreground mt-4 space-y-2">
                <div className="flex justify-between border-b border-border/40 pb-2">
                  <span>Created</span>
                  <span>{new Date(task.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          </form>
        </div>

        <div className="px-6 py-4 border-t border-border flex justify-between items-center bg-muted/20">
          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="cursor-pointer px-4 py-1.5 bg-rose-700 text-white text-sm font-medium rounded hover:bg-rose-800 shadow-sm transition-colors flex items-center gap-2"
          >
            {isDeleting ? "Deleting..." : "Delete Task"}
          </button>
          
          <div className="flex gap-2">
            <button
              onClick={onClose}
              className="cursor-pointer px-4 py-1.5 text-sm font-medium text-muted-foreground hover:bg-muted rounded transition-colors"
            >
              Cancel
            </button>
            <button
              form="task-form"
              type="submit"
              className="cursor-pointer px-4 py-1.5 bg-primary text-white text-sm font-medium rounded hover:bg-primary/90 shadow-sm transition-colors flex items-center gap-2"
            >
              <Check size={16} />
              Save
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

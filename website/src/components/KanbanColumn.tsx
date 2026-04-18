"use client";

import { useState } from "react";
import { useDroppable } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy } from "@dnd-kit/sortable";
import TaskCard from "./TaskCard";
import { Plus } from "lucide-react";
import type { Task } from "../types/types";

interface ColumnProps {
  id: string;
  title: string;
  tasks: Task[];
  onTaskClick: (task: Task) => void;
  onAddTask: (status: string, title: string) => void;
}

export default function KanbanColumn({ id, title, tasks, onTaskClick, onAddTask }: ColumnProps) {
  const { setNodeRef, isOver } = useDroppable({
    id,
  });
  const [isAdding, setIsAdding] = useState(false);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  const handleCreate = () => {
    if (newTaskTitle.trim()) {
      onAddTask(id, newTaskTitle.trim());
      setNewTaskTitle("");
      setIsAdding(false);
    }
  };

  return (
    <div className="flex flex-col shrink-0 w-80 bg-muted/40 rounded-sm p-2 border-none">
      <div className="flex items-center justify-between mb-6 px-1 pt-1 group">
        <h2 className="text-xs font-semibold text-muted-foreground uppercase tracking-wide flex items-center gap-2">
          {title}
          <span className="text-[11px] font-medium bg-muted text-muted-foreground px-2 py-0.5 rounded-full">
            {tasks.length}
          </span>
        </h2>
        <button 
          onClick={() => setIsAdding(true)}
          className="cursor-pointer text-muted-foreground hover:bg-muted p-1 rounded transition-colors opacity-0 group-hover:opacity-100"
          title="Create Task"
        >
          <Plus size={16} />
        </button>
      </div>
      
      <div
        ref={setNodeRef}
        className={`flex-1 min-h-[50px] flex flex-col gap-2 rounded-sm transition-colors duration-200 pb-16 ${
          isOver ? "bg-muted/80 ring-1 ring-primary/30 ring-inset" : ""
        }`}
      >
        <SortableContext items={tasks.map(t => t.id)} strategy={verticalListSortingStrategy}>
          {tasks.map((task) => (
            <TaskCard key={task.id} task={task} onClick={() => onTaskClick(task)} />
          ))}
        </SortableContext>

        {isAdding && (
          <div className="p-2 bg-card rounded shadow-sm border border-border/70 mt-1">
            <textarea
              autoFocus
              value={newTaskTitle}
              onChange={(e) => setNewTaskTitle(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  handleCreate();
                }
                if (e.key === "Escape") {
                  setIsAdding(false);
                  setNewTaskTitle("");
                }
              }}
              className="w-full text-sm font-medium resize-none outline-none bg-transparent placeholder:text-muted-foreground/50"
              placeholder="What needs to be done?"
              rows={2}
              onBlur={() => {
                if (!newTaskTitle.trim()) setIsAdding(false);
              }}
            />
          </div>
        )}
      </div>

      {!isAdding && (
        <button
          onClick={() => setIsAdding(true)}
          className="cursor-pointer flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:bg-muted/60 p-2 rounded w-full transition-colors"
        >
          <Plus size={16} />
          Create Task
        </button>
      )}
    </div>
  );
}

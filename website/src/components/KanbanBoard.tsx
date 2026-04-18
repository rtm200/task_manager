"use client";

import { useState, useEffect } from "react";
import { DndContext, DragEndEvent, DragOverlay, DragStartEvent, closestCorners, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { arrayMove } from "@dnd-kit/sortable";
import { reorderTasks, createDirectTask } from "@/app/actions";
import KanbanColumn from "./KanbanColumn";
import TaskCard from "./TaskCard";
import TaskModal from "./TaskModal";
import TrashModal from "./TrashModal";
import { Trash2 } from "lucide-react";
import type { Task } from "../types/types";

const COLUMNS = [
  { id: "TODO", title: "TO DO" },
  { id: "IN_PROGRESS", title: "IN PROGRESS" },
  { id: "DONE", title: "DONE" },
];

export default function KanbanBoard({ initialTasks }: { initialTasks: Task[] }) {
  const [tasks, setTasks] = useState(initialTasks);
  const [activeTask, setActiveTask] = useState<Task | null>(null);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [showTrash, setShowTrash] = useState(false);
  const [isMounted, setIsMounted] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 5,
      },
    })
  );

  useEffect(() => {
    setIsMounted(true);
  }, []);

  useEffect(() => {
    setTasks(initialTasks);
  }, [initialTasks]);

  const handleDragStart = (event: DragStartEvent) => {
    const { active } = event;
    const task = tasks.find((t) => t.id === active.id);
    if (task) setActiveTask(task);
  };

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveTask(null);

    if (!over) return;

    const activeId = active.id as string;
    const overId = over.id as string;

    const activeTask = tasks.find((t) => t.id === activeId);
    if (!activeTask) return;

    // 1. Determine target status and target index
    let newStatus = activeTask.status;
    let newIndex = -1;

    // Check if dropping over a column or a task
    const isOverAColumn = COLUMNS.some(col => col.id === overId);
    
    if (isOverAColumn) {
      newStatus = overId;
      // If dropping on a column, append to the end
      newIndex = tasks.filter(t => t.status === newStatus).length;
    } else {
      // Dropping over another task
      const overTask = tasks.find(t => t.id === overId);
      if (overTask) {
        newStatus = overTask.status;
        const columnTasks = tasks.filter(t => t.status === newStatus).sort((a, b) => a.position - b.position);
        newIndex = columnTasks.findIndex(t => t.id === overId);
      }
    }

    if (activeTask.status === newStatus && activeId === overId) return;

    // 2. Perform optimistic update
    setTasks((current) => {
      const isSameColumn = activeTask.status === newStatus;
      
      if (isSameColumn) {
        const columnTasks = current.filter(t => t.status === newStatus).sort((a, b) => a.position - b.position);
        const oldIndex = columnTasks.findIndex(t => t.id === activeId);
        const reorderedColumnTasks = arrayMove(columnTasks, oldIndex, newIndex);
        
        const otherTasks = current.filter(t => t.status !== newStatus);
        return [...otherTasks, ...reorderedColumnTasks];
      } else {
        // Moving to a different column
        return current.map(t => t.id === activeId ? { ...t, status: newStatus } : t);
      }
    });

    // 3. Calculate new fractional position for backend
    const columnTasks = tasks
      .filter(t => t.status === newStatus && t.id !== activeId)
      .sort((a, b) => a.position - b.position);
    
    let newPosition: number;
    
    if (columnTasks.length === 0) {
      newPosition = 0;
    } else if (newIndex <= 0) {
      newPosition = columnTasks[0].position - 1;
    } else if (newIndex >= columnTasks.length) {
      newPosition = columnTasks[columnTasks.length - 1].position + 1;
    } else {
      const prevTask = columnTasks[newIndex - 1];
      const nextTask = columnTasks[newIndex];
      newPosition = (prevTask.position + nextTask.position) / 2;
    }

    // 4. Backend update
    await reorderTasks(activeId, newStatus, newPosition);
  };

  const handleTaskClick = (task: Task) => {
    setSelectedTask(task);
  };

  const handleAddTask = async (status: string, title: string) => {
    await createDirectTask(title, status);
  };

  if (!isMounted) {
    return null;
  }

  return (
    <>
      <DndContext 
        sensors={sensors}
        onDragStart={handleDragStart} 
        onDragEnd={handleDragEnd} 
        collisionDetection={closestCorners}
      >
        <div className="flex justify-end mb-4 px-1">
          <button
            onClick={() => setShowTrash(true)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-muted-foreground hover:text-foreground hover:bg-muted rounded-md transition-colors cursor-pointer border border-border/50"
          >
            <Trash2 size={16} />
            Trash Bin
          </button>
        </div>

        <div className="flex gap-4 overflow-x-auto pb-4 pt-2 px-1">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              id={col.id}
              title={col.title}
              tasks={tasks
                .filter((t) => t.status === col.id)
                .sort((a, b) => a.position - b.position)
              }
              onTaskClick={handleTaskClick}
              onAddTask={handleAddTask}
            />
          ))}
        </div>
        
        <DragOverlay>
          {activeTask ? <TaskCard task={activeTask} isOverlay /> : null}
        </DragOverlay>
      </DndContext>

      {selectedTask && (
        <TaskModal 
          task={tasks.find(t => t.id === selectedTask.id) || selectedTask} 
          onClose={() => setSelectedTask(null)} 
        />
      )}

      {showTrash && (
        <TrashModal 
          onClose={() => setShowTrash(false)} 
        />
      )}
    </>
  );
}

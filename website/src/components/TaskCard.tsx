"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { AlertCircle, ChevronUp, ChevronsUp, ChevronDown, Trash2, Edit2, CheckCircle2, Circle, MoreHorizontal, Flag } from "lucide-react";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import type { Task } from "../types/types";
import { useState, useEffect, useRef } from "react";
import { createPortal } from "react-dom";
import { motion, AnimatePresence } from "framer-motion";
import { deleteTask, updateTaskPriority, toggleTask } from "@/app/actions";

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

interface TaskCardProps {
  task: Task;
  isOverlay?: boolean;
  onClick?: () => void;
}

export default function TaskCard({ task, isOverlay, onClick }: TaskCardProps) {
  const [contextMenu, setContextMenu] = useState<{ x: number, y: number } | null>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id: task.id,
  });

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setContextMenu(null);
      }
    };

    if (contextMenu) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [contextMenu]);

  const style = {
    transform: CSS.Translate.toString(transform),
    transition,
  };

  const priorityIcons = {
    low: <ChevronDown className="text-blue-500" size={16} strokeWidth={3} />,
    medium: <ChevronUp className="text-yellow-500" size={16} strokeWidth={3} />,
    high: <ChevronsUp className="text-red-500" size={16} strokeWidth={3} />,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      onClick={onClick}
      onContextMenu={handleContextMenu}
      className={cn(
        "group relative flex flex-col p-3 bg-card rounded shadow-sm border border-border/70 transition-all duration-150 cursor-grab active:cursor-grabbing",
        isDragging && !isOverlay ? "opacity-30" : "",
        isOverlay ? "shadow-lg scale-[1.02] border-primary/30 rotate-1 z-50 pointer-events-none" : "hover:bg-muted/30 hover:border-border hover:shadow",
        task.status === "DONE" && "opacity-80"
      )}
    >
      <div className="flex flex-col gap-1.5 pointer-events-none">
        <div className="flex justify-between items-start gap-2">
          <div className="flex items-start gap-1 flex-1">
             <p className={cn("text-sm font-medium leading-snug", task.status === "DONE" && "line-through text-muted-foreground")}>
               {task.title}
             </p>
          </div>
        </div>
        

        <div className="flex items-center justify-between mt-2 pt-1 border-t border-transparent">
          <div className="flex items-center gap-1.5">
            <div className="w-4 h-4 rounded-[3px] bg-primary text-white flex items-center justify-center text-[9px] font-bold shadow-sm">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M5 12h14"></path></svg>
            </div>
            <span className="text-xs font-semibold text-muted-foreground hover:underline">
               TASK-{task.id.slice(15).toUpperCase()}
            </span>
          </div>

          <div className="flex items-center gap-2">
              <div
                className="flex items-center justify-center rounded-full select-none"
                title={`Priority: ${task.priority}`}
              >
                {priorityIcons[task.priority as keyof typeof priorityIcons]}
              </div>
          </div>
        </div>
      </div>

      {typeof document !== 'undefined' && createPortal(
        <AnimatePresence>
          {contextMenu && (
            <motion.div
              ref={menuRef}
              initial={{ opacity: 0, scale: 0.95, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: -10 }}
              transition={{ duration: 0.1, ease: "easeOut" }}
              style={{ 
                position: 'fixed', 
                top: contextMenu.y, 
                left: contextMenu.x,
                zIndex: 9999 
              }}
              className="w-56 bg-white border border-zinc-200 rounded-lg shadow-2xl p-1.5 overflow-hidden ring-1 ring-black/5"
              onClick={(e) => e.stopPropagation()}
              onContextMenu={(e) => e.preventDefault()}
            >
    
              <div className="px-2.5 py-2 mb-1 border-b border-zinc-100">
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Quick Actions</p>
                <p className="text-xs font-semibold text-zinc-600 truncate mt-0.5">{task.title}</p>
              </div>

 
              <div className="space-y-0.5">
                <button 
                  onClick={() => { onClick?.(); setContextMenu(null); }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-primary/10 hover:text-primary rounded-md transition-all cursor-pointer group"
                >
                  <Edit2 size={14} className="group-hover:scale-110 transition-transform" />
                  Edit Task
                </button>

                <button 
                  onClick={() => { toggleTask(task.id, task.status !== "DONE"); setContextMenu(null); }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-1.5 text-xs font-medium text-zinc-700 hover:bg-emerald-500/10 hover:text-emerald-500 rounded-md transition-all cursor-pointer group"
                >
                  {task.status === "DONE" ? (
                    <Circle size={14} className="group-hover:scale-110 transition-transform" />
                  ) : (
                    <CheckCircle2 size={14} className="group-hover:scale-110 transition-transform" />
                  )}
                  {task.status === "DONE" ? "Mark as To Do" : "Mark as Done"}
                </button>
              </div>


              <div className="mt-1 pt-1 border-t border-zinc-100">
                <div className="flex items-center gap-2 px-2.5 py-1.5 mb-0.5">
                  <Flag size={14} className="text-zinc-400" />
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Set Priority</span>
                </div>
                <div className="grid grid-cols-3 gap-1 px-1">
                  {(['low', 'medium', 'high'] as const).map((p) => (
                    <button
                      key={p}
                      onClick={() => { updateTaskPriority(task.id, p); setContextMenu(null); }}
                      className={cn(
                        "flex flex-col items-center justify-center gap-1 py-2 rounded-md transition-all cursor-pointer",
                        task.priority === p 
                          ? "bg-zinc-100 text-foreground ring-1 ring-zinc-200 shadow-sm" 
                          : "hover:bg-zinc-50 text-zinc-400"
                      )}
                    >
                      {p === 'low' && <ChevronDown size={14} className="text-blue-500" />}
                      {p === 'medium' && <ChevronUp size={14} className="text-yellow-500" />}
                      {p === 'high' && <ChevronsUp size={14} className="text-red-500" />}
                      <span className="text-[9px] font-bold uppercase tracking-tighter">{p}</span>
                    </button>
                  ))}
                </div>
              </div>


              <div className="mt-1 pt-1 border-t border-zinc-100">
                <button 
                  onClick={() => { deleteTask(task.id); setContextMenu(null); }}
                  className="w-full flex items-center gap-2.5 px-2.5 py-2 text-xs font-semibold text-rose-500 hover:bg-rose-500/10 rounded-md transition-all cursor-pointer group"
                >
                  <Trash2 size={14} className="group-hover:rotate-12 transition-transform" />
                  Delete Task
                </button>
              </div>

              <div className="mt-1 p-2 bg-zinc-50 rounded-b-md flex items-center justify-between">
                <span className="text-[9px] font-bold text-zinc-500">{task.status.replace('_', ' ')}</span>
                <div className="w-1.5 h-1.5 rounded-full bg-zinc-300" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}


    </div>

  );
}

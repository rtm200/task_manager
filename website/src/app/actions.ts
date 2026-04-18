"use server";

import { prisma } from "@/lib/db";
import { revalidatePath } from "next/cache";

export async function getTasks() {
  return await prisma.task.findMany({
    where: { deletedAt: null },
    orderBy: { position: "asc" },
  });
}

export async function getDeletedTasks() {
  return await prisma.task.findMany({
    where: { NOT: { deletedAt: null } },
    orderBy: { deletedAt: "desc" },
  });
}

export async function createTask(formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const priority = formData.get("priority") as string;

  if (!title) return;

  const maxPositionResult = await prisma.task.aggregate({
    _max: { position: true },
    where: { status: "TODO" }
  });
  const position = (maxPositionResult._max.position ?? -1) + 1;

  await prisma.task.create({
    data: {
      title,
      description: description || null,
      priority: priority || "medium",
      status: "TODO",
      position
    },
  });

  revalidatePath("/");
}

export async function createDirectTask(title: string, status: string) {
  if (!title) return;
  const maxPositionResult = await prisma.task.aggregate({
    _max: { position: true },
    where: { status }
  });
  const position = (maxPositionResult._max.position ?? -1) + 1;

  await prisma.task.create({
    data: {
      title,
      status,
      priority: "medium",
      position
    },
  });
  revalidatePath("/");
}

export async function updateTaskStatus(id: string, status: string) {
  await prisma.task.update({
    where: { id },
    data: { status },
  });

  revalidatePath("/");
}

export async function updateTaskDetails(id: string, formData: FormData) {
  const title = formData.get("title") as string;
  const description = formData.get("description") as string;
  const priority = formData.get("priority") as string;
  const status = formData.get("status") as string;

  if (!title) return;

  await prisma.task.update({
    where: { id },
    data: {
      title,
      description: description || null,
      priority: priority || "medium",
      status: status || "TODO"
    },
  });

  revalidatePath("/");
}

export async function deleteTask(id: string) {
  await prisma.task.update({
    where: { id },
    data: { deletedAt: new Date() }
  });

  revalidatePath("/");
}

export async function restoreTask(id: string) {
  await prisma.task.update({
    where: { id },
    data: { deletedAt: null }
  });

  revalidatePath("/");
}

export async function permanentDeleteTask(id: string) {
  await prisma.task.delete({
    where: { id },
  });

  revalidatePath("/");
}

export async function reorderTasks(taskId: string, newStatus: string, newPosition: number) {
  // Simple reordering: updating the dragged task's status and position.
  // A more robust implementation would shift other tasks, but this works for basic persistence.
  await prisma.task.update({
    where: { id: taskId },
    data: { status: newStatus, position: newPosition },
  });

  revalidatePath("/");
}

export async function clearCompleted() {
  await prisma.task.updateMany({
    where: { status: "DONE" },
    data: { deletedAt: new Date() }
  });

  revalidatePath("/");
}

export async function toggleTask(id: string, completed: boolean) {
  await prisma.task.update({
    where: { id },
    data: { status: completed ? "DONE" : "TODO" },
  });

  revalidatePath("/");
}

export async function updateTaskPriority(id: string, priority: string) {
  await prisma.task.update({
    where: { id },
    data: { priority },
  });

  revalidatePath("/");
}


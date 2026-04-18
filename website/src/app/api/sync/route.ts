import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

/**
 * POST /api/sync
 * 
 * Receives an array of tasks from mobile and merges them into the database.
 * Strategy: "last-write-wins" using updatedAt.
 * - Never deletes existing tasks.
 * - Inserts tasks that don't exist yet.
 * - Updates existing tasks ONLY if the incoming updatedAt is newer.
 */
export async function POST(request: Request) {
  try {
    const incomingTasks: any[] = await request.json();

    if (!Array.isArray(incomingTasks)) {
      return NextResponse.json({ error: "Expected an array of tasks" }, { status: 400 });
    }

    let inserted = 0;
    let updated = 0;
    let skipped = 0;

    for (const task of incomingTasks) {
      if (!task.id || !task.title) {
        skipped++;
        continue;
      }

      const existing = await prisma.task.findUnique({ where: { id: task.id } });

      if (!existing) {
        // Task doesn't exist on web — insert it
        await prisma.task.create({
          data: {
            id: task.id,
            title: task.title,
            description: task.description ?? null,
            status: task.status ?? "TODO",
            priority: task.priority ?? "medium",
            position: typeof task.position === "number" ? task.position : 0,
            deletedAt: task.deletedAt ? new Date(task.deletedAt) : null,
            dueDate: task.dueDate ? new Date(task.dueDate) : null,
            createdAt: task.createdAt ? new Date(task.createdAt) : new Date(),
            updatedAt: task.updatedAt ? new Date(task.updatedAt) : new Date(),
          },
        });
        inserted++;
      } else {
        // Task exists — update only if incoming is newer
        const existingTime = existing.updatedAt?.getTime() ?? 0;
        const incomingTime = task.updatedAt ? new Date(task.updatedAt).getTime() : 0;

        if (incomingTime > existingTime) {
          await prisma.task.update({
            where: { id: task.id },
            data: {
              title: task.title,
              description: task.description ?? null,
              status: task.status ?? existing.status,
              priority: task.priority ?? existing.priority,
              position: typeof task.position === "number" ? task.position : existing.position,
              deletedAt: task.deletedAt !== undefined
                ? (task.deletedAt ? new Date(task.deletedAt) : null)
                : existing.deletedAt,
              dueDate: task.dueDate !== undefined
                ? (task.dueDate ? new Date(task.dueDate) : null)
                : existing.dueDate,
              updatedAt: new Date(task.updatedAt),
            },
          });
          updated++;
        } else {
          skipped++;
        }
      }
    }

    return NextResponse.json({ success: true, inserted, updated, skipped });
  } catch (error) {
    console.error("Sync failed:", error);
    return NextResponse.json({ error: "Sync failed" }, { status: 500 });
  }
}

/**
 * GET /api/sync
 * Returns all tasks (same as GET /api/tasks) — for bidirectional sync checks.
 */
export async function GET() {
  try {
    const tasks = await prisma.task.findMany({
      orderBy: { position: "asc" },
    });
    return NextResponse.json(tasks);
  } catch (error) {
    return NextResponse.json({ error: "Failed to fetch tasks" }, { status: 500 });
  }
}

import { prisma } from "@/lib/db";
import { NextResponse } from "next/server";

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

export async function POST(request: Request) {
  try {
    const { title, status, priority, description } = await request.json();
    
    const maxPositionResult = await prisma.task.aggregate({
      _max: { position: true },
      where: { status: status || "TODO" }
    });
    const position = (maxPositionResult._max.position ?? -1) + 1;

    const task = await prisma.task.create({
      data: {
        title,
        status: status || "TODO",
        priority: priority || "medium",
        description: description || null,
        position
      },
    });
    return NextResponse.json(task);
  } catch (error) {
    return NextResponse.json({ error: "Failed to create task" }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  try {
    const tasks = await request.json();
    if (!Array.isArray(tasks)) {
      return NextResponse.json({ error: "Expected array" }, { status: 400 });
    }

    let inserted = 0;
    let updated = 0;

    for (const task of tasks) {
      if (!task.id || !task.title) continue;

      const existing = await prisma.task.findUnique({ where: { id: task.id } });

      if (!existing) {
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
        // Update only if incoming is newer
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
              updatedAt: new Date(task.updatedAt),
            },
          });
          updated++;
        }
      }
    }

    return NextResponse.json({ success: true, inserted, updated });
  } catch (error) {
    return NextResponse.json({ error: "Failed to bulk sync tasks" }, { status: 500 });
  }
}

import { getTasks } from "./actions";
import KanbanBoard from "@/components/KanbanBoard";

export default async function Home() {
  const tasks = await getTasks();

  return (
    <main className="min-h-screen max-w-7xl mx-auto px-6 py-10 md:py-12">
      
      <header className="mb-8">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 flex items-center justify-center bg-primary rounded-md text-primary-foreground">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 20h9"></path><path d="M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z"></path></svg>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-foreground">Task Manager</h1>
        </div>
      </header>

      <div className="space-y-6 ">
        <KanbanBoard initialTasks={tasks} />
      </div>

      <footer className="mt-20 pt-8 border-t border-border text-center">
        <p className="text-xs text-muted-foreground lg:pb-12">
          I was naked when i built this
        </p>
      </footer>
    </main>
  );
}

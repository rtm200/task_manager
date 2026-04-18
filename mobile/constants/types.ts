export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  position: number;
  deletedAt: string | null;
  createdAt: string;
  updatedAt: string; // ISO string — used for last-write-wins conflict resolution
  dueDate?: string | null;
};

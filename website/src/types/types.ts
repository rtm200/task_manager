export type Task = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  position: number;
  deletedAt: Date | null;
  createdAt: Date;
};

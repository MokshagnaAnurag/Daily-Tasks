export type TaskStatus = "todo" | "in-progress" | "done";
export type TaskPriority = "low" | "medium" | "high";

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  tags: string[];
  estimatedMinutes?: number;
  createdAt: string; // ISO
  dueAt?: string; // ISO
  startedAt?: string; // ISO
  completedAt?: string; // ISO
}

export interface TaskStats {
  created: number;
  completed: number;
  completionRate: number;
  overdue: number;
  avgCompletionTime: number; // in minutes
}

export interface TimeWindow {
  start: string; // ISO
  end: string; // ISO
  label: string;
}

export type AnalyticsPeriod = "day" | "week" | "month" | "year";

export interface TaskFilter {
  status?: TaskStatus;
  priority?: TaskPriority;
  tags?: string[];
  search?: string;
  dateRange?: {
    start: string;
    end: string;
  };
}

export interface AppSettings {
  theme: "light" | "dark" | "system";
  weekStartsOn: 0 | 1; // 0 = Sunday, 1 = Monday
  defaultTags: string[];
}
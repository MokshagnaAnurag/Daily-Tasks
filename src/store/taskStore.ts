import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { nanoid } from 'nanoid';
import type { Task, TaskStatus, TaskPriority, TaskFilter, TaskStats, TimeWindow, AnalyticsPeriod, AppSettings } from '@/types/task';
import { getTimeWindow, isDateInWindow, getCompletionTime } from '@/lib/dateUtils';

interface TaskStore {
  // State
  tasks: Task[];
  filter: TaskFilter;
  settings: AppSettings;
  
  // Actions
  addTask: (task: Omit<Task, 'id' | 'createdAt'>) => void;
  updateTask: (id: string, updates: Partial<Task>) => void;
  deleteTask: (id: string) => void;
  toggleTaskStatus: (id: string) => void;
  setFilter: (filter: Partial<TaskFilter>) => void;
  clearFilters: () => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  
  // Selectors
  getFilteredTasks: () => Task[];
  getTaskStats: (window: TimeWindow) => TaskStats;
  getTasksByPeriod: (period: AnalyticsPeriod) => Task[];
  getTodaysTasks: () => Task[];
  getOverdueTasks: () => Task[];
  
  // Data management
  importTasks: (tasks: Task[]) => void;
  generateSampleData: () => void;
}

const defaultSettings: AppSettings = {
  theme: 'dark',
  weekStartsOn: 1,
  defaultTags: ['work', 'personal', 'urgent']
};

const generateSampleTasks = (): Task[] => {
  const sampleTasks: Omit<Task, 'id'>[] = [
    // Today's tasks
    { title: "Review project proposal", description: "Go through the new client proposal and provide feedback", status: "todo", priority: "high", tags: ["work", "urgent"], estimatedMinutes: 60, createdAt: new Date().toISOString(), dueAt: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString() },
    { title: "Daily standup meeting", description: "Team sync at 9 AM", status: "done", priority: "medium", tags: ["work"], estimatedMinutes: 30, createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(), completedAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString() },
    { title: "Grocery shopping", description: "Buy ingredients for weekend dinner", status: "todo", priority: "low", tags: ["personal"], estimatedMinutes: 45, createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString() },
    
    // This week's tasks
    { title: "Complete website redesign", description: "Finish the new landing page design", status: "in-progress", priority: "high", tags: ["work", "design"], estimatedMinutes: 240, createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), startedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString() },
    { title: "Plan weekend trip", description: "Research and book accommodation", status: "done", priority: "medium", tags: ["personal", "travel"], estimatedMinutes: 90, createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(), completedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString() },
    { title: "Update portfolio", description: "Add recent projects to portfolio website", status: "todo", priority: "medium", tags: ["work", "portfolio"], estimatedMinutes: 120, createdAt: new Date(Date.now() - 6 * 24 * 60 * 60 * 1000).toISOString() },
    
    // This month's tasks
    { title: "Quarterly business review", description: "Prepare slides for Q4 review", status: "done", priority: "high", tags: ["work", "presentation"], estimatedMinutes: 180, createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000).toISOString(), completedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString() },
    { title: "Learn React hooks", description: "Complete advanced React course", status: "in-progress", priority: "medium", tags: ["learning", "work"], estimatedMinutes: 480, createdAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString(), startedAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000).toISOString() },
    { title: "Organize home office", description: "Declutter and reorganize workspace", status: "done", priority: "low", tags: ["personal", "home"], estimatedMinutes: 150, createdAt: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000).toISOString(), completedAt: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000).toISOString() },
    
    // Older tasks for analytics
    { title: "Annual health checkup", description: "Schedule and complete annual physical", status: "done", priority: "high", tags: ["personal", "health"], estimatedMinutes: 120, createdAt: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000).toISOString(), completedAt: new Date(Date.now() - 40 * 24 * 60 * 60 * 1000).toISOString() },
    { title: "Tax preparation", description: "Gather documents and file taxes", status: "done", priority: "high", tags: ["personal", "finance"], estimatedMinutes: 300, createdAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(), completedAt: new Date(Date.now() - 55 * 24 * 60 * 60 * 1000).toISOString() },
    { title: "Team building event", description: "Organize quarterly team outing", status: "done", priority: "medium", tags: ["work", "team"], estimatedMinutes: 240, createdAt: new Date(Date.now() - 75 * 24 * 60 * 60 * 1000).toISOString(), completedAt: new Date(Date.now() - 70 * 24 * 60 * 60 * 1000).toISOString() }
  ];

  return sampleTasks.map(task => ({
    ...task,
    id: nanoid()
  }));
};

export const useTaskStore = create<TaskStore>()(
  persist(
    (set, get) => ({
      tasks: [],
      filter: {},
      settings: defaultSettings,

      addTask: (taskData) => {
        const task: Task = {
          ...taskData,
          id: nanoid(),
          createdAt: new Date().toISOString()
        };
        set((state) => ({ tasks: [task, ...state.tasks] }));
      },

      updateTask: (id, updates) => {
        set((state) => ({
          tasks: state.tasks.map((task) =>
            task.id === id ? { ...task, ...updates } : task
          )
        }));
      },

      deleteTask: (id) => {
        set((state) => ({
          tasks: state.tasks.filter((task) => task.id !== id)
        }));
      },

      toggleTaskStatus: (id) => {
        const task = get().tasks.find(t => t.id === id);
        if (!task) return;

        let newStatus: TaskStatus;
        let updates: Partial<Task> = {};

        switch (task.status) {
          case 'todo':
            newStatus = 'in-progress';
            updates.startedAt = new Date().toISOString();
            break;
          case 'in-progress':
            newStatus = 'done';
            updates.completedAt = new Date().toISOString();
            break;
          case 'done':
            newStatus = 'todo';
            updates.startedAt = undefined;
            updates.completedAt = undefined;
            break;
        }

        get().updateTask(id, { status: newStatus, ...updates });
      },

      setFilter: (newFilter) => {
        set((state) => ({
          filter: { ...state.filter, ...newFilter }
        }));
      },

      clearFilters: () => {
        set({ filter: {} });
      },

      updateSettings: (newSettings) => {
        set((state) => ({
          settings: { ...state.settings, ...newSettings }
        }));
      },

      getFilteredTasks: () => {
        const { tasks, filter } = get();
        return tasks.filter((task) => {
          // Status filter
          if (filter.status && task.status !== filter.status) return false;
          
          // Priority filter
          if (filter.priority && task.priority !== filter.priority) return false;
          
          // Tags filter
          if (filter.tags && filter.tags.length > 0) {
            const hasMatchingTag = filter.tags.some(tag => task.tags.includes(tag));
            if (!hasMatchingTag) return false;
          }
          
          // Search filter
          if (filter.search) {
            const searchLower = filter.search.toLowerCase();
            const matchesSearch = 
              task.title.toLowerCase().includes(searchLower) ||
              task.description?.toLowerCase().includes(searchLower) ||
              task.tags.some(tag => tag.toLowerCase().includes(searchLower));
            if (!matchesSearch) return false;
          }
          
          // Date range filter
          if (filter.dateRange) {
            const taskDate = new Date(task.createdAt);
            const start = new Date(filter.dateRange.start);
            const end = new Date(filter.dateRange.end);
            if (taskDate < start || taskDate > end) return false;
          }
          
          return true;
        });
      },

      getTaskStats: (window) => {
        const { tasks } = get();
        
        const tasksInWindow = tasks.filter(task => 
          isDateInWindow(task.createdAt, window)
        );
        
        const completedTasks = tasks.filter(task => 
          task.completedAt && isDateInWindow(task.completedAt, window)
        );
        
        const overdueTasks = tasks.filter(task => {
          if (!task.dueAt || task.status === 'done') return false;
          const dueDate = new Date(task.dueAt);
          const windowEnd = new Date(window.end);
          return dueDate <= windowEnd;
        });

        const completionTimes = completedTasks
          .map(task => getCompletionTime(task.createdAt, task.completedAt))
          .filter((time): time is number => time !== null);

        const avgCompletionTime = completionTimes.length > 0
          ? completionTimes.reduce((sum, time) => sum + time, 0) / completionTimes.length
          : 0;

        return {
          created: tasksInWindow.length,
          completed: completedTasks.length,
          completionRate: tasksInWindow.length > 0 
            ? Math.round((completedTasks.length / tasksInWindow.length) * 100) 
            : 0,
          overdue: overdueTasks.length,
          avgCompletionTime: Math.round(avgCompletionTime)
        };
      },

      getTasksByPeriod: (period) => {
        const { tasks, settings } = get();
        const window = getTimeWindow(period, new Date(), settings.weekStartsOn);
        return tasks.filter(task => isDateInWindow(task.createdAt, window));
      },

      getTodaysTasks: () => {
        const { tasks } = get();
        const today = new Date();
        const todayStr = today.toISOString().split('T')[0];
        
        return tasks.filter(task => {
          // Tasks due today
          if (task.dueAt && task.dueAt.startsWith(todayStr)) return true;
          
          // Tasks created today
          if (task.createdAt.startsWith(todayStr)) return true;
          
          // In-progress tasks
          if (task.status === 'in-progress') return true;
          
          return false;
        });
      },

      getOverdueTasks: () => {
        const { tasks } = get();
        const now = new Date();
        
        return tasks.filter(task => {
          if (!task.dueAt || task.status === 'done') return false;
          return new Date(task.dueAt) < now;
        });
      },

      importTasks: (importedTasks) => {
        set((state) => ({
          tasks: [...importedTasks, ...state.tasks]
        }));
      },

      generateSampleData: () => {
        const sampleTasks = generateSampleTasks();
        set({ tasks: sampleTasks });
      }
    }),
    {
      name: 'task-tracker-storage',
      version: 1
    }
  )
);
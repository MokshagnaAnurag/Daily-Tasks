import { useTaskStore } from '@/store/taskStore';
import { getTimeWindow } from '@/lib/dateUtils';
import { Plus, TrendingUp, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';

export default function Dashboard() {
  const { tasks, addTask, getTodaysTasks, getOverdueTasks, getTaskStats, generateSampleData } = useTaskStore();
  const [quickTask, setQuickTask] = useState('');
  const { toast } = useToast();

  const todaysTasks = getTodaysTasks();
  const overdueTasks = getOverdueTasks();
  
  // Get analytics for different periods
  const todayWindow = getTimeWindow('day');
  const weekWindow = getTimeWindow('week');
  const monthWindow = getTimeWindow('month');
  const yearWindow = getTimeWindow('year');
  
  const todayStats = getTaskStats(todayWindow);
  const weekStats = getTaskStats(weekWindow);
  const monthStats = getTaskStats(monthWindow);
  const yearStats = getTaskStats(yearWindow);

  const handleQuickAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTask.trim()) return;

    addTask({
      title: quickTask,
      status: 'todo',
      priority: 'medium',
      tags: ['quick-add']
    });

    setQuickTask('');
    toast({
      title: "Task added",
      description: "Your task has been added successfully.",
    });
  };

  const handleGenerateSampleData = () => {
    generateSampleData();
    toast({
      title: "Sample data generated",
      description: "Your dashboard now has sample tasks to explore.",
    });
  };

  const statCards = [
    {
      title: 'Today',
      value: todayStats.completed,
      total: todayStats.created,
      icon: CheckCircle,
      gradient: 'bg-gradient-success',
      description: `${todayStats.completionRate}% completion rate`
    },
    {
      title: 'This Week',
      value: weekStats.completed,
      total: weekStats.created,
      icon: TrendingUp,
      gradient: 'bg-gradient-primary',
      description: `${weekStats.created} tasks created`
    },
    {
      title: 'This Month',
      value: monthStats.completed,
      total: monthStats.created,
      icon: Clock,
      gradient: 'bg-gradient-accent',
      description: `${monthStats.avgCompletionTime}min avg time`
    },
    {
      title: 'This Year',
      value: yearStats.completed,
      total: yearStats.created,
      icon: TrendingUp,
      gradient: 'bg-gradient-primary',
      description: `${yearStats.overdue} overdue`
    }
  ];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">
          Good morning! 👋
        </h1>
        <p className="text-lg text-muted-foreground">
          Here's what's happening with your tasks today.
        </p>
      </div>

      {/* Quick Add */}
      <Card className="p-6 mb-8 bg-gradient-card shadow-card border-border/50">
        <form onSubmit={handleQuickAdd} className="flex gap-4">
          <Input
            placeholder="Add a quick task..."
            value={quickTask}
            onChange={(e) => setQuickTask(e.target.value)}
            className="flex-1 bg-surface border-border focus:border-primary"
          />
          <Button type="submit" className="bg-gradient-primary shadow-primary">
            <Plus size={18} className="mr-2" />
            Add Task
          </Button>
        </form>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {statCards.map((stat) => (
          <Card key={stat.title} className="p-6 bg-gradient-card shadow-card border-border/50">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl ${stat.gradient}`}>
                <stat.icon size={24} className="text-white" />
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-foreground">
                  {stat.value}
                  {stat.total > 0 && (
                    <span className="text-sm text-muted-foreground">/{stat.total}</span>
                  )}
                </div>
              </div>
            </div>
            <h3 className="font-semibold text-foreground mb-1">{stat.title}</h3>
            <p className="text-sm text-muted-foreground">{stat.description}</p>
          </Card>
        ))}
      </div>

      {/* Today's Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Today's Tasks */}
        <Card className="p-6 bg-gradient-card shadow-card border-border/50">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <CheckCircle size={20} className="text-primary" />
            Today's Tasks
          </h2>
          
          {todaysTasks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">No tasks for today</p>
              {tasks.length === 0 && (
                <Button onClick={handleGenerateSampleData} variant="outline">
                  Generate Sample Data
                </Button>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {todaysTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-surface/50 border border-border/50"
                >
                  <div className={`w-3 h-3 rounded-full ${
                    task.status === 'done' ? 'bg-success' :
                    task.status === 'in-progress' ? 'bg-warning' : 'bg-muted'
                  }`} />
                  <div className="flex-1">
                    <p className={`font-medium ${
                      task.status === 'done' ? 'text-muted-foreground line-through' : 'text-foreground'
                    }`}>
                      {task.title}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className={`px-2 py-1 rounded-md text-xs font-medium ${
                        task.priority === 'high' ? 'bg-destructive/20 text-destructive' :
                        task.priority === 'medium' ? 'bg-warning/20 text-warning-foreground' :
                        'bg-success/20 text-success'
                      }`}>
                        {task.priority}
                      </span>
                      {task.tags.map((tag) => (
                        <span key={tag} className="text-xs text-muted-foreground">
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              {todaysTasks.length > 5 && (
                <p className="text-sm text-muted-foreground text-center">
                  +{todaysTasks.length - 5} more tasks
                </p>
              )}
            </div>
          )}
        </Card>

        {/* Overdue Tasks */}
        <Card className="p-6 bg-gradient-card shadow-card border-border/50">
          <h2 className="text-xl font-semibold text-foreground mb-4 flex items-center gap-2">
            <AlertTriangle size={20} className="text-destructive" />
            Overdue Tasks
          </h2>
          
          {overdueTasks.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground">No overdue tasks! 🎉</p>
            </div>
          ) : (
            <div className="space-y-3">
              {overdueTasks.slice(0, 5).map((task) => (
                <div
                  key={task.id}
                  className="flex items-center gap-3 p-3 rounded-lg bg-destructive/10 border border-destructive/20"
                >
                  <AlertTriangle size={16} className="text-destructive" />
                  <div className="flex-1">
                    <p className="font-medium text-foreground">{task.title}</p>
                    <p className="text-sm text-destructive">
                      Due: {task.dueAt ? new Date(task.dueAt).toLocaleDateString() : 'No due date'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
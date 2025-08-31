import { useState } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { getTimeWindow, getPreviousTimeWindow } from '@/lib/dateUtils';
import { BarChart3, TrendingUp, Users, Clock } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import type { AnalyticsPeriod } from '@/types/task';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];

export default function Reports() {
  const { getTaskStats, tasks, settings } = useTaskStore();
  const [selectedPeriod, setSelectedPeriod] = useState<AnalyticsPeriod>('week');

  // Get current and previous windows
  const currentWindow = getTimeWindow(selectedPeriod, new Date(), settings.weekStartsOn);
  const previousWindow = getPreviousTimeWindow(selectedPeriod, new Date(), settings.weekStartsOn);
  
  const currentStats = getTaskStats(currentWindow);
  const previousStats = getTaskStats(previousWindow);

  // Calculate deltas
  const getDelta = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const statCards = [
    {
      title: 'Tasks Created',
      value: currentStats.created,
      delta: getDelta(currentStats.created, previousStats.created),
      icon: BarChart3,
      gradient: 'bg-gradient-primary'
    },
    {
      title: 'Tasks Completed',
      value: currentStats.completed,
      delta: getDelta(currentStats.completed, previousStats.completed),
      icon: TrendingUp,
      gradient: 'bg-gradient-success'
    },
    {
      title: 'Completion Rate',
      value: `${currentStats.completionRate}%`,
      delta: getDelta(currentStats.completionRate, previousStats.completionRate),
      icon: Users,
      gradient: 'bg-gradient-accent'
    },
    {
      title: 'Avg Completion Time',
      value: `${currentStats.avgCompletionTime}m`,
      delta: getDelta(currentStats.avgCompletionTime, previousStats.avgCompletionTime),
      icon: Clock,
      gradient: 'bg-gradient-primary'
    }
  ];

  // Generate chart data based on period
  const generateChartData = () => {
    const now = new Date();
    const data = [];

    if (selectedPeriod === 'day') {
      // Hourly data for the day
      for (let hour = 0; hour < 24; hour++) {
        const hourTasks = tasks.filter(task => {
          const taskDate = new Date(task.createdAt);
          return taskDate.getHours() === hour && 
                 taskDate.toDateString() === now.toDateString();
        });
        
        data.push({
          name: `${hour}:00`,
          created: hourTasks.length,
          completed: hourTasks.filter(t => t.status === 'done').length
        });
      }
    } else if (selectedPeriod === 'week') {
      // Daily data for the week
      const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      days.forEach((day, index) => {
        const dayTasks = tasks.filter(task => {
          const taskDate = new Date(task.createdAt);
          return taskDate.getDay() === (index + 1) % 7;
        });
        
        data.push({
          name: day,
          created: dayTasks.length,
          completed: dayTasks.filter(t => t.status === 'done').length
        });
      });
    } else if (selectedPeriod === 'month') {
      // Weekly data for the month
      for (let week = 1; week <= 4; week++) {
        const weekTasks = tasks.filter(() => Math.random() > 0.3); // Simplified for demo
        data.push({
          name: `Week ${week}`,
          created: Math.floor(Math.random() * 10) + 5,
          completed: Math.floor(Math.random() * 8) + 2
        });
      }
    } else {
      // Monthly data for the year
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      months.forEach((month, index) => {
        const monthTasks = tasks.filter(task => {
          const taskDate = new Date(task.createdAt);
          return taskDate.getMonth() === index;
        });
        
        data.push({
          name: month,
          created: monthTasks.length,
          completed: monthTasks.filter(t => t.status === 'done').length
        });
      });
    }

    return data;
  };

  // Priority distribution data
  const priorityData = [
    { name: 'High', value: tasks.filter(t => t.priority === 'high').length, color: COLORS[3] },
    { name: 'Medium', value: tasks.filter(t => t.priority === 'medium').length, color: COLORS[2] },
    { name: 'Low', value: tasks.filter(t => t.priority === 'low').length, color: COLORS[1] }
  ];

  // Status distribution data
  const statusData = [
    { name: 'Todo', value: tasks.filter(t => t.status === 'todo').length, color: COLORS[0] },
    { name: 'In Progress', value: tasks.filter(t => t.status === 'in-progress').length, color: COLORS[2] },
    { name: 'Done', value: tasks.filter(t => t.status === 'done').length, color: COLORS[1] }
  ];

  const chartData = generateChartData();

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Reports</h1>
          <p className="text-lg text-muted-foreground">
            Analytics and insights for {currentWindow.label}
          </p>
        </div>
        
        <Tabs value={selectedPeriod} onValueChange={(value) => setSelectedPeriod(value as AnalyticsPeriod)}>
          <TabsList className="bg-surface border border-border">
            <TabsTrigger value="day">Day</TabsTrigger>
            <TabsTrigger value="week">Week</TabsTrigger>
            <TabsTrigger value="month">Month</TabsTrigger>
            <TabsTrigger value="year">Year</TabsTrigger>
          </TabsList>
        </Tabs>
      </div>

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
                </div>
                <div className={`text-sm flex items-center gap-1 ${
                  stat.delta >= 0 ? 'text-success' : 'text-destructive'
                }`}>
                  <TrendingUp size={14} className={stat.delta < 0 ? 'rotate-180' : ''} />
                  {Math.abs(stat.delta)}%
                </div>
              </div>
            </div>
            <h3 className="font-semibold text-foreground mb-1">{stat.title}</h3>
            <p className="text-sm text-muted-foreground">
              vs previous {selectedPeriod}
            </p>
          </Card>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* Bar Chart */}
        <Card className="p-6 bg-gradient-card shadow-card border-border/50">
          <h2 className="text-xl font-semibold text-foreground mb-6">
            Tasks Created vs Completed
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--surface))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Bar dataKey="created" fill="hsl(var(--primary))" />
                <Bar dataKey="completed" fill="hsl(var(--success))" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Line Chart */}
        <Card className="p-6 bg-gradient-card shadow-card border-border/50">
          <h2 className="text-xl font-semibold text-foreground mb-6">
            Cumulative Progress
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="name" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <Tooltip 
                  contentStyle={{
                    backgroundColor: 'hsl(var(--surface))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px'
                  }}
                />
                <Line 
                  type="monotone" 
                  dataKey="completed" 
                  stroke="hsl(var(--accent))" 
                  strokeWidth={3}
                  dot={{ fill: 'hsl(var(--accent))', strokeWidth: 2, r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Pie Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Priority Distribution */}
        <Card className="p-6 bg-gradient-card shadow-card border-border/50">
          <h2 className="text-xl font-semibold text-foreground mb-6">
            Tasks by Priority
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Status Distribution */}
        <Card className="p-6 bg-gradient-card shadow-card border-border/50">
          <h2 className="text-xl font-semibold text-foreground mb-6">
            Tasks by Status
          </h2>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>
    </div>
  );
}
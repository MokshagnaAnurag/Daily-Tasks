import { useState } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { Plus, Search, Filter, Calendar, MoreVertical, Check, Clock, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format } from 'date-fns';
import TaskForm from '@/components/TaskForm';
import type { TaskStatus, TaskPriority } from '@/types/task';

export default function Tasks() {
  const { 
    tasks, 
    filter, 
    setFilter, 
    clearFilters, 
    getFilteredTasks, 
    toggleTaskStatus, 
    deleteTask 
  } = useTaskStore();
  
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [editingTask, setEditingTask] = useState<string | null>(null);

  const filteredTasks = getFilteredTasks();
  
  const handleSearch = (search: string) => {
    setFilter({ search: search || undefined });
  };

  const handleStatusFilter = (status: string) => {
    setFilter({ 
      status: status === 'all' ? undefined : status as TaskStatus 
    });
  };

  const handlePriorityFilter = (priority: string) => {
    setFilter({ 
      priority: priority === 'all' ? undefined : priority as TaskPriority 
    });
  };

  const getStatusIcon = (status: TaskStatus) => {
    switch (status) {
      case 'done':
        return <Check size={16} className="text-success" />;
      case 'in-progress':
        return <Clock size={16} className="text-warning" />;
      default:
        return <Circle size={16} className="text-muted-foreground" />;
    }
  };

  const getPriorityColor = (priority: TaskPriority) => {
    switch (priority) {
      case 'high':
        return 'bg-destructive/20 text-destructive border-destructive/30';
      case 'medium':
        return 'bg-warning/20 text-warning-foreground border-warning/30';
      default:
        return 'bg-success/20 text-success border-success/30';
    }
  };

  const getStatusColor = (status: TaskStatus) => {
    switch (status) {
      case 'done':
        return 'bg-success/20 text-success border-success/30';
      case 'in-progress':
        return 'bg-warning/20 text-warning-foreground border-warning/30';
      default:
        return 'bg-muted/20 text-muted-foreground border-muted/30';
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-4xl font-bold text-foreground mb-2">Tasks</h1>
          <p className="text-lg text-muted-foreground">
            Manage all your tasks in one place
          </p>
        </div>
        <Button 
          onClick={() => setShowTaskForm(true)}
          className="bg-gradient-primary shadow-primary"
        >
          <Plus size={18} className="mr-2" />
          Add Task
        </Button>
      </div>

      {/* Filters */}
      <Card className="p-6 mb-8 bg-gradient-card shadow-card border-border/50">
        <div className="flex flex-wrap gap-4 items-center">
          {/* Search */}
          <div className="flex-1 min-w-64">
            <div className="relative">
              <Search size={18} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search tasks..."
                value={filter.search || ''}
                onChange={(e) => handleSearch(e.target.value)}
                className="pl-10 bg-surface border-border"
              />
            </div>
          </div>

          {/* Status Filter */}
          <Select value={filter.status || 'all'} onValueChange={handleStatusFilter}>
            <SelectTrigger className="w-40 bg-surface border-border">
              <SelectValue placeholder="Status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Status</SelectItem>
              <SelectItem value="todo">To Do</SelectItem>
              <SelectItem value="in-progress">In Progress</SelectItem>
              <SelectItem value="done">Done</SelectItem>
            </SelectContent>
          </Select>

          {/* Priority Filter */}
          <Select value={filter.priority || 'all'} onValueChange={handlePriorityFilter}>
            <SelectTrigger className="w-40 bg-surface border-border">
              <SelectValue placeholder="Priority" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Priority</SelectItem>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>

          {/* Date Filter */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" className="bg-surface border-border">
                <Calendar size={18} className="mr-2" />
                {selectedDate ? format(selectedDate, 'PPP') : 'Pick a date'}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0" align="start">
              <CalendarComponent
                mode="single"
                selected={selectedDate}
                onSelect={setSelectedDate}
                initialFocus
                className="pointer-events-auto"
              />
            </PopoverContent>
          </Popover>

          {/* Clear Filters */}
          <Button 
            variant="outline" 
            onClick={clearFilters}
            className="bg-surface border-border"
          >
            Clear Filters
          </Button>
        </div>
      </Card>

      {/* Tasks Table */}
      <Card className="bg-gradient-card shadow-card border-border/50">
        <div className="p-6 border-b border-border">
          <h2 className="text-xl font-semibold text-foreground">
            All Tasks ({filteredTasks.length})
          </h2>
        </div>
        
        <div className="overflow-x-auto">
          {filteredTasks.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground text-lg mb-4">
                {tasks.length === 0 ? 'No tasks yet' : 'No tasks match your filters'}
              </p>
              <Button 
                onClick={() => setShowTaskForm(true)}
                className="bg-gradient-primary shadow-primary"
              >
                <Plus size={18} className="mr-2" />
                Create Your First Task
              </Button>
            </div>
          ) : (
            <table className="w-full">
              <thead className="border-b border-border">
                <tr className="text-left">
                  <th className="p-4 font-semibold text-foreground">Status</th>
                  <th className="p-4 font-semibold text-foreground">Task</th>
                  <th className="p-4 font-semibold text-foreground">Priority</th>
                  <th className="p-4 font-semibold text-foreground">Tags</th>
                  <th className="p-4 font-semibold text-foreground">Due Date</th>
                  <th className="p-4 font-semibold text-foreground">Created</th>
                  <th className="p-4 font-semibold text-foreground">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredTasks.map((task) => (
                  <tr 
                    key={task.id} 
                    className="border-b border-border/50 hover:bg-surface/30 hover:shadow-card transition-all"
                  >
                    <td className="p-4">
                      <button
                        onClick={() => toggleTaskStatus(task.id)}
                        className="flex items-center gap-2 hover:opacity-80 transition-opacity"
                      >
                        {getStatusIcon(task.status)}
                        <Badge className={getStatusColor(task.status)}>
                          {task.status.replace('-', ' ')}
                        </Badge>
                      </button>
                    </td>
                    <td className="p-4">
                      <div>
                        <p className={`font-medium ${
                          task.status === 'done' ? 'text-muted-foreground line-through' : 'text-foreground'
                        }`}>
                          {task.title}
                        </p>
                        {task.description && (
                          <p className="text-sm text-muted-foreground mt-1">
                            {task.description}
                          </p>
                        )}
                      </div>
                    </td>
                    <td className="p-4">
                      <Badge className={getPriorityColor(task.priority)}>
                        {task.priority}
                      </Badge>
                    </td>
                    <td className="p-4">
                      <div className="flex flex-wrap gap-1">
                        {task.tags.map((tag) => (
                          <Badge 
                            key={tag} 
                            variant="outline" 
                            className="text-xs bg-muted/10 border-muted text-muted-foreground"
                          >
                            #{tag}
                          </Badge>
                        ))}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-muted-foreground">
                        {task.dueAt ? format(new Date(task.dueAt), 'MMM d, yyyy') : '—'}
                      </span>
                    </td>
                    <td className="p-4">
                      <span className="text-sm text-muted-foreground">
                        {format(new Date(task.createdAt), 'MMM d, yyyy')}
                      </span>
                    </td>
                    <td className="p-4">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => setEditingTask(task.id)}
                      >
                        <MoreVertical size={16} />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </Card>

      {/* Task Form Modal */}
      {showTaskForm && (
        <TaskForm 
          isOpen={showTaskForm}
          onClose={() => setShowTaskForm(false)}
        />
      )}
    </div>
  );
}
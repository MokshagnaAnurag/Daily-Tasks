import { useState } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { X, Calendar, Clock, Tag } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Calendar as CalendarComponent } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import type { TaskStatus, TaskPriority } from '@/types/task';

interface TaskFormProps {
  isOpen: boolean;
  onClose: () => void;
  taskId?: string;
}

export default function TaskForm({ isOpen, onClose, taskId }: TaskFormProps) {
  const { addTask, updateTask, tasks, settings } = useTaskStore();
  const { toast } = useToast();
  
  const existingTask = taskId ? tasks.find(t => t.id === taskId) : null;
  
  const [formData, setFormData] = useState({
    title: existingTask?.title || '',
    description: existingTask?.description || '',
    status: existingTask?.status || 'todo' as TaskStatus,
    priority: existingTask?.priority || 'medium' as TaskPriority,
    estimatedMinutes: existingTask?.estimatedMinutes || undefined,
    dueAt: existingTask?.dueAt ? new Date(existingTask.dueAt) : undefined,
  });
  
  const [tags, setTags] = useState<string[]>(existingTask?.tags || []);
  const [newTag, setNewTag] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      toast({
        title: "Title required",
        description: "Please enter a task title.",
        variant: "destructive"
      });
      return;
    }

    const taskData = {
      title: formData.title.trim(),
      description: formData.description.trim() || undefined,
      status: formData.status,
      priority: formData.priority,
      tags,
      estimatedMinutes: formData.estimatedMinutes,
      dueAt: formData.dueAt?.toISOString(),
    };

    if (taskId && existingTask) {
      updateTask(taskId, taskData);
      toast({
        title: "Task updated",
        description: "Your task has been updated successfully.",
      });
    } else {
      addTask(taskData);
      toast({
        title: "Task created",
        description: "Your task has been created successfully.",
      });
    }

    onClose();
  };

  const handleAddTag = () => {
    const tag = newTag.trim().toLowerCase();
    if (tag && !tags.includes(tag)) {
      setTags([...tags, tag]);
      setNewTag('');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  const addDefaultTag = (tag: string) => {
    if (!tags.includes(tag)) {
      setTags([...tags, tag]);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-sm">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-gradient-card shadow-card border border-border rounded-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-border">
          <h2 className="text-2xl font-bold text-foreground">
            {taskId ? 'Edit Task' : 'Create New Task'}
          </h2>
          <Button 
            variant="ghost" 
            size="sm" 
            onClick={onClose}
            className="hover:bg-muted/50"
          >
            <X size={20} />
          </Button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Title */}
          <div>
            <Label htmlFor="title" className="text-foreground font-medium">
              Title *
            </Label>
            <Input
              id="title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="Enter task title..."
              className="mt-2 bg-surface border-border focus:border-primary"
            />
          </div>

          {/* Description */}
          <div>
            <Label htmlFor="description" className="text-foreground font-medium">
              Description
            </Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Add task description..."
              rows={3}
              className="mt-2 bg-surface border-border focus:border-primary resize-none"
            />
          </div>

          {/* Status and Priority */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground font-medium">Status</Label>
              <Select 
                value={formData.status} 
                onValueChange={(value: TaskStatus) => 
                  setFormData({ ...formData, status: value })
                }
              >
                <SelectTrigger className="mt-2 bg-surface border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="todo">To Do</SelectItem>
                  <SelectItem value="in-progress">In Progress</SelectItem>
                  <SelectItem value="done">Done</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-foreground font-medium">Priority</Label>
              <Select 
                value={formData.priority} 
                onValueChange={(value: TaskPriority) => 
                  setFormData({ ...formData, priority: value })
                }
              >
                <SelectTrigger className="mt-2 bg-surface border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Due Date and Estimated Time */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-foreground font-medium">Due Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full mt-2 justify-start bg-surface border-border hover:bg-muted/50"
                  >
                    <Calendar size={16} className="mr-2" />
                    {formData.dueAt ? format(formData.dueAt, 'PPP') : 'Pick a date'}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <CalendarComponent
                    mode="single"
                    selected={formData.dueAt}
                    onSelect={(date) => setFormData({ ...formData, dueAt: date })}
                    initialFocus
                    className="pointer-events-auto"
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label htmlFor="estimatedMinutes" className="text-foreground font-medium">
                Estimated Time (minutes)
              </Label>
              <div className="relative mt-2">
                <Clock size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <Input
                  id="estimatedMinutes"
                  type="number"
                  value={formData.estimatedMinutes || ''}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    estimatedMinutes: e.target.value ? parseInt(e.target.value) : undefined 
                  })}
                  placeholder="60"
                  className="pl-10 bg-surface border-border focus:border-primary"
                />
              </div>
            </div>
          </div>

          {/* Tags */}
          <div>
            <Label className="text-foreground font-medium">Tags</Label>
            
            {/* Default tags */}
            <div className="flex flex-wrap gap-2 mt-2">
              {settings.defaultTags.map((tag) => (
                <Button
                  key={tag}
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => addDefaultTag(tag)}
                  className={`text-xs ${
                    tags.includes(tag) 
                      ? 'bg-primary text-primary-foreground border-primary' 
                      : 'bg-surface border-border hover:bg-muted/50'
                  }`}
                >
                  #{tag}
                </Button>
              ))}
            </div>

            {/* Add custom tag */}
            <div className="flex gap-2 mt-3">
              <div className="relative flex-1">
                <Tag size={16} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={newTag}
                  onChange={(e) => setNewTag(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                  placeholder="Add custom tag..."
                  className="pl-10 bg-surface border-border focus:border-primary"
                />
              </div>
              <Button 
                type="button" 
                onClick={handleAddTag}
                variant="outline"
                className="bg-surface border-border hover:bg-muted/50"
              >
                Add
              </Button>
            </div>

            {/* Selected tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-3">
                {tags.map((tag) => (
                  <Badge
                    key={tag}
                    variant="secondary"
                    className="bg-primary/20 text-primary border-primary/30 hover:bg-primary/30"
                  >
                    #{tag}
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      className="ml-2 hover:text-destructive"
                    >
                      <X size={12} />
                    </button>
                  </Badge>
                ))}
              </div>
            )}
          </div>

          {/* Submit buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              type="submit"
              className="flex-1 bg-gradient-primary shadow-primary"
            >
              {taskId ? 'Update Task' : 'Create Task'}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="bg-surface border-border hover:bg-muted/50"
            >
              Cancel
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
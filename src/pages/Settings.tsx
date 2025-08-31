import { useState } from 'react';
import { useTaskStore } from '@/store/taskStore';
import { Download, Upload, Trash2, Database, Moon, Sun, Monitor } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import type { Task } from '@/types/task';

export default function Settings() {
  const { 
    tasks, 
    settings, 
    updateSettings, 
    importTasks, 
    generateSampleData 
  } = useTaskStore();
  const { toast } = useToast();

  const [newTag, setNewTag] = useState('');

  const handleExportData = () => {
    const data = {
      tasks,
      settings,
      exportedAt: new Date().toISOString(),
      version: '1.0.0'
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], {
      type: 'application/json'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `task-tracker-backup-${new Date().toISOString().split('T')[0]}.json`;
    link.click();

    URL.revokeObjectURL(url);
    
    toast({
      title: "Data exported",
      description: "Your task data has been downloaded as a JSON file.",
    });
  };

  const handleImportData = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const data = JSON.parse(e.target?.result as string);
        
        if (data.tasks && Array.isArray(data.tasks)) {
          importTasks(data.tasks as Task[]);
          
          if (data.settings) {
            updateSettings(data.settings);
          }
          
          toast({
            title: "Data imported",
            description: `Successfully imported ${data.tasks.length} tasks.`,
          });
        } else {
          throw new Error('Invalid file format');
        }
      } catch (error) {
        toast({
          title: "Import failed",
          description: "Please select a valid backup file.",
          variant: "destructive"
        });
      }
    };
    
    reader.readAsText(file);
    event.target.value = ''; // Reset input
  };

  const handleAddTag = () => {
    if (!newTag.trim()) return;
    
    const updatedTags = [...settings.defaultTags, newTag.trim()];
    updateSettings({ defaultTags: updatedTags });
    setNewTag('');
    
    toast({
      title: "Tag added",
      description: `"${newTag}" has been added to default tags.`,
    });
  };

  const handleRemoveTag = (tagToRemove: string) => {
    const updatedTags = settings.defaultTags.filter(tag => tag !== tagToRemove);
    updateSettings({ defaultTags: updatedTags });
    
    toast({
      title: "Tag removed",
      description: `"${tagToRemove}" has been removed from default tags.`,
    });
  };

  const handleGenerateSampleData = () => {
    generateSampleData();
    toast({
      title: "Sample data generated",
      description: "Your app now has sample tasks for testing and exploration.",
    });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-foreground mb-2">Settings</h1>
        <p className="text-lg text-muted-foreground">
          Customize your task tracker experience
        </p>
      </div>

      <div className="space-y-8">
        {/* Appearance */}
        <Card className="p-6 bg-gradient-card shadow-card border-border/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-gradient-primary">
              <Monitor size={20} className="text-white" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">Appearance</h2>
          </div>
          
          <div className="space-y-4">
            <div>
              <Label className="text-foreground mb-2 block">Theme</Label>
              <Select 
                value={settings.theme} 
                onValueChange={(value: 'light' | 'dark' | 'system') => 
                  updateSettings({ theme: value })
                }
              >
                <SelectTrigger className="w-48 bg-surface border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="light">
                    <div className="flex items-center gap-2">
                      <Sun size={16} />
                      Light
                    </div>
                  </SelectItem>
                  <SelectItem value="dark">
                    <div className="flex items-center gap-2">
                      <Moon size={16} />
                      Dark
                    </div>
                  </SelectItem>
                  <SelectItem value="system">
                    <div className="flex items-center gap-2">
                      <Monitor size={16} />
                      System
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="text-foreground mb-2 block">Week starts on</Label>
              <Select 
                value={settings.weekStartsOn.toString()} 
                onValueChange={(value) => 
                  updateSettings({ weekStartsOn: parseInt(value) as 0 | 1 })
                }
              >
                <SelectTrigger className="w-48 bg-surface border-border">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="0">Sunday</SelectItem>
                  <SelectItem value="1">Monday</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Default Tags */}
        <Card className="p-6 bg-gradient-card shadow-card border-border/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-gradient-accent">
              <Database size={20} className="text-white" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">Default Tags</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex gap-2">
              <Input
                placeholder="Add a new tag..."
                value={newTag}
                onChange={(e) => setNewTag(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleAddTag()}
                className="flex-1 bg-surface border-border"
              />
              <Button onClick={handleAddTag} className="bg-gradient-accent shadow-accent">
                Add Tag
              </Button>
            </div>
            
            <div className="flex flex-wrap gap-2">
              {settings.defaultTags.map((tag) => (
                <div
                  key={tag}
                  className="flex items-center gap-2 px-3 py-1 bg-muted/20 border border-muted/30 rounded-lg text-sm"
                >
                  <span className="text-foreground">#{tag}</span>
                  <button
                    onClick={() => handleRemoveTag(tag)}
                    className="text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Data Management */}
        <Card className="p-6 bg-gradient-card shadow-card border-border/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-gradient-primary">
              <Database size={20} className="text-white" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">Data Management</h2>
          </div>
          
          <div className="space-y-4">
            <div className="flex flex-wrap gap-4">
              <Button 
                onClick={handleExportData}
                className="bg-gradient-success shadow-primary"
              >
                <Download size={18} className="mr-2" />
                Export Data
              </Button>
              
              <div>
                <input
                  type="file"
                  accept=".json"
                  onChange={handleImportData}
                  className="hidden"
                  id="import-file"
                />
                <Button 
                  onClick={() => document.getElementById('import-file')?.click()}
                  variant="outline"
                  className="bg-surface border-border"
                >
                  <Upload size={18} className="mr-2" />
                  Import Data
                </Button>
              </div>
              
              <Button 
                onClick={handleGenerateSampleData}
                variant="outline"
                className="bg-surface border-border"
              >
                <Database size={18} className="mr-2" />
                Generate Sample Data
              </Button>
            </div>
            
            <div className="bg-muted/10 border border-muted/20 rounded-lg p-4">
              <p className="text-sm text-muted-foreground">
                <strong>Current data:</strong> {tasks.length} tasks stored locally in your browser.
                Export your data regularly to avoid losing it when clearing browser data.
              </p>
            </div>
          </div>
        </Card>

        {/* Stats */}
        <Card className="p-6 bg-gradient-card shadow-card border-border/50">
          <div className="flex items-center gap-3 mb-6">
            <div className="p-2 rounded-lg bg-gradient-accent">
              <Database size={20} className="text-white" />
            </div>
            <h2 className="text-xl font-semibold text-foreground">Statistics</h2>
          </div>
          
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-foreground">
                {tasks.length}
              </div>
              <p className="text-sm text-muted-foreground">Total Tasks</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-success">
                {tasks.filter(t => t.status === 'done').length}
              </div>
              <p className="text-sm text-muted-foreground">Completed</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-warning">
                {tasks.filter(t => t.status === 'in-progress').length}
              </div>
              <p className="text-sm text-muted-foreground">In Progress</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-primary">
                {tasks.filter(t => t.status === 'todo').length}
              </div>
              <p className="text-sm text-muted-foreground">To Do</p>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
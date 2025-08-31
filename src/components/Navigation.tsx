import { Home, CheckSquare, BarChart3, Settings } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { cn } from '@/lib/utils';

const navigationItems = [
  { name: 'Dashboard', href: '/', icon: Home },
  { name: 'Tasks', href: '/tasks', icon: CheckSquare },
  { name: 'Reports', href: '/reports', icon: BarChart3 },
  { name: 'Settings', href: '/settings', icon: Settings },
];

export default function Navigation() {
  return (
    <nav className="w-64 bg-surface border-r border-border flex flex-col">
      <div className="p-6">
        <h1 className="text-2xl font-bold bg-gradient-primary bg-clip-text text-transparent">
          TaskTracker
        </h1>
        <p className="text-sm text-muted-foreground mt-1">Personal productivity</p>
      </div>
      
      <div className="flex-1 px-4">
        <ul className="space-y-2">
          {navigationItems.map((item) => (
            <li key={item.name}>
              <NavLink
                to={item.href}
                className={({ isActive }) =>
                  cn(
                    'flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200',
                    'hover:bg-muted/50 hover:shadow-card',
                    isActive
                      ? 'bg-gradient-primary text-primary-foreground shadow-primary'
                      : 'text-muted-foreground hover:text-foreground'
                  )
                }
              >
                <item.icon size={20} />
                <span className="font-medium">{item.name}</span>
              </NavLink>
            </li>
          ))}
        </ul>
      </div>
      
      <div className="p-4 border-t border-border">
        <div className="bg-gradient-card rounded-xl p-4 shadow-card">
          <p className="text-sm font-medium text-foreground mb-2">
            Quick Stats
          </p>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Today</span>
              <span className="text-foreground font-medium">5 tasks</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-muted-foreground">Completed</span>
              <span className="text-success font-medium">3 done</span>
            </div>
          </div>
        </div>
      </div>
    </nav>
  );
}
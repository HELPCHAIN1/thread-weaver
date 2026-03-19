import { useState } from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutDashboard, Sparkles, History, Sliders, Star, Plug, Settings, ChevronLeft, ChevronRight, Zap, HelpCircle, Menu } from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

const NAV_ITEMS = [
  { to: '/app', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/app/generate', icon: Sparkles, label: 'Generate' },
  { to: '/app/history', icon: History, label: 'History' },
  { to: '/app/presets', icon: Sliders, label: 'Presets' },
  { to: '/app/watchlist', icon: Star, label: 'Watchlist' },
  { to: '/app/integrations', icon: Plug, label: 'Integrations' },
  { to: '/app/settings', icon: Settings, label: 'Settings' },
];

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const mode = useAppStore(s => s.mode);
  const setMode = useAppStore(s => s.setMode);

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      {/* Mobile overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden" onClick={() => setMobileOpen(false)} />
        )}
      </AnimatePresence>

      {/* Sidebar */}
      <aside className={cn(
        "fixed lg:relative z-50 flex flex-col h-full border-r border-border bg-card transition-all duration-300",
        collapsed ? "w-[60px]" : "w-[220px]",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Logo */}
        <div className="flex items-center gap-2 px-3 h-14 border-b border-border shrink-0">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          {!collapsed && <span className="font-semibold text-sm tracking-tight truncate">ThreadGen</span>}
        </div>

        {/* Nav */}
        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto scrollbar-thin">
          {NAV_ITEMS.map(item => {
            const active = item.end ? location.pathname === item.to : location.pathname.startsWith(item.to);
            return (
              <Link key={item.to} to={item.to} onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-2.5 py-2 rounded-md text-sm transition-colors",
                  active ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground hover:text-foreground hover:bg-muted"
                )}>
                <item.icon className="w-4 h-4 shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Mode toggle + collapse */}
        <div className="border-t border-border p-2 space-y-1 shrink-0">
          {!collapsed && (
            <button onClick={() => setMode(mode === 'demo' ? 'live' : 'demo')}
              className={cn("w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md text-xs font-medium transition-colors",
                mode === 'demo' ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
              )}>
              <span className={cn("w-1.5 h-1.5 rounded-full", mode === 'demo' ? "bg-warning" : "bg-success")} />
              {mode === 'demo' ? 'Demo Mode' : 'Live Mode'}
            </button>
          )}
          <button onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex w-full items-center justify-center gap-2 px-2.5 py-1.5 rounded-md text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors">
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>}
          </button>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Header */}
        <header className="h-14 border-b border-border flex items-center justify-between px-4 shrink-0 bg-card/50 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden text-muted-foreground hover:text-foreground">
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className={cn("text-[10px] font-mono px-1.5 py-0.5 rounded-sm uppercase tracking-wider",
                mode === 'demo' ? "bg-warning/10 text-warning" : "bg-success/10 text-success"
              )}>
                {mode}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link to="/app/generate">
              <Button size="sm" className="gap-1.5 text-xs">
                <Sparkles className="w-3.5 h-3.5" />
                Generate
              </Button>
            </Link>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

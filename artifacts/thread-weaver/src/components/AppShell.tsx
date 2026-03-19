import { useState } from 'react';
import { Link, useLocation, Outlet, NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  LayoutDashboard, Sparkles, History, Sliders, Star, Plug, Settings,
  ChevronLeft, ChevronRight, Zap, Menu, X
} from 'lucide-react';
import { useAppStore } from '@/stores/app-store';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const NAV_ITEMS = [
  { to: '/app', icon: LayoutDashboard, label: 'Dashboard', end: true },
  { to: '/app/generate', icon: Sparkles, label: 'Generate' },
  { to: '/app/history', icon: History, label: 'History' },
  { to: '/app/presets', icon: Sliders, label: 'Presets' },
  { to: '/app/watchlist', icon: Star, label: 'Watchlist' },
  { to: '/app/integrations', icon: Plug, label: 'Integrations' },
  { to: '/app/settings', icon: Settings, label: 'Settings' },
];

function NavItem({ item, collapsed, onClick }: { item: typeof NAV_ITEMS[0]; collapsed: boolean; onClick?: () => void }) {
  return (
    <Tooltip delayDuration={0} disableHoverableContent>
      <TooltipTrigger asChild>
        <NavLink
          to={item.to}
          end={item.end}
          onClick={onClick}
          className={({ isActive }) => cn(
            'flex items-center gap-3 px-2.5 py-2 rounded-lg text-sm transition-all duration-150 relative group focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none',
            isActive
              ? 'bg-primary/10 text-primary font-medium'
              : 'text-muted-foreground hover:text-foreground hover:bg-muted',
            collapsed && 'justify-center px-2'
          )}
        >
          <item.icon className="w-4 h-4 shrink-0" />
          {!collapsed && <span className="truncate">{item.label}</span>}
        </NavLink>
      </TooltipTrigger>
      {collapsed && (
        <TooltipContent side="right" sideOffset={8}>
          {item.label}
        </TooltipContent>
      )}
    </Tooltip>
  );
}

export default function AppShell() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const mode = useAppStore(s => s.mode);
  const setMode = useAppStore(s => s.setMode);

  const currentPage = NAV_ITEMS.find(i => i.end ? location.pathname === i.to : location.pathname.startsWith(i.to))?.label || 'ThreadGen';

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="fixed inset-0 z-40 bg-background/80 backdrop-blur-sm lg:hidden"
            onClick={() => setMobileOpen(false)}
          />
        )}
      </AnimatePresence>

      <aside className={cn(
        'fixed lg:relative z-50 flex flex-col h-full border-r border-border bg-card transition-all duration-200',
        collapsed ? 'w-[56px]' : 'w-[220px]',
        mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      )}>
        <div className={cn(
          'flex items-center h-14 border-b border-border shrink-0 transition-all duration-200',
          collapsed ? 'px-2 justify-center' : 'px-3 gap-2.5'
        )}>
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center shrink-0 glow-primary">
            <Zap className="w-4 h-4 text-primary-foreground" />
          </div>
          {!collapsed && (
            <div className="min-w-0">
              <span className="font-semibold text-sm tracking-tight">ThreadGen</span>
              <p className="text-[9px] text-muted-foreground leading-none mt-0.5">Web3 Intelligence</p>
            </div>
          )}
          {!collapsed && (
            <button onClick={() => setMobileOpen(false)} className="lg:hidden ml-auto text-muted-foreground hover:text-foreground">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto scrollbar-thin">
          {NAV_ITEMS.map(item => (
            <NavItem key={item.to} item={item} collapsed={collapsed} onClick={() => setMobileOpen(false)} />
          ))}
        </nav>

        <div className="border-t border-border p-2 space-y-1 shrink-0">
          {!collapsed && (
            <button
              onClick={() => setMode(mode === 'demo' ? 'live' : 'demo')}
              className={cn(
                'w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium transition-all duration-150 border',
                mode === 'demo'
                  ? 'bg-warning/10 text-warning border-warning/20 hover:bg-warning/15'
                  : 'bg-success/10 text-success border-success/20 hover:bg-success/15'
              )}
            >
              <span className={cn('w-1.5 h-1.5 rounded-full animate-pulse', mode === 'demo' ? 'bg-warning' : 'bg-success')} />
              {mode === 'demo' ? 'Demo Mode' : 'Live Mode'}
              <span className="ml-auto text-[9px] opacity-60">click to toggle</span>
            </button>
          )}
          {collapsed && (
            <Tooltip delayDuration={0}>
              <TooltipTrigger asChild>
                <button
                  onClick={() => setMode(mode === 'demo' ? 'live' : 'demo')}
                  className="w-full flex items-center justify-center py-2 rounded-lg"
                >
                  <span className={cn('w-2 h-2 rounded-full animate-pulse', mode === 'demo' ? 'bg-warning' : 'bg-success')} />
                </button>
              </TooltipTrigger>
              <TooltipContent side="right">{mode === 'demo' ? 'Demo Mode (click for Live)' : 'Live Mode (click for Demo)'}</TooltipContent>
            </Tooltip>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex w-full items-center justify-center gap-2 px-2.5 py-1.5 rounded-lg text-xs text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <><ChevronLeft className="w-4 h-4" /><span>Collapse</span></>}
          </button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <header className="h-14 border-b border-border flex items-center justify-between px-4 shrink-0 bg-card/50 backdrop-blur-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden text-muted-foreground hover:text-foreground transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none rounded"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium hidden sm:block">{currentPage}</span>
              <span className={cn(
                'text-[10px] font-mono px-1.5 py-0.5 rounded uppercase tracking-wider border',
                mode === 'demo'
                  ? 'bg-warning/10 text-warning border-warning/20'
                  : 'bg-success/10 text-success border-success/20'
              )}>
                {mode}
              </span>
            </div>
          </div>
          <Link to="/app/generate">
            <Button size="sm" className="gap-1.5 text-xs">
              <Sparkles className="w-3.5 h-3.5" />
              Generate
            </Button>
          </Link>
        </header>

        <main className="flex-1 overflow-y-auto scrollbar-thin">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BarChart3,
  Calculator,
  ChevronLeft,
  ChevronRight,
  Cpu,
  Home,
  Menu,
  Sparkles,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TokenWiseLogo } from './TokenWiseLogo';

interface NavItem {
  to: string;
  label: string;
  icon: React.ReactNode;
}

const WORKSPACE_LINKS: NavItem[] = [
  { to: '/calculator', label: 'Workload Calculator', icon: <Calculator className="w-4 h-4" /> },
  { to: '/intake', label: 'AI Workload Intake', icon: <Sparkles className="w-4 h-4" /> },
  { to: '/dashboard', label: 'Optimization Results', icon: <BarChart3 className="w-4 h-4" /> },
  { to: '/models', label: 'Model Comparison', icon: <Cpu className="w-4 h-4" /> },
];

export const AppSidebar: React.FC<{
  children: React.ReactNode;
  pageTitle?: string;
  headerActions?: React.ReactNode;
}> = ({ children, pageTitle, headerActions }) => {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="min-h-screen tw-mesh-bg flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col shrink-0 border-r border-white/8 bg-[#0D1428]/85 backdrop-blur-xl transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[256px]'
        }`}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-white/8">
          <Link to="/" className="overflow-hidden">
            <TokenWiseLogo size={28} showWordmark={!collapsed} />
          </Link>
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="h-8 w-8 inline-flex items-center justify-center rounded-lg text-[#71809D] hover:text-[#F4F7FF] hover:bg-white/5 cursor-pointer"
          >
            {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
          </button>
        </div>

        <nav aria-label="Workspace navigation" className="flex-1 p-3 space-y-1.5">
          {WORKSPACE_LINKS.map((item) => {
            const active = location.pathname === item.to;
            return (
              <Link
                key={item.to}
                to={item.to}
                title={collapsed ? item.label : undefined}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-sm font-medium transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-gradient-to-r from-[#8057FF]/22 to-[#21C8E8]/14 text-[#F4F7FF] border border-[#8057FF]/35'
                    : 'text-[#A7B4CC] hover:text-[#F4F7FF] hover:bg-white/5 border border-transparent'
                }`}
              >
                <span className={active ? 'text-[#21C8E8]' : 'text-[#71809D]'}>{item.icon}</span>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        <div className="p-3 border-t border-white/8">
          <Link
            to="/"
            className="flex items-center gap-3 px-3 py-2.5 rounded-[12px] text-xs font-medium text-[#71809D] hover:text-[#F4F7FF] hover:bg-white/5 whitespace-nowrap"
          >
            <Home className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Back to Overview</span>}
          </Link>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Workspace Header */}
        <header className="sticky top-0 z-30 h-16 border-b border-white/8 bg-[#080D1B]/80 backdrop-blur-xl px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileDrawerOpen(true)}
              aria-label="Open workspace navigation"
              className="lg:hidden h-10 w-10 inline-flex items-center justify-center rounded-[10px] border border-white/10 bg-[#111B35] text-[#F4F7FF] cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <Link to="/" className="lg:hidden shrink-0">
              <TokenWiseLogo size={26} showWordmark={false} />
            </Link>
            {pageTitle && (
              <h1 className="font-display text-base sm:text-lg font-semibold text-[#F4F7FF] truncate">
                {pageTitle}
              </h1>
            )}
          </div>

          <div className="flex items-center gap-2.5 shrink-0">{headerActions}</div>
        </header>

        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 sm:py-8 max-w-[1360px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Mobile Navigation Drawer */}
      <AnimatePresence>
        {mobileDrawerOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileDrawerOpen(false)}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              className="relative z-10 w-72 max-w-[85vw] h-full bg-[#0D1428] border-r border-white/10 flex flex-col"
            >
              <div className="h-16 px-4 flex items-center justify-between border-b border-white/8">
                <TokenWiseLogo size={28} />
                <button
                  type="button"
                  onClick={() => setMobileDrawerOpen(false)}
                  aria-label="Close drawer"
                  className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-[#A7B4CC] hover:text-[#F4F7FF] hover:bg-white/5 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <nav className="flex-1 p-3 space-y-1.5">
                {WORKSPACE_LINKS.map((item) => {
                  const active = location.pathname === item.to;
                  return (
                    <Link
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileDrawerOpen(false)}
                      className={`flex items-center gap-3 px-3.5 py-3 rounded-[12px] text-sm font-medium ${
                        active
                          ? 'bg-gradient-to-r from-[#8057FF]/22 to-[#21C8E8]/14 text-[#F4F7FF] border border-[#8057FF]/35'
                          : 'text-[#A7B4CC] hover:text-[#F4F7FF] hover:bg-white/5'
                      }`}
                    >
                      <span className={active ? 'text-[#21C8E8]' : 'text-[#71809D]'}>{item.icon}</span>
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
              <div className="p-3 border-t border-white/8">
                <Link
                  to="/"
                  onClick={() => setMobileDrawerOpen(false)}
                  className="flex items-center gap-3 px-3.5 py-2.5 rounded-[12px] text-sm text-[#A7B4CC] hover:text-[#F4F7FF]"
                >
                  <Home className="w-4 h-4" />
                  <span>Back to Overview</span>
                </Link>
              </div>
            </motion.aside>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

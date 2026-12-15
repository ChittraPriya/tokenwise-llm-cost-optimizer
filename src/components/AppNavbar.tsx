import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ArrowRight } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { TokenWiseLogo } from './TokenWiseLogo';
import { GradientButton } from './GradientButton';

interface AppNavbarProps {
  mode?: 'landing' | 'public';
}

export const AppNavbar: React.FC<AppNavbarProps> = ({ mode = 'landing' }) => {
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  const handleAnchor = (hash: string) => {
    setMobileOpen(false);
    if (location.pathname !== '/') {
      navigate(`/${hash}`);
      return;
    }
    const id = hash.replace('#', '');
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-white/8 bg-[#080D1B]/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark */}
        <Link to="/" className="whitespace-nowrap shrink-0 focus-visible:rounded-lg">
          <TokenWiseLogo size={30} />
        </Link>

        {/* Zone 2: Concise single-line navigation links */}
        {mode === 'landing' ? (
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A7B4CC]"
          >
            <button
              type="button"
              onClick={() => handleAnchor('#product')}
              className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Product
            </button>
            <button
              type="button"
              onClick={() => handleAnchor('#how-it-works')}
              className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              How it works
            </button>
            <Link
              to="/models"
              className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap shrink-0"
            >
              Models
            </Link>
            <button
              type="button"
              onClick={() => handleAnchor('#faq')}
              className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              FAQ
            </button>
          </nav>
        ) : (
          <nav
            aria-label="Public navigation"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-[#A7B4CC]"
          >
            <Link to="/" className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap shrink-0">
              Overview
            </Link>
            <Link
              to="/calculator"
              className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap shrink-0"
            >
              Calculator
            </Link>
            <Link
              to="/intake"
              className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap shrink-0"
            >
              AI Intake
            </Link>
            <Link
              to="/models"
              className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap shrink-0"
            >
              Models
            </Link>
          </nav>
        )}

        {/* Zone 3: 1 primary action + mobile menu trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <GradientButton
            size="sm"
            onClick={() => navigate('/calculator')}
            className="hidden sm:inline-flex"
          >
            Get started
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </GradientButton>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex h-10 w-10 items-center justify-center rounded-[10px] border border-white/10 bg-[#111B35] text-[#F4F7FF] hover:border-white/25 cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18 }}
            className="md:hidden border-t border-white/8 bg-[#0D1428]/95 backdrop-blur-xl px-4 py-4 space-y-2"
          >
            <button
              type="button"
              onClick={() => handleAnchor('#product')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#A7B4CC] hover:text-[#F4F7FF] hover:bg-white/5"
            >
              Product
            </button>
            <button
              type="button"
              onClick={() => handleAnchor('#how-it-works')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#A7B4CC] hover:text-[#F4F7FF] hover:bg-white/5"
            >
              How it works
            </button>
            <Link
              to="/models"
              onClick={() => setMobileOpen(false)}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#A7B4CC] hover:text-[#F4F7FF] hover:bg-white/5"
            >
              Models
            </Link>
            <button
              type="button"
              onClick={() => handleAnchor('#faq')}
              className="block w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium text-[#A7B4CC] hover:text-[#F4F7FF] hover:bg-white/5"
            >
              FAQ
            </button>
            <div className="pt-2">
              <GradientButton
                size="md"
                className="w-full"
                onClick={() => {
                  setMobileOpen(false);
                  navigate('/calculator');
                }}
              >
                Get started
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </GradientButton>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
};

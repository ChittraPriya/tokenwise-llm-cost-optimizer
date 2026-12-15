import React from 'react';
import { Link } from 'react-router-dom';
import { TokenWiseLogo } from './TokenWiseLogo';

export const Footer: React.FC = () => {
  return (
    <footer className="border-t border-white/8 bg-[#080D1B] py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div className="space-y-2.5">
          <TokenWiseLogo size={26} />
          <p className="text-sm text-[#71809D] max-w-md">
            Your AI Spend. Optimized by Intelligence. Transparent LLM cost modeling across frontier
            and efficient inference providers.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-[#A7B4CC]">
          <Link to="/calculator" className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap">
            Workload Calculator
          </Link>
          <Link to="/intake" className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap">
            AI Intake
          </Link>
          <Link to="/dashboard" className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap">
            Results Dashboard
          </Link>
          <Link to="/models" className="hover:text-[#F4F7FF] transition-colors whitespace-nowrap">
            Model Pricing
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-7xl mt-8 pt-6 border-t border-white/6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-[#71809D]">
        <p>© {new Date().getFullYear()} TokenWise. All pricing rates reflect public provider list pricing.</p>
        <p>Public reports omit personal email addresses and company identifiers.</p>
      </div>
    </footer>
  );
};

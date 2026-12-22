'use client';

import { useState } from 'react';
import { Menu, X } from 'lucide-react';

interface TopBarProps {
  onStartQuickChallenge: () => void;
}

const NAV_LINKS = [
  { href: '#modes', label: '挑战模式' },
  { href: '#atlas', label: '知识图鉴' },
  { href: '#lab', label: '实验工坊' },
  { href: '#records', label: '错题徽章' },
];

export default function TopBar({ onStartQuickChallenge }: TopBarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-paper/92 backdrop-blur-md border-b border-rule">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <a
          href="#top"
          className="font-atlas text-lg sm:text-xl font-bold tracking-tight text-forest whitespace-nowrap shrink-0"
        >
          植物防线数学图鉴
        </a>

        <nav
          aria-label="主导航"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-forest-soft"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="hover:text-pea transition-colors whitespace-nowrap shrink-0 py-1 border-b-2 border-transparent hover:border-pea/50"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onStartQuickChallenge}
            className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-pea text-white text-sm font-semibold hover:bg-pea-deep active:scale-[0.98] transition-all whitespace-nowrap shrink-0 shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pea"
          >
            开始防线战
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? '关闭菜单' : '打开菜单'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-rule text-forest hover:bg-paper-deep transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-rule bg-paper px-5 py-3 flex flex-col gap-1">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setMobileOpen(false)}
              className="py-2.5 text-sm font-medium text-forest hover:text-pea border-b border-rule/50 last:border-b-0"
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setMobileOpen(false);
              onStartQuickChallenge();
            }}
            className="mt-2 w-full py-2.5 rounded-lg bg-pea text-white text-sm font-semibold hover:bg-pea-deep transition-colors"
          >
            开始防线战
          </button>
        </div>
      )}
    </header>
  );
}

import { useState } from 'react';
import { Moon, Sun, LogOut, ChevronDown, Menu } from 'lucide-react';
import { useAuth } from '@/store/AuthContext';
import { useTheme } from '@/store/ThemeContext';
import { Avatar } from '@/components/ui/Avatar';

export function Navbar({ onMenuClick }: { onMenuClick?: () => void }) {
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="flex h-14 flex-shrink-0 items-center justify-between border-b border-border bg-surface px-4 dark:border-border-dark dark:bg-surface-dark md:px-6">
      <button
        onClick={onMenuClick}
        aria-label="Open navigation"
        className="rounded-lg p-2 text-ink-dim hover:bg-canvas dark:text-ink-dim-dark dark:hover:bg-white/5 md:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <div className="hidden md:block" />
      <div className="flex items-center gap-3">
        <button
          onClick={toggleTheme}
          aria-label="Toggle dark mode"
          className="rounded-lg p-2 text-ink-dim hover:bg-canvas dark:text-ink-dim-dark dark:hover:bg-white/5"
        >
          {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
        </button>

        <div className="relative">
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex items-center gap-2 rounded-lg px-2 py-1.5 hover:bg-canvas dark:hover:bg-white/5"
          >
            <Avatar name={user?.name || '?'} size="sm" />
            <span className="hidden text-sm font-medium text-ink dark:text-ink-dark sm:inline">
              {user?.name}
            </span>
            <ChevronDown className="h-3.5 w-3.5 text-ink-dim dark:text-ink-dim-dark" />
          </button>

          {menuOpen && (
            <div
              className="absolute right-0 top-full z-20 mt-1.5 w-48 rounded-xl border border-border bg-surface p-1.5 shadow-popover dark:border-border-dark dark:bg-surface-dark"
              onMouseLeave={() => setMenuOpen(false)}
            >
              <div className="px-2.5 py-1.5">
                <p className="truncate text-sm font-medium text-ink dark:text-ink-dark">{user?.name}</p>
                <p className="truncate text-xs text-ink-dim dark:text-ink-dim-dark">{user?.email}</p>
              </div>
              <div className="my-1 h-px bg-border dark:bg-border-dark" />
              <button
                onClick={logout}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-sm text-danger-500 hover:bg-danger-100/50"
              >
                <LogOut className="h-3.5 w-3.5" />
                Log out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Moon, Sun } from "lucide-react";
import { useTheme } from "@/lib/theme-provider";
import { useLanguage } from "@/lib/language-provider";
import { cn } from "@/lib/utils";
import { useSidebar } from "./sidebar-context";

export function Header() {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, isRTL } = useLanguage();
  const { mobileOpen, closeMobileMenu, openMobileMenu } = useSidebar();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-xl">
      <div className={cn("flex h-14 items-center justify-between gap-2 px-4 sm:px-6", isRTL ? "flex-row-reverse" : "flex-row")}>
        <button
          type="button"
          onClick={mobileOpen ? closeMobileMenu : openMobileMenu}
          className="flex h-11 w-11 items-center justify-center rounded-2xl border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--muted)] lg:hidden"
          aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={mobileOpen}
        >
          <AnimatePresence mode="wait" initial={false}>
            {mobileOpen ? (
              <motion.span
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-center justify-center"
              >
                <X className="h-5 w-5" />
              </motion.span>
            ) : (
              <motion.span
                key="menu"
                initial={{ rotate: 90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: -90, opacity: 0 }}
                transition={{ duration: 0.18 }}
                className="flex items-center justify-center"
              >
                <Menu className="h-5 w-5" />
              </motion.span>
            )}
          </AnimatePresence>
        </button>

        <div className={cn("flex items-center gap-2", isRTL ? "flex-row-reverse" : "flex-row")}>
          <div className={cn("flex items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--muted)]/70 p-1 shadow-sm", isRTL ? "flex-row-reverse" : "flex-row")}>
            <button
              onClick={() => setLanguage("en")}
              className={cn(
                "rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all duration-200",
                language === "en"
                  ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
              aria-label="Switch to English"
            >
              English
            </button>
            <button
              onClick={() => setLanguage("ar")}
              className={cn(
                "rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all duration-200",
                language === "ar"
                  ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
              aria-label="التبديل إلى العربية"
            >
              العربية
            </button>
          </div>

          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--muted)]"
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>
        </div>
      </div>
    </header>
  );
}


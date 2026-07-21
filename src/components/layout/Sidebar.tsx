"use client";

import { useCallback, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  BookOpen,
  Map,
  GraduationCap,
  CalendarCheck,
  BarChart3,
  Bot,
  Settings,
  ChevronLeft,
  ChevronRight,
  X,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-provider";

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  mobileOpen: boolean;
  onMobileClose: () => void;
}

const navItems = [
  { href: "/", labelKey: "nav.dashboard", icon: LayoutDashboard },
  { href: "/courses", labelKey: "nav.courses", icon: BookOpen },
  { href: "/roadmap", labelKey: "nav.roadmap", icon: Map },
  { href: "/transcript", labelKey: "nav.transcript", icon: GraduationCap },
  { href: "/graduation", labelKey: "nav.graduation", icon: CalendarCheck },
  { href: "/analytics", labelKey: "nav.analytics", icon: BarChart3 },
  { href: "/ai-advisor", labelKey: "nav.ai-advisor", icon: Bot },
  { href: "/settings", labelKey: "nav.settings", icon: Settings },
];

export function Sidebar({ collapsed, onToggle, mobileOpen, onMobileClose }: SidebarProps) {
  const pathname = usePathname();
  const { t, isRTL } = useLanguage();

  useEffect(() => {
    if (!mobileOpen) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onMobileClose();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onMobileClose]);

  const isActive = useCallback(
    (href: string) => {
      if (href === "/") return pathname === "/";
      return pathname.startsWith(href);
    },
    [pathname]
  );

  const sidebarContent = (
    <div className="flex h-full flex-col">
      {/* Logo */}
      <div className={cn(
        "flex h-16 items-center border-b border-[var(--sidebar-border)] bg-[var(--sidebar)]/95",
        collapsed ? "justify-center px-0" : "px-4"
      )}>
        <div className={cn("flex items-center gap-3", isRTL ? "flex-row-reverse" : "flex-row")}>
          <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--primary)] shadow-sm">
            <GraduationCap className="h-4.5 w-4.5 text-[var(--primary-foreground)]" />
          </div>
          {!collapsed && (
            <div className={cn("min-w-0", isRTL ? "text-right" : "text-left")}>
              <span className="text-sm font-semibold tracking-tight text-[var(--sidebar-foreground)]">
                AOU Planner
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto p-2.5">
        <div className="space-y-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => {
                  if (mobileOpen) onMobileClose();
                }}
                className={cn(
                  "group relative flex items-center rounded-2xl text-sm font-medium transition-all duration-300 ease-out focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--primary)]/20",
                  collapsed ? "justify-center p-2.5" : "px-3 py-2.5",
                  isRTL ? "flex-row-reverse" : "flex-row",
                  active
                    ? "bg-[var(--primary-muted)] text-[var(--primary)] shadow-[inset_0_0_0_1px_rgba(0,113,227,0.12)]"
                    : "text-[var(--sidebar-muted-foreground)] hover:bg-[var(--sidebar-muted)] hover:text-[var(--sidebar-foreground)] hover:shadow-sm"
                )}
                title={!collapsed ? undefined : t(item.labelKey)}
                aria-current={active ? "page" : undefined}
              >
                <Icon className={cn("h-4.5 w-4.5 shrink-0 transition-transform duration-200 group-hover:scale-105", active ? "text-[var(--primary)]" : "")} />
                {!collapsed && (
                  <span className={cn("truncate", isRTL ? "mr-3 text-right" : "ml-3 text-left")}>{t(item.labelKey)}</span>
                )}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Collapse Button (desktop only) */}
      <button
        onClick={onToggle}
        className={cn(
          "hidden h-12 items-center border-t border-[var(--sidebar-border)] bg-[var(--sidebar)]/80 text-[var(--sidebar-muted-foreground)] transition-all duration-200 hover:bg-[var(--sidebar-muted)] hover:text-[var(--sidebar-foreground)] lg:flex",
          collapsed ? "justify-center" : "justify-between px-4"
        )}
      >
        {isRTL ? <ChevronRight className="h-4 w-4" /> : <ChevronLeft className="h-4 w-4" />}
        {!collapsed && (
          <span className="text-xs font-medium">{isRTL ? "طي" : "Collapse"}</span>
        )}
      </button>
    </div>
  );

  return (
    <>
      {/* Desktop Sidebar */}
      <aside
        className={cn(
          "fixed top-0 bottom-0 z-30 hidden flex-col border-[var(--sidebar-border)] bg-[var(--sidebar)] shadow-[0_24px_60px_-24px_rgba(15,23,42,0.28)] backdrop-blur-xl transition-all duration-300 ease-in-out lg:flex",
          collapsed ? "w-[var(--sidebar-collapsed-width)]" : "w-[var(--sidebar-width)]",
          isRTL ? "right-0 border-l" : "left-0 border-r"
        )}
      >
        {sidebarContent}
      </aside>

      {/* Mobile Overlay */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm lg:hidden"
            onClick={onMobileClose}
          />
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <motion.div
        initial={false}
        animate={{ x: mobileOpen ? 0 : isRTL ? "100%" : "-100%" }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={cn(
          "fixed top-0 bottom-0 z-50 w-[86vw] max-w-[320px] border-[var(--sidebar-border)] bg-[var(--sidebar)] shadow-[0_24px_60px_-24px_rgba(15,23,42,0.32)] backdrop-blur-xl lg:hidden",
          isRTL ? "right-0 border-l" : "left-0 border-r"
        )}
      >
        <div className="flex h-full flex-col">
          {/* Mobile Header */}
          <div className={cn(
            "flex h-16 items-center justify-between border-b border-[var(--sidebar-border)] px-4",
            isRTL ? "flex-row-reverse" : "flex-row"
          )}>
            <div className={cn("flex items-center gap-3", isRTL ? "flex-row-reverse" : "flex-row")}>
              <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-[var(--primary)] shadow-sm">
                <GraduationCap className="h-4.5 w-4.5 text-[var(--primary-foreground)]" />
              </div>
              <span className="text-sm font-semibold tracking-tight text-[var(--sidebar-foreground)]">
                AOU Planner
              </span>
            </div>
            <button
              onClick={onMobileClose}
              className="flex h-10 w-10 items-center justify-center rounded-2xl text-[var(--sidebar-muted-foreground)] transition-colors hover:bg-[var(--sidebar-muted)] hover:text-[var(--sidebar-foreground)]"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {/* Mobile Nav */}
          <nav className="flex-1 overflow-y-auto p-3">
            <div className="space-y-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = isActive(item.href);
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onMobileClose}
                    className={cn(
                      "flex items-center rounded-2xl px-3 py-2.75 text-sm font-medium transition-all duration-200",
                      isRTL ? "flex-row-reverse" : "flex-row",
                      active
                        ? "bg-[var(--primary-muted)] text-[var(--primary)]"
                        : "text-[var(--sidebar-muted-foreground)] hover:bg-[var(--sidebar-muted)] hover:text-[var(--sidebar-foreground)]"
                    )}
                  >
                    <Icon className={cn("h-4.5 w-4.5 shrink-0", active ? "text-[var(--primary)]" : "", isRTL ? "ml-3" : "mr-3")} />
                    <span className={cn("truncate", isRTL ? "text-right" : "text-left")}>{t(item.labelKey)}</span>
                  </Link>
                );
              })}
            </div>
          </nav>
        </div>
      </motion.div>
    </>
  );
}


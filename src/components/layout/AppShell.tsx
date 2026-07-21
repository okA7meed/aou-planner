"use client";

import { useState, useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { cn } from "@/lib/utils";
import { useLanguage } from "@/lib/language-provider";
import { SidebarProvider, useSidebar } from "./sidebar-context";

interface AppShellProps {
  children: ReactNode;
}

function AppShellContent({ children }: AppShellProps) {
  const [collapsed, setCollapsed] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();
  const { isRTL } = useLanguage();
  const { mobileOpen, closeMobileMenu } = useSidebar();

  useEffect(() => {
    setMounted(true);
    const stored = localStorage.getItem("aou-sidebar-collapsed");
    if (stored === "true") {
      setCollapsed(true);
    }
  }, []);

  useEffect(() => {
    closeMobileMenu();
  }, [closeMobileMenu, pathname]);

  useEffect(() => {
    if (mobileOpen) {
      document.body.style.overflow = "hidden";
      document.documentElement.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    }

    return () => {
      document.body.style.overflow = "";
      document.documentElement.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleToggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem("aou-sidebar-collapsed", String(next));
  };

  if (!mounted) {
    return (
      <div className="min-h-screen bg-[var(--background)]">
        <main className="min-h-screen transition-all duration-300">{children}</main>
      </div>
    );
  }

  return (
    <div className="min-h-screen overflow-x-hidden bg-[var(--background)]">
      <Sidebar
        collapsed={collapsed}
        onToggle={handleToggle}
        mobileOpen={mobileOpen}
        onMobileClose={closeMobileMenu}
      />

      <main
        className={cn(
          "min-h-screen overflow-x-hidden transition-all duration-300",
          isRTL
            ? collapsed
              ? "lg:pr-[var(--sidebar-collapsed-width)]"
              : "lg:pr-[var(--sidebar-width)]"
            : collapsed
              ? "lg:pl-[var(--sidebar-collapsed-width)]"
              : "lg:pl-[var(--sidebar-width)]"
        )}
      >
        <Header />
        <div className="flex-1">{children}</div>
      </main>
    </div>
  );
}

export function AppShell({ children }: AppShellProps) {
  return (
    <SidebarProvider>
      <AppShellContent>{children}</AppShellContent>
    </SidebarProvider>
  );
}


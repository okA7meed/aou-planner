"use client";

import { Moon, Sun, RotateCcw, FileDown, FileUp, Languages, Menu, Home } from "lucide-react";
import { useTheme } from "@/lib/theme-provider";
import { useLanguage } from "@/lib/language-provider";
import { toast } from "sonner";
import { useRef } from "react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { Course } from "@/types/course";
import { cn } from "@/lib/utils";
import { useSidebar } from "./sidebar-context";

interface HeaderProps {
  onReset: () => void;
  onImport: (data: Course[]) => void;
  onExport: () => Course[];
  title?: string;
  onMenuClick?: () => void;
}

export function Header({ onReset, onImport, onExport, title, onMenuClick }: HeaderProps) {
  const { theme, toggleTheme } = useTheme();
  const { t, language, setLanguage, isRTL } = useLanguage();
  const { toggleMobileMenu } = useSidebar();
  const pathname = usePathname();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const pageTitle = title ?? (() => {
    const pathMap: Record<string, string> = {
      "/": t("nav.dashboard"),
      "/courses": t("nav.courses"),
      "/roadmap": t("nav.roadmap"),
      "/transcript": t("nav.transcript"),
      "/graduation": t("nav.graduation"),
      "/analytics": t("nav.analytics"),
      "/ai-advisor": t("nav.ai-advisor"),
      "/settings": t("nav.settings"),
    };

    return pathMap[pathname] ?? t("nav.dashboard");
  })();

  const breadcrumbs = pathname !== "/" ? [t("nav.dashboard"), pageTitle] : null;

  const handleExport = () => {
    const data = onExport();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "aou-study-plan.json";
    a.click();
    URL.revokeObjectURL(url);
    toast.success(t("common.export") + " ✓");
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (Array.isArray(data) && data.every((item: any) => item.code && item.name)) {
          onImport(data);
          toast.success("Study plan imported successfully");
        } else {
          toast.error("Invalid file format");
        }
      } catch {
        toast.error("Invalid JSON file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleReset = () => {
    if (window.confirm("Are you sure you want to reset all data? This action cannot be undone.")) {
      onReset();
      toast.success("Data has been reset to default");
    }
  };

  const toggleLanguage = () => {
    setLanguage(language === "en" ? "ar" : "en");
    toast.success(language === "en" ? "تم التبديل إلى العربية" : "Switched to English");
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-[var(--border)] bg-[var(--card)]/90 backdrop-blur-xl">
      <div className={cn("flex h-14 items-center justify-between gap-3 px-4 sm:px-6", isRTL ? "flex-row-reverse" : "flex-row")}>
        <div className={cn("flex min-w-0 items-center gap-3", isRTL ? "flex-row-reverse" : "flex-row")}>
          <button
            onClick={onMenuClick ?? toggleMobileMenu}
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-[var(--border)] bg-[var(--card)] text-[var(--muted-foreground)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--muted)] hover:text-[var(--foreground)] lg:hidden"
            aria-label={language === "en" ? "Open menu" : "فتح القائمة"}
          >
            <Menu className="h-4 w-4" />
          </button>

          <div className="min-w-0">
            {breadcrumbs && (
              <div className={cn("mb-0.5 flex items-center gap-1 text-[11px] font-medium text-[var(--muted-foreground)]", isRTL ? "flex-row-reverse" : "flex-row")}>
                <Link href="/" className="flex items-center gap-1 transition-colors hover:text-[var(--foreground)]">
                  <Home className="h-3.5 w-3.5" />
                  <span>{t("nav.dashboard")}</span>
                </Link>
                <span>/</span>
                <span className="truncate text-[var(--foreground)]">{pageTitle}</span>
              </div>
            )}

            <div className="truncate text-sm font-semibold tracking-tight text-[var(--foreground)]">
              {pageTitle}
            </div>
          </div>
        </div>

        <div className={cn("flex items-center gap-2", isRTL ? "flex-row-reverse" : "flex-row")}>
          <div className="hidden items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--muted)]/70 p-1 shadow-sm md:flex">
            <button
              onClick={() => setLanguage("en")}
              className={cn(
                "rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all duration-200",
                language === "en"
                  ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              EN
            </button>
            <button
              onClick={() => setLanguage("ar")}
              className={cn(
                "rounded-full px-3 py-1.5 text-[11px] font-semibold transition-all duration-200",
                language === "ar"
                  ? "bg-[var(--card)] text-[var(--foreground)] shadow-sm"
                  : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
              )}
            >
              AR
            </button>
          </div>

          <button
            onClick={toggleLanguage}
            className="flex h-9 items-center gap-2 rounded-full border border-[var(--border)] bg-[var(--card)] px-3 text-[11px] font-semibold text-[var(--foreground)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--muted)] md:hidden"
          >
            <Languages className="h-3.5 w-3.5" />
            {language === "en" ? "AR" : "EN"}
          </button>

          <button
            onClick={toggleTheme}
            className="flex h-9 w-9 items-center justify-center rounded-full border border-[var(--border)] bg-[var(--card)] text-[var(--foreground)] shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:bg-[var(--muted)]"
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          >
            {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          <div className="hidden items-center gap-1 rounded-full border border-[var(--border)] bg-[var(--card)] p-1 shadow-sm lg:flex">
            <input ref={fileInputRef} type="file" accept=".json" onChange={handleImportFile} className="hidden" />
            <button
              onClick={handleImportClick}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
              aria-label={language === "en" ? "Import data" : "استيراد البيانات"}
            >
              <FileUp className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleExport}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
              aria-label={language === "en" ? "Export data" : "تصدير البيانات"}
            >
              <FileDown className="h-3.5 w-3.5" />
            </button>
            <button
              onClick={handleReset}
              className="flex h-8 w-8 items-center justify-center rounded-full text-[var(--muted-foreground)] transition-colors hover:bg-[var(--muted)] hover:text-[var(--foreground)]"
              aria-label={language === "en" ? "Reset data" : "إعادة تعيين البيانات"}
            >
              <RotateCcw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}


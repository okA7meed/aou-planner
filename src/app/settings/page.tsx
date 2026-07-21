"use client";

import { Settings, Sun, Moon, Globe, Award, BookOpen } from "lucide-react";
import { useTheme } from "@/lib/theme-provider";
import { useLanguage } from "@/lib/language-provider";
import { Header } from "@/components/layout/Header";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useCourseStore } from "@/store/useCourseStore";
import { toast } from "sonner";

export default function SettingsPage() {
  const { theme, toggleTheme } = useTheme();
  const { t, language, setLanguage, isRTL } = useLanguage();
  const { resetCourses } = useCourseStore();

  const handleReset = () => {
    if (window.confirm(t("settings.reset.confirm"))) {
      resetCourses();
      toast.success(t("settings.reset.success"));
    }
  };

  return (
    <div className="min-h-screen bg-[var(--background)]">
      <Header onReset={() => {}} onImport={() => {}} onExport={() => []} />

      <main className="mx-auto max-w-3xl px-4 sm:px-6 py-6 space-y-6">
        <div className="flex items-center gap-2 mb-6">
          <Settings className="h-5 w-5 text-[var(--primary)]" />
          <h1 className="text-xl font-semibold text-[var(--foreground)]">{t("settings.title")}</h1>
        </div>

        {/* Appearance */}
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.appearance.title")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                {theme === "light" ? (
                  <Sun className="h-5 w-5 text-[var(--warning)]" />
                ) : (
                  <Moon className="h-5 w-5 text-[var(--info)]" />
                )}
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)]">{t("settings.theme.label")}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {theme === "light" ? t("settings.theme.light") : t("settings.theme.dark")}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={toggleTheme}
                className="text-xs"
              >
                {theme === "light" ? t("settings.switch.dark") : t("settings.switch.light")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Language */}
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.language.title")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <Globe className="h-5 w-5 text-[var(--primary)]" />
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)]">{t("settings.interface.language")}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {language === "en" ? "English" : "العربية"}
                  </p>
                </div>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setLanguage(language === "en" ? "ar" : "en");
                  toast.success(language === "en" ? t("settings.switched.ar") : t("settings.switched.en"));
                }}
                className="text-xs"
              >
                {language === "en" ? t("settings.switch.ar") : t("settings.switch.en")}
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Academic */}
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.academic.title")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <Award className="h-5 w-5 text-[var(--primary)]" />
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)]">{t("settings.study.plan.label")}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">
                    {t("settings.study.plan.desc")}
                  </p>
                </div>
              </div>
            </div>
            <div className="flex items-center justify-between py-2">
              <div className="flex items-center gap-3">
                <BookOpen className="h-5 w-5 text-[var(--primary)]" />
                <div>
                  <p className="text-sm font-medium text-[var(--foreground)]">{t("settings.total.courses")}</p>
                  <p className="text-xs text-[var(--muted-foreground)]">{t("settings.total.courses.desc", { count: 27 })}</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Data */}
        <Card>
          <CardHeader>
            <CardTitle>{t("settings.data.title")}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-[var(--foreground)]">{t("settings.reset.title")}</p>
                <p className="text-xs text-[var(--muted-foreground)]">
                  {t("settings.reset.desc")}
                </p>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={handleReset}
                className="text-xs text-[var(--danger)] border-[var(--danger)] hover:bg-[var(--danger-muted)]"
              >
                {t("settings.reset.button")}
              </Button>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}


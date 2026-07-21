"use client";

import { motion } from "framer-motion";
import { Achievement } from "@/types/course";
import { cn } from "@/lib/utils";
import { Lock } from "lucide-react";

interface AchievementCardsProps {
  achievements: Achievement[];
}

export function AchievementCards({ achievements }: AchievementCardsProps) {
  const unlocked = achievements.filter((a) => a.unlocked);
  const locked = achievements.filter((a) => !a.unlocked);

  if (achievements.length === 0) return null;

  return (
    <div className="space-y-4">
      {/* Unlocked badges */}
      {unlocked.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-900 dark:text-white mb-3">
            Unlocked Achievements ({unlocked.length})
          </h4>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {unlocked.map((achievement, i) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-4 text-center transition-all duration-300",
                  "bg-gradient-to-br from-amber-50 to-yellow-50 dark:from-amber-900/20 dark:to-yellow-900/20",
                  "border-amber-200 dark:border-amber-700",
                  "hover:shadow-lg hover:-translate-y-0.5"
                )}
              >
                <div className="text-3xl mb-2">{achievement.icon}</div>
                <h5 className="font-semibold text-sm text-gray-900 dark:text-white">
                  {achievement.title}
                </h5>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {achievement.description}
                </p>
                {achievement.unlockedAt && (
                  <p className="text-[10px] text-gray-400 dark:text-gray-500 mt-2">
                    {new Date(achievement.unlockedAt).toLocaleDateString()}
                  </p>
                )}
                <div className="absolute top-2 right-2">
                  <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-900/40 px-2 py-0.5 rounded-full">
                    ✓
                  </span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* Locked badges */}
      {locked.length > 0 && (
        <div>
          <h4 className="text-sm font-semibold text-gray-500 dark:text-gray-400 mb-3">
            Locked Achievements ({locked.length})
          </h4>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
            {locked.map((achievement, i) => (
              <motion.div
                key={achievement.id}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.3, delay: i * 0.03 }}
                className={cn(
                  "relative overflow-hidden rounded-2xl border p-4 text-center transition-all duration-300",
                  "bg-white/50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700",
                  "opacity-60 grayscale"
                )}
              >
                <div className="text-3xl mb-2 relative inline-block">
                  {achievement.icon}
                  <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-gray-800/50 rounded-full">
                    <Lock className="h-4 w-4 text-gray-400" />
                  </div>
                </div>
                <h5 className="font-semibold text-sm text-gray-500 dark:text-gray-400">
                  {achievement.title}
                </h5>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                  {achievement.description}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}


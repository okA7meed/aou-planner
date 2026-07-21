"use client";

import { Toaster as Sonner } from "sonner";

export function Toaster() {
  return (
    <Sonner
      position="top-right"
      toastOptions={{
        style: {
          borderRadius: "16px",
          background: "var(--sonner-bg, white)",
          color: "var(--sonner-color, black)",
          border: "1px solid var(--sonner-border, #e5e7eb)",
        },
      }}
      theme="dark"
    />
  );
}


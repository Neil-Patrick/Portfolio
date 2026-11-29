"use client";

import { motion } from "motion/react";
import type { ReactNode } from "react";
import { EASE_OUT_SOFT } from "@/lib/motion";

export function PageTransition({ children }: { children: ReactNode }) {
  return (
    <motion.div
      data-reveal
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: EASE_OUT_SOFT }}
    >
      {children}
    </motion.div>
  );
}

'use client';

import { useState } from "react";
import { ThemeToggle } from "@/components/ThemeToggle";
import { FaGithub, FaSteam, FaDiscord, FaChevronDown, FaChevronUp, FaBug } from "react-icons/fa";
import { motion, AnimatePresence } from "framer-motion";

interface SiteFooterProps {
  versionLabel: string;
  lastUpdatedLabel: string;
}

export function SiteFooter({ versionLabel, lastUpdatedLabel }: SiteFooterProps) {
  const [open, setOpen] = useState(false);
  const [footerToggleVisible, setFooterToggleVisible] = useState(true);

  return (
    <div className="pointer-events-none fixed bottom-4 left-0 right-0 z-100 flex justify-center">
      <AnimatePresence
        initial={false}
        onExitComplete={() => {
          if (!open) {
            setFooterToggleVisible(true);
          }
        }}
      >
        {open && (
          <motion.div
            key="footer-panel"
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 24 }}
            transition={{ duration: 0.25, ease: "easeOut" }}
            className="glass-panel pointer-events-auto mx-4 flex w-full max-w-6xl flex-col gap-3 rounded-2xl px-4 py-3 text-xs sm:flex-row sm:items-center sm:justify-between sm:text-sm"
          >
            {/* Game info */}
            <div className="flex flex-col gap-1">
              <span className="text-[0.7rem] uppercase tracking-wide text-foreground/60">
                Game info
              </span>
              <span className="tabular-nums text-foreground/80">
                Version: {versionLabel}
              </span>
              <span className="text-[0.75rem] text-foreground/60">
                Data updated: {lastUpdatedLabel}
              </span>
            </div>

            {/* Bloobs Adventure Idle links */}
            <div className="flex flex-col gap-1 sm:items-center">
              <span className="text-[0.7rem] uppercase tracking-wide text-foreground/60">
                Bloobs Adventure Idle
              </span>
              <div className="flex items-center gap-3">
                <a
                  href="https://store.steampowered.com/app/2942780/Bloobs_Adventure_Idle/"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-foreground/80 hover:text-foreground"
                >
                  <FaSteam className="h-4 w-4" />
                  <span className="text-xs sm:text-sm">Steam</span>
                </a>
                <a
                  href="https://discord.com/invite/zdjA4E9S92"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 text-foreground/80 hover:text-foreground"
                >
                  <FaDiscord className="h-4 w-4" />
                  <span className="text-xs sm:text-sm">Discord</span>
                </a>
              </div>
            </div>

            {/* Made by */}
            <div className="flex flex-col gap-1 sm:items-center">
              <span className="text-[0.7rem] uppercase tracking-wide text-foreground/60">
                Made by Revenantal
              </span>
              <div className="flex items-center gap-3">
                <a
                  href="https://github.com/Revenantal/bloobs-herbology-calculator"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-foreground/80 hover:text-foreground"
                >
                  <FaGithub className="h-4 w-4" />
                  <span className="text-xs sm:text-sm">GitHub</span>
                </a>
                <a
                  href="https://github.com/Revenantal/bloobs-herbology-calculator/issues"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 text-foreground/80 hover:text-foreground"
                >
                  <FaBug className="h-4 w-4" />
                  <span className="text-xs sm:text-sm">Bugs</span>
                </a>
              </div>
            </div>

            {/* Settings */}
            <div className="flex flex-col gap-1 sm:items-center">
              <span className="text-[0.7rem] uppercase tracking-wide text-foreground/60 mb-1">
                Settings
              </span>
              <div className="flex items-center gap-3">
                <ThemeToggle />
                <button
                  type="button"
                  onClick={() => {
                    setFooterToggleVisible(false);
                    setOpen(false);
                  }}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-background/60 text-foreground/80 shadow-sm ring-1 ring-foreground/15 hover:bg-background cursor-pointer"
                  aria-label="Hide footer"
                >
                  <FaChevronDown className="h-3 w-3" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {footerToggleVisible && !open && (
        <motion.button
          key="footer-toggle"
          type="button"
          onClick={() => {
            setOpen(true);
            setFooterToggleVisible(false);
          }}
          className="cursor-pointer pointer-events-auto flex items-center gap-2 rounded-full border border-foreground/25 bg-background/90 px-3 py-1.5 text-[0.7rem] text-foreground/80 shadow-sm hover:bg-background"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: 16 }}
        > 
          <FaChevronUp className="text-[0.85rem]" />
          <span>Show footer</span>
        </motion.button>
      )}
    </div>
  );
}

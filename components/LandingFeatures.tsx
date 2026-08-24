"use client";

import { motion, useReducedMotion } from "motion/react";
import { FileDown, Link2, RefreshCcw, ShieldCheck, Trophy, Users } from "lucide-react";

const FEATURES = [
  {
    icon: Trophy,
    title: "Round-by-round scoring",
    desc: "Add a round, enter points, and totals update instantly for every team.",
  },
  {
    icon: Users,
    title: "2 to 10 teams",
    desc: "Works for head-to-head duels, classroom heats, and larger group events.",
  },
  {
    icon: RefreshCcw,
    title: "Live public board",
    desc: "Spectators get a ranked table that refreshes on its own. No reloads.",
  },
  {
    icon: ShieldCheck,
    title: "Optional edit lock",
    desc: "Set a scorekeeper password so only you can change scores.",
  },
  {
    icon: FileDown,
    title: "PDF & PowerPoint export",
    desc: "Download a polished standings sheet for handouts, slides, or the recap.",
  },
  {
    icon: Link2,
    title: "One public link",
    desc: "Share the board. Keep the manage page for the scorekeeper.",
  },
];

export function LandingFeatures() {
  const reduceMotion = useReducedMotion();

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {FEATURES.map((feature, index) => {
        const Icon = feature.icon;
        return (
          <motion.div
            key={feature.title}
            initial={reduceMotion ? false : { y: 16, opacity: 0 }}
            whileInView={{ y: 0, opacity: 1 }}
            viewport={{ once: true, amount: 0.35 }}
            transition={{ duration: reduceMotion ? 0 : 0.4, delay: reduceMotion ? 0 : index * 0.04 }}
            className="panel flex flex-col gap-3 p-5"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-teal text-white">
              <Icon size={18} aria-hidden="true" />
            </div>
            <h3 className="text-base font-semibold">{feature.title}</h3>
            <p className="text-sm leading-relaxed text-muted">{feature.desc}</p>
          </motion.div>
        );
      })}
    </div>
  );
}

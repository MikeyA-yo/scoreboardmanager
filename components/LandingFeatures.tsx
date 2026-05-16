"use client";
import { motion } from 'motion/react';
import { Trophy, Users, RefreshCcw, ShieldCheck, LineChart, Link2 } from 'lucide-react';

const FEATURES = [
  {
    icon: Trophy,
    title: 'Session-Based Scoring',
    desc: 'Track scores across multiple rounds or sessions with automatic cumulative totals.'
  },
  {
    icon: Users,
    title: 'Up to 10 Teams',
    desc: 'Supports everything from head-to-head duels to larger group competitions.'
  },
  {
    icon: RefreshCcw,
    title: 'Live Updates',
    desc: 'Spectators see fresh scores every few seconds — no manual refresh needed.'
  },
  {
    icon: ShieldCheck,
    title: 'Password-Protected Editing',
    desc: 'Set an optional management password so only you can add or change scores.'
  },
  {
    icon: LineChart,
    title: 'Instant Totals',
    desc: 'Totals recompute automatically the moment you update any session score.'
  },
  {
    icon: Link2,
    title: 'Two-Link System',
    desc: 'One public link for spectators, one private manage link for the scorekeeper — share only what you need to.'
  }
];

export function LandingFeatures() {
  return (
    <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {FEATURES.map((f,i)=> {
        const Icon = f.icon;
        return (
          <motion.div
            key={f.title}
            initial={{ y: 20, opacity: 0 }}
            whileInView={{ y:0, opacity:1 }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.5, delay: i*0.05 }}
            className="rounded-lg border bg-white/60 dark:bg-black/30 backdrop-blur p-5 flex flex-col gap-3 shadow-sm hover:shadow-md transition-shadow">
            <div className="w-10 h-10 rounded-md bg-black text-white flex items-center justify-center dark:bg-white dark:text-black">
              <Icon size={20} />
            </div>
            <h3 className="font-semibold text-base">{f.title}</h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{f.desc}</p>
          </motion.div>
        );
      })}
    </div>
  );
}

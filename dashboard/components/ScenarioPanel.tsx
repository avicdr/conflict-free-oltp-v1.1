'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';
import { runScenario } from '@/lib/api';

const SCENARIOS = [
  { id: 'concurrent_update', label: 'Concurrent Same-Cell Update', icon: '⚔️', color: 'indigo' },
  { id: 'delete_vs_update',  label: 'Delete vs Update Race',        icon: '☠️', color: 'red' },
  { id: 'uniqueness_storm',  label: 'Uniqueness Constraint Storm',   icon: '🌪️', color: 'violet' },
  { id: 'multi_hop',         label: 'Multi-Hop Sync (P0→P3)',        icon: '🔀', color: 'sky' },
  { id: 'offline_reconnect', label: 'Offline Edit + Reconnect',      icon: '📡', color: 'green' },
  { id: 'chaos_test',        label: 'Full Chaos Test',               icon: '💥', color: 'orange' },
];

const colorMap: Record<string, string> = {
  indigo: 'border-indigo-500/30 hover:border-indigo-500/70 hover:bg-indigo-500/10',
  red:    'border-red-500/30 hover:border-red-500/70 hover:bg-red-500/10',
  violet: 'border-violet-500/30 hover:border-violet-500/70 hover:bg-violet-500/10',
  sky:    'border-sky-500/30 hover:border-sky-500/70 hover:bg-sky-500/10',
  green:  'border-green-500/30 hover:border-green-500/70 hover:bg-green-500/10',
  orange: 'border-orange-500/30 hover:border-orange-500/70 hover:bg-orange-500/10',
};

export function ScenarioPanel() {
  const scenarioRunning = useStore((s) => s.scenarioRunning);

  return (
    <div className="glass p-4 flex-1 flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Demo Scenarios</h2>

      <div className="grid grid-cols-2 gap-2 flex-1">
        {SCENARIOS.map((sc) => {
          const running = scenarioRunning === sc.id;
          return (
            <motion.button
              key={sc.id}
              onClick={() => !scenarioRunning && runScenario(sc.id)}
              disabled={!!scenarioRunning}
              whileHover={{ scale: scenarioRunning ? 1 : 1.02 }}
              whileTap={{ scale: 0.97 }}
              className={`flex flex-col items-start gap-1 p-2.5 rounded-lg border text-left transition-all
                disabled:opacity-40 disabled:cursor-not-allowed
                ${running ? 'border-indigo-500/70 bg-indigo-500/15 animate-pulse' : colorMap[sc.color]}`}
            >
              <span className="text-base">{sc.icon}</span>
              <span className="text-[11px] text-gray-300 leading-tight">{sc.label}</span>
              {running && (
                <span className="text-[10px] text-indigo-400">Running…</span>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}

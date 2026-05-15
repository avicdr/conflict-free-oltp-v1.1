'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/lib/store';
import { setChaos } from '@/lib/api';

export function ChaosControls() {
  const [delayMs, setDelayMs]  = useState(0);
  const [active, setActive]    = useState(false);
  const { setChaos: storeSetChaos } = useStore();
  const scenarioRunning = useStore((s) => s.scenarioRunning);

  const apply = async () => {
    await setChaos({ delay_ms: delayMs });
  };

  const toggle = async () => {
    const next = !active;
    setActive(next);
    storeSetChaos(next);
    await setChaos({ delay_ms: next ? delayMs : 0 });
  };

  return (
    <div className="flex flex-col h-full gap-4">
      <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Chaos Mode</h2>

      <div className={`rounded-xl border p-3 transition-all ${
        active ? 'border-orange-500/50 bg-orange-500/10 glow-yellow' : 'border-gray-800'
      }`}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm text-gray-300 font-medium">
            {active ? '💥 CHAOS ACTIVE' : '😴 Normal Mode'}
          </span>
          <motion.button
            onClick={toggle}
            whileTap={{ scale: 0.93 }}
            className={`px-3 py-1 rounded-full text-xs font-bold transition-all ${
              active
                ? 'bg-orange-500/30 border border-orange-500/60 text-orange-300'
                : 'bg-gray-800 border border-gray-700 text-gray-400'
            }`}
          >
            {active ? 'Disable' : 'Enable'}
          </motion.button>
        </div>

        <div className="space-y-3">
          <div>
            <div className="flex justify-between text-xs text-gray-500 mb-1">
              <span>Sync Delay</span>
              <span className="text-orange-400">{delayMs}ms</span>
            </div>
            <input
              type="range" min={0} max={3000} step={100}
              value={delayMs}
              onChange={(e) => setDelayMs(+e.target.value)}
              onMouseUp={apply}
              className="w-full accent-orange-500"
            />
          </div>
        </div>
      </div>

      <div className="space-y-2 flex-1">
        <p className="text-xs text-gray-600 uppercase tracking-wider">Fault Injection</p>
        {[
          { label: 'Packet Delay', icon: '⏱', desc: `${delayMs}ms lag` },
          { label: 'Sync Reorder', icon: '🔀', desc: 'Op delivery shuffled' },
          { label: 'Duplicate Delivery', icon: '📋', desc: 'Idempotent test' },
          { label: 'Network Partition', icon: '✂️', desc: 'Use peer buttons' },
        ].map((f) => (
          <div key={f.label} className="flex items-center gap-2 px-3 py-2 rounded-lg bg-gray-900/50 border border-gray-800">
            <span className="text-base">{f.icon}</span>
            <div className="flex-1">
              <div className="text-xs text-gray-400">{f.label}</div>
              <div className="text-[10px] text-gray-700">{f.desc}</div>
            </div>
          </div>
        ))}
      </div>

      <motion.button
        onClick={() => { const { runScenario } = require('@/lib/api'); runScenario('chaos_test'); }}
        disabled={!!scenarioRunning}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.96 }}
        className="w-full py-2.5 rounded-xl bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-500 hover:to-red-500
          disabled:opacity-40 text-white text-sm font-bold transition-all shadow-lg shadow-orange-500/20"
      >
        💥 Run Chaos Test
      </motion.button>
    </div>
  );
}

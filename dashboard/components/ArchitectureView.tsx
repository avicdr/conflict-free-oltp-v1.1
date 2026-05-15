'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const NODES = [
  {
    id: 'crdt-engine',
    label: 'CRDT Merge Engine',
    x: 400, y: 20,
    color: 'indigo',
    tech: 'Deterministic merge of concurrent operations using HLC total order.',
    simple: 'The brain that decides who wins when two devices disagree.',
  },
  {
    id: 'mv-register',
    label: 'MV-Register',
    x: 150, y: 120,
    color: 'sky',
    tech: 'Multi-value register: retains all concurrent writes until one dominates via HLC.',
    simple: 'Instead of overwriting, we keep all versions until they sync and agree.',
  },
  {
    id: 'orset',
    label: 'OR-Set',
    x: 400, y: 120,
    color: 'violet',
    tech: 'Observed-Remove Set: add-wins semantics via unique tags per element.',
    simple: 'If you add and someone else deletes at the same time, the add wins.',
  },
  {
    id: 'oplog',
    label: 'Op-Log',
    x: 650, y: 120,
    color: 'green',
    tech: 'Append-only log of all operations, indexed by HLC. Source of truth for replay.',
    simple: 'A diary of every database change, ever. Nothing is forgotten.',
  },
  {
    id: 'sync-protocol',
    label: 'Sync Protocol',
    x: 150, y: 240,
    color: 'yellow',
    tech: 'Delta-based anti-entropy: peers exchange only operations they are missing.',
    simple: 'Peers compare notes and share only what the other is missing.',
  },
  {
    id: 'tombstones',
    label: 'Tombstones',
    x: 400, y: 240,
    color: 'red',
    tech: 'Deleted rows remain as tombstones to enable safe FK resolution and resurrection prevention.',
    simple: 'Deleted rows leave a ghost behind so peers always agree on what was removed.',
  },
  {
    id: 'rebuild',
    label: 'Deterministic Rebuild',
    x: 650, y: 240,
    color: 'emerald',
    tech: 'Snapshot hash computed from DDL→DML→ReserveUnique replay order. Bit-identical across all peers.',
    simple: 'Every peer can rebuild the exact same database from its op log.',
  },
];

const colorMap: Record<string, { border: string; bg: string; text: string }> = {
  indigo:  { border: 'border-indigo-500/50',  bg: 'bg-indigo-500/10',  text: 'text-indigo-300' },
  sky:     { border: 'border-sky-500/50',     bg: 'bg-sky-500/10',     text: 'text-sky-300' },
  violet:  { border: 'border-violet-500/50',  bg: 'bg-violet-500/10',  text: 'text-violet-300' },
  green:   { border: 'border-green-500/50',   bg: 'bg-green-500/10',   text: 'text-green-300' },
  yellow:  { border: 'border-yellow-500/50',  bg: 'bg-yellow-500/10',  text: 'text-yellow-300' },
  red:     { border: 'border-red-500/50',     bg: 'bg-red-500/10',     text: 'text-red-300' },
  emerald: { border: 'border-emerald-500/50', bg: 'bg-emerald-500/10', text: 'text-emerald-300' },
  orange:  { border: 'border-orange-500/50',  bg: 'bg-orange-500/10',  text: 'text-orange-300' },
};

export function ArchitectureView() {
  const [selected, setSelected] = useState<typeof NODES[0] | null>(null);
  const [tab, setTab] = useState<'tech' | 'simple'>('simple');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Architecture</h2>
        <span className="text-xs text-gray-600">Hover any component for explanation</span>
      </div>

      <div className="flex gap-4">
        {/* Component grid */}
        <div className="flex-1 grid grid-cols-4 gap-3">
          {NODES.map((n) => {
            const c = colorMap[n.color] || colorMap.indigo;
            return (
              <motion.button
                key={n.id}
                onClick={() => setSelected(selected?.id === n.id ? null : n)}
                whileHover={{ scale: 1.04 }}
                whileTap={{ scale: 0.97 }}
                className={`flex flex-col items-start gap-1 p-3 rounded-xl border text-left transition-all
                  ${selected?.id === n.id ? `${c.border} ${c.bg}` : 'border-gray-800 hover:border-gray-700'}`}
              >
                <span className={`text-xs font-bold ${c.text}`}>{n.label}</span>
              </motion.button>
            );
          })}
        </div>

        {/* Detail panel */}
        <AnimatePresence>
          {selected && (
            <motion.div
              key={selected.id}
              initial={{ opacity: 0, x: 12, width: 0 }}
              animate={{ opacity: 1, x: 0, width: 280 }}
              exit={{ opacity: 0, x: 12, width: 0 }}
              className="shrink-0 rounded-xl border border-indigo-500/30 bg-indigo-500/5 p-4 space-y-3 overflow-hidden"
            >
              <div className={`text-sm font-bold ${colorMap[selected.color]?.text}`}>{selected.label}</div>

              <div className="flex gap-1">
                {(['simple', 'tech'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTab(t)}
                    className={`px-2 py-0.5 rounded text-xs transition-colors ${
                      tab === t ? 'bg-indigo-600 text-white' : 'text-gray-500 hover:text-gray-300'
                    }`}
                  >
                    {t === 'simple' ? '💬 Simple' : '🔬 Technical'}
                  </button>
                ))}
              </div>

              <p className="text-xs text-gray-300 leading-relaxed">
                {tab === 'simple' ? selected.simple : selected.tech}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

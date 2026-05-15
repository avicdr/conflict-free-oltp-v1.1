'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';

export function ConflictPanel() {
  const conflicts = useStore((s) => s.conflicts);

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Conflict Resolution</h2>
        <span className="text-xs text-gray-600">{conflicts.length}</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-3">
        <AnimatePresence initial={false}>
          {conflicts.map((c) => (
            <motion.div
              key={c.id}
              initial={{ opacity: 0, y: -8, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              className="rounded-xl border border-yellow-500/25 bg-yellow-500/5 p-3 space-y-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-yellow-400 text-lg">⚡</span>
                <span className="text-sm font-bold text-yellow-300">
                  {c.type_label || 'Data Conflict Automatically Resolved'}
                </span>
                <span className="text-xs text-gray-500 ml-auto font-mono bg-gray-900 px-2 py-0.5 rounded">
                  {c.table}{c.col ? `.${c.col}` : ''}{c.row ? `[${c.row}]` : ''}
                </span>
              </div>

              {c.simple && (
                <div className="text-xs text-gray-300 leading-relaxed bg-black/20 p-2 rounded-md border border-white/5">
                  <span className="mr-1">💬</span> {c.simple}
                </div>
              )}

              {c.peer_a && c.peer_b && (
                <div className="grid grid-cols-3 gap-2 text-xs mt-2">
                  <div className="bg-gray-900/80 rounded-lg p-2.5 border border-sky-500/30">
                    <div className="text-sky-500 mb-1 text-[10px] uppercase font-bold tracking-wider">Device A Wrote</div>
                    <div className="text-sky-200 font-mono break-all">{c.peer_a}</div>
                  </div>
                  <div className="flex items-center justify-center text-gray-600 font-bold italic text-[10px]">
                    CONCURRENTLY WITH
                  </div>
                  <div className="bg-gray-900/80 rounded-lg p-2.5 border border-violet-500/30">
                    <div className="text-violet-500 mb-1 text-[10px] uppercase font-bold tracking-wider">Device B Wrote</div>
                    <div className="text-violet-200 font-mono break-all">{c.peer_b}</div>
                  </div>
                </div>
              )}

              {c.winner && (
                <div className="bg-green-500/10 rounded-lg px-3 py-2 border border-green-500/30 mt-1">
                  <div className="text-[10px] text-green-500 mb-0.5 uppercase font-bold tracking-wider">CRDT Resolution Action</div>
                  <div className="text-xs text-green-200">{c.winner}</div>
                </div>
              )}

              {c.final_write && (
                <div className="bg-green-500/10 rounded-lg px-3 py-2 border border-green-500/30 mt-1">
                  <div className="text-[10px] text-green-500/80 mb-0.5 uppercase font-bold tracking-wider">Final Output Applied</div>
                  <div className="text-sm font-mono text-green-300 font-bold bg-green-900/30 px-2 py-1 rounded break-all border border-green-500/20">
                    {c.final_write}
                  </div>
                </div>
              )}

              {c.policy && (
                <div className="text-[11px] text-gray-500 mt-1 px-1">
                  <span className="font-semibold text-gray-400">Internal Policy:</span> {c.policy}
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>

        {conflicts.length === 0 && (
          <div className="text-center text-gray-700 text-sm py-6">
            No conflicts detected yet
            <div className="text-xs text-gray-800 mt-1">Run a concurrent scenario to trigger conflicts</div>
          </div>
        )}
      </div>
    </div>
  );
}

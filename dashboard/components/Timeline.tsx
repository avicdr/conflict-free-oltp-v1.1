'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';

const TYPE_CONFIG: Record<string, { color: string; icon: string; bg: string }> = {
  op_created:        { color: 'text-sky-400',    icon: '✏️', bg: 'bg-sky-500/10' },
  sync_start:        { color: 'text-indigo-400', icon: '⟳',  bg: 'bg-indigo-500/10' },
  sync_done:         { color: 'text-green-400',  icon: '✓',  bg: 'bg-green-500/10' },
  conflict_detected: { color: 'text-yellow-400', icon: '⚡', bg: 'bg-yellow-500/10' },
  peer_status:       { color: 'text-red-400',    icon: '📡', bg: 'bg-red-500/10' },
  convergence:       { color: 'text-green-300',  icon: '🎯', bg: 'bg-green-500/10' },
  scenario_start:    { color: 'text-violet-400', icon: '▶',  bg: 'bg-violet-500/10' },
  scenario_done:     { color: 'text-violet-300', icon: '✅', bg: 'bg-violet-500/10' },
  cluster_reset:     { color: 'text-red-400',    icon: '🧨', bg: 'bg-red-500/10' },
  chaos_op:          { color: 'text-orange-400', icon: '💥', bg: 'bg-orange-500/10' },
  heartbeat:         { color: 'text-gray-600',   icon: '♡',  bg: 'bg-transparent' },
};

function formatTime(ts: number) {
  return new Date(ts).toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

export function Timeline() {
  const eventsAll = useStore((s) => s.events);
  const events = eventsAll.filter((e) => e.type !== 'heartbeat');

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Event Timeline</h2>
        <span className="text-xs text-gray-600">{events.length} events</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-1 pr-1">
        <AnimatePresence initial={false}>
          {events.slice(0, 80).map((ev) => {
            const cfg = TYPE_CONFIG[ev.type] || { color: 'text-gray-400', icon: '•', bg: 'bg-gray-800/50' };
            return (
              <motion.div
                key={ev.id}
                initial={{ opacity: 0, x: -8, height: 0 }}
                animate={{ opacity: 1, x: 0, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.15 }}
                className={`flex items-start gap-2 px-2 py-1.5 rounded-md ${cfg.bg} border border-white/5`}
              >
                <span className="text-xs mt-0.5 w-4 text-center">{cfg.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className={`text-xs font-bold ${cfg.color}`}>
                      {ev.type === 'op_created' && 'SQL Execution'}
                      {ev.type === 'sync_start' && 'Sync Initiated'}
                      {ev.type === 'sync_done' && 'Sync Complete'}
                      {ev.type === 'conflict_detected' && 'Conflict Intercepted'}
                      {ev.type === 'peer_status' && 'Network Status Change'}
                      {ev.type === 'convergence' && 'Cluster Convergence'}
                      {ev.type === 'scenario_start' && 'Scenario Started'}
                      {ev.type === 'scenario_done' && 'Scenario Finished'}
                      {ev.type === 'cluster_reset' && 'Cluster Wiped & Reset'}
                      {ev.type === 'chaos_op' && 'Chaos Injection'}
                      {!['op_created', 'sync_start', 'sync_done', 'conflict_detected', 'peer_status', 'convergence', 'scenario_start', 'scenario_done', 'cluster_reset', 'chaos_op'].includes(ev.type) && ev.type.replace(/_/g, ' ')}
                    </span>
                    {ev.peer && <span className="text-[10px] text-gray-500 px-1.5 py-0.5 rounded bg-gray-800 border border-gray-700">{ev.peer}</span>}
                    {ev.from && ev.to && (
                      <span className="text-[10px] text-gray-500 px-1.5 py-0.5 rounded bg-gray-800 border border-gray-700">{ev.from} ↔ {ev.to}</span>
                    )}
                  </div>
                  
                  {/* Detailed Description */}
                  <div className="text-[11px] text-gray-400 mt-1 leading-relaxed">
                    {ev.type === 'op_created' && <span className="font-mono text-sky-200/80 bg-sky-900/30 px-1 rounded block mt-1">{ev.sql || (ev.data as any)?.sql}</span>}
                    {ev.type === 'peer_status' && <span>Peer went {(ev.data as any)?.online ? <span className="text-green-400 font-bold">Online</span> : <span className="text-red-400 font-bold">Offline (Partitioned)</span>}</span>}
                    {ev.type === 'conflict_detected' && <span>Concurrent edits detected on table <span className="text-yellow-200 font-mono">{(ev.data as any)?.table}</span>. Resolution applied: <span className="text-yellow-100/80">{(ev.data as any)?.winner}</span></span>}
                    {ev.type === 'scenario_start' && <span>Initiated predefined sequence: <span className="text-violet-200 font-bold">{(ev.data as any)?.name}</span></span>}
                    {ev.type === 'scenario_done' && <span>Successfully completed sequence: <span className="text-violet-200 font-bold">{(ev.data as any)?.name}</span></span>}
                    {ev.type === 'convergence' && ((ev.data as any)?.converged ? <span className="text-green-300">All peer snapshot hashes are perfectly identical.</span> : <span>Hashes differ, cluster is divergent.</span>)}
                  </div>
                </div>
                <span className="text-[10px] text-gray-600 shrink-0 font-mono mt-1">{formatTime(ev.timestamp)}</span>
              </motion.div>
            );
          })}
        </AnimatePresence>

        {events.length === 0 && (
          <div className="text-center text-gray-700 text-sm py-8">No events yet — run a query or scenario</div>
        )}
      </div>
    </div>
  );
}

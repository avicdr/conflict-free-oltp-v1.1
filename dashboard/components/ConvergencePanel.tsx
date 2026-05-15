'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';

export function ConvergencePanel() {
  const { converged, hashes } = useStore((s) => s.convergence);
  const peersMap = useStore((s) => s.peers);
  const peers = Object.values(peersMap);

  const peerHashes = Object.entries(hashes);

  return (
    <div className="glass p-4 flex flex-col gap-3">
      <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
        Convergence Status
      </h2>

      {/* Main status */}
      <AnimatePresence mode="wait">
        {converged ? (
          <motion.div
            key="converged"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="flex items-center gap-3 p-3 rounded-xl bg-green-500/10 border border-green-500/30 glow-green"
          >
            <div className="w-8 h-8 rounded-full bg-green-500/20 border border-green-500/40 flex items-center justify-center text-green-400 text-lg">
              ✓
            </div>
            <div>
              <div className="text-green-300 font-semibold text-sm">All Peers Synchronized</div>
              <div className="text-green-500/70 text-xs">Convergence achieved</div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="diverged"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="flex items-center gap-3 p-3 rounded-xl bg-yellow-500/10 border border-yellow-500/30"
          >
            <div className="w-8 h-8 rounded-full bg-yellow-500/20 border border-yellow-500/40 flex items-center justify-center text-yellow-400 text-lg animate-pulse">
              ⚡
            </div>
            <div>
              <div className="text-yellow-300 font-semibold text-sm">Peers Diverged</div>
              <div className="text-yellow-500/70 text-xs">Sync needed</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Per-peer hash */}
      <div className="space-y-2">
        {peerHashes.map(([pid, hash]) => {
          const peer = peers.find((p) => p.id === pid);
          return (
            <div key={pid} className="flex items-center gap-2">
              <span className={`w-2 h-2 rounded-full ${peer?.online ? 'bg-green-500' : 'bg-red-500'}`} />
              <span className="text-xs text-gray-400 w-6 font-bold">{pid}</span>
              <span className="flex-1 font-mono text-[10px] text-gray-600 truncate">{hash?.slice(0, 24)}…</span>
              <span className={`text-[10px] ${converged ? 'text-green-500' : 'text-yellow-500'}`}>
                {converged ? '✓' : '⚡'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

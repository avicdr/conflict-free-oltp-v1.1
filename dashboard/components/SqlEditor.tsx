'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { useStore } from '@/lib/store';
import { execSql } from '@/lib/api';

const EXAMPLES = [
  "INSERT INTO users VALUES ('u1','alice@x.com','Alice')",
  "INSERT INTO users VALUES ('u2','bob@x.com','Bob')",
  "UPDATE users SET name='Alice Cooper' WHERE id='u1'",
  "DELETE FROM users WHERE id='u1'",
  "SELECT * FROM users",
  "SELECT * FROM orders",
];

export function SqlEditor() {
  const [sql, setSql] = useState(EXAMPLES[0]);
  const [result, setResult] = useState<{ ok: boolean; rows?: any[]; error?: string } | null>(null);
  const [loading, setLoading] = useState(false);
  const { selectedPeer, setSelectedPeer } = useStore();
  const peersMap = useStore((s) => s.peers);
  const peers = Object.values(peersMap);

  const run = async () => {
    if (!sql.trim()) return;
    setLoading(true);
    try {
      const res = await execSql(selectedPeer, sql);
      setResult(res);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">SQL Console</h2>
        <select
          value={selectedPeer}
          onChange={(e) => setSelectedPeer(e.target.value)}
          className="text-xs bg-gray-800 border border-gray-700 text-gray-300 rounded-md px-2 py-1"
        >
          {peers.map((p) => (
            <option key={p.id} value={p.id} disabled={!p.online}>
              {p.id} {!p.online ? '(offline)' : ''}
            </option>
          ))}
        </select>
      </div>

      {/* Quick examples */}
      <div className="flex flex-wrap gap-1">
        {EXAMPLES.map((ex) => (
          <button key={ex}
            onClick={() => setSql(ex)}
            className="text-[10px] px-2 py-0.5 rounded border border-gray-700 text-gray-500 hover:border-indigo-500/50 hover:text-indigo-300 transition-colors truncate max-w-[120px]"
          >
            {ex.split(' ').slice(0, 2).join(' ')}
          </button>
        ))}
      </div>

      {/* Editor */}
      <textarea
        value={sql}
        onChange={(e) => setSql(e.target.value)}
        onKeyDown={(e) => { if (e.key === 'Enter' && e.metaKey) run(); }}
        className="flex-1 bg-gray-900/80 border border-gray-700 rounded-lg p-3 font-mono text-sm text-green-300 resize-none focus:outline-none focus:border-indigo-500/60 placeholder-gray-600"
        placeholder="SQL query..."
        rows={5}
        spellCheck={false}
      />

      <button
        onClick={run}
        disabled={loading}
        className="w-full py-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white text-sm font-medium transition-all flex items-center justify-center gap-2"
      >
        {loading ? (
          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
        ) : (
          <>▶ Execute on {selectedPeer}</>
        )}
      </button>

      {/* Result */}
      {result && (
        <motion.div
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          className={`rounded-lg p-3 text-xs font-mono ${result.ok
            ? 'bg-green-500/10 border border-green-500/30 text-green-300'
            : 'bg-red-500/10 border border-red-500/30 text-red-300'}`}
        >
          {result.error
            ? `Error: ${result.error}`
            : result.rows
            ? `${result.rows.length} rows returned`
            : '✓ OK'}
          {result.rows && result.rows.length > 0 && (
            <pre className="mt-2 text-[10px] text-gray-400 overflow-auto max-h-24">
              {JSON.stringify(result.rows, null, 2)}
            </pre>
          )}
        </motion.div>
      )}
    </div>
  );
}

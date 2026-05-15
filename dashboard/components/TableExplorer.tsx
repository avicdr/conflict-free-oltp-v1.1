'use client';

import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';
import { querySql } from '@/lib/api';

type Tab = 'users' | 'orders';

export function TableExplorer() {
  const [tab, setTab]       = useState<Tab>('users');
  const [rows, setRows]     = useState<Record<string, string>[]>([]);
  const [loading, setLoading] = useState(false);
  const selectedPeer = useStore((s) => s.selectedPeer);
  const events       = useStore((s) => s.events);

  const fetch = async () => {
    setLoading(true);
    const sql = tab === 'users' ? 'SELECT * FROM users' : 'SELECT * FROM orders';
    const res = await querySql(selectedPeer, sql);
    if (res.ok && res.rows) setRows(res.rows);
    setLoading(false);
  };

  // Auto-refresh on new ops
  useEffect(() => { fetch(); }, [selectedPeer, tab, events.length]);

  const cols = rows.length > 0 ? Object.keys(rows[0]) : [];

  return (
    <div className="flex flex-col h-full gap-3">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">
          Table Explorer — {selectedPeer}
        </h2>
        <div className="flex gap-1">
          {(['users', 'orders'] as Tab[]).map((t) => (
            <button key={t}
              onClick={() => setTab(t)}
              className={`px-3 py-1 text-xs rounded-md transition-colors ${
                tab === t
                  ? 'bg-indigo-600 text-white'
                  : 'bg-gray-800 text-gray-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
          <button onClick={fetch} className="px-2 py-1 text-xs text-gray-500 hover:text-white">↻</button>
        </div>
      </div>

      <div className="flex-1 overflow-auto rounded-lg border border-gray-800">
        {loading ? (
          <div className="flex items-center justify-center h-24 text-gray-600 text-sm">Loading…</div>
        ) : rows.length === 0 ? (
          <div className="flex items-center justify-center h-24 text-gray-600 text-sm">No rows</div>
        ) : (
          <table className="w-full text-xs">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-900/50">
                {cols.map((c) => (
                  <th key={c} className="px-3 py-2 text-left text-gray-500 uppercase tracking-wider font-medium">
                    {c}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <AnimatePresence>
                {rows.map((row, i) => (
                  <motion.tr
                    key={row.id || i}
                    initial={{ opacity: 0, x: -4 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.2, delay: i * 0.02 }}
                    className="border-b border-gray-900 hover:bg-gray-800/30 transition-colors"
                  >
                    {cols.map((c) => (
                      <td key={c} className="px-3 py-2 font-mono text-gray-300">
                        {row[c] ?? <span className="text-gray-700">NULL</span>}
                      </td>
                    ))}
                  </motion.tr>
                ))}
              </AnimatePresence>
            </tbody>
          </table>
        )}
      </div>

      <div className="text-xs text-gray-600">
        {rows.length} row{rows.length !== 1 ? 's' : ''} from {selectedPeer}
      </div>
    </div>
  );
}

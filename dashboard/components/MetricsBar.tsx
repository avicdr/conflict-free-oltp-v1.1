'use client';

import { useStore } from '@/lib/store';

export function MetricsBar() {
  const peersMap = useStore((s) => s.peers);
  const peers = Object.values(peersMap);

  const totalOps    = peers.reduce((a, p) => a + p.op_count, 0);
  const totalUsers  = peers.reduce((a, p) => a + p.user_count, 0);
  const totalOrders = peers.reduce((a, p) => a + p.order_count, 0);
  const online      = peers.filter((p) => p.online).length;

  const metrics = [
    { label: 'Peers Online',   value: `${online}/${peers.length}`,   color: 'text-green-400' },
    { label: 'Total Ops',      value: totalOps,                       color: 'text-indigo-400' },
    { label: 'Visible Users',  value: totalUsers,                     color: 'text-sky-400' },
    { label: 'Visible Orders', value: totalOrders,                    color: 'text-violet-400' },
  ];

  return (
    <div className="flex gap-px border-b border-indigo-500/20">
      {metrics.map((m) => (
        <div key={m.label} className="flex-1 flex items-center gap-3 px-6 py-2 bg-gray-900/60">
          <span className={`text-xl font-bold tabular-nums ${m.color}`}>{m.value}</span>
          <span className="text-xs text-gray-500 uppercase tracking-wider">{m.label}</span>
        </div>
      ))}
    </div>
  );
}

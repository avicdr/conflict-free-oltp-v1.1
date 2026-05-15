'use client';

import { useCallback, useEffect, useState, useMemo } from 'react';
import ReactFlow, {
  Node, Edge, Controls, Background, BackgroundVariant,
  useNodesState, useEdgesState, addEdge,
  Handle, Position
} from 'reactflow';
import 'reactflow/dist/style.css';
import { motion, AnimatePresence } from 'framer-motion';
import { useStore } from '@/lib/store';
import { syncPair, togglePartition } from '@/lib/api';

const nodeTypes = { peer: PeerNodeComponent };

function PeerNodeComponent({ data }: { data: { peer: any; selected: boolean; onSelect: () => void; onSync: (to: string) => void; onPartition: () => void; onRemove: () => void } }) {
  const { peer, selected, onSelect, onPartition } = data;

  const status = !peer.online ? 'offline' : 'online';
  const statusColor = { online: 'bg-green-500', offline: 'bg-red-500' }[status];
  const borderColor = selected ? 'border-indigo-500' : peer.online ? 'border-green-500/30' : 'border-red-500/30';

  return (
    <>
      <Handle type="target" position={Position.Top} style={{ opacity: 0 }} />
      <motion.div
      className={`w-48 glass border ${borderColor} p-3 cursor-pointer select-none
        ${!peer.online ? 'opacity-50' : ''} ${selected ? 'glow-blue' : ''}`}
      onClick={onSelect}
      whileHover={{ scale: 1.03 }}
      whileTap={{ scale: 0.97 }}
      style={{ borderRadius: 10 }}
    >
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className={`w-2.5 h-2.5 rounded-full ${statusColor} relative`}>
            {peer.online && <span className={`absolute inset-0 rounded-full ${statusColor} animate-ping opacity-60`} />}
          </span>
          <span className="font-bold text-white text-sm">{peer.id}</span>
        </div>
        <div className="flex items-center gap-1">
          <button
            className={`text-[10px] px-1.5 py-0.5 rounded border ${peer.online
              ? 'border-red-500/40 text-red-400 hover:bg-red-500/20'
              : 'border-green-500/40 text-green-400 hover:bg-green-500/20'}`}
            onClick={(e) => { e.stopPropagation(); onPartition(); }}
          >
            {peer.online ? 'Offline' : 'Reconnect'}
          </button>
          <button
            className="text-[10px] px-1.5 py-0.5 rounded border border-gray-600/40 text-gray-500 hover:border-red-500/40 hover:text-red-400 hover:bg-red-500/10"
            onClick={(e) => { e.stopPropagation(); data.onRemove(); }}
          >
            ⨯ Delete
          </button>
        </div>
      </div>
      <div className="space-y-1 text-xs text-gray-400">
        <div className="flex justify-between">
          <span>Ops</span>
          <span className="text-indigo-300 font-mono">{peer.op_count}</span>
        </div>
        <div className="flex justify-between">
          <span>Users</span>
          <span className="text-sky-300 font-mono">{peer.user_count}</span>
        </div>
        <div className="flex justify-between">
          <span>Orders</span>
          <span className="text-violet-300 font-mono">{peer.order_count}</span>
        </div>
      </div>
      <div className="mt-2 pt-2 border-t border-white/10">
        <div className="font-mono text-[10px] text-gray-600 truncate">{peer.snapshot_hash?.slice(0, 16)}…</div>
      </div>
    </motion.div>
      <Handle type="source" position={Position.Bottom} style={{ opacity: 0 }} />
    </>
  );
}

export function PeerGraph() {
  const peersMap     = useStore((s) => s.peers);
  const peers        = Object.values(peersMap);
  const selectedPeer = useStore((s) => s.selectedPeer);
  const setSelected  = useStore((s) => s.setSelectedPeer);
  const events       = useStore((s) => s.events);

  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);
  const [animEdge, setAnimEdge] = useState<string | null>(null);

  // Build nodes from peers
  useEffect(() => {
    const ns: Node[] = peers.map((p, i) => ({
      id: p.id,
      type: 'peer',
      position: { x: 80 + (i % 3) * 300, y: 80 + Math.floor(i / 3) * 160 },
      data: {
        peer: p,
        selected: p.id === selectedPeer,
        onSelect: () => setSelected(p.id),
        onPartition: async () => { await togglePartition(p.id); },
        onSync: async (to: string) => { await syncPair(p.id, to); },
        onRemove: async () => { const { removePeer } = await import('@/lib/api'); await removePeer(p.id); },
      },
    }));
    setNodes(ns);
  }, [peersMap, selectedPeer]);

  // Build edges — full mesh
  useEffect(() => {
    const pids = peers.map(p => p.id);
    const es: Edge[] = [];
    for (let i = 0; i < pids.length; i++) {
      for (let j = i + 1; j < pids.length; j++) {
        es.push({
          id: `${pids[i]}-${pids[j]}`,
          source: pids[i], target: pids[j],
          type: 'default',
          animated: animEdge === `${pids[i]}-${pids[j]}`,
          style: { stroke: animEdge === `${pids[i]}-${pids[j]}` ? '#6366f1' : '#334155', strokeWidth: 1.5 },
        });
      }
    }
    setEdges(es);
  }, [animEdge]);

  // Animate edges on sync events
  useEffect(() => {
    const latest = events[0];
    if (!latest) return;
    if (latest.type === 'sync_start' || latest.type === 'sync_done') {
      const { from, to } = latest;
      if (from && to) {
        const key = [from, to].sort().join('-');
        setAnimEdge(key);
        setTimeout(() => setAnimEdge(null), 2000);
      }
    }
  }, [events]);

  return (
    <div className="flex flex-col h-full">
      <div className="flex items-center justify-between mb-3">
        <h2 className="text-sm font-semibold text-gray-300 uppercase tracking-wider">Peer Cluster</h2>
        <div className="flex gap-2">
          <button
            onClick={async () => { const { addPeer } = await import('@/lib/api'); await addPeer(); }}
            className="px-3 py-1 text-xs rounded-md bg-green-500/10 border border-green-500/30 hover:bg-green-500/20 text-green-400 font-medium transition-colors"
          >
            + Add Peer
          </button>
          <button
            onClick={async () => { const { syncAll } = await import('@/lib/api'); await syncAll(); }}
            className="px-3 py-1 text-xs rounded-md bg-indigo-600 hover:bg-indigo-500 text-white font-medium transition-colors"
          >
            Sync All Peers
          </button>
        </div>
      </div>
      <div className="flex-1 rounded-lg overflow-hidden" style={{ minHeight: 260 }}>
        <ReactFlow
          nodes={nodes} edges={edges}
          onNodesChange={onNodesChange} onEdgesChange={onEdgesChange}
          nodeTypes={nodeTypes}
          fitView
          proOptions={{ hideAttribution: true }}
        >
          <Controls className="!bg-gray-900 !border-gray-700" />
          <Background variant={BackgroundVariant.Dots} color="#1e293b" gap={20} />
        </ReactFlow>
      </div>
    </div>
  );
}

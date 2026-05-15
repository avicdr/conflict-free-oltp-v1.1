'use client';

import { useEffect } from 'react';
import { useStore } from '@/lib/store';
import { PeerGraph } from '@/components/PeerGraph';
import { SqlEditor } from '@/components/SqlEditor';
import { TableExplorer } from '@/components/TableExplorer';
import { ConvergencePanel } from '@/components/ConvergencePanel';
import { Timeline } from '@/components/Timeline';
import { ConflictPanel } from '@/components/ConflictPanel';
import { ScenarioPanel } from '@/components/ScenarioPanel';
import { ChaosControls } from '@/components/ChaosControls';
import { MetricsBar } from '@/components/MetricsBar';
import { ArchitectureView } from '@/components/ArchitectureView';

export default function Home() {
  const { connectWs, ws, scenarioRunning } = useStore();

  useEffect(() => {
    connectWs();
    return () => useStore.getState().disconnectWs();
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-gray-950">
      {/* Header */}
      <header className="flex items-center justify-between px-6 py-3 border-b border-indigo-500/20 glass">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white font-bold text-sm shadow-lg shadow-indigo-500/30">
            Ω
          </div>
          <div>
            <h1 className="text-lg font-semibold text-white tracking-tight">CRDTdb</h1>
            <p className="text-xs text-gray-500">Distributed Relational Database</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          {scenarioRunning && (
            <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/20 border border-indigo-500/40 text-indigo-300 text-xs animate-pulse">
              <span className="w-2 h-2 rounded-full bg-indigo-400 animate-ping" />
              Running: {scenarioRunning}
            </div>
          )}
          <button
            onClick={async () => { const { resetCluster } = await import('@/lib/api'); await resetCluster(); }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-md bg-red-500/10 border border-red-500/30 text-red-400 hover:bg-red-500/20 text-xs transition-colors"
          >
            <span className="text-sm">🗑️</span> Reset Cluster
          </button>
          <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium
            ${ws ? 'bg-green-500/20 border border-green-500/40 text-green-300' : 'bg-red-500/20 border border-red-500/40 text-red-300'}`}>
            <span className={`w-2 h-2 rounded-full ${ws ? 'bg-green-400' : 'bg-red-400'} animate-pulse`} />
            {ws ? 'Connected' : 'Disconnected'}
          </div>
        </div>
      </header>

      {/* Metrics bar */}
      <MetricsBar />

      {/* Main grid */}
      <div className="flex-1 p-6 grid grid-cols-12 grid-rows-[auto_1fr_auto] gap-6 overflow-auto">

        {/* Row 1: Peer graph (col 1-8) + Convergence (col 9-12) */}
        <div className="col-span-8 glass p-5 min-h-[360px]">
          <PeerGraph />
        </div>
        <div className="col-span-4 flex flex-col gap-6">
          <ConvergencePanel />
          <ScenarioPanel />
        </div>

        {/* Row 2: SQL Editor (col 1-5) + Table Explorer (col 6-12) */}
        <div className="col-span-5 glass p-5">
          <SqlEditor />
        </div>
        <div className="col-span-7 glass p-5">
          <TableExplorer />
        </div>

        {/* Row 3: Conflict panel (col 1-4) + Timeline (col 5-9) + Chaos (col 10-12) */}
        <div className="col-span-4 glass p-5">
          <ConflictPanel />
        </div>
        <div className="col-span-5 glass p-5">
          <Timeline />
        </div>
        <div className="col-span-3 glass p-5">
          <ChaosControls />
        </div>

        {/* Row 4: Architecture (full width) */}
        <div className="col-span-12 glass p-5">
          <ArchitectureView />
        </div>
      </div>
    </div>
  );
}

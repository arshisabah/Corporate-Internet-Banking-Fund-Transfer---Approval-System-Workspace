/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { 
  Cpu, Terminal, Database, ShieldCheck, HelpCircle, 
  BookOpen, GitPullRequest, Info, Server, Layers, Globe
} from 'lucide-react';
import TopologyDiagram from './components/TopologyDiagram';
import WorkflowSandbox from './components/WorkflowSandbox';
import CodeExplorer from './components/CodeExplorer';
import DbSchemaVisualizer from './components/DbSchemaVisualizer';
import { CorporateCustomer, CorporateUser, Beneficiary, FundTransfer, ApprovalRequest, SystemLog } from './types';

export default function App() {
  const [currentSection, setCurrentSection] = useState<'sandbox' | 'source' | 'database'>('sandbox');

  // Shared simulation states
  const [customers, setCustomers] = useState<CorporateCustomer[]>([]);
  const [users, setUsers] = useState<CorporateUser[]>([]);
  const [beneficiaries, setBeneficiaries] = useState<Beneficiary[]>([]);
  const [transfers, setTransfers] = useState<FundTransfer[]>([]);
  const [approvals, setApprovals] = useState<ApprovalRequest[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);

  // Selected microservice for code browsing
  const [activeService, setActiveService] = useState<string>('customer-service');
  // Visual connection flash trigger (e.g. "gateway->transfer", "transfer->beneficiary")
  const [activePath, setActivePath] = useState<string | null>(null);

  // When clicking service node in network diagram, auto-focus code files
  const handleSelectService = (serviceId: string) => {
    setActiveService(serviceId);
    setCurrentSection('source');
  };

  const handleLogAdded = (newLog: SystemLog) => {
    // Keep parent logs synchronized
    setLogs(prev => [newLog, ...prev]);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col antialiased selection:bg-sky-500/30 selection:text-sky-200">
      
      {/* Top Banner Status */}
      <div className="bg-slate-900/40 border-b border-slate-800/60 text-[10px] font-mono py-1 px-4 text-slate-500 flex justify-between items-center select-none">
        <div className="flex items-center gap-2">
          <span className="flex h-1.5 w-1.5 relative">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-emerald-500"></span>
          </span>
          ACTIVE ENVIRONMENT: <strong className="text-slate-400">cib-sandbox-cluster (Spring Cloud 3.x)</strong>
        </div>
        <div className="flex items-center gap-4">
          <span>PORT 3000: <strong className="text-slate-400">REVERSE_PROXY_UPSTREAM</strong></span>
          <span>EUREKA HOSTS: <strong className="text-slate-400">REGISTERED (4/4 UP)</strong></span>
        </div>
      </div>

      {/* Main Workspace Header */}
      <header className="border-b border-slate-800 bg-slate-900/20 px-6 py-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="text-left">
          <h1 className="text-lg font-mono font-bold tracking-tight text-slate-100 flex items-center gap-2.5">
            <Cpu className="w-5.5 h-5.5 text-sky-400" /> CIB FUND TRANSFER & APPROVAL SYSTEM
          </h1>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Enterprise Spring Boot 3 & Java 17 Microservices Architectural Sandbox & Exporter
          </p>
        </div>

        {/* Workspace Navigation Tabs */}
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800/80">
          <button
            onClick={() => setCurrentSection('sandbox')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono transition-all cursor-pointer ${
              currentSection === 'sandbox' 
                ? 'bg-slate-850 text-sky-400 border border-slate-800 font-semibold shadow' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" /> Simulation Sandbox
          </button>
          <button
            onClick={() => setCurrentSection('source')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono transition-all cursor-pointer ${
              currentSection === 'source' 
                ? 'bg-slate-850 text-sky-400 border border-slate-800 font-semibold shadow' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" /> Java 17 Source Files
          </button>
          <button
            onClick={() => setCurrentSection('database')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded text-xs font-mono transition-all cursor-pointer ${
              currentSection === 'database' 
                ? 'bg-slate-850 text-sky-400 border border-slate-800 font-semibold shadow' 
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Database className="w-3.5 h-3.5" /> Database ER / DDL
          </button>
        </div>
      </header>

      {/* Main Body Grid */}
      <main className="flex-1 p-6 space-y-6">
        
        {/* Dynamic Topology Chart at the top of the Sandbox */}
        {currentSection === 'sandbox' && (
          <TopologyDiagram 
            activeService={activeService} 
            onSelectService={handleSelectService}
            activePath={activePath}
          />
        )}

        {/* Segmented Screens */}
        <div className="transition-all duration-200">
          {currentSection === 'sandbox' && (
            <WorkflowSandbox
              onLogAdded={handleLogAdded}
              onPathTriggered={setActivePath}
              customers={customers}
              setCustomers={setCustomers}
              users={users}
              setUsers={setUsers}
              beneficiaries={beneficiaries}
              setBeneficiaries={setBeneficiaries}
              transfers={transfers}
              setTransfers={setTransfers}
              approvals={approvals}
              setApprovals={setApprovals}
              logs={logs}
              setLogs={setLogs}
            />
          )}

          {currentSection === 'source' && (
            <div className="space-y-4">
              <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex items-start gap-3 text-left">
                <Info className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                <div className="text-xs text-slate-400 leading-relaxed font-mono">
                  <strong className="text-slate-200">Production Source Code Exporter:</strong> Below is the complete production-ready code hierarchy for this Spring Cloud architecture. Click on any microservice in the left sidebar to inspect and copy Spring Data JPA Entities, OpenFeign Clients, @RestController endpoints, and application.yml configurations. All code uses Lombok, standard transaction scopes, and SOLID principles.
                </div>
              </div>
              <CodeExplorer />
            </div>
          )}

          {currentSection === 'database' && (
            <DbSchemaVisualizer />
          )}
        </div>
      </main>

      {/* Corporate Footnote */}
      <footer className="border-t border-slate-900/80 bg-slate-950 py-4 px-6 text-center text-[10px] font-mono text-slate-600 flex justify-between items-center select-none">
        <span>© 2026 Corporate Internet Banking Core Services</span>
        <span className="flex items-center gap-1">
          🛡️ Compliance Audited ISO-27001
        </span>
      </footer>
    </div>
  );
}

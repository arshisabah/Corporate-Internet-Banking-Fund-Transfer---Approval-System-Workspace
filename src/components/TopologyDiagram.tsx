import React from 'react';
import { motion } from 'motion/react';
import { Server, Database, Shield, Radio, Settings, ChevronRight, HelpCircle, ArrowRight } from 'lucide-react';

interface TopologyDiagramProps {
  activeService: string;
  onSelectService: (serviceId: string) => void;
  activePath: string | null;
}

interface ServiceNode {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  color: string;
  port: string;
  x: number;
  y: number;
  tech: string;
}

export default function TopologyDiagram({ activeService, onSelectService, activePath }: TopologyDiagramProps) {
  const nodes: ServiceNode[] = [
    { id: 'eureka-server', name: 'Eureka Server', icon: Radio, color: 'text-emerald-400 bg-emerald-950/40 border-emerald-500/30', port: '8761', x: 250, y: 50, tech: 'Spring Cloud Netflix' },
    { id: 'api-gateway', name: 'API Gateway', icon: Shield, color: 'text-sky-400 bg-sky-950/40 border-sky-500/30', port: '8080', x: 100, y: 150, tech: 'Spring Cloud Gateway' },
    { id: 'customer-service', name: 'Customer Service', icon: Server, color: 'text-amber-400 bg-amber-950/40 border-amber-500/30', port: '8081', x: 400, y: 150, tech: 'Spring Boot + JPA' },
    { id: 'beneficiary-service', name: 'Beneficiary Service', icon: Server, color: 'text-indigo-400 bg-indigo-950/40 border-indigo-500/30', port: '8082', x: 250, y: 250, tech: 'Spring Boot + JPA' },
    { id: 'fund-transfer-service', name: 'Transfer Service', icon: Server, color: 'text-purple-400 bg-purple-950/40 border-purple-500/30', port: '8083', x: 400, y: 250, tech: 'Spring Boot + Feign' },
    { id: 'approval-service', name: 'Approval Service', icon: Server, color: 'text-rose-400 bg-rose-950/40 border-rose-500/30', port: '8084', x: 550, y: 250, tech: 'Spring Boot + JPA' },
    { id: 'config-server', name: 'Config Server', icon: Settings, color: 'text-slate-400 bg-slate-900/40 border-slate-700/30', port: '8888', x: 100, y: 50, tech: 'Spring Cloud Config' },
  ];

  // Helper to check if a specific connection is active
  const isConnectionActive = (from: string, to: string) => {
    if (!activePath) return false;
    return activePath.includes(`${from}->${to}`);
  };

  return (
    <div className="bg-slate-950 border border-slate-800 rounded-xl p-5 overflow-hidden relative">
      <div className="absolute top-4 left-5">
        <h3 className="font-mono text-sm text-slate-200 flex items-center gap-2">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          MICROSERVICES ARTIFACT & NETWORK TOPOLOGY
        </h3>
        <p className="text-xs text-slate-400 mt-1">Interactive. Click any microservice node to view its Spring Boot source files.</p>
      </div>

      <div className="absolute top-4 right-5 flex items-center gap-3">
        <div className="flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
          <span className="w-1.5 h-1.5 bg-sky-400 rounded-full animate-pulse" /> Feign Clients (REST)
        </div>
        <div className="flex items-center gap-1.5 text-[10px] font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-400">
          <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full" /> Eureka Registry
        </div>
      </div>

      <div className="h-[340px] relative mt-12 select-none">
        {/* Connection paths under SVG */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none" style={{ minWidth: '100%', minHeight: '100%' }}>
          <defs>
            <linearGradient id="active-grad-blue" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#818cf8" stopOpacity="0.2" />
            </linearGradient>
            <linearGradient id="active-grad-purple" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#c084fc" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#fb7185" stopOpacity="0.2" />
            </linearGradient>
          </defs>

          {/* Draw static network lines */}
          {/* API Gateway routes to Customer, Beneficiary, Fund Transfer, Approval */}
          <line x1="100" y1="150" x2="400" y2="150" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="100" y1="150" x2="250" y2="250" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="100" y1="150" x2="400" y2="250" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />
          <line x1="100" y1="150" x2="550" y2="250" stroke="#334155" strokeWidth="1" strokeDasharray="3 3" />

          {/* Eureka Server registration connections */}
          <line x1="250" y1="50" x2="100" y2="150" stroke="#059669" strokeWidth="0.75" strokeOpacity="0.3" />
          <line x1="250" y1="50" x2="400" y2="150" stroke="#059669" strokeWidth="0.75" strokeOpacity="0.3" />
          <line x1="250" y1="50" x2="250" y2="250" stroke="#059669" strokeWidth="0.75" strokeOpacity="0.3" />
          <line x1="250" y1="50" x2="400" y2="250" stroke="#059669" strokeWidth="0.75" strokeOpacity="0.3" />
          <line x1="250" y1="50" x2="550" y2="250" stroke="#059669" strokeWidth="0.75" strokeOpacity="0.3" />

          {/* Config Server connections */}
          <line x1="100" y1="50" x2="400" y2="150" stroke="#475569" strokeWidth="0.5" strokeDasharray="5 5" strokeOpacity="0.4" />
          <line x1="100" y1="50" x2="250" y2="250" stroke="#475569" strokeWidth="0.5" strokeDasharray="5 5" strokeOpacity="0.4" />
          <line x1="100" y1="50" x2="400" y2="250" stroke="#475569" strokeWidth="0.5" strokeDasharray="5 5" strokeOpacity="0.4" />
          <line x1="100" y1="50" x2="550" y2="250" stroke="#475569" strokeWidth="0.5" strokeDasharray="5 5" strokeOpacity="0.4" />

          {/* OpenFeign Peer Communication: Transfer -> Beneficiary (Validation) */}
          <path d="M 400,250 Q 325,290 250,250" fill="none" stroke={isConnectionActive('transfer', 'beneficiary') ? '#c084fc' : '#475569'} strokeWidth={isConnectionActive('transfer', 'beneficiary') ? '2.5' : '1.25'} className={isConnectionActive('transfer', 'beneficiary') ? 'animate-pulse' : ''} />
          {/* OpenFeign Peer Communication: Transfer -> Approval (Register Request) */}
          <path d="M 400,250 Q 475,200 550,250" fill="none" stroke={isConnectionActive('transfer', 'approval') ? '#c084fc' : '#475569'} strokeWidth={isConnectionActive('transfer', 'approval') ? '2.5' : '1.25'} />

          {/* Animated active path arrows/pulses */}
          {activePath && (
            <>
              {/* Highlight dynamic gateway -> transfer */}
              {isConnectionActive('gateway', 'transfer') && (
                <motion.circle
                  r="5"
                  fill="#38bdf8"
                  initial={{ cx: 100, cy: 150 }}
                  animate={{ cx: 400, cy: 250 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
              {/* Highlight dynamic transfer -> beneficiary feign client check */}
              {isConnectionActive('transfer', 'beneficiary') && (
                <motion.circle
                  r="5"
                  fill="#c084fc"
                  initial={{ cx: 400, cy: 250 }}
                  animate={{ cx: 250, cy: 250 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
              {/* Highlight dynamic transfer -> approval registration */}
              {isConnectionActive('transfer', 'approval') && (
                <motion.circle
                  r="5"
                  fill="#f43f5e"
                  initial={{ cx: 400, cy: 250 }}
                  animate={{ cx: 550, cy: 250 }}
                  transition={{ duration: 0.8, repeat: Infinity, ease: 'easeInOut' }}
                />
              )}
            </>
          )}
        </svg>

        {/* Nodes layer */}
        {nodes.map((node) => {
          const NodeIcon = node.icon;
          const isActive = activeService === node.id;
          return (
            <div
              key={node.id}
              id={`node-${node.id}`}
              onClick={() => onSelectService(node.id)}
              className={`absolute cursor-pointer p-3 rounded-lg border flex flex-col items-center justify-center transition-all duration-200 text-center select-none w-36 shadow-lg hover:shadow-xl hover:-translate-y-0.5 ${node.color} ${
                isActive ? 'ring-2 ring-sky-400/80 border-sky-400 scale-105 bg-slate-900/90' : 'hover:border-slate-500'
              }`}
              style={{
                left: `calc(${node.x}% / 6.5 - 72px)`,
                top: `${node.y}px`,
              }}
            >
              <NodeIcon className={`w-6 h-6 mb-1 ${isActive ? 'animate-bounce' : ''}`} />
              <span className="font-mono text-[10px] tracking-wide font-semibold block">{node.name}</span>
              <span className="text-[8px] font-mono text-slate-400 mt-0.5">{node.tech}</span>
              <span className="text-[8px] font-mono text-slate-500 mt-1 bg-slate-950/80 px-1 py-0.5 rounded border border-slate-900">
                Port: {node.port}
              </span>
            </div>
          );
        })}

        {/* Mock Shared Database Server */}
        <div 
          className="absolute border border-dashed border-slate-700 bg-slate-950/90 rounded-xl p-3 flex items-center gap-2 text-slate-400 shadow-inner"
          style={{ left: '50%', transform: 'translateX(-50%)', bottom: '15px' }}
        >
          <Database className="w-5 h-5 text-amber-500" />
          <div className="text-left">
            <p className="font-mono text-[10px] font-bold text-slate-300">MySQL Database Instance</p>
            <p className="text-[8px] font-mono text-slate-500">cib_corporate_banking_prod</p>
          </div>
          <div className="h-4 w-[1px] bg-slate-800 mx-1" />
          <div className="flex gap-1.5 text-[8px] font-mono text-emerald-400 items-center">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" /> Connected
          </div>
        </div>
      </div>
    </div>
  );
}

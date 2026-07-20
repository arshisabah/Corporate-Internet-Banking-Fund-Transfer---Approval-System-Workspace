import React, { useState } from 'react';
import { Folder, FileCode, Copy, Check, Terminal, ExternalLink } from 'lucide-react';
import { JAVA_MICROSERVICES_CODE, JavaFile, ServiceCode } from '../data/javaCodeTemplates';

export default function CodeExplorer() {
  const [selectedServiceId, setSelectedServiceId] = useState<string>('customer-service');
  const [selectedFile, setSelectedFile] = useState<JavaFile | null>(() => {
    const service = JAVA_MICROSERVICES_CODE.find(s => s.serviceId === 'customer-service');
    return service ? service.files[0] : null;
  });
  const [copied, setCopied] = useState(false);

  const activeService = JAVA_MICROSERVICES_CODE.find(s => s.serviceId === selectedServiceId) || JAVA_MICROSERVICES_CODE[0];

  const handleSelectService = (serviceId: string) => {
    setSelectedServiceId(serviceId);
    const service = JAVA_MICROSERVICES_CODE.find(s => s.serviceId === serviceId);
    if (service && service.files.length > 0) {
      setSelectedFile(service.files[0]);
    }
  };

  const handleCopy = async () => {
    if (!selectedFile) return;
    try {
      await navigator.clipboard.writeText(selectedFile.content);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 bg-slate-950 border border-slate-800 rounded-xl overflow-hidden shadow-lg text-left">
      {/* Sidebar: Service Selection */}
      <div className="lg:col-span-3 border-r border-slate-800 bg-slate-900/60 p-4 space-y-4">
        <div>
          <h3 className="text-xs font-mono font-bold text-slate-400 tracking-wider mb-2">MICROSERVICES</h3>
          <div className="space-y-1">
            {JAVA_MICROSERVICES_CODE.map((service) => (
              <button
                key={service.serviceId}
                onClick={() => handleSelectService(service.serviceId)}
                className={`w-full text-left px-3 py-2 rounded-lg text-xs font-mono transition-colors cursor-pointer flex items-center justify-between ${
                  selectedServiceId === service.serviceId
                    ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20 font-semibold'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <span className="truncate">{service.serviceName}</span>
                <span className="text-[9px] bg-slate-800 text-slate-400 px-1 py-0.5 rounded border border-slate-700 font-mono">
                  {service.files.length}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Selected Service File Tree */}
        <div className="pt-2 border-t border-slate-800/80">
          <h3 className="text-xs font-mono font-bold text-slate-400 tracking-wider mb-2 flex items-center gap-1.5">
            <Folder className="w-3.5 h-3.5 text-amber-500" /> SOURCE FILES
          </h3>
          <div className="space-y-1 pl-1">
            {activeService.files.map((file) => (
              <button
                key={file.name}
                onClick={() => setSelectedFile(file)}
                className={`w-full text-left px-2.5 py-1.5 rounded text-xs font-mono transition-colors cursor-pointer flex items-center gap-2 ${
                  selectedFile?.name === file.name
                    ? 'bg-slate-800 text-slate-100 font-medium border-l-2 border-sky-400 pl-2'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <FileCode className={`w-3.5 h-3.5 ${file.language === 'yaml' ? 'text-rose-400' : 'text-sky-400'}`} />
                <span className="truncate text-[11px]">{file.name}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800/80 text-[10px] text-slate-500 font-mono space-y-1.5">
          <p>🔧 Java 17 + Spring Boot 3</p>
          <p>🚀 Spring Cloud OpenFeign</p>
          <p>🧬 Eureka Service Registry</p>
          <p>💾 Spring Data JPA + Audit</p>
        </div>
      </div>

      {/* Code Editor Screen */}
      <div className="lg:col-span-9 flex flex-col bg-slate-950 min-h-[500px]">
        {/* Editor Header / Breadcrumbs */}
        <div className="bg-slate-900/80 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <span className="text-[10px] bg-sky-500/10 text-sky-400 border border-sky-500/20 px-1.5 py-0.5 rounded font-mono font-medium">
              {activeService.serviceName}
            </span>
            <span className="text-slate-600 font-mono">/</span>
            <span className="text-xs font-mono text-slate-300 font-semibold">{selectedFile?.path}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleCopy}
              className="flex items-center gap-1.5 text-[10px] font-mono bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white px-2.5 py-1 rounded-md transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-400" /> Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" /> Copy Code
                </>
              )}
            </button>
          </div>
        </div>

        {/* Editor Body */}
        {selectedFile ? (
          <div className="flex-1 p-4 overflow-auto font-mono text-[11px] leading-relaxed relative bg-slate-950">
            <pre className="text-slate-300 select-all overflow-x-auto whitespace-pre">
              <code>{selectedFile.content}</code>
            </pre>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-xs font-mono">
            Select a file from the sidebar to view source code.
          </div>
        )}
      </div>
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Building, UserPlus, Users, PlusCircle, CreditCard, CheckCircle, 
  XCircle, RotateCcw, Activity, Terminal, Check, AlertCircle, RefreshCw, Send
} from 'lucide-react';
import { CorporateCustomer, CorporateUser, Beneficiary, FundTransfer, ApprovalRequest, SystemLog } from '../types';

interface WorkflowSandboxProps {
  onLogAdded: (log: SystemLog) => void;
  onPathTriggered: (path: string | null) => void;
  customers: CorporateCustomer[];
  setCustomers: React.Dispatch<React.SetStateAction<CorporateCustomer[]>>;
  users: CorporateUser[];
  setUsers: React.Dispatch<React.SetStateAction<CorporateUser[]>>;
  beneficiaries: Beneficiary[];
  setBeneficiaries: React.Dispatch<React.SetStateAction<Beneficiary[]>>;
  transfers: FundTransfer[];
  setTransfers: React.Dispatch<React.SetStateAction<FundTransfer[]>>;
  approvals: ApprovalRequest[];
  setApprovals: React.Dispatch<React.SetStateAction<ApprovalRequest[]>>;
  logs: SystemLog[];
  setLogs: React.Dispatch<React.SetStateAction<SystemLog[]>>;
}

export default function WorkflowSandbox({
  onLogAdded,
  onPathTriggered,
  customers,
  setCustomers,
  users,
  setUsers,
  beneficiaries,
  setBeneficiaries,
  transfers,
  setTransfers,
  approvals,
  setApprovals,
  logs,
  setLogs,
}: WorkflowSandboxProps) {
  // Navigation tabs within sandbox
  const [activeTab, setActiveTab] = useState<'setup' | 'transfer' | 'approval' | 'audit'>('setup');

  // Input states
  const [customerName, setCustomerName] = useState('');
  const [taxId, setTaxId] = useState('');
  
  const [selectedCustomerId, setSelectedCustomerId] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [userRole, setUserRole] = useState<'MAKER' | 'CHECKER'>('MAKER');
  const [userEmail, setUserEmail] = useState('');

  const [beneficiaryName, setBeneficiaryName] = useState('');
  const [beneficiaryAccount, setBeneficiaryAccount] = useState('');
  const [beneficiaryBank, setBeneficiaryBank] = useState('');
  const [beneficiaryIfsc, setBeneficiaryIfsc] = useState('');
  const [beneficiaryStatus, setBeneficiaryStatus] = useState<'ACTIVE' | 'INACTIVE'>('ACTIVE');

  // Transfer states
  const [transferCustId, setTransferCustId] = useState('');
  const [transferUserId, setTransferUserId] = useState('');
  const [transferBeneId, setTransferBeneId] = useState('');
  const [transferAmount, setTransferAmount] = useState('');
  const [transferRemarks, setTransferRemarks] = useState('');
  const [isProcessingTransfer, setIsProcessingTransfer] = useState(false);

  // Approval action states
  const [selectedCheckerId, setSelectedCheckerId] = useState('');
  const [approvalRemarks, setApprovalRemarks] = useState('');

  // Initial Seed Data helper
  const seedDemoData = () => {
    const demoCustId = 'cust-101';
    const demoCust: CorporateCustomer = {
      id: demoCustId,
      companyName: 'Acme Global Logistics Ltd',
      taxId: 'TAX-US-99128',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    const demoMaker: CorporateUser = {
      id: 'usr-201',
      customerId: demoCustId,
      username: 'sarah_maker',
      fullName: 'Sarah Jenkins (Treasury Ops)',
      email: 's.jenkins@acmeglobal.com',
      role: 'MAKER',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    const demoChecker: CorporateUser = {
      id: 'usr-202',
      customerId: demoCustId,
      username: 'david_checker',
      fullName: 'David Vance (CFO)',
      email: 'd.vance@acmeglobal.com',
      role: 'CHECKER',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    const demoBene1: Beneficiary = {
      id: 'bene-301',
      customerId: demoCustId,
      name: 'Dynamic Trading Corp',
      accountNumber: '992010200392',
      bankName: 'Silicon Valley Trust Bank',
      ifscCode: 'SVTBN000921',
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    const demoBene2: Beneficiary = {
      id: 'bene-302',
      customerId: demoCustId,
      name: 'Apex Infrastructure (Suspended payee)',
      accountNumber: '881211100223',
      bankName: 'Universal Federal Bank',
      ifscCode: 'UNIFB000104',
      status: 'INACTIVE',
      createdAt: new Date().toISOString(),
    };

    setCustomers([demoCust]);
    setUsers([demoMaker, demoChecker]);
    setBeneficiaries([demoBene1, demoBene2]);
    setSelectedCustomerId(demoCustId);
    setTransferCustId(demoCustId);

    // Initial Logs
    const initialLogs: SystemLog[] = [
      {
        id: 'log-seed-1',
        timestamp: new Date().toISOString(),
        service: 'CONFIG_SERVER',
        type: 'INFO',
        message: 'Successfully fetched profile dynamic configurations from bootstrap.yml: active profile is PROD',
      },
      {
        id: 'log-seed-2',
        timestamp: new Date().toISOString(),
        service: 'EUREKA_SERVER',
        type: 'INFO',
        message: 'customer-service, beneficiary-service registered successfully on port 8081 & 8082',
      }
    ];
    setLogs(initialLogs);
  };

  useEffect(() => {
    if (customers.length === 0) {
      seedDemoData();
    }
  }, []);

  const addLog = (service: SystemLog['service'], type: SystemLog['type'], message: string, payload?: string) => {
    const newLog: SystemLog = {
      id: `log-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      timestamp: new Date().toISOString(),
      service,
      type,
      message,
      payload,
    };
    setLogs(prev => [newLog, ...prev]);
    onLogAdded(newLog);
  };

  // 1. Create Customer
  const handleCreateCustomer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !taxId) return;

    const newCust: CorporateCustomer = {
      id: `cust-${Date.now().toString().slice(-4)}`,
      companyName: customerName,
      taxId: taxId,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    setCustomers(prev => [...prev, newCust]);
    setSelectedCustomerId(newCust.id);

    addLog('CUSTOMER_SERVICE', 'DB_QUERY', `INSERT INTO customers (id, company_name, tax_id, status) VALUES ('${newCust.id}', '${newCust.companyName}', '${newCust.taxId}', 'ACTIVE')`);
    addLog('CUSTOMER_SERVICE', 'INFO', `Corporate Customer '${newCust.companyName}' registered successfully`);
    
    setCustomerName('');
    setTaxId('');
  };

  // 2. Add Corporate User
  const handleAddUser = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !username || !fullName || !userEmail) return;

    const newUser: CorporateUser = {
      id: `usr-${Date.now().toString().slice(-4)}`,
      customerId: selectedCustomerId,
      username,
      fullName,
      email: userEmail,
      role: userRole,
      status: 'ACTIVE',
      createdAt: new Date().toISOString(),
    };

    setUsers(prev => [...prev, newUser]);
    
    addLog('CUSTOMER_SERVICE', 'DB_QUERY', `INSERT INTO users (id, customer_id, username, role, status) VALUES ('${newUser.id}', '${newUser.customerId}', '${newUser.username}', '${newUser.role}', 'ACTIVE')`);
    addLog('CUSTOMER_SERVICE', 'INFO', `Registered Corporate User '${newUser.fullName}' with role ${newUser.role}`);

    setUsername('');
    setFullName('');
    setUserEmail('');
  };

  // 3. Add Beneficiary
  const handleAddBeneficiary = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCustomerId || !beneficiaryName || !beneficiaryAccount || !beneficiaryBank || !beneficiaryIfsc) return;

    const newBene: Beneficiary = {
      id: `bene-${Date.now().toString().slice(-4)}`,
      customerId: selectedCustomerId,
      name: beneficiaryName,
      accountNumber: beneficiaryAccount,
      bankName: beneficiaryBank,
      ifscCode: beneficiaryIfsc,
      status: beneficiaryStatus,
      createdAt: new Date().toISOString(),
    };

    setBeneficiaries(prev => [...prev, newBene]);

    addLog('BENEFICIARY_SERVICE', 'DB_QUERY', `INSERT INTO beneficiaries (id, customer_id, name, account_number, status) VALUES ('${newBene.id}', '${newBene.customerId}', '${newBene.name}', '${newBene.accountNumber}', '${newBene.status}')`);
    addLog('BENEFICIARY_SERVICE', 'INFO', `Registered beneficiary '${newBene.name}' in status: ${newBene.status}`);

    setBeneficiaryName('');
    setBeneficiaryAccount('');
    setBeneficiaryBank('');
    setBeneficiaryIfsc('');
  };

  // 4. INITIATE TRANSFER (MAKER TASK)
  const handleInitiateTransfer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!transferCustId || !transferUserId || !transferBeneId || !transferAmount) return;

    const amountNum = parseFloat(transferAmount);
    if (isNaN(amountNum) || amountNum <= 0) {
      alert('Transfer amount must be a positive decimal');
      return;
    }

    setIsProcessingTransfer(true);
    addLog('API_GATEWAY', 'INFO', `Gateway routing request to Fund Transfer Service on endpoint /api/v1/transfers`);
    onPathTriggered('gateway->transfer');

    // Simulate Network Latency
    setTimeout(() => {
      // Find beneficiary
      const bene = beneficiaries.find(b => b.id === transferBeneId);
      if (!bene) {
        addLog('TRANSFER_SERVICE', 'ERROR', `JPA validation exception: Beneficiary record ID ${transferBeneId} not found`);
        setIsProcessingTransfer(false);
        onPathTriggered(null);
        return;
      }

      // Simulate OpenFeign Call to Beneficiary Service to validate
      addLog('TRANSFER_SERVICE', 'FEIGN_CALL', `GET http://beneficiary-service/api/v1/beneficiaries/validate/${bene.id} - invoking circuit breaker`);
      onPathTriggered('transfer->beneficiary');

      setTimeout(() => {
        // Business Rule validation: Must be ACTIVE
        if (bene.status !== 'ACTIVE') {
          addLog('BENEFICIARY_SERVICE', 'INFO', `Validation check failed for beneficiary ID ${bene.id}. Reason: payee is suspended or INACTIVE`);
          addLog('TRANSFER_SERVICE', 'ERROR', `BusinessValidationException - CIB Fund Transfer execution blocked: Beneficiary '${bene.name}' is INACTIVE`);
          setIsProcessingTransfer(false);
          onPathTriggered(null);
          return;
        }

        // Beneficiary is ACTIVE, proceed
        addLog('BENEFICIARY_SERVICE', 'INFO', `Validation check succeeded for beneficiary ID ${bene.id}. Account is ACTIVE`);
        
        // Save pending transfer
        const newTransfer: FundTransfer = {
          id: `tx-${Date.now().toString().slice(-4)}`,
          customerId: transferCustId,
          initiatedByUserId: transferUserId,
          beneficiaryId: transferBeneId,
          amount: amountNum,
          currency: 'USD',
          remarks: transferRemarks || 'Corporate Transfer',
          status: 'PENDING_APPROVAL',
          createdAt: new Date().toISOString(),
        };

        setTransfers(prev => [...prev, newTransfer]);
        addLog('TRANSFER_SERVICE', 'DB_QUERY', `INSERT INTO transfers (id, customer_id, beneficiary_id, amount, status) VALUES ('${newTransfer.id}', '${newTransfer.customerId}', '${newTransfer.beneficiaryId}', ${newTransfer.amount}, 'PENDING_APPROVAL')`);

        // Trigger Feign call to Approval Service
        addLog('TRANSFER_SERVICE', 'FEIGN_CALL', `POST http://approval-service/api/v1/approvals/initiate - creating Checker Task`);
        onPathTriggered('transfer->approval');

        setTimeout(() => {
          // Register pending Checker task
          const newApproval: ApprovalRequest = {
            id: `appr-${Date.now().toString().slice(-4)}`,
            transferId: newTransfer.id,
            pendingWithRole: 'CHECKER',
            remarks: 'Awaiting executive review from Checker user',
            status: 'PENDING',
            createdAt: new Date().toISOString(),
          };

          setApprovals(prev => [...prev, newApproval]);
          addLog('APPROVAL_SERVICE', 'DB_QUERY', `INSERT INTO approval_requests (id, transfer_id, status, remarks) VALUES ('${newApproval.id}', '${newApproval.transferId}', 'PENDING', '${newApproval.remarks}')`);
          addLog('APPROVAL_SERVICE', 'AUDIT', `Immutable history track initialized for Transfer transaction ${newTransfer.id} in status: PENDING`);

          addLog('TRANSFER_SERVICE', 'INFO', `Transfer ${newTransfer.id} initiated successfully under PENDING_APPROVAL status`);
          
          setIsProcessingTransfer(false);
          onPathTriggered(null);
          setActiveTab('approval');
          
          // Clear inputs
          setTransferAmount('');
          setTransferRemarks('');
        }, 1000);

      }, 1000);

    }, 800);
  };

  // 5. CHEKCER WORKFLOW ACTION (APPROVE / REJECT / SEND_BACK)
  const handleProcessApproval = (approvalId: string, action: 'APPROVE' | 'REJECT' | 'SEND_BACK') => {
    if (!selectedCheckerId) {
      alert('Please select an active corporate Checker User to process this approval');
      return;
    }

    const currentApproval = approvals.find(a => a.id === approvalId);
    if (!currentApproval) return;

    const currentTransfer = transfers.find(t => t.id === currentApproval.transferId);
    if (!currentTransfer) return;

    // Transition state calculation
    let newTransferStatus: FundTransfer['status'] = 'PENDING_APPROVAL';
    let newApprovalStatus: ApprovalRequest['status'] = 'PENDING';

    if (action === 'APPROVE') {
      newTransferStatus = 'EXECUTED';
      newApprovalStatus = 'APPROVED';
    } else if (action === 'REJECT') {
      newTransferStatus = 'REJECTED';
      newApprovalStatus = 'REJECTED';
    } else if (action === 'SEND_BACK') {
      newTransferStatus = 'SENT_BACK';
      newApprovalStatus = 'SENT_BACK';
    }

    // 1. Update Approval Task
    setApprovals(prev => prev.map(app => {
      if (app.id === approvalId) {
        return {
          ...app,
          status: newApprovalStatus,
          processedByUserId: selectedCheckerId,
          processedAt: new Date().toISOString(),
          remarks: approvalRemarks || `Workflow executed with action: ${action}`,
        };
      }
      return app;
    }));

    // 2. Update Transfer status
    setTransfers(prev => prev.map(tx => {
      if (tx.id === currentTransfer.id) {
        return { ...tx, status: newTransferStatus };
      }
      return tx;
    }));

    // Logs & DB updates mimicking enterprise auditing
    addLog('APPROVAL_SERVICE', 'DB_QUERY', `UPDATE approval_requests SET status = '${newApprovalStatus}', checker_user_id = '${selectedCheckerId}' WHERE id = '${approvalId}'`);
    addLog('APPROVAL_SERVICE', 'DB_QUERY', `INSERT INTO approval_history (transfer_id, action_by, action, old_status, new_status, remarks) VALUES ('${currentTransfer.id}', '${selectedCheckerId}', '${action}', 'PENDING', '${newApprovalStatus}', '${approvalRemarks}')`);
    addLog('APPROVAL_SERVICE', 'AUDIT', `AUDIT_TRAIL - Action: ${action} | Old: PENDING | New: ${newApprovalStatus} | Executive ID: ${selectedCheckerId} | Notes: ${approvalRemarks || 'None'}`);

    // Update Transfer Service
    addLog('TRANSFER_SERVICE', 'DB_QUERY', `UPDATE transfers SET status = '${newTransferStatus}' WHERE id = '${currentTransfer.id}'`);
    addLog('TRANSFER_SERVICE', 'INFO', `Deduction & settlement dispatcher executed. Transaction ${currentTransfer.id} status is now: ${newTransferStatus}`);

    setApprovalRemarks('');
  };

  // Filter lists based on selected customer
  const filteredUsers = users.filter(u => u.customerId === selectedCustomerId);
  const filteredBeneficiaries = beneficiaries.filter(b => b.customerId === selectedCustomerId);

  const activeMakers = filteredUsers.filter(u => u.role === 'MAKER');
  const activeCheckers = users.filter(u => u.role === 'CHECKER');

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* Simulation Controls Panel */}
      <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg">
        {/* Sandbox Tabs */}
        <div className="flex border-b border-slate-800 pb-3 mb-5 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('setup')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors font-medium cursor-pointer ${
              activeTab === 'setup' ? 'bg-sky-500/10 text-sky-400 border border-sky-500/20' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Building className="w-4 h-4" /> 1. SETUP ENTITIES
          </button>
          <button
            onClick={() => setActiveTab('transfer')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors font-medium cursor-pointer ${
              activeTab === 'transfer' ? 'bg-purple-500/10 text-purple-400 border border-purple-500/20' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CreditCard className="w-4 h-4" /> 2. INITIATE TRANSFER
          </button>
          <button
            onClick={() => setActiveTab('approval')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors font-medium cursor-pointer relative ${
              activeTab === 'approval' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <CheckCircle className="w-4 h-4" /> 3. CHECKER WORKFLOW
            {approvals.filter(a => a.status === 'PENDING').length > 0 && (
              <span className="absolute -top-1 right-0 w-4 h-4 bg-rose-500 text-white rounded-full text-[9px] flex items-center justify-center font-bold animate-pulse">
                {approvals.filter(a => a.status === 'PENDING').length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActiveTab('audit')}
            className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-mono transition-colors font-medium cursor-pointer ${
              activeTab === 'audit' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Activity className="w-4 h-4" /> 4. TRANSACTION REGISTRY
          </button>
        </div>

        {/* Tab 1: Setup Entities */}
        {activeTab === 'setup' && (
          <div className="space-y-6">
            <div className="flex justify-between items-center bg-slate-950 p-3.5 rounded-lg border border-slate-800">
              <div className="text-left">
                <span className="text-[10px] text-slate-500 font-mono block">CURRENT ACTIVE CORPORATE</span>
                <select
                  value={selectedCustomerId}
                  onChange={(e) => {
                    setSelectedCustomerId(e.target.value);
                    setTransferCustId(e.target.value);
                  }}
                  className="bg-transparent border-0 text-slate-200 text-sm font-semibold font-mono focus:ring-0 cursor-pointer p-0 mt-0.5"
                >
                  {customers.map(c => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-slate-200">{c.companyName} ({c.id})</option>
                  ))}
                </select>
              </div>
              <button 
                onClick={seedDemoData} 
                className="flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-1 rounded bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Reset Demo Seeds
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Form A: Register Customer */}
              <div className="bg-slate-950 rounded-lg p-4 border border-slate-800">
                <h4 className="font-mono text-xs text-sky-400 mb-3 font-bold flex items-center gap-1.5">
                  <Building className="w-3.5 h-3.5" /> REGISTER CUSTOMER
                </h4>
                <form onSubmit={handleCreateCustomer} className="space-y-3">
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">COMPANY NAME</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Amazon Web Logistics"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">TAX REGISTRATION ID</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. TAX-US-10292"
                      value={taxId}
                      onChange={(e) => setTaxId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-sky-500 font-mono"
                    />
                  </div>
                  <button type="submit" className="w-full bg-sky-600 hover:bg-sky-500 text-white font-mono text-xs py-1.5 rounded transition-colors font-semibold cursor-pointer">
                    Create Corporate Customer
                  </button>
                </form>
              </div>

              {/* Form B: Add Corporate User */}
              <div className="bg-slate-950 rounded-lg p-4 border border-slate-800">
                <h4 className="font-mono text-xs text-emerald-400 mb-3 font-bold flex items-center gap-1.5">
                  <UserPlus className="w-3.5 h-3.5" /> ADD CORPORATE USER
                </h4>
                <form onSubmit={handleAddUser} className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 block mb-1">USERNAME</label>
                      <input
                        type="text"
                        required
                        placeholder="john_ops"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 block mb-1">ROLE</label>
                      <select
                        value={userRole}
                        onChange={(e) => setUserRole(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono cursor-pointer"
                      >
                        <option value="MAKER" className="bg-slate-950">MAKER (Ops)</option>
                        <option value="CHECKER" className="bg-slate-950">CHECKER (CFO)</option>
                      </select>
                    </div>
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">FULL NAME</label>
                    <input
                      type="text"
                      required
                      placeholder="John Smith"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">EMAIL ADDRESS</label>
                    <input
                      type="email"
                      required
                      placeholder="j.smith@corporate.com"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 font-mono"
                    />
                  </div>
                  <button type="submit" className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs py-1.5 rounded transition-colors font-semibold cursor-pointer">
                    Register User
                  </button>
                </form>
              </div>
            </div>

            {/* Form C: Add Beneficiary */}
            <div className="bg-slate-950 rounded-lg p-4 border border-slate-800">
              <h4 className="font-mono text-xs text-indigo-400 mb-3 font-bold flex items-center gap-1.5">
                <PlusCircle className="w-3.5 h-3.5" /> ADD BENEFICIARY PAYEE
              </h4>
              <form onSubmit={handleAddBeneficiary} className="space-y-3.5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">PAYEE FULL NAME</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Dynamic Tech Solutions"
                      value={beneficiaryName}
                      onChange={(e) => setBeneficiaryName(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">BANK ACCOUNT NUMBER</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. 502000392120"
                      value={beneficiaryAccount}
                      onChange={(e) => setBeneficiaryAccount(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">BANK INSTITUTION NAME</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. JP Morgan Chase"
                      value={beneficiaryBank}
                      onChange={(e) => setBeneficiaryBank(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 block mb-1">IFSC / ROUTING CODE</label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. JPMCN00912"
                        value={beneficiaryIfsc}
                        onChange={(e) => setBeneficiaryIfsc(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2.5 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono text-center uppercase"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-mono text-slate-500 block mb-1">INITIAL STATUS</label>
                      <select
                        value={beneficiaryStatus}
                        onChange={(e) => setBeneficiaryStatus(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-2 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 font-mono cursor-pointer"
                      >
                        <option value="ACTIVE" className="bg-slate-950">ACTIVE (Allowed)</option>
                        <option value="INACTIVE" className="bg-slate-950">INACTIVE (Will block)</option>
                      </select>
                    </div>
                  </div>
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white font-mono text-xs py-1.5 rounded transition-colors font-semibold cursor-pointer">
                  Save Beneficiary Profile
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 2: Initiate Transfer */}
        {activeTab === 'transfer' && (
          <div className="space-y-4 text-left">
            <div className="bg-slate-950 border border-slate-800 rounded-lg p-4">
              <h4 className="font-mono text-xs text-purple-400 font-bold mb-4 flex items-center gap-1.5">
                <CreditCard className="w-4 h-4" /> FUND TRANSFER INITIATION (MAKER SCREEN)
              </h4>
              <form onSubmit={handleInitiateTransfer} className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Select Customer */}
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">SELECT CORPORATE CLIENT</label>
                    <select
                      value={transferCustId}
                      onChange={(e) => setTransferCustId(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono cursor-pointer"
                    >
                      <option value="" disabled>-- Select Corporate --</option>
                      {customers.map(c => (
                        <option key={c.id} value={c.id} className="bg-slate-950">{c.companyName}</option>
                      ))}
                    </select>
                  </div>

                  {/* Select Maker User */}
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">SELECT INITIATING MAKER</label>
                    <select
                      value={transferUserId}
                      onChange={(e) => setTransferUserId(e.target.value)}
                      required
                      className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono cursor-pointer"
                    >
                      <option value="">-- Choose Maker --</option>
                      {activeMakers.map(m => (
                        <option key={m.id} value={m.id} className="bg-slate-950">{m.fullName} (Maker)</option>
                      ))}
                    </select>
                    {activeMakers.length === 0 && (
                      <span className="text-[9px] text-amber-500 font-mono mt-1 block">⚠️ No active MAKER users registered for this corporate</span>
                    )}
                  </div>

                  {/* Select Beneficiary */}
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">SELECT BENEFICIARY PAYEE</label>
                    <select
                      value={transferBeneId}
                      onChange={(e) => setTransferBeneId(e.target.value)}
                      required
                      className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono cursor-pointer"
                    >
                      <option value="">-- Choose Beneficiary --</option>
                      {filteredBeneficiaries.map(b => (
                        <option key={b.id} value={b.id} className="bg-slate-950">
                          {b.name} ({b.bankName} - Status: {b.status})
                        </option>
                      ))}
                    </select>
                    {filteredBeneficiaries.length === 0 && (
                      <span className="text-[9px] text-amber-500 font-mono mt-1 block">⚠️ No beneficiaries registered for this corporate</span>
                    )}
                  </div>

                  {/* Amount */}
                  <div>
                    <label className="text-[10px] font-mono text-slate-500 block mb-1">TRANSFER AMOUNT (USD)</label>
                    <input
                      type="number"
                      required
                      min="1"
                      step="0.01"
                      placeholder="0.00"
                      value={transferAmount}
                      onChange={(e) => setTransferAmount(e.target.value)}
                      className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] font-mono text-slate-500 block mb-1">PAYMENT REMARKS / INVOICE NUMBER</label>
                  <input
                    type="text"
                    placeholder="e.g. Inv-90218 Services payment"
                    value={transferRemarks}
                    onChange={(e) => setTransferRemarks(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-800 rounded px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-purple-500 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isProcessingTransfer}
                  className="w-full bg-purple-600 hover:bg-purple-500 text-white font-mono text-sm py-2 rounded-lg font-bold transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-purple-500/10"
                >
                  {isProcessingTransfer ? (
                    <>
                      <Send className="w-4 h-4 animate-bounce" /> Processing OpenFeign RPC Validation...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" /> Submit Transfer for Executive Approval
                    </>
                  )}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Tab 3: Checker Workflow */}
        {activeTab === 'approval' && (
          <div className="space-y-5 text-left">
            <div className="bg-slate-950 p-4 rounded-lg border border-slate-800 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div>
                <span className="text-[10px] text-slate-500 font-mono block">CHECKER AUTHORIZATION CONTEXT</span>
                <select
                  value={selectedCheckerId}
                  onChange={(e) => setSelectedCheckerId(e.target.value)}
                  className="bg-transparent border-0 text-slate-200 text-sm font-semibold font-mono focus:ring-0 cursor-pointer p-0 mt-0.5"
                >
                  <option value="" disabled>-- Authenticate Checker CFO --</option>
                  {activeCheckers.map(c => (
                    <option key={c.id} value={c.id} className="bg-slate-900 text-slate-200">{c.fullName} ({c.username})</option>
                  ))}
                </select>
                {activeCheckers.length === 0 && (
                  <span className="text-[10px] text-amber-500 font-mono block mt-1">⚠️ Add a user with role CHECKER in Setup to authorize approvals</span>
                )}
              </div>

              <div className="w-full md:w-auto">
                <label className="text-[10px] font-mono text-slate-500 block mb-1">CHECKER AUDIT REMARKS</label>
                <input
                  type="text"
                  placeholder="Enter audit notes here"
                  value={approvalRemarks}
                  onChange={(e) => setApprovalRemarks(e.target.value)}
                  className="w-full md:w-64 bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none focus:border-rose-500 font-mono"
                />
              </div>
            </div>

            {/* Awaiting approvals list */}
            <div className="space-y-4">
              <h4 className="font-mono text-xs text-rose-400 font-bold flex items-center gap-1.5">
                <PlusCircle className="w-4 h-4" /> PENDING TRANSACTION REQUESTS ({approvals.filter(a => a.status === 'PENDING').length})
              </h4>

              {approvals.filter(a => a.status === 'PENDING').length === 0 ? (
                <div className="bg-slate-950/40 border border-slate-800 border-dashed rounded-lg p-8 text-center text-slate-500 font-mono text-xs">
                  No transfers currently pending approval. Run a Maker transfer task first!
                </div>
              ) : (
                approvals.filter(a => a.status === 'PENDING').map(app => {
                  const tx = transfers.find(t => t.id === app.transferId);
                  const maker = users.find(u => u.id === tx?.initiatedByUserId);
                  const bene = beneficiaries.find(b => b.id === tx?.beneficiaryId);
                  
                  if (!tx) return null;

                  return (
                    <div key={app.id} className="bg-slate-950 border border-slate-800 rounded-lg p-4 space-y-4">
                      <div className="flex justify-between items-start border-b border-slate-900 pb-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-mono text-xs text-rose-400 font-semibold">{app.id}</span>
                            <span className="text-[9px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded font-mono font-medium">
                              PENDING CHECKER REVIEW
                            </span>
                          </div>
                          <span className="text-[10px] text-slate-400 font-mono mt-1 block">Created: {new Date(app.createdAt).toLocaleTimeString()}</span>
                        </div>
                        <span className="font-mono text-lg font-bold text-slate-100">${tx.amount.toLocaleString()} <span className="text-xs text-slate-400 font-normal">USD</span></span>
                      </div>

                      <div className="grid grid-cols-2 gap-3 text-xs font-mono text-slate-300">
                        <div>
                          <span className="text-[9px] text-slate-500 block">MAKER INITIATOR</span>
                          <span>{maker?.fullName || 'Sarah (System)'}</span>
                        </div>
                        <div>
                          <span className="text-[9px] text-slate-500 block">BENEFICIARY PAYEE</span>
                          <span>{bene?.name || 'Dynamic Corp'} ({bene?.bankName})</span>
                        </div>
                        <div className="col-span-2">
                          <span className="text-[9px] text-slate-500 block">REMARKS</span>
                          <span>{tx.remarks}</span>
                        </div>
                      </div>

                      {/* Maker Checker Decisions */}
                      <div className="flex gap-2.5 pt-2">
                        <button
                          onClick={() => handleProcessApproval(app.id, 'APPROVE')}
                          className="flex-1 bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs py-2 rounded font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <CheckCircle className="w-3.5 h-3.5" /> Approve & Execute
                        </button>
                        <button
                          onClick={() => handleProcessApproval(app.id, 'SEND_BACK')}
                          className="flex-1 bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs py-2 rounded font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5 border border-slate-700"
                        >
                          <RotateCcw className="w-3.5 h-3.5 text-amber-500" /> Send Back to Maker
                        </button>
                        <button
                          onClick={() => handleProcessApproval(app.id, 'REJECT')}
                          className="flex-1 bg-rose-950 hover:bg-rose-900 text-rose-400 border border-rose-800/40 font-mono text-xs py-2 rounded font-bold transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" /> Reject Transfer
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        )}

        {/* Tab 4: Audit Registry / History */}
        {activeTab === 'audit' && (
          <div className="space-y-4 text-left">
            <h4 className="font-mono text-xs text-slate-300 font-bold flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-sky-400" /> CIB TRANSACTION REGISTRY
            </h4>

            {transfers.length === 0 ? (
              <div className="bg-slate-950/40 border border-slate-800 border-dashed rounded-lg p-8 text-center text-slate-500 font-mono text-xs">
                No transfer records found in Database.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs font-mono">
                  <thead>
                    <tr className="border-b border-slate-800 text-slate-500">
                      <th className="py-2.5 px-3">TX_ID</th>
                      <th className="py-2.5 px-3">PAYEE</th>
                      <th className="py-2.5 px-3">AMOUNT</th>
                      <th className="py-2.5 px-3">STATUS</th>
                      <th className="py-2.5 px-3">LAST UPDATED</th>
                    </tr>
                  </thead>
                  <tbody>
                    {transfers.map(tx => {
                      const bene = beneficiaries.find(b => b.id === tx.beneficiaryId);
                      return (
                        <tr key={tx.id} className="border-b border-slate-800/40 hover:bg-slate-950/20 text-slate-300">
                          <td className="py-3 px-3 font-bold text-slate-200">{tx.id}</td>
                          <td className="py-3 px-3">{bene?.name || 'Beneficiary'}</td>
                          <td className="py-3 px-3 font-semibold text-slate-200">${tx.amount.toLocaleString()}</td>
                          <td className="py-3 px-3">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] font-medium border ${
                              tx.status === 'EXECUTED' ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' :
                              tx.status === 'REJECTED' ? 'bg-rose-500/10 text-rose-400 border-rose-500/20' :
                              tx.status === 'SENT_BACK' ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' :
                              'bg-purple-500/10 text-purple-400 border-purple-500/20 animate-pulse'
                            }`}>
                              {tx.status}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-slate-500">{new Date(tx.createdAt).toLocaleTimeString()}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Terminal logs panel */}
      <div className="lg:col-span-5 flex flex-col h-full">
        <div className="bg-slate-950 border border-slate-800 rounded-xl flex-1 flex flex-col overflow-hidden max-h-[580px] min-h-[460px]">
          {/* Header */}
          <div className="bg-slate-900 px-4 py-2.5 border-b border-slate-800 flex justify-between items-center select-none">
            <span className="font-mono text-xs font-semibold text-slate-300 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-emerald-400 animate-pulse" /> SPRING CLOUD LOGS & AUDIT TRAIL
            </span>
            <div className="flex gap-1">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80" />
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80" />
            </div>
          </div>

          {/* Logs Terminal Area */}
          <div className="flex-1 overflow-y-auto p-4 font-mono text-[11px] space-y-2.5 bg-slate-950 select-text scrollbar-thin scrollbar-thumb-slate-800 text-left">
            <AnimatePresence initial={false}>
              {logs.map((log) => {
                const isFeign = log.type === 'FEIGN_CALL';
                const isQuery = log.type === 'DB_QUERY';
                const isAudit = log.type === 'AUDIT';
                const isErr = log.type === 'ERROR';

                let badgeColor = 'bg-slate-900 text-slate-400 border-slate-800';
                if (isFeign) badgeColor = 'bg-purple-500/10 text-purple-400 border-purple-500/20';
                if (isQuery) badgeColor = 'bg-amber-500/10 text-amber-400 border-amber-500/20';
                if (isAudit) badgeColor = 'bg-sky-500/10 text-sky-400 border-sky-500/20';
                if (isErr) badgeColor = 'bg-rose-500/10 text-rose-400 border-rose-500/20';

                return (
                  <motion.div
                    key={log.id}
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-2 border border-slate-900 rounded bg-slate-950 hover:bg-slate-900/40 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-slate-600">[{new Date(log.timestamp).toLocaleTimeString()}]</span>
                      <span className={`text-[8px] uppercase tracking-wider px-1 py-0.5 rounded border font-bold ${badgeColor}`}>
                        {log.type}
                      </span>
                      <span className="text-emerald-500 font-bold">{log.service}</span>
                    </div>
                    <div className="text-slate-300 mt-1.5 leading-relaxed whitespace-pre-wrap">{log.message}</div>
                    {log.payload && (
                      <pre className="text-[10px] text-slate-500 mt-1 bg-slate-900 p-1.5 rounded overflow-x-auto max-w-full">
                        {log.payload}
                      </pre>
                    )}
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}

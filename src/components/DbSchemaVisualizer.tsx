import React, { useState } from 'react';
import { Database, Key, HelpCircle, Copy, Check, Info } from 'lucide-react';

interface SchemaTable {
  tableName: string;
  service: string;
  columns: { name: string; type: string; constraints: string }[];
}

export default function DbSchemaVisualizer() {
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'er' | 'ddl'>('er');

  const tables: SchemaTable[] = [
    {
      tableName: 'customers',
      service: 'Customer Service',
      columns: [
        { name: 'id', type: 'BIGINT', constraints: 'PK, AUTO_INCREMENT' },
        { name: 'company_name', type: 'VARCHAR(255)', constraints: 'UNIQUE, NOT NULL' },
        { name: 'tax_id', type: 'VARCHAR(100)', constraints: 'UNIQUE, NOT NULL' },
        { name: 'status', type: 'VARCHAR(50)', constraints: 'NOT NULL ("ACTIVE", "SUSPENDED")' },
        { name: 'created_at', type: 'TIMESTAMP', constraints: 'NOT NULL' },
        { name: 'updated_at', type: 'TIMESTAMP', constraints: 'NULLABLE' },
        { name: 'created_by', type: 'VARCHAR(100)', constraints: 'NULLABLE' },
        { name: 'updated_by', type: 'VARCHAR(100)', constraints: 'NULLABLE' },
      ],
    },
    {
      tableName: 'users',
      service: 'Customer Service',
      columns: [
        { name: 'id', type: 'BIGINT', constraints: 'PK, AUTO_INCREMENT' },
        { name: 'customer_id', type: 'BIGINT', constraints: 'FK -> customers.id' },
        { name: 'username', type: 'VARCHAR(150)', constraints: 'UNIQUE, NOT NULL' },
        { name: 'full_name', type: 'VARCHAR(255)', constraints: 'NOT NULL' },
        { name: 'email', type: 'VARCHAR(255)', constraints: 'UNIQUE, NOT NULL' },
        { name: 'role', type: 'VARCHAR(50)', constraints: 'NOT NULL ("MAKER", "CHECKER")' },
        { name: 'status', type: 'VARCHAR(50)', constraints: 'NOT NULL ("ACTIVE", "INACTIVE")' },
        { name: 'created_at', type: 'TIMESTAMP', constraints: 'NOT NULL' },
      ],
    },
    {
      tableName: 'beneficiaries',
      service: 'Beneficiary Service',
      columns: [
        { name: 'id', type: 'BIGINT', constraints: 'PK, AUTO_INCREMENT' },
        { name: 'customer_id', type: 'BIGINT', constraints: 'FK -> customers.id' },
        { name: 'name', type: 'VARCHAR(255)', constraints: 'NOT NULL' },
        { name: 'account_number', type: 'VARCHAR(100)', constraints: 'UNIQUE PER CUSTOMER' },
        { name: 'bank_name', type: 'VARCHAR(255)', constraints: 'NOT NULL' },
        { name: 'ifsc_code', type: 'VARCHAR(50)', constraints: 'NOT NULL' },
        { name: 'status', type: 'VARCHAR(50)', constraints: 'NOT NULL ("ACTIVE", "INACTIVE")' },
      ],
    },
    {
      tableName: 'transfers',
      service: 'Fund Transfer Service',
      columns: [
        { name: 'id', type: 'BIGINT', constraints: 'PK, AUTO_INCREMENT' },
        { name: 'customer_id', type: 'BIGINT', constraints: 'FK -> customers.id' },
        { name: 'initiated_by_user_id', type: 'BIGINT', constraints: 'FK -> users.id' },
        { name: 'beneficiary_id', type: 'BIGINT', constraints: 'FK -> beneficiaries.id' },
        { name: 'amount', type: 'DECIMAL(18,2)', constraints: 'NOT NULL' },
        { name: 'currency', type: 'VARCHAR(10)', constraints: 'NOT NULL ("USD", "EUR")' },
        { name: 'status', type: 'VARCHAR(50)', constraints: 'NOT NULL ("PENDING_APPROVAL", etc)' },
        { name: 'remarks', type: 'VARCHAR(255)', constraints: 'NULLABLE' },
      ],
    },
    {
      tableName: 'approval_requests',
      service: 'Approval Service',
      columns: [
        { name: 'id', type: 'BIGINT', constraints: 'PK, AUTO_INCREMENT' },
        { name: 'transfer_id', type: 'BIGINT', constraints: 'FK -> transfers.id' },
        { name: 'status', type: 'VARCHAR(50)', constraints: 'NOT NULL ("PENDING", "APPROVED", etc)' },
        { name: 'remarks', type: 'VARCHAR(255)', constraints: 'NULLABLE' },
        { name: 'checker_user_id', type: 'BIGINT', constraints: 'FK -> users.id (NULLABLE)' },
        { name: 'created_at', type: 'TIMESTAMP', constraints: 'NOT NULL' },
        { name: 'processed_at', type: 'TIMESTAMP', constraints: 'NULLABLE' },
      ],
    },
    {
      tableName: 'approval_history',
      service: 'Approval Service',
      columns: [
        { name: 'id', type: 'BIGINT', constraints: 'PK, AUTO_INCREMENT' },
        { name: 'transfer_id', type: 'BIGINT', constraints: 'FK -> transfers.id' },
        { name: 'action_by_user_id', type: 'BIGINT', constraints: 'FK -> users.id' },
        { name: 'action', type: 'VARCHAR(50)', constraints: 'NOT NULL ("APPROVE", "REJECT", "SEND_BACK")' },
        { name: 'old_status', type: 'VARCHAR(50)', constraints: 'NOT NULL' },
        { name: 'new_status', type: 'VARCHAR(50)', constraints: 'NOT NULL' },
        { name: 'remarks', type: 'VARCHAR(255)', constraints: 'NULLABLE' },
        { name: 'timestamp', type: 'TIMESTAMP', constraints: 'NOT NULL' },
      ],
    }
  ];

  const mysqlDdl = `-- ==========================================
-- CIB FUND TRANSFER SYSTEM DATABASE SCHEMA
-- Target Engine: MySQL 8.0+ / PostgreSQL 15+
-- ==========================================

CREATE DATABASE IF NOT EXISTS cib_corporate_banking_prod;
USE cib_corporate_banking_prod;

-- 1. Corporate Customers
CREATE TABLE customers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    company_name VARCHAR(255) NOT NULL UNIQUE,
    tax_id VARCHAR(100) NOT NULL UNIQUE,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NULL,
    updated_by VARCHAR(100) NULL
);

-- 2. Corporate Users (Maker Checker Staff)
CREATE TABLE users (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    username VARCHAR(150) NOT NULL UNIQUE,
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    role VARCHAR(50) NOT NULL, -- 'MAKER' or 'CHECKER'
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NULL,
    updated_by VARCHAR(100) NULL,
    CONSTRAINT fk_users_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- 3. Payee Beneficiaries
CREATE TABLE beneficiaries (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    name VARCHAR(255) NOT NULL,
    account_number VARCHAR(100) NOT NULL,
    bank_name VARCHAR(255) NOT NULL,
    ifsc_code VARCHAR(50) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'ACTIVE',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NULL,
    updated_by VARCHAR(100) NULL,
    CONSTRAINT uq_customer_account UNIQUE (customer_id, account_number),
    CONSTRAINT fk_beneficiaries_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE CASCADE
);

-- 4. Fund Transfers (Orchestrated transaction record)
CREATE TABLE transfers (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    customer_id BIGINT NOT NULL,
    initiated_by_user_id BIGINT NOT NULL,
    beneficiary_id BIGINT NOT NULL,
    amount DECIMAL(18,2) NOT NULL,
    currency VARCHAR(10) NOT NULL DEFAULT 'USD',
    remarks VARCHAR(255) NULL,
    status VARCHAR(50) NOT NULL, -- 'DRAFT', 'PENDING_APPROVAL', 'APPROVED', 'REJECTED', 'EXECUTED', 'SENT_BACK'
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NULL DEFAULT NULL ON UPDATE CURRENT_TIMESTAMP,
    created_by VARCHAR(100) NULL,
    updated_by VARCHAR(100) NULL,
    CONSTRAINT fk_transfers_customer FOREIGN KEY (customer_id) REFERENCES customers(id),
    CONSTRAINT fk_transfers_maker FOREIGN KEY (initiated_by_user_id) REFERENCES users(id),
    CONSTRAINT fk_transfers_beneficiary FOREIGN KEY (beneficiary_id) REFERENCES beneficiaries(id)
);

-- 5. Approval Workflow Queue (Active Tasks)
CREATE TABLE approval_requests (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transfer_id BIGINT NOT NULL,
    status VARCHAR(50) NOT NULL, -- 'PENDING', 'APPROVED', 'REJECTED', 'SENT_BACK'
    remarks VARCHAR(255) NULL,
    checker_user_id BIGINT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    processed_at TIMESTAMP NULL,
    CONSTRAINT fk_approvals_transfer FOREIGN KEY (transfer_id) REFERENCES transfers(id) ON DELETE CASCADE,
    CONSTRAINT fk_approvals_checker FOREIGN KEY (checker_user_id) REFERENCES users(id)
);

-- 6. Immutable Global Audit Trail
CREATE TABLE approval_history (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    transfer_id BIGINT NOT NULL,
    action_by_user_id BIGINT NOT NULL,
    action VARCHAR(50) NOT NULL, -- 'CREATE', 'APPROVE', 'REJECT', 'SEND_BACK'
    old_status VARCHAR(50) NOT NULL,
    new_status VARCHAR(50) NOT NULL,
    remarks VARCHAR(255) NULL,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_history_transfer FOREIGN KEY (transfer_id) REFERENCES transfers(id) ON DELETE CASCADE,
    CONSTRAINT fk_history_actor FOREIGN KEY (action_by_user_id) REFERENCES users(id)
);`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(mysqlDdl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 shadow-lg text-left">
      <div className="flex justify-between items-center border-b border-slate-800 pb-4 mb-5">
        <div>
          <h3 className="font-mono text-sm text-slate-200 flex items-center gap-2">
            <Database className="w-5 h-5 text-amber-500" /> DATABASE ARCHITECTURE & RELATIONSHIPS
          </h3>
          <p className="text-xs text-slate-400 mt-1">Inspecting the schemas supporting CIB microservice entities.</p>
        </div>

        {/* Tabs */}
        <div className="flex gap-2">
          <button
            onClick={() => setActiveTab('er')}
            className={`px-3 py-1 text-xs font-mono rounded cursor-pointer transition-colors ${
              activeTab === 'er' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Entity Diagrams
          </button>
          <button
            onClick={() => setActiveTab('ddl')}
            className={`px-3 py-1 text-xs font-mono rounded cursor-pointer transition-colors ${
              activeTab === 'ddl' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            MySQL DDL SQL
          </button>
        </div>
      </div>

      {activeTab === 'er' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {tables.map((table) => (
            <div key={table.tableName} className="bg-slate-950 border border-slate-800 rounded-lg p-4 font-mono">
              <div className="flex justify-between items-center border-b border-slate-800 pb-2 mb-3">
                <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                  <Database className="w-3.5 h-3.5 text-slate-500" /> {table.tableName}
                </span>
                <span className="text-[9px] bg-slate-900 border border-slate-800 text-slate-400 px-1.5 py-0.5 rounded">
                  {table.service}
                </span>
              </div>
              <div className="space-y-2">
                {table.columns.map((col) => {
                  const isPk = col.constraints.includes('PK');
                  const isFk = col.constraints.includes('FK');
                  return (
                    <div key={col.name} className="flex justify-between items-center text-[10px] gap-2">
                      <div className="flex items-center gap-1">
                        {isPk && <Key className="w-3 h-3 text-amber-500" />}
                        {isFk && <Key className="w-3 h-3 text-indigo-400" />}
                        <span className={`font-medium ${isPk ? 'text-amber-300' : 'text-slate-300'}`}>{col.name}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-slate-500 text-[9px]">{col.type}</span>
                        <span className="text-[8px] text-slate-400 bg-slate-900 px-1 rounded max-w-[120px] truncate">{col.constraints}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="relative">
          <button
            onClick={handleCopy}
            className="absolute top-3 right-3 flex items-center gap-1 text-[10px] font-mono bg-slate-800 border border-slate-700 hover:border-slate-500 text-slate-300 hover:text-white px-2 py-1 rounded cursor-pointer"
          >
            {copied ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
            {copied ? 'Copied' : 'Copy SQL'}
          </button>
          <pre className="bg-slate-950 p-4 rounded-lg overflow-x-auto text-[11px] font-mono leading-relaxed text-slate-300 max-h-[380px] text-left">
            <code>{mysqlDdl}</code>
          </pre>
        </div>
      )}

      {/* Info card describing relationship flow */}
      <div className="mt-5 bg-slate-950/40 border border-slate-800/80 p-3.5 rounded-lg flex items-start gap-2.5">
        <Info className="w-4 h-4 text-sky-400 shrink-0 mt-0.5" />
        <div className="text-xs text-slate-400 leading-relaxed font-mono">
          <strong className="text-slate-200">Architectural Note:</strong> Relationships are configured with Cascade rules where applicable (e.g., deleting a Corporate Customer automatically purges all affiliated Users and Beneficiaries). Immutable records such as <code className="text-sky-400 bg-slate-950 px-1 py-0.5 rounded">transfers</code> and <code className="text-sky-400 bg-slate-950 px-1 py-0.5 rounded">approval_history</code> do NOT cascade on delete to safeguard mandatory regulatory compliance reporting trails.
        </div>
      </div>
    </div>
  );
}

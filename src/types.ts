export interface CorporateCustomer {
  id: string;
  companyName: string;
  taxId: string;
  status: 'ACTIVE' | 'SUSPENDED';
  createdAt: string;
}

export interface CorporateUser {
  id: string;
  customerId: string;
  username: string;
  fullName: string;
  email: string;
  role: 'MAKER' | 'CHECKER';
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export interface Beneficiary {
  id: string;
  customerId: string;
  name: string;
  accountNumber: string;
  bankName: string;
  ifscCode: string;
  status: 'ACTIVE' | 'INACTIVE';
  createdAt: string;
}

export interface FundTransfer {
  id: string;
  customerId: string;
  initiatedByUserId: string;
  beneficiaryId: string;
  amount: number;
  currency: string;
  remarks: string;
  status: 'DRAFT' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED' | 'EXECUTED' | 'SENT_BACK';
  createdAt: string;
}

export interface ApprovalRequest {
  id: string;
  transferId: string;
  pendingWithRole: 'CHECKER';
  remarks: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED' | 'SENT_BACK';
  processedByUserId?: string;
  createdAt: string;
  processedAt?: string;
}

export interface SystemLog {
  id: string;
  timestamp: string;
  service: 'API_GATEWAY' | 'EUREKA_SERVER' | 'CUSTOMER_SERVICE' | 'BENEFICIARY_SERVICE' | 'TRANSFER_SERVICE' | 'APPROVAL_SERVICE' | 'CONFIG_SERVER';
  type: 'INFO' | 'FEIGN_CALL' | 'DB_QUERY' | 'ERROR' | 'AUDIT';
  message: string;
  payload?: string;
}

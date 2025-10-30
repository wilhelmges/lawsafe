export interface FormField {
  id: string;
  label: string;
  type: 'text' | 'textarea' | 'email' | 'date';
  required: boolean;
}

export interface ClientRequest {
  id: string;
  clientWallet: string;
  topic: string;
  formFields: FormField[];
  formData: Record<string, string>;
  documentHashes: string[];
  timestamp: number;
  status: 'pending' | 'proposal_received' | 'approved' | 'completed';
  selectedProposalId?: string;
}

export interface LawyerProposal {
  id: string;
  requestId: string;
  lawyerWallet: string;
  emailBody: string;
  selectedFields: string[];
  aiPrompt: string;
  timestamp: number;
  status: 'pending' | 'selected' | 'rejected';
}

export interface GovernmentResponse {
  requestId: string;
  rawResponse: string;
  aiSummary: string;
  timestamp: number;
}

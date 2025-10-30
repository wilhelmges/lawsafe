import { createContext, useContext, useState, ReactNode } from 'react';
import { ClientRequest, LawyerProposal, GovernmentResponse } from '../types';

interface DataContextType {
  requests: ClientRequest[];
  proposals: LawyerProposal[];
  responses: GovernmentResponse[];
  addRequest: (request: ClientRequest) => void;
  addProposal: (proposal: LawyerProposal) => void;
  addResponse: (response: GovernmentResponse) => void;
  selectProposal: (requestId: string, proposalId: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<ClientRequest[]>([]);
  const [proposals, setProposals] = useState<LawyerProposal[]>([]);
  const [responses, setResponses] = useState<GovernmentResponse[]>([]);

  const addRequest = (request: ClientRequest) => {
    setRequests(prev => [...prev, request]);
  };

  const addProposal = (proposal: LawyerProposal) => {
    setProposals(prev => [...prev, proposal]);
    setRequests(prev => prev.map(req => 
      req.id === proposal.requestId 
        ? { ...req, status: 'proposal_received' }
        : req
    ));
  };

  const addResponse = (response: GovernmentResponse) => {
    setResponses(prev => [...prev, response]);
    setRequests(prev => prev.map(req => 
      req.id === response.requestId 
        ? { ...req, status: 'completed' }
        : req
    ));
  };

  const selectProposal = (requestId: string, proposalId: string) => {
    setRequests(prev => prev.map(req => 
      req.id === requestId 
        ? { ...req, selectedProposalId: proposalId, status: 'approved' }
        : req
    ));
    setProposals(prev => prev.map(prop => 
      prop.id === proposalId 
        ? { ...prop, status: 'selected' }
        : prop.requestId === requestId
        ? { ...prop, status: 'rejected' }
        : prop
    ));
  };

  return (
    <DataContext.Provider value={{
      requests,
      proposals,
      responses,
      addRequest,
      addProposal,
      addResponse,
      selectProposal
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (!context) {
    throw new Error('useData must be used within DataProvider');
  }
  return context;
}

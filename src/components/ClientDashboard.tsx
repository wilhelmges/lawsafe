import { useState } from 'react';
import { Upload, FileText, Send, CheckCircle } from 'lucide-react';
import { useWallet } from '../contexts/WalletContext';
import { useData } from '../contexts/DataContext';
import { storeClientData } from '../lib/storage';
import { ClientRequest, FormField } from '../types';

const defaultFormFields: FormField[] = [
  { id: 'fullName', label: 'Full Name', type: 'text', required: true },
  { id: 'email', label: 'Email Address', type: 'email', required: true },
  { id: 'phone', label: 'Phone Number', type: 'text', required: true },
  { id: 'address', label: 'Residential Address', type: 'textarea', required: true },
  { id: 'caseDescription', label: 'Case Description', type: 'textarea', required: true },
];

export function ClientDashboard() {
  const { publicKey } = useWallet();
  const { requests, proposals, responses, addRequest, selectProposal } = useData();
  const [activeTab, setActiveTab] = useState<'new' | 'requests'>('new');
  
  const [topic, setTopic] = useState('');
  const [formData, setFormData] = useState<Record<string, string>>({});
  const [documents, setDocuments] = useState<File[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const myRequests = requests.filter(r => r.clientWallet === publicKey);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      setDocuments(Array.from(e.target.files));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicKey) return;

    setSubmitting(true);
    try {
      const { dataHash, documentHashes } = await storeClientData(formData, documents);

      const request: ClientRequest = {
        id: `req_${Date.now()}`,
        clientWallet: publicKey,
        topic,
        formFields: defaultFormFields,
        formData,
        documentHashes,
        timestamp: Date.now(),
        status: 'pending'
      };

      addRequest(request);
      
      // Reset form
      setTopic('');
      setFormData({});
      setDocuments([]);
      setActiveTab('requests');
    } catch (error) {
      console.error('Error submitting request:', error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSelectProposal = (requestId: string, proposalId: string) => {
    selectProposal(requestId, proposalId);
  };

  const getProposalsForRequest = (requestId: string) => {
    return proposals.filter(p => p.requestId === requestId);
  };

  const getResponseForRequest = (requestId: string) => {
    return responses.find(r => r.requestId === requestId);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Client Dashboard</h1>

      <div className="flex gap-4 mb-6">
        <button
          onClick={() => setActiveTab('new')}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'new'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          New Request
        </button>
        <button
          onClick={() => setActiveTab('requests')}
          className={`px-6 py-2 rounded-lg font-medium transition-colors ${
            activeTab === 'requests'
              ? 'bg-primary text-primary-foreground'
              : 'bg-secondary text-secondary-foreground hover:bg-secondary/80'
          }`}
        >
          My Requests ({myRequests.length})
        </button>
      </div>

      {activeTab === 'new' && (
        <div className="bg-card rounded-lg p-6 border border-border">
          <h2 className="text-2xl font-semibold mb-6">Submit New Request</h2>
          
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-sm font-medium mb-2">Request Topic</label>
              <input
                type="text"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                placeholder="e.g., Property Dispute, Tax Issue, etc."
                required
              />
            </div>

            <div className="space-y-4">
              <h3 className="text-lg font-medium">Personal Information</h3>
              {defaultFormFields.map(field => (
                <div key={field.id}>
                  <label className="block text-sm font-medium mb-2">
                    {field.label} {field.required && <span className="text-destructive">*</span>}
                  </label>
                  {field.type === 'textarea' ? (
                    <textarea
                      value={formData[field.id] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-input bg-background min-h-24"
                      required={field.required}
                    />
                  ) : (
                    <input
                      type={field.type}
                      value={formData[field.id] || ''}
                      onChange={(e) => setFormData({ ...formData, [field.id]: e.target.value })}
                      className="w-full px-4 py-2 rounded-lg border border-input bg-background"
                      required={field.required}
                    />
                  )}
                </div>
              ))}
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">
                Upload Documents (Passport, Tax ID, etc.)
              </label>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <Upload className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <input
                  type="file"
                  multiple
                  onChange={handleFileChange}
                  className="hidden"
                  id="file-upload"
                  accept=".pdf,.jpg,.jpeg,.png"
                />
                <label
                  htmlFor="file-upload"
                  className="cursor-pointer text-primary hover:underline"
                >
                  Click to upload files
                </label>
                {documents.length > 0 && (
                  <div className="mt-4 space-y-2">
                    {documents.map((doc, idx) => (
                      <div key={idx} className="flex items-center justify-center gap-2 text-sm">
                        <FileText className="h-4 w-4" />
                        {doc.name}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting || !topic || documents.length === 0}
              className="w-full bg-primary text-primary-foreground py-3 rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              <Send className="h-5 w-5" />
              {submitting ? 'Submitting...' : 'Submit Request'}
            </button>
          </form>
        </div>
      )}

      {activeTab === 'requests' && (
        <div className="space-y-6">
          {myRequests.length === 0 ? (
            <div className="bg-card rounded-lg p-12 border border-border text-center">
              <FileText className="mx-auto h-16 w-16 text-muted-foreground mb-4" />
              <p className="text-muted-foreground">No requests yet. Create your first request!</p>
            </div>
          ) : (
            myRequests.map(request => {
              const requestProposals = getProposalsForRequest(request.id);
              const response = getResponseForRequest(request.id);

              return (
                <div key={request.id} className="bg-card rounded-lg p-6 border border-border">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="text-xl font-semibold">{request.topic}</h3>
                      <p className="text-sm text-muted-foreground">
                        Submitted: {new Date(request.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      request.status === 'pending' ? 'bg-yellow-500/20 text-yellow-600' :
                      request.status === 'proposal_received' ? 'bg-blue-500/20 text-blue-600' :
                      request.status === 'approved' ? 'bg-green-500/20 text-green-600' :
                      'bg-purple-500/20 text-purple-600'
                    }`}>
                      {request.status.replace('_', ' ').toUpperCase()}
                    </span>
                  </div>

                  {requestProposals.length > 0 && (
                    <div className="mt-6">
                      <h4 className="font-medium mb-4">Lawyer Proposals ({requestProposals.length})</h4>
                      <div className="space-y-4">
                        {requestProposals.map(proposal => (
                          <div key={proposal.id} className="bg-secondary/50 rounded-lg p-4">
                            <div className="flex items-start justify-between mb-2">
                              <p className="text-sm text-muted-foreground">
                                From: {proposal.lawyerWallet.slice(0, 8)}...
                              </p>
                              {proposal.status === 'selected' && (
                                <span className="flex items-center gap-1 text-green-600 text-sm">
                                  <CheckCircle className="h-4 w-4" />
                                  Selected
                                </span>
                              )}
                            </div>
                            <p className="text-sm mb-3">
                              Fields to include: {proposal.selectedFields.join(', ')}
                            </p>
                            {request.status === 'proposal_received' && proposal.status === 'pending' && (
                              <button
                                onClick={() => handleSelectProposal(request.id, proposal.id)}
                                className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm hover:bg-primary/90"
                              >
                                Select This Proposal
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {response && (
                    <div className="mt-6 bg-green-500/10 rounded-lg p-4 border border-green-500/20">
                      <h4 className="font-medium mb-2 text-green-600">Government Response Received</h4>
                      <div className="bg-background rounded p-4 text-sm whitespace-pre-wrap">
                        {response.rawResponse}
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}

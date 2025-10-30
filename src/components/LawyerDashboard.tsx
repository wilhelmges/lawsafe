import { useState } from 'react';
import { useWallet } from '../contexts/WalletContext';
import { useData } from '../contexts/DataContext';
import { LawyerProposal } from '../types';
import { sendEmail, simulateGovernmentResponse } from '../lib/email';
import { retrieveClientData } from '../lib/storage';
import { processWithAI } from '../lib/ai';
import { Briefcase, Send, Sparkles } from 'lucide-react';

export function LawyerDashboard() {
  const { publicKey } = useWallet();
  const { requests, proposals, addProposal, addResponse, responses } = useData();
  const [selectedRequest, setSelectedRequest] = useState<string | null>(null);
  const [emailBody, setEmailBody] = useState('');
  const [selectedFields, setSelectedFields] = useState<string[]>([]);
  const [aiPrompt, setAiPrompt] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const availableRequests = requests.filter(r => r.status === 'pending' || r.status === 'proposal_received');
  const myProposals = proposals.filter(p => p.lawyerWallet === publicKey);
  const selectedProposals = myProposals.filter(p => p.status === 'selected');

  const handleSubmitProposal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!publicKey || !selectedRequest) return;

    const proposal: LawyerProposal = {
      id: `prop_${Date.now()}`,
      requestId: selectedRequest,
      lawyerWallet: publicKey,
      emailBody,
      selectedFields,
      aiPrompt,
      timestamp: Date.now(),
      status: 'pending'
    };

    addProposal(proposal);
    
    // Reset form
    setSelectedRequest(null);
    setEmailBody('');
    setSelectedFields([]);
    setAiPrompt('');
  };

  const handleSendEmail = async (proposalId: string) => {
    setSubmitting(true);
    try {
      const proposal = proposals.find(p => p.id === proposalId);
      if (!proposal) return;

      const request = requests.find(r => r.id === proposal.requestId);
      if (!request) return;

      // Retrieve client data
      const { formData, documents } = await retrieveClientData(
        request.id,
        request.documentHashes
      );

      // Build email body with selected fields
      let fullEmailBody = proposal.emailBody + '\n\n';
      proposal.selectedFields.forEach(fieldId => {
        const field = request.formFields.find(f => f.id === fieldId);
        if (field && formData[fieldId]) {
          fullEmailBody += `${field.label}: ${formData[fieldId]}\n`;
        }
      });

      // Convert documents to attachments
      const attachments = documents.map((doc: any) => ({
        name: doc.name,
        data: new Uint8Array(doc.data)
      }));

      // Send email
      await sendEmail(
        'government@example.com',
        `Legal Request: ${request.topic}`,
        fullEmailBody,
        attachments
      );

      // Simulate government response
      const govResponse = await simulateGovernmentResponse(request.id);
      
      // Process with AI
      const aiSummary = await processWithAI(proposal.aiPrompt, govResponse);

      addResponse({
        requestId: request.id,
        rawResponse: govResponse,
        aiSummary,
        timestamp: Date.now()
      });

      alert('Email sent successfully! Government response received and processed.');
    } catch (error) {
      console.error('Error sending email:', error);
      alert('Error sending email. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  const getResponseSummary = (requestId: string) => {
    return responses.find(r => r.requestId === requestId);
  };

  return (
    <div className="max-w-6xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-8">Lawyer Dashboard</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        <div className="bg-card rounded-lg p-6 border border-border">
          <h2 className="text-xl font-semibold mb-4">Available Requests</h2>
          {availableRequests.length === 0 ? (
            <p className="text-muted-foreground">No requests available</p>
          ) : (
            <div className="space-y-3">
              {availableRequests.map(request => (
                <div
                  key={request.id}
                  onClick={() => setSelectedRequest(request.id)}
                  className={`p-4 rounded-lg border cursor-pointer transition-colors ${
                    selectedRequest === request.id
                      ? 'border-primary bg-primary/5'
                      : 'border-border hover:border-primary/50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <h3 className="font-medium">{request.topic}</h3>
                      <p className="text-sm text-muted-foreground">
                        {new Date(request.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    <Briefcase className="h-5 w-5 text-muted-foreground" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-card rounded-lg p-6 border border-border">
          <h2 className="text-xl font-semibold mb-4">Create Proposal</h2>
          {!selectedRequest ? (
            <p className="text-muted-foreground">Select a request to create a proposal</p>
          ) : (
            <form onSubmit={handleSubmitProposal} className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Email Body Template</label>
                <textarea
                  value={emailBody}
                  onChange={(e) => setEmailBody(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-input bg-background min-h-32"
                  placeholder="Dear Government Office,&#10;&#10;I am writing to request..."
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Select Fields to Include</label>
                <div className="space-y-2">
                  {requests.find(r => r.id === selectedRequest)?.formFields.map(field => (
                    <label key={field.id} className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={selectedFields.includes(field.id)}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedFields([...selectedFields, field.id]);
                          } else {
                            setSelectedFields(selectedFields.filter(f => f !== field.id));
                          }
                        }}
                        className="rounded"
                      />
                      <span className="text-sm">{field.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">AI Prompt for Response Processing</label>
                <textarea
                  value={aiPrompt}
                  onChange={(e) => setAiPrompt(e.target.value)}
                  className="w-full px-4 py-2 rounded-lg border border-input bg-background min-h-24"
                  placeholder="Summarize the key points and provide recommendations..."
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full bg-primary text-primary-foreground py-2 rounded-lg font-medium hover:bg-primary/90 flex items-center justify-center gap-2"
              >
                <Send className="h-4 w-4" />
                Submit Proposal
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="bg-card rounded-lg p-6 border border-border">
        <h2 className="text-xl font-semibold mb-4">My Selected Proposals</h2>
        {selectedProposals.length === 0 ? (
          <p className="text-muted-foreground">No selected proposals yet</p>
        ) : (
          <div className="space-y-4">
            {selectedProposals.map(proposal => {
              const request = requests.find(r => r.id === proposal.requestId);
              const responseSummary = getResponseSummary(proposal.requestId);

              return (
                <div key={proposal.id} className="border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-medium">{request?.topic}</h3>
                      <p className="text-sm text-muted-foreground">
                        Selected on {new Date(proposal.timestamp).toLocaleDateString()}
                      </p>
                    </div>
                    {!responseSummary && (
                      <button
                        onClick={() => handleSendEmail(proposal.id)}
                        disabled={submitting}
                        className="bg-primary text-primary-foreground px-4 py-2 rounded-lg text-sm hover:bg-primary/90 disabled:opacity-50 flex items-center gap-2"
                      >
                        <Send className="h-4 w-4" />
                        {submitting ? 'Sending...' : 'Send Email'}
                      </button>
                    )}
                  </div>

                  {responseSummary && (
                    <div className="bg-purple-500/10 rounded-lg p-4 border border-purple-500/20">
                      <div className="flex items-center gap-2 mb-2">
                        <Sparkles className="h-5 w-5 text-purple-600" />
                        <h4 className="font-medium text-purple-600">AI Summary</h4>
                      </div>
                      <div className="text-sm whitespace-pre-wrap">
                        {responseSummary.aiSummary}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

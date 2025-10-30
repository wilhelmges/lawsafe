// Simulated email sending (in production, use a backend service)
export async function sendEmail(
  to: string,
  subject: string,
  body: string,
  attachments: Array<{ name: string; data: Uint8Array }>
): Promise<boolean> {
  console.log('Sending email to:', to);
  console.log('Subject:', subject);
  console.log('Body:', body);
  console.log('Attachments:', attachments.length);
  
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Store in simulated inbox
  const emailData = {
    to,
    subject,
    body,
    attachments: attachments.map(a => ({ name: a.name, size: a.data.length })),
    timestamp: Date.now()
  };
  
  localStorage.setItem(`email_${Date.now()}`, JSON.stringify(emailData));
  
  return true;
}

export async function simulateGovernmentResponse(requestId: string): Promise<string> {
  // Simulate government response after delay
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  return `Dear Applicant,

We have received your request regarding legal assistance. After reviewing the submitted documents and information, we can confirm the following:

1. Your application has been processed
2. All required documents have been verified
3. The case has been assigned reference number: REF-${requestId.slice(0, 8)}

Please allow 5-10 business days for further processing. You will be notified of any updates via email.

Best regards,
Government Legal Department`;
}

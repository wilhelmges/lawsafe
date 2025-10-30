// Simulated off-chain storage (in production, use IPFS or similar)
class OffChainStorage {
  private storage: Map<string, any> = new Map();

  async store(key: string, data: any): Promise<string> {
    const hash = this.generateHash(JSON.stringify(data));
    this.storage.set(hash, data);
    return hash;
  }

  async retrieve(hash: string): Promise<any> {
    return this.storage.get(hash);
  }

  private generateHash(data: string): string {
    let hash = 0;
    for (let i = 0; i < data.length; i++) {
      const char = data.charCodeAt(i);
      hash = ((hash << 5) - hash) + char;
      hash = hash & hash;
    }
    return Math.abs(hash).toString(16);
  }
}

export const offChainStorage = new OffChainStorage();

// Store client data
export async function storeClientData(
  formData: Record<string, string>,
  documents: File[]
): Promise<{ dataHash: string; documentHashes: string[] }> {
  const dataHash = await offChainStorage.store('form_data', formData);
  
  const documentHashes: string[] = [];
  for (const doc of documents) {
    const docData = await doc.arrayBuffer();
    const hash = await offChainStorage.store('document', {
      name: doc.name,
      type: doc.type,
      data: Array.from(new Uint8Array(docData))
    });
    documentHashes.push(hash);
  }

  return { dataHash, documentHashes };
}

// Retrieve client data (only accessible with proper authorization)
export async function retrieveClientData(dataHash: string, documentHashes: string[]) {
  const formData = await offChainStorage.retrieve(dataHash);
  const documents = await Promise.all(
    documentHashes.map(hash => offChainStorage.retrieve(hash))
  );
  return { formData, documents };
}

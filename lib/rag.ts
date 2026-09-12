import { cosineSimilarity } from './utils';

// In-memory vector store (persists per session; for prod, use Supabase pgvector)
interface VectorEntry {
  id: string;
  documentId: string;
  documentName: string;
  chunk: string;
  embedding: number[];
}

class VectorStore {
  private entries: VectorEntry[] = [];

  add(entry: VectorEntry) {
    this.entries.push(entry);
  }

  search(queryEmbedding: number[], topK = 4, documentIds?: string[]): VectorEntry[] {
    let pool = this.entries;
    if (documentIds && documentIds.length > 0) {
      pool = pool.filter((e) => documentIds.includes(e.documentId));
    }

    return pool
      .map((e) => ({ ...e, score: cosineSimilarity(queryEmbedding, e.embedding) }))
      .sort((a: any, b: any) => b.score - a.score)
      .slice(0, topK);
  }

  removeDocument(documentId: string) {
    this.entries = this.entries.filter((e) => e.documentId !== documentId);
  }

  count(documentId?: string): number {
    if (documentId) return this.entries.filter((e) => e.documentId === documentId).length;
    return this.entries.length;
  }

  clear() {
    this.entries = [];
  }
}

export const vectorStore = new VectorStore();

// Simple TF-IDF based embedding (no API needed)
export function createLocalEmbedding(text: string, vocabSize = 1536): number[] {
  const words = text.toLowerCase().split(/\W+/).filter(Boolean);
  const embedding = new Array(vocabSize).fill(0);

  words.forEach((word) => {
    let hash = 0;
    for (let i = 0; i < word.length; i++) {
      hash = (hash * 31 + word.charCodeAt(i)) % vocabSize;
    }
    embedding[Math.abs(hash)] += 1;

    // Bigrams for better semantic capture
    const bigram = word.slice(0, 3);
    let biHash = 0;
    for (let i = 0; i < bigram.length; i++) {
      biHash = (biHash * 53 + bigram.charCodeAt(i)) % vocabSize;
    }
    embedding[(Math.abs(biHash) + 768) % vocabSize] += 0.5;
  });

  // L2 normalize
  const norm = Math.sqrt(embedding.reduce((s, v) => s + v * v, 0)) + 1e-8;
  return embedding.map((v) => v / norm);
}

export async function getEmbedding(text: string): Promise<number[]> {
  // Try HuggingFace first
  const hfKey = process.env.HUGGINGFACE_API_KEY;
  if (hfKey) {
    try {
      const res = await fetch(
        'https://api-inference.huggingface.co/pipeline/feature-extraction/sentence-transformers/all-MiniLM-L6-v2',
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${hfKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ inputs: text.slice(0, 512) }),
        }
      );
      if (res.ok) {
        const data = await res.json();
        if (Array.isArray(data) && Array.isArray(data[0])) {
          return data[0] as number[];
        }
        if (Array.isArray(data)) return data as number[];
      }
    } catch {
      // fallback to local
    }
  }

  return createLocalEmbedding(text);
}

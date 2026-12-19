// Ultra-AI RAG MVP module — chunking, embedding interface, retrieval contract.
export interface Chunk {
  id: string;
  text: string;
  embedding?: number[];
  metadata?: Record<string, unknown>;
}
export interface Retriever {
  retrieve(query: string, topK?: number): Promise<Chunk[]>;
}
export interface Embedder {
  embed(texts: string[]): Promise<number[][]>;
}
export const RAG_VERSION = '0.1.0';

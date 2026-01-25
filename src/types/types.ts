export type ChunkingMode = 'fixed' | 'section' | 'semantic';

export type EmbeddingProvider = 'openai' | 'local' | 'cohere';

export interface DocumentTypeOption {
  id: string;
  label: string;
  description: string;
}

export interface OutlineItem {
  level: number;
  title: string;
  start: number;
  end: number;
  length: number;
}

export interface AnalysisResult {
  charCount: number;
  wordCount: number;
  tokenEstimate: number;
  paragraphs: number;
  outline: OutlineItem[];
}

export interface PipelineConfig {
  chunking_mode: ChunkingMode;
  chunk_size: number;
  chunk_overlap: number;
  include_section_path: boolean;
  metadata_schema: string[];
  embedding_provider: EmbeddingProvider;
  tags: string[];
}

export interface ApiAnalyzePayload {
  text: string;
  docType: string;
  questions: string[];
}

export interface ApiCodePayload {
  text: string;
  docType: string;
  config: PipelineConfig;
}

export interface ApiClient {
  analyzeDocument(payload: ApiAnalyzePayload): Promise<AnalysisResult>;
  generatePythonCode(payload: ApiCodePayload): Promise<string>;
}

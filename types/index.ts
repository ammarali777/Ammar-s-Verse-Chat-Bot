export interface Message {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: number;
  sources?: DocumentSource[];
}

export interface Chat {
  id: string;
  title: string;
  messages: Message[];
  createdAt: number;
  updatedAt: number;
  model: string;
}

export interface Memory {
  id: string;
  key: string;
  value: string;
  category: 'preference' | 'fact' | 'context' | 'goal';
  createdAt: number;
}

export interface Document {
  id: string;
  name: string;
  size: number;
  type: string;
  uploadedAt: number;
  chunks: number;
  status: 'processing' | 'ready' | 'error';
}

export interface DocumentSource {
  documentId: string;
  documentName: string;
  chunk: string;
  score: number;
}

export interface AppSettings {
  model: string;
  temperature: number;
  voiceEnabled: boolean;
  voiceAutoPlay: boolean;
  memoryEnabled: boolean;
  ragEnabled: boolean;
  streamingEnabled: boolean;
  personality: 'default' | 'concise' | 'detailed' | 'creative' | 'technical';
  theme: 'void' | 'aurora' | 'ember';
}

export interface VoiceState {
  isListening: boolean;
  isSpeaking: boolean;
  transcript: string;
  supported: boolean;
}

export type ModelOption = {
  id: string;
  name: string;
  provider: string;
  free: boolean;
  description: string;
};

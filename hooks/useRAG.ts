'use client';

import { useCallback } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { useAppStore } from '@/store';
import type { Document } from '@/types';

export function useRAG() {
  const { addDocument, removeDocument, updateDocumentStatus } = useAppStore();

  const uploadDocument = useCallback(async (file: File): Promise<boolean> => {
    const id = uuidv4();
    const doc: Document = {
      id,
      name: file.name,
      size: file.size,
      type: file.type || 'text/plain',
      uploadedAt: Date.now(),
      chunks: 0,
      status: 'processing',
    };

    addDocument(doc);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('documentId', id);
      formData.append('documentName', file.name);

      const res = await fetch('/api/rag', {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error || 'Upload failed');
      }

      const data = await res.json();
      updateDocumentStatus(id, 'ready', data.chunks);
      return true;
    } catch (err) {
      console.error('Upload error:', err);
      updateDocumentStatus(id, 'error');
      return false;
    }
  }, [addDocument, updateDocumentStatus]);

  const deleteDocument = useCallback(async (id: string) => {
    try {
      await fetch('/api/rag', {
        method: 'DELETE',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ documentId: id }),
      });
    } catch {}
    removeDocument(id);
  }, [removeDocument]);

  const acceptedTypes = [
    'application/pdf',
    'text/plain',
    'text/markdown',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/html',
    'application/json',
  ];

  const maxSizeMB = 10;

  const validateFile = (file: File): string | null => {
    if (file.size > maxSizeMB * 1024 * 1024) {
      return `File too large. Max ${maxSizeMB}MB.`;
    }
    const ext = file.name.split('.').pop()?.toLowerCase();
    const validExts = ['pdf', 'txt', 'md', 'docx', 'html', 'json', 'ts', 'js', 'py', 'csv'];
    if (!validExts.includes(ext || '')) {
      return `Unsupported file type. Use: ${validExts.join(', ')}`;
    }
    return null;
  };

  return { uploadDocument, deleteDocument, validateFile, acceptedTypes, maxSizeMB };
}

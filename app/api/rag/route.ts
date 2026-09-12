import { NextRequest, NextResponse } from 'next/server';
import { getEmbedding, vectorStore } from '@/lib/rag';
import { chunkText } from '@/lib/utils';
import { v4 as uuidv4 } from 'uuid';

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get('file') as File;
    const documentId = formData.get('documentId') as string;
    const documentName = formData.get('documentName') as string;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    const text = await extractText(file);

    if (!text || text.length < 10) {
      return NextResponse.json({ error: 'Could not extract text from file' }, { status: 400 });
    }

    const chunks = chunkText(text, 400, 40);

    let processed = 0;
    for (const chunk of chunks.slice(0, 100)) {
      // Limit to 100 chunks
      if (!chunk.trim()) continue;
      try {
        const embedding = await getEmbedding(chunk);
        vectorStore.add({
          id: uuidv4(),
          documentId,
          documentName,
          chunk,
          embedding,
        });
        processed++;
      } catch (e) {
        console.error('Embedding error for chunk:', e);
      }
    }

    return NextResponse.json({
      success: true,
      chunks: processed,
      totalChunks: chunks.length,
      textLength: text.length,
    });
  } catch (err) {
    console.error('RAG upload error:', err);
    return NextResponse.json({ error: 'Failed to process document' }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { documentId } = await req.json();
    vectorStore.removeDocument(documentId);
    return NextResponse.json({ success: true });
  } catch {
    return NextResponse.json({ error: 'Failed to remove document' }, { status: 500 });
  }
}

async function extractText(file: File): Promise<string> {
  const buffer = await file.arrayBuffer();
  const bytes = new Uint8Array(buffer);

  if (file.name.endsWith('.pdf') || file.type === 'application/pdf') {
    try {
      const pdfParse = (await import('pdf-parse')).default;
      const data = await pdfParse(Buffer.from(bytes));
      return data.text;
    } catch (e) {
      console.error('PDF parse error:', e);
      // Try reading as text fallback
      return new TextDecoder().decode(bytes);
    }
  }

  if (
    file.name.endsWith('.docx') ||
    file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ) {
    try {
      const mammoth = await import('mammoth');
      const result = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
      return result.value;
    } catch (e) {
      console.error('DOCX parse error:', e);
      return '';
    }
  }

  // Plain text / markdown / code files
  return new TextDecoder().decode(bytes);
}

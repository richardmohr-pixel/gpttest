import type { ApiAnalyzePayload, ApiClient, ApiCodePayload, AnalysisResult, OutlineItem } from '../types/types';

const outlineHeuristic = (text: string): OutlineItem[] => {
  const lines = text.split(/\r?\n/);
  const outline: OutlineItem[] = [];
  let cursor = 0;

  lines.forEach((line) => {
    const trimmed = line.trim();
    const lineStart = cursor;
    const lineEnd = cursor + line.length;
    cursor += line.length + 1;

    if (!trimmed) {
      return;
    }

    let level = 0;
    let title = '';

    if (/^#{1,6}\s/.test(trimmed)) {
      level = Math.min(trimmed.match(/^#{1,6}/)?.[0].length ?? 1, 6);
      title = trimmed.replace(/^#{1,6}\s*/, '');
    } else if (/^\d+(\.\d+)*\s+/.test(trimmed)) {
      level = trimmed.split(' ')[0].split('.').length;
      title = trimmed.replace(/^\d+(\.\d+)*\s+/, '');
    } else if (trimmed === trimmed.toUpperCase() && trimmed.length > 4) {
      level = 1;
      title = trimmed;
    } else if (trimmed.endsWith(':')) {
      level = 2;
      title = trimmed.replace(/:$/, '');
    }

    if (level > 0 && title) {
      outline.push({
        level,
        title,
        start: lineStart,
        end: lineEnd,
        length: line.length
      });
    }
  });

  return outline;
};

const buildPythonScript = (payload: ApiCodePayload) => {
  const { docType, config } = payload;
  const metadataKeys = config.metadata_schema.join(', ');

  return `"""
Generated RAG preprocessing pipeline
Document type: ${docType}
Chunking mode: ${config.chunking_mode}
"""
from __future__ import annotations

import argparse
import json
import os
import re
import uuid
from dataclasses import dataclass
from datetime import datetime
from pathlib import Path
from typing import Iterable, List


@dataclass
class OutlineItem:
    level: int
    title: str
    start: int
    end: int
    length: int


def load_document(path: str | None, raw_text: str | None) -> str:
    if path:
        return Path(path).read_text(encoding="utf-8")
    if raw_text:
        return raw_text
    raise ValueError("Provide --path or --text")


def extract_outline(text: str) -> List[OutlineItem]:
    outline: List[OutlineItem] = []
    cursor = 0
    for line in text.splitlines():
        trimmed = line.strip()
        line_start = cursor
        line_end = cursor + len(line)
        cursor += len(line) + 1
        if not trimmed:
            continue
        level = 0
        title = ""
        if re.match(r"^#{1,6}\\s", trimmed):
            level = len(re.match(r"^#{1,6}", trimmed).group(0))
            title = re.sub(r"^#{1,6}\\s*", "", trimmed)
        elif re.match(r"^\\d+(\\.\\d+)*\\s+", trimmed):
            level = len(trimmed.split(" ")[0].split("."))
            title = re.sub(r"^\\d+(\\.\\d+)*\\s+", "", trimmed)
        elif trimmed == trimmed.upper() and len(trimmed) > 4:
            level = 1
            title = trimmed
        elif trimmed.endswith(":"):
            level = 2
            title = trimmed[:-1]
        if level:
            outline.append(OutlineItem(level, title, line_start, line_end, len(line)))
    return outline


def chunk_text(text: str, outline: List[OutlineItem]) -> List[dict]:
    chunks = []
    if "${config.chunking_mode}" == "section" and outline:
        for item in outline:
            segment = text[item.start:item.end]
            chunks.append({"text": segment, "start": item.start, "end": item.end, "section": item.title})
    elif "${config.chunking_mode}" == "semantic":
        sentences = re.split(r"(?<=[.!?])\\s+", text)
        buffer = ""
        offset = 0
        start = 0
        for sentence in sentences:
            if len(buffer) + len(sentence) > ${config.chunk_size}:
                end = start + len(buffer)
                chunks.append({"text": buffer.strip(), "start": start, "end": end, "section": None})
                buffer = sentence + " "
                start = offset
            else:
                buffer += sentence + " "
            offset += len(sentence) + 1
        if buffer.strip():
            end = start + len(buffer)
            chunks.append({"text": buffer.strip(), "start": start, "end": end, "section": None})
    else:
        step = ${config.chunk_size} - ${config.chunk_overlap}
        for idx in range(0, len(text), step):
            chunk = text[idx:idx + ${config.chunk_size}]
            if chunk.strip():
                chunks.append({"text": chunk, "start": idx, "end": idx + len(chunk), "section": None})
    return chunks


def embed_text(text: str) -> List[float]:
    return [round(((ord(char) % 10) / 10), 2) for char in text[:32]]


def build_metadata(doc_id: str, doc_type: str, chunk: dict, source: str) -> dict:
    return {
        "doc_id": doc_id,
        "doc_type": doc_type,
        "section_path": chunk.get("section") if ${config.include_section_path} else None,
        "chunk_id": chunk["id"],
        "char_start": chunk["start"],
        "char_end": chunk["end"],
        "source": source,
        "created_at": datetime.utcnow().isoformat()
    }


def write_jsonl(records: Iterable[dict], output_path: str) -> None:
    Path(output_path).parent.mkdir(parents=True, exist_ok=True)
    with open(output_path, "w", encoding="utf-8") as handle:
        for record in records:
            handle.write(json.dumps(record, ensure_ascii=False) + "\n")


def run_pipeline(path: str | None, raw_text: str | None, doc_type: str) -> str:
    text = load_document(path, raw_text)
    outline = extract_outline(text)
    chunks = chunk_text(text, outline)
    doc_id = uuid.uuid4().hex
    enriched = []
    for index, chunk in enumerate(chunks):
        chunk_id = f"{doc_id}-{index}"
        chunk["id"] = chunk_id
        metadata = build_metadata(doc_id, doc_type, chunk, path or "raw")
        embedding = embed_text(chunk["text"])
        enriched.append({
            "id": chunk_id,
            "text": chunk["text"],
            "metadata": metadata,
            "embedding": embedding
        })
    output_path = f"outputs/{doc_id}.jsonl"
    write_jsonl(enriched, output_path)
    return output_path


def main():
    parser = argparse.ArgumentParser(description="RAG preprocessing pipeline")
    parser.add_argument("--path", type=str, help="Path to input document")
    parser.add_argument("--text", type=str, help="Raw text input")
    parser.add_argument("--doc-type", type=str, default="${docType}")
    args = parser.parse_args()

    output = run_pipeline(args.path, args.text, args.doc_type)
    print(f"JSONL written to {output}")


if __name__ == "__main__":
    main()
`;
};

export const mockApiClient: ApiClient = {
  analyzeDocument: async (payload: ApiAnalyzePayload): Promise<AnalysisResult> => {
    await new Promise((resolve) => setTimeout(resolve, 650));
    const text = payload.text;
    const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
    const charCount = text.length;
    const tokenEstimate = Math.round(wordCount * 1.3);
    const paragraphs = text.split(/\n\s*\n/).filter(Boolean).length;
    const outline = outlineHeuristic(text);

    return {
      charCount,
      wordCount,
      tokenEstimate,
      paragraphs,
      outline
    };
  },
  generatePythonCode: async (payload: ApiCodePayload): Promise<string> => {
    await new Promise((resolve) => setTimeout(resolve, 700));
    return buildPythonScript(payload);
  }
};

export const mockLatencyNote = 'Mocked API with simulated latency (650-700ms).';
export const supportedMetadataKeys = [
  'doc_id',
  'doc_type',
  'section_path',
  'chunk_id',
  'char_start',
  'char_end',
  'source',
  'created_at',
  'author',
  'confidentiality'
];

export const previewMetadataKeys = (config: ApiCodePayload['config']) => {
  return supportedMetadataKeys.filter((key) => config.metadata_schema.includes(key));
};

export const previewTags = (tags: string[]) => (tags.length ? tags : ['rag', 'pipeline']);

export const defaultTextSample = `# Angebot: AI Discovery Workshop

1. Einleitung
Unser Team stellt den Discovery Workshop für den Kunden ACME vor.

2. Ziele
- Geschäftsprozesse erfassen
- Datenquellen bewerten

CAPABILITIES
Die Lösung umfasst ein RAG-System mit Vektorsuche.

Risiken:
- Datenqualität
- Sicherheitsfreigaben
`;

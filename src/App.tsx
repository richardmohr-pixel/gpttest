import { useMemo, useState } from 'react';
import SectionCard from './components/SectionCard';
import Chip from './components/Chip';
import CodeBlock from './components/CodeBlock';
import StatGrid from './components/StatGrid';
import { mockApiClient, defaultTextSample, supportedMetadataKeys, previewTags } from './mocks/api';
import type { AnalysisResult, DocumentTypeOption, PipelineConfig } from './types/types';
import './styles/global.css';

const docTypes: DocumentTypeOption[] = [
  { id: 'rnd', label: 'R&D Dokument', description: 'Forschungs- und Entwicklungsberichte.' },
  { id: 'sales', label: 'Sales Präsentation', description: 'Pitch Decks und Vertriebsunterlagen.' },
  { id: 'offer', label: 'Kundenangebot', description: 'Angebote, Pricing & Scope.' },
  { id: 'contract', label: 'Vertrag', description: 'Juristische Vereinbarungen.' },
  { id: 'policy', label: 'Policy', description: 'Richtlinien und Compliance.' },
  { id: 'tech', label: 'Tech Spec', description: 'Technische Spezifikationen.' },
  { id: 'meeting', label: 'Meeting Notes', description: 'Protokolle und Action Items.' },
  { id: 'support', label: 'Support Tickets', description: 'Kundenanfragen und Ticketverlauf.' },
  { id: 'finance', label: 'Finanzbericht', description: 'Kennzahlen und Forecasts.' },
  { id: 'hr', label: 'HR Dokument', description: 'Personal- und HR-Themen.' },
  { id: 'custom', label: 'Custom', description: 'Eigener Dokumenttyp.' }
];

const questionBank: Record<string, string[]> = {
  rnd: [
    'Welche Hypothesen werden geprüft?',
    'Welche Experimente wurden durchgeführt?',
    'Welche Ergebnisse sind validiert?',
    'Welche Datenquellen wurden genutzt?',
    'Welche Risiken wurden identifiziert?',
    'Welche nächsten Schritte sind geplant?',
    'Welche KPIs sind relevant?',
    'Welche Annahmen liegen zugrunde?',
    'Welche Tools/Frameworks wurden verwendet?',
    'Welche Stakeholder sind involviert?'
  ],
  sales: [
    'Welche Zielbranche wird adressiert?',
    'Was ist der Kernnutzen für den Kunden?',
    'Welche Use Cases werden beschrieben?',
    'Welche Wettbewerbsvorteile gibt es?',
    'Wie sieht die Preisstruktur aus?',
    'Welche Referenzen werden genannt?',
    'Welche Objections sind antizipiert?',
    'Welche Timeline wird vorgeschlagen?'
  ],
  offer: [
    'Welche Leistungen sind enthalten?',
    'Welche Deliverables werden zugesichert?',
    'Welche Annahmen gelten für den Scope?',
    'Welche Risiken und Abhängigkeiten gibt es?',
    'Welche Zahlungsbedingungen gelten?',
    'Welche SOW-Details sind wichtig?',
    'Welche Ansprechpartner sind genannt?',
    'Welche Eskalationspfade existieren?'
  ],
  contract: [
    'Welche Vertragsparteien sind beteiligt?',
    'Welche Laufzeit ist definiert?',
    'Welche Kündigungsfristen gelten?',
    'Welche Haftungsregelungen gibt es?',
    'Welche SLAs sind festgelegt?',
    'Welche Datenschutzanforderungen gelten?',
    'Welche Definitionen sind kritisch?',
    'Welche Anhänge sind enthalten?'
  ],
  policy: [
    'Welche Pflichtanforderungen sind genannt?',
    'Welche Prozesse müssen eingehalten werden?',
    'Welche Rollen sind verantwortlich?',
    'Welche Compliance-Standards gelten?',
    'Welche Ausnahmen sind erlaubt?',
    'Welche Reporting-Pflichten gibt es?',
    'Welche Fristen sind relevant?',
    'Welche Sanktionen sind beschrieben?'
  ],
  tech: [
    'Welche Systemarchitektur wird beschrieben?',
    'Welche Schnittstellen sind definiert?',
    'Welche nicht-funktionalen Anforderungen gelten?',
    'Welche Datenmodelle werden genutzt?',
    'Welche Sicherheitsanforderungen gelten?',
    'Welche Abhängigkeiten sind beschrieben?',
    'Welche Infrastruktur wird benötigt?',
    'Welche Open Questions gibt es?'
  ],
  meeting: [
    'Welche Entscheidungen wurden getroffen?',
    'Welche Action Items wurden definiert?',
    'Welche Risiken wurden erwähnt?',
    'Welche offenen Fragen bleiben?',
    'Welche Verantwortlichkeiten wurden vergeben?',
    'Welche Termine wurden vereinbart?',
    'Welche KPIs wurden diskutiert?',
    'Welche Stakeholder waren anwesend?'
  ],
  support: [
    'Welche Kundenprobleme werden beschrieben?',
    'Welche Produktmodule sind betroffen?',
    'Welche Lösungsschritte wurden versucht?',
    'Welche Priorität hat das Ticket?',
    'Welche SLA-Impact gibt es?',
    'Welche Workarounds existieren?',
    'Welche Log-Auszüge sind relevant?',
    'Welche Kundenzitate sind enthalten?'
  ],
  finance: [
    'Welche Kennzahlen sind kritisch?',
    'Welche Abweichungen werden erklärt?',
    'Welche Forecast-Annahmen gibt es?',
    'Welche Cashflow-Treiber sind genannt?',
    'Welche Risiken sind im Outlook?',
    'Welche Segment-Performance wird berichtet?',
    'Welche Investitionspläne existieren?',
    'Welche Compliance-Anforderungen gelten?'
  ],
  hr: [
    'Welche Rollen sind betroffen?',
    'Welche Policies werden erläutert?',
    'Welche Vorteile/Benefits sind beschrieben?',
    'Welche Eskalationswege existieren?',
    'Welche Onboarding-Schritte sind nötig?',
    'Welche rechtlichen Vorgaben gelten?',
    'Welche Trainings sind verpflichtend?',
    'Welche Ansprechpartner sind relevant?'
  ],
  custom: [
    'Welche Kernfragen sollen beantwortet werden?',
    'Welche Begriffe sind geschäftskritisch?',
    'Welche Entscheidungen hängen am Dokument?',
    'Welche Datenquellen werden referenziert?',
    'Welche Risiken sollen erkannt werden?',
    'Welche KPIs sind zu extrahieren?',
    'Welche Stakeholder nutzen das Wissen?',
    'Welche Zeiträume sind relevant?'
  ]
};

const presets: Record<string, PipelineConfig> = {
  rnd: {
    chunking_mode: 'section',
    chunk_size: 900,
    chunk_overlap: 120,
    include_section_path: true,
    metadata_schema: ['doc_id', 'doc_type', 'section_path', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'openai',
    tags: ['rnd', 'experiments', 'hypotheses']
  },
  sales: {
    chunking_mode: 'fixed',
    chunk_size: 700,
    chunk_overlap: 80,
    include_section_path: false,
    metadata_schema: ['doc_id', 'doc_type', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'local',
    tags: ['sales', 'pitch', 'value-prop']
  },
  offer: {
    chunking_mode: 'section',
    chunk_size: 850,
    chunk_overlap: 100,
    include_section_path: true,
    metadata_schema: ['doc_id', 'doc_type', 'section_path', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'openai',
    tags: ['offer', 'scope', 'pricing']
  },
  contract: {
    chunking_mode: 'fixed',
    chunk_size: 600,
    chunk_overlap: 120,
    include_section_path: true,
    metadata_schema: ['doc_id', 'doc_type', 'section_path', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'cohere',
    tags: ['contract', 'legal']
  },
  policy: {
    chunking_mode: 'section',
    chunk_size: 750,
    chunk_overlap: 100,
    include_section_path: true,
    metadata_schema: ['doc_id', 'doc_type', 'section_path', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'openai',
    tags: ['policy', 'compliance']
  },
  tech: {
    chunking_mode: 'semantic',
    chunk_size: 650,
    chunk_overlap: 80,
    include_section_path: true,
    metadata_schema: ['doc_id', 'doc_type', 'section_path', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'local',
    tags: ['tech-spec', 'architecture']
  },
  meeting: {
    chunking_mode: 'semantic',
    chunk_size: 500,
    chunk_overlap: 50,
    include_section_path: false,
    metadata_schema: ['doc_id', 'doc_type', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'local',
    tags: ['meeting', 'actions']
  },
  support: {
    chunking_mode: 'fixed',
    chunk_size: 450,
    chunk_overlap: 60,
    include_section_path: false,
    metadata_schema: ['doc_id', 'doc_type', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'local',
    tags: ['support', 'tickets']
  },
  finance: {
    chunking_mode: 'section',
    chunk_size: 800,
    chunk_overlap: 120,
    include_section_path: true,
    metadata_schema: ['doc_id', 'doc_type', 'section_path', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'openai',
    tags: ['finance', 'kpi', 'forecast']
  },
  hr: {
    chunking_mode: 'fixed',
    chunk_size: 650,
    chunk_overlap: 80,
    include_section_path: false,
    metadata_schema: ['doc_id', 'doc_type', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'local',
    tags: ['hr', 'people']
  },
  custom: {
    chunking_mode: 'fixed',
    chunk_size: 650,
    chunk_overlap: 80,
    include_section_path: true,
    metadata_schema: ['doc_id', 'doc_type', 'section_path', 'chunk_id', 'char_start', 'char_end', 'source', 'created_at'],
    embedding_provider: 'openai',
    tags: ['custom']
  }
};

const defaultMetadataByLevel: Record<'document' | 'chapter' | 'section', string[]> = {
  document: ['doc_id', 'doc_type', 'source', 'created_at', 'author', 'confidentiality'],
  chapter: ['doc_id', 'doc_type', 'section_path', 'char_start', 'char_end', 'chunk_id'],
  section: ['doc_id', 'doc_type', 'section_path', 'chunk_id', 'char_start', 'char_end', 'source']
};

const App = () => {
  const [text, setText] = useState(defaultTextSample);
  const [docType, setDocType] = useState('offer');
  const [customDocType, setCustomDocType] = useState('');
  const [availableQuestions, setAvailableQuestions] = useState<Record<string, string[]>>({ ...questionBank });
  const [questions, setQuestions] = useState<string[]>(questionBank.offer);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [analysisLoading, setAnalysisLoading] = useState(false);
  const [config, setConfig] = useState<PipelineConfig>(presets.offer);
  const [newQuestion, setNewQuestion] = useState('');
  const [pythonCode, setPythonCode] = useState('');
  const [codeLoading, setCodeLoading] = useState(false);

  const wordCount = useMemo(() => (text.trim() ? text.trim().split(/\s+/).length : 0), [text]);
  const charCount = text.length;
  const tokenEstimate = Math.round(wordCount * 1.3);

  const activeDocTypeLabel = docType === 'custom' && customDocType ? customDocType : docTypes.find((type) => type.id === docType)?.label;

  const handleDocTypeChange = (value: string) => {
    setDocType(value);
    const nextQuestions = availableQuestions[value] ?? questionBank.custom;
    setQuestions(nextQuestions);
    setConfig(presets[value] ?? presets.custom);
    setAnalysis(null);
    setPythonCode('');
  };

  const toggleQuestion = (question: string) => {
    setQuestions((prev) => (prev.includes(question) ? prev.filter((item) => item !== question) : [...prev, question]));
  };

  const addQuestion = () => {
    const trimmed = newQuestion.trim();
    if (!trimmed || (availableQuestions[docType] ?? []).includes(trimmed)) {
      return;
    }
    setAvailableQuestions((prev) => ({
      ...prev,
      [docType]: [...(prev[docType] ?? []), trimmed]
    }));
    setQuestions((prev) => [...prev, trimmed]);
    setNewQuestion('');
  };

  const removeQuestion = (question: string) => {
    setQuestions((prev) => prev.filter((item) => item !== question));
    setAvailableQuestions((prev) => ({
      ...prev,
      [docType]: (prev[docType] ?? []).filter((item) => item !== question)
    }));
  };

  const updateConfig = (updates: Partial<PipelineConfig>) => {
    setConfig((prev) => ({ ...prev, ...updates }));
  };

  const handleFileUpload = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setText(String(reader.result ?? ''));
    };
    reader.readAsText(file);
  };

  const runAnalysis = async () => {
    setAnalysisLoading(true);
    const result = await mockApiClient.analyzeDocument({
      text,
      docType: activeDocTypeLabel ?? docType,
      questions
    });
    setAnalysis(result);
    setAnalysisLoading(false);
  };

  const generateCode = async () => {
    setCodeLoading(true);
    const code = await mockApiClient.generatePythonCode({
      text,
      docType: activeDocTypeLabel ?? docType,
      config
    });
    setPythonCode(code);
    setCodeLoading(false);
  };

  const copyCode = async () => {
    if (!pythonCode) return;
    await navigator.clipboard.writeText(pythonCode);
  };

  const downloadCode = () => {
    const blob = new Blob([pythonCode], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'rag_pipeline.py';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="app">
      <header className="hero">
        <div>
          <span className="tag">RAG Pipeline Designer</span>
          <h1>Chunking- & Gliederungsstrategien für Business-Dokumente</h1>
          <p className="muted">
            Definiere Dokumenttypen, Analysefragen und Chunking-Pipelines. Generiere sofort ausführbaren
            Python-Code für eine RAG-Vektor-Workflow.
          </p>
        </div>
        <div className="hero-panel">
          <h3>API Status</h3>
          <p className="muted">Vollständig gemockt, simulierte Latenz & klare Schnittstellen.</p>
          <ul>
            <li>Analyse & Outline Heuristiken</li>
            <li>Python-Code Generator</li>
            <li>Konfigurations-Preview</li>
          </ul>
        </div>
      </header>

      <main className="wizard">
        <SectionCard title="1. Dokumentquelle" subtitle="Text einfügen oder Datei hochladen (.txt, .md).">
          <div className="grid-two">
            <div>
              <label className="label">Dokumenttext</label>
              <textarea
                value={text}
                onChange={(event) => setText(event.target.value)}
                rows={10}
                placeholder="Füge deinen Dokumenttext hier ein..."
              />
              <div className="file-row">
                <input
                  type="file"
                  accept=".txt,.md"
                  onChange={(event) => handleFileUpload(event.target.files?.[0] ?? null)}
                />
                <button type="button" className="button secondary" onClick={() => setText(defaultTextSample)}>
                  Sample laden
                </button>
              </div>
            </div>
            <div>
              <StatGrid
                items={[
                  { label: 'Zeichen', value: charCount },
                  { label: 'Wörter', value: wordCount },
                  { label: 'Token (≈)', value: tokenEstimate },
                  { label: 'Zeilen', value: text.split(/\r?\n/).length }
                ]}
              />
              <div className="tip-card">
                <h4>Tipps</h4>
                <ul>
                  <li>Kurze Absätze helfen bei der Outline-Erkennung.</li>
                  <li>Markdown-Headings werden automatisch erkannt.</li>
                  <li>Nutze Abschnittstitel für präzisere Chunking-Pfade.</li>
                </ul>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard title="2. Dokumenttyp auswählen" subtitle="Wähle eine Vorlage oder definiere deinen eigenen Typ.">
          <div className="tile-grid">
            {docTypes.map((type) => (
              <button
                key={type.id}
                type="button"
                className={`tile ${docType === type.id ? 'tile-active' : ''}`}
                onClick={() => handleDocTypeChange(type.id)}
              >
                <div className="tile-title">{type.label}</div>
                <div className="tile-desc">{type.description}</div>
              </button>
            ))}
          </div>
          {docType === 'custom' ? (
            <div className="inline-field">
              <label className="label">Custom Dokumenttyp</label>
              <input
                value={customDocType}
                onChange={(event) => setCustomDocType(event.target.value)}
                placeholder="z.B. ESG Report"
              />
            </div>
          ) : null}
        </SectionCard>

        <SectionCard
          title="3. Typische Recherchefragen"
          subtitle="Wähle relevante Fragen aus oder ergänze eigene Fragen."
        >
          <div className="chip-grid">
            {(availableQuestions[docType] ?? questionBank.custom).map((question) => (
              <Chip
                key={question}
                label={question}
                active={questions.includes(question)}
                onClick={() => toggleQuestion(question)}
                onRemove={() => removeQuestion(question)}
              />
            ))}
          </div>
          <div className="inline-field">
            <input
              value={newQuestion}
              onChange={(event) => setNewQuestion(event.target.value)}
              placeholder="Neue Frage hinzufügen"
            />
            <button type="button" className="button secondary" onClick={addQuestion}>
              Hinzufügen
            </button>
          </div>
          <div className="selected-questions">
            <h4>Aktivierte Fragen ({questions.length})</h4>
            <div className="chip-grid">
              {questions.map((question) => (
                <Chip key={question} label={question} active onClick={() => toggleQuestion(question)} />
              ))}
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="4. Basisanalyse (Mocked API)"
          subtitle="Starte die Analyse, um Outline und Statistik zu erhalten."
          actions={
            <button
              type="button"
              className="button primary"
              onClick={runAnalysis}
              disabled={!text.trim() || analysisLoading}
            >
              {analysisLoading ? 'Analyse läuft...' : 'Analyse starten'}
            </button>
          }
        >
          {analysis ? (
            <div className="analysis-grid">
              <StatGrid
                items={[
                  { label: 'Zeichen', value: analysis.charCount },
                  { label: 'Wörter', value: analysis.wordCount },
                  { label: 'Token (≈)', value: analysis.tokenEstimate },
                  { label: 'Absätze', value: analysis.paragraphs }
                ]}
              />
              <div className="outline">
                <h4>Extrahierte Outline</h4>
                {analysis.outline.length ? (
                  <ul>
                    {analysis.outline.map((item, index) => (
                      <li key={`${item.title}-${index}`}>
                        <div className="outline-title">Level {item.level}: {item.title}</div>
                        <div className="muted">Start {item.start} · End {item.end} · Länge {item.length}</div>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="muted">Keine Kapitel gefunden – prüfe die Struktur im Dokument.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="empty-state">
              <p>Starte die Analyse, um Outline, Länge und Struktur zu sehen.</p>
            </div>
          )}
        </SectionCard>

        <SectionCard
          title="5. Pipeline-Strategie konfigurieren"
          subtitle="Passe Chunking, Metadaten und Embedding-Provider an."
        >
          <div className="explanation-grid">
            <div className="explanation-card">
              <h4>Was bedeutet Chunking?</h4>
              <p className="muted">
                Chunking teilt ein Dokument in kleinere, semantisch sinnvolle Abschnitte. So können Suchfragen
                präziser beantwortet und relevante Passagen schneller gefunden werden.
              </p>
              <ul>
                <li><strong>Dokument-Ebene:</strong> Gesamt-Metadaten, z. B. Quelle, Dokumenttyp, Datum.</li>
                <li><strong>Kapitel-Ebene:</strong> Gröbere Struktur, z. B. „Einleitung“, „Risiken“.</li>
                <li><strong>Section-Ebene:</strong> Feinere Abschnitte für die Vektordatenbank.</li>
              </ul>
            </div>
            <div className="explanation-card">
              <h4>Was landet in der Wissens-DB?</h4>
              <p className="muted">
                Jede Section wird als einzelner Datensatz gespeichert. Zusätzlich werden Strukturinformationen
                wie Kapitelpfad oder Abschnittstitel als Metadata mitgegeben.
              </p>
              <ul>
                <li><strong>Text:</strong> Abschnittsinhalte für die Suche.</li>
                <li><strong>Metadata:</strong> Kontext für Filter, Reranking und Audits.</li>
                <li><strong>Embedding:</strong> Vektorrepräsentation (hier stubbed).</li>
              </ul>
            </div>
          </div>
          <div className="suggestions">
            <h4>Empfohlene Defaults pro Ebene</h4>
            <div className="grid-three">
              <div className="suggestion-card">
                <strong>Dokument</strong>
                <ul>
                  {defaultMetadataByLevel.document.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="suggestion-card">
                <strong>Kapitel</strong>
                <ul>
                  {defaultMetadataByLevel.chapter.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
              <div className="suggestion-card">
                <strong>Section</strong>
                <ul>
                  {defaultMetadataByLevel.section.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
          <div className="grid-two">
            <div className="form-grid">
              <label className="label">
                Preset
                <select value={docType} onChange={(event) => handleDocTypeChange(event.target.value)}>
                  {docTypes.map((type) => (
                    <option key={type.id} value={type.id}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="label">
                Chunking Mode
                <select
                  value={config.chunking_mode}
                  onChange={(event) => updateConfig({ chunking_mode: event.target.value as PipelineConfig['chunking_mode'] })}
                >
                  <option value="fixed">fixed</option>
                  <option value="section">section</option>
                  <option value="semantic">semantic</option>
                </select>
              </label>
              <label className="label">
                Chunk Size
                <input
                  type="number"
                  min={100}
                  max={2000}
                  value={config.chunk_size}
                  onChange={(event) => updateConfig({ chunk_size: Number(event.target.value) })}
                />
              </label>
              <label className="label">
                Chunk Overlap
                <input
                  type="number"
                  min={0}
                  max={500}
                  value={config.chunk_overlap}
                  onChange={(event) => updateConfig({ chunk_overlap: Number(event.target.value) })}
                />
              </label>
              <label className="label inline-checkbox">
                <input
                  type="checkbox"
                  checked={config.include_section_path}
                  onChange={(event) => updateConfig({ include_section_path: event.target.checked })}
                />
                Section Path in Metadata
              </label>
              <label className="label">
                Embedding Provider
                <select
                  value={config.embedding_provider}
                  onChange={(event) => updateConfig({ embedding_provider: event.target.value as PipelineConfig['embedding_provider'] })}
                >
                  <option value="openai">OpenAI</option>
                  <option value="local">Local</option>
                  <option value="cohere">Cohere</option>
                </select>
              </label>
              <label className="label">
                Tags / Filter
                <input
                  value={config.tags.join(', ')}
                  onChange={(event) => updateConfig({ tags: event.target.value.split(',').map((tag) => tag.trim()).filter(Boolean) })}
                  placeholder="z.B. priority, legal"
                />
              </label>
            </div>
            <div>
              <div className="metadata-list">
                <h4>Metadata Schema</h4>
                <div className="chip-grid">
                  {supportedMetadataKeys.map((key) => (
                    <Chip
                      key={key}
                      label={key}
                      active={config.metadata_schema.includes(key)}
                      onClick={() => {
                        if (config.metadata_schema.includes(key)) {
                          updateConfig({ metadata_schema: config.metadata_schema.filter((item) => item !== key) });
                        } else {
                          updateConfig({ metadata_schema: [...config.metadata_schema, key] });
                        }
                      }}
                    />
                  ))}
                </div>
              </div>
              <div className="tip-card">
                <h4>Vorschau Konfiguration</h4>
                <CodeBlock>{JSON.stringify({
                  doc_type: activeDocTypeLabel,
                  ...config,
                  tags: previewTags(config.tags),
                  metadata_schema: config.metadata_schema
                }, null, 2)}</CodeBlock>
              </div>
            </div>
          </div>
        </SectionCard>

        <SectionCard
          title="6. Python-Code generieren (Mocked)"
          subtitle="Erhalte ein lauffähiges Script für das konkrete Dokument."
          actions={
            <button
              type="button"
              className="button primary"
              onClick={generateCode}
              disabled={!text.trim() || codeLoading}
            >
              {codeLoading ? 'Generiere...' : 'Python Code generieren'}
            </button>
          }
        >
          {pythonCode ? (
            <div>
              <div className="code-actions">
                <button type="button" className="button secondary" onClick={copyCode}>Copy</button>
                <button type="button" className="button secondary" onClick={downloadCode}>Download .py</button>
              </div>
              <CodeBlock>{pythonCode}</CodeBlock>
            </div>
          ) : (
            <div className="empty-state">
              <p>Generiere den Python-Code, sobald Analyse und Konfiguration bereit sind.</p>
            </div>
          )}
        </SectionCard>
      </main>

      <footer className="footer">
        <div>
          <strong>Architektur:</strong> UI → ApiClient Interface → Mock Adapter (später FastAPI austauschbar).
        </div>
        <div className="muted">Projekt ist sofort lauffähig via npm install && npm run dev.</div>
      </footer>
    </div>
  );
};

export default App;

import React, { useState, useEffect } from 'react';
import {
  FileText, CheckCircle2, AlertCircle, ArrowRight, Database,
  X, Trash2, WifiOff, RefreshCw, ClipboardPaste, Plus
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { submitText, deleteIndexedFile, getKBStats, checkHealth } from '../api/client.js';

const STAGES = {
  chunking:  { label: 'Chunking into segments...', pct: 35 },
  embedding: { label: 'Generating embeddings...',  pct: 85 },
  indexing:  { label: 'Indexing in vector store...', pct: 95 },
};

let entryCounter = 0;

export default function Step2Upload() {
  const { sessionId, industryConfig, goToStep, updateKbStats, kbStats } = useApp();

  const [label, setLabel]     = useState('');
  const [text, setText]       = useState('');
  const [queue, setQueue]     = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [progress, setProgress]     = useState({});
  const [completed, setCompleted]   = useState([]);
  const [error, setError]     = useState(null);
  const [backendOk, setBackendOk]   = useState(null);
  const [deletingFile, setDeletingFile] = useState(null);
  const [liveStats, setLiveStats]   = useState(kbStats);

  useEffect(() => {
    checkHealth().then(() => setBackendOk(true)).catch(() => setBackendOk(false));
  }, []);

  useEffect(() => { setLiveStats(kbStats); }, [kbStats]);

  function addToQueue() {
    if (!text.trim()) return;
    const id = ++entryCounter;
    const resolvedLabel = label.trim() || `Process ${id}`;
    setQueue(prev => [...prev, { id, label: resolvedLabel, text: text.trim() }]);
    setLabel('');
    setText('');
    setError(null);
  }

  function removeFromQueue(id) {
    setQueue(q => q.filter(e => e.id !== id));
  }

  async function handleSubmit() {
    const pending = queue.filter(e => !completed.find(c => c.id === e.id));
    if (!pending.length || submitting) return;
    setSubmitting(true);
    setError(null);

    try {
      for (const entry of pending) {
        await submitText(sessionId, entry.text, entry.label, (event, data) => {
          if (event === 'progress') {
            setProgress(prev => ({ ...prev, [entry.id]: data }));
          }
          if (event === 'file_complete') {
            setCompleted(prev => [...prev, { id: entry.id, label: entry.label, chunks: data.chunks }]);
            setProgress(prev => { const n = { ...prev }; delete n[entry.id]; return n; });
          }
          if (event === 'complete') {
            const stats = data.kbStats || { totalChunks: data.totalChunks, files: {} };
            updateKbStats(stats);
            setLiveStats(stats);
          }
          if (event === 'error') setError(data.message);
        });
      }
    } catch (err) {
      setError(err.message || 'Submission failed — is the backend running?');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDeleteFile(filename) {
    setDeletingFile(filename);
    try {
      const { stats } = await deleteIndexedFile(sessionId, filename);
      updateKbStats(stats);
      setLiveStats(stats);
    } catch (err) {
      setError(`Failed to remove "${filename}": ${err.message}`);
    } finally {
      setDeletingFile(null);
    }
  }

  async function refreshStats() {
    const stats = await getKBStats(sessionId);
    updateKbStats(stats);
    setLiveStats(stats);
  }

  const allDone = !submitting && completed.length > 0 && completed.length === queue.length;
  const hasIndexed = liveStats.totalChunks > 0;
  const indexedFiles = Object.entries(liveStats.files || {});
  const charCount = text.length;

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">

      {backendOk === false && (
        <div className="mb-4 flex items-center gap-3 p-3 bg-amber-50 border border-amber-200 rounded-xl">
          <WifiOff size={16} className="text-amber-600 shrink-0" />
          <p className="text-sm text-amber-700">
            Backend not reachable. Run <code className="bg-amber-100 px-1 rounded">npm run dev</code> in your terminal first.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

        {/* Text Input — 3 cols */}
        <div className="lg:col-span-3 space-y-4">
          <div className="card p-6">
            <h2 className="font-serif text-xl text-slate-900 mb-1">Paste Your Current Process</h2>
            <p className="text-sm text-slate-500 mb-5">
              Copy and paste your SOPs, playbooks, or process descriptions for{' '}
              <strong className="text-slate-700">{industryConfig.department || 'your department'}</strong>.
              You can add multiple entries.
            </p>

            {/* Label field */}
            <div className="mb-3">
              <label className="label">Process Name (optional)</label>
              <input
                type="text"
                className="input"
                placeholder="e.g. Onboarding Checklist, Support Runbook…"
                value={label}
                onChange={e => setLabel(e.target.value)}
                disabled={submitting}
                maxLength={120}
              />
            </div>

            {/* Textarea */}
            <div className="relative">
              <textarea
                className="input resize-none font-mono text-xs leading-relaxed"
                rows={12}
                placeholder={"Paste your process text here…\n\nStep 1: …\nStep 2: …\n\nAny format works — bullet points, numbered steps, or free text."}
                value={text}
                onChange={e => setText(e.target.value)}
                disabled={submitting}
              />
              <span className={`absolute bottom-2.5 right-3 text-[10px] ${charCount > 50000 ? 'text-red-400' : 'text-slate-300'}`}>
                {charCount.toLocaleString()} chars
              </span>
            </div>

            {/* Add to queue button */}
            {text.trim() && !submitting && (
              <button
                className="btn-secondary flex items-center gap-2 mt-3 w-full justify-center"
                onClick={addToQueue}
              >
                <Plus size={14} />
                Add to Queue
              </button>
            )}

            {/* Queue */}
            {queue.length > 0 && (
              <div className="mt-4 space-y-2">
                <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">Queued Entries</p>
                {queue.map(entry => {
                  const prog = progress[entry.id];
                  const done = completed.find(c => c.id === entry.id);
                  const stagePct = prog ? (STAGES[prog.stage]?.pct ?? 50) : 0;
                  const embPct = prog?.stage === 'embedding' && prog.total > 0
                    ? STAGES.embedding.pct + ((prog.done / prog.total) * (STAGES.indexing.pct - STAGES.embedding.pct))
                    : stagePct;

                  return (
                    <div key={entry.id} className={`flex items-center gap-3 p-3 rounded-lg border ${done ? 'bg-emerald-50 border-emerald-100' : prog ? 'bg-blue-50 border-blue-100' : 'bg-slate-50 border-slate-100'}`}>
                      <FileText size={15} className={done ? 'text-emerald-600' : prog ? 'text-blue-500' : 'text-slate-400'} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-medium text-slate-700 truncate">{entry.label}</span>
                          <span className="text-[10px] text-slate-400 shrink-0">{entry.text.length.toLocaleString()} chars</span>
                        </div>
                        {prog && !done && (
                          <div className="mt-1.5">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-[10px] text-blue-600">{STAGES[prog.stage]?.label || prog.stage}</span>
                              {prog.total > 0 && <span className="text-[10px] text-slate-400">{prog.done}/{prog.total} chunks</span>}
                            </div>
                            <div className="h-1.5 bg-blue-100 rounded-full overflow-hidden">
                              <div className="h-full bg-blue-500 rounded-full transition-transform duration-500 origin-left" style={{ transform: `scaleX(${embPct / 100})` }} />
                            </div>
                          </div>
                        )}
                        {done && (
                          <div className="flex items-center gap-1 mt-0.5">
                            <CheckCircle2 size={11} className="text-emerald-600" />
                            <span className="text-[10px] text-emerald-700 font-medium">{done.chunks} chunks indexed</span>
                          </div>
                        )}
                      </div>
                      {!submitting && !done && (
                        <button onClick={() => removeFromQueue(entry.id)} className="text-slate-300 hover:text-red-400 transition-opacity">
                          <X size={14} />
                        </button>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            {error && (
              <div className="mt-3 flex items-start gap-2 p-3 bg-red-50 border border-red-100 rounded-lg">
                <AlertCircle size={14} className="text-red-500 shrink-0 mt-0.5" />
                <p className="text-xs text-red-600">{error}</p>
              </div>
            )}

            {allDone && (
              <div className="mt-4 p-4 bg-emerald-50 border border-emerald-200 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle2 size={18} className="text-emerald-600" />
                  <span className="text-sm font-semibold text-emerald-800">Indexing complete!</span>
                  <span className="text-xs text-emerald-600 ml-auto">{liveStats.totalChunks} total chunks</span>
                </div>
                <button className="btn-primary w-full flex items-center justify-center gap-2" onClick={() => goToStep(3)}>
                  Run Diagnostic <ArrowRight size={15} />
                </button>
              </div>
            )}

            {!allDone && (
              <div className="flex gap-3 mt-5">
                {queue.length > 0 && !submitting && (
                  <button
                    className="btn-primary flex items-center gap-2"
                    onClick={handleSubmit}
                    disabled={submitting || backendOk === false}
                  >
                    <Database size={14} />
                    Index {queue.filter(e => !completed.find(c => c.id === e.id)).length} Entr{queue.filter(e => !completed.find(c => c.id === e.id)).length !== 1 ? 'ies' : 'y'}
                  </button>
                )}
                {submitting && (
                  <button className="btn-primary flex items-center gap-2" disabled>
                    <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Ingesting…
                  </button>
                )}
                {hasIndexed && !submitting && (
                  <button className="btn-primary flex items-center gap-2" onClick={() => goToStep(3)}>
                    Run Diagnostic <ArrowRight size={14} />
                  </button>
                )}
                {!submitting && (
                  <button className="btn-secondary flex items-center gap-2 ml-auto text-slate-400" onClick={() => goToStep(3)}>
                    Skip <ArrowRight size={13} />
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Knowledge Base Panel — 2 cols */}
        <div className="lg:col-span-2 flex flex-col gap-4">
          <div className="card p-5 flex-1">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-2">
                <Database size={15} className="text-blue-600" />
                <h3 className="text-sm font-semibold text-slate-700">Knowledge Base</h3>
              </div>
              <button onClick={refreshStats} className="text-slate-300 hover:text-slate-500 transition-opacity" title="Refresh">
                <RefreshCw size={13} />
              </button>
            </div>

            {hasIndexed ? (
              <>
                <div className="bg-emerald-50 border border-emerald-100 rounded-lg p-4 mb-4 text-center">
                  <div className="text-3xl font-serif font-bold text-emerald-700">{liveStats.totalChunks}</div>
                  <div className="text-xs text-emerald-600 mt-0.5">chunks indexed</div>
                  <div className="text-[11px] text-emerald-500 mt-0.5">{indexedFiles.length} document{indexedFiles.length !== 1 ? 's' : ''}</div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide mb-2">Indexed Documents</p>
                  {indexedFiles.map(([name, count]) => (
                    <div key={name} className="flex items-center gap-2 p-2.5 bg-slate-50 border border-slate-100 rounded-lg group">
                      <FileText size={12} className="text-slate-400 shrink-0" />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-700 truncate font-medium">{name}</p>
                        <p className="text-[10px] text-slate-400">{count} chunks</p>
                      </div>
                      <button
                        onClick={() => handleDeleteFile(name)}
                        disabled={deletingFile === name}
                        className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-red-500 transition-all shrink-0"
                        title="Remove from index"
                      >
                        {deletingFile === name
                          ? <div className="w-3 h-3 border border-red-400 border-t-transparent rounded-full animate-spin" />
                          : <Trash2 size={13} />
                        }
                      </button>
                    </div>
                  ))}
                </div>

                <p className="text-[10px] text-slate-300 mt-3 text-center">Hover a document to remove it from the index</p>
              </>
            ) : (
              <div className="text-center py-12">
                <ClipboardPaste size={32} className="text-slate-200 mx-auto mb-3" />
                <p className="text-sm text-slate-400 font-medium">No process text indexed yet</p>
                <p className="text-xs text-slate-300 mt-1">Paste your SOPs to power citations</p>
              </div>
            )}
          </div>

          <div className="card p-4 border-blue-100 bg-blue-50">
            <div className="text-xs font-semibold text-blue-700 mb-1.5">The StratosAI Difference</div>
            <p className="text-xs text-blue-600 leading-relaxed">
              Every recommendation cites the exact section of text you pasted. Your competitors are typing into ChatGPT — you're getting a diagnostic grounded in your actual operations.
            </p>
          </div>
        </div>

      </div>
    </div>
  );
}

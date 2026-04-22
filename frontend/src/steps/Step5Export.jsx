import React, { useState } from 'react';
import {
  Download, FileText, Code2, FileCode, Github, CheckCircle2,
  ArrowLeft, BarChart3, ExternalLink
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { downloadJSON, downloadMarkdown, downloadGitHubBrief, downloadPDF } from '../utils/export.js';

function ExportCard({ icon, title, description, format, onDownload, loading, done }) {
  return (
    <div className="card p-5 flex flex-col">
      <div className="flex items-start gap-3 mb-3">
        <div className="w-10 h-10 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0">
          {icon}
        </div>
        <div>
          <div className="text-sm font-semibold text-slate-800">{title}</div>
          <div className="text-xs text-slate-400 mt-0.5">{description}</div>
        </div>
      </div>
      <div className="mt-auto">
        <button
          className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium transition-all duration-150
            ${done ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'btn-primary'}`}
          onClick={onDownload}
          disabled={loading}
        >
          {loading ? (
            <><div className="w-3.5 h-3.5 border-2 border-current border-t-transparent rounded-full animate-spin" /> Generating...</>
          ) : done ? (
            <><CheckCircle2 size={14} /> Downloaded</>
          ) : (
            <><Download size={14} /> Download {format}</>
          )}
        </button>
      </div>
    </div>
  );
}

export default function Step5Export() {
  const { report, industryConfig, goToStep } = useApp();
  const [loadingPDF, setLoadingPDF] = useState(false);
  const [done, setDone] = useState({});

  async function handlePDF() {
    setLoadingPDF(true);
    try {
      await downloadPDF(report, industryConfig);
      setDone(d => ({ ...d, pdf: true }));
    } catch (e) {
      alert('PDF generation failed: ' + e.message);
    } finally {
      setLoadingPDF(false);
    }
  }

  function handle(key, fn) {
    fn(report, industryConfig);
    setDone(d => ({ ...d, [key]: true }));
  }

  if (!report) {
    return (
      <div className="max-w-2xl mx-auto text-center py-20">
        <BarChart3 size={36} className="text-slate-200 mx-auto mb-3" />
        <h3 className="font-serif text-xl text-slate-500 mb-2">No report to export</h3>
        <p className="text-sm text-slate-400 mb-5">Complete the diagnostic analysis first.</p>
        <button className="btn-primary" onClick={() => goToStep(1)}>Start Diagnostic</button>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto animate-fade-in">
      <div className="flex items-center gap-3 mb-6">
        <button className="btn-secondary flex items-center gap-1.5" onClick={() => goToStep(3)}>
          <ArrowLeft size={14} />
          Back to Report
        </button>
      </div>

      {/* Summary strip */}
      <div className="card p-5 mb-6 flex items-center gap-4">
        <CheckCircle2 size={20} className="text-emerald-600 shrink-0" />
        <div className="flex-1 min-w-0">
          <div className="text-sm font-semibold text-slate-800">
            {industryConfig.industry} AI Diagnostic — Ready to Export
          </div>
          <div className="text-xs text-slate-400 mt-0.5">
            {report.useCases?.length} use cases · {report.complianceFlags?.length} compliance flags ·{' '}
            {report.roadmap ? '3-phase roadmap' : 'roadmap included'}
          </div>
        </div>
        <button className="btn-secondary text-xs flex items-center gap-1.5" onClick={() => goToStep(3)}>
          <ExternalLink size={12} />
          Preview
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <ExportCard
          icon={<FileText size={18} className="text-red-500" />}
          title="PDF Report"
          description="Formatted A4 document for stakeholder presentation"
          format="PDF"
          onDownload={handlePDF}
          loading={loadingPDF}
          done={done.pdf}
        />
        <ExportCard
          icon={<Code2 size={18} className="text-blue-500" />}
          title="JSON Data"
          description="Machine-readable for integration and tooling"
          format="JSON"
          onDownload={() => handle('json', downloadJSON)}
          done={done.json}
        />
        <ExportCard
          icon={<FileCode size={18} className="text-violet-500" />}
          title="Markdown"
          description="Paste into Notion, Confluence, or any wiki"
          format="MD"
          onDownload={() => handle('md', downloadMarkdown)}
          done={done.md}
        />
        <ExportCard
          icon={<Github size={18} className="text-slate-700" />}
          title="GitHub Brief"
          description="diagnostic-brief.md formatted for repo README"
          format="Brief"
          onDownload={() => handle('brief', downloadGitHubBrief)}
          done={done.brief}
        />
      </div>

      {/* Report Preview */}
      <div className="card p-6">
        <h3 className="font-serif text-lg text-slate-900 mb-4">Report Preview</h3>
        <div className="space-y-4">
          <div className="p-4 bg-slate-50 rounded-lg border border-slate-100">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Executive Summary</div>
            <p className="text-sm text-slate-700 leading-relaxed">{report.executiveSummary}</p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {report.useCases?.slice(0, 3).map((uc, i) => (
              <div key={i} className="p-3 bg-slate-50 rounded-lg border border-slate-100">
                <div className="text-xs font-semibold text-blue-600 mb-1">{uc.priority}</div>
                <div className="text-xs text-slate-700 font-medium leading-tight">{uc.name}</div>
                <div className="text-[10px] text-emerald-600 mt-1">{uc.roiSignal}</div>
              </div>
            ))}
          </div>

          {report.useCases?.length > 3 && (
            <p className="text-xs text-slate-400 text-center">
              + {report.useCases.length - 3} more use cases in full report
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

function buildPreviewMarkdown(report, industryConfig) {
  return `# StratosAI Diagnostic — ${industryConfig.industry}\n\n${report.executiveSummary}\n\n## Use Cases\n\n${
    (report.useCases || []).map(uc => `### ${uc.name} (${uc.priority})\n${uc.description}\n**ROI:** ${uc.roiSignal}`).join('\n\n')
  }`;
}

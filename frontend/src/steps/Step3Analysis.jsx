import React, { useEffect, useState } from 'react';
import {
  BarChart3, FileText, ArrowRight, MessageSquare, AlertTriangle,
  CheckCircle2, Clock, TrendingUp, Layers, Shield, MapPin, Table2
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { runAnalysis } from '../api/client.js';
import PriorityBadge from '../components/PriorityBadge.jsx';
import { AnalysisSkeleton } from '../components/SkeletonLoader.jsx';

const EFFORT_COLORS = { Low: 'text-emerald-600 bg-emerald-50', Medium: 'text-amber-600 bg-amber-50', High: 'text-red-600 bg-red-50' };
const SEVERITY_COLORS = { High: 'bg-red-50 border-red-200 text-red-700', Medium: 'bg-amber-50 border-amber-200 text-amber-700', Low: 'bg-slate-50 border-slate-200 text-slate-600' };

function SectionHeader({ icon, title, count }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <div className="text-blue-600">{icon}</div>
      <h2 className="font-serif text-xl text-slate-900">{title}</h2>
      {count != null && (
        <span className="ml-auto text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">{count}</span>
      )}
    </div>
  );
}

export default function Step3Analysis() {
  const { sessionId, industryConfig, report, setReport, setIsAnalyzing, goToStep } = useApp();
  const [loading, setLoading] = useState(!report);
  const [error, setError] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    if (report) return;
    fetchAnalysis();
  }, []);

  async function fetchAnalysis() {
    setLoading(true);
    setAnalyzing(true);
    setError(null);
    try {
      const res = await runAnalysis(sessionId, industryConfig);
      setReport(res.report);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setAnalyzing(false);
      setIsAnalyzing(false);
    }
  }

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto">
        <div className="card p-6 mb-6 border-blue-100 bg-blue-50 animate-pulse-slow">
          <div className="flex items-center gap-3">
            <div className="w-5 h-5 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
            <div>
              <div className="text-sm font-semibold text-blue-700">Analyzing your operations...</div>
              <div className="text-xs text-blue-600 mt-0.5">
                Retrieving SOP context → Synthesizing industry intelligence → Generating recommendations
              </div>
            </div>
          </div>
        </div>
        <AnalysisSkeleton />
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-2xl mx-auto">
        <div className="card p-8 text-center">
          <AlertTriangle size={32} className="text-red-400 mx-auto mb-3" />
          <h3 className="font-serif text-xl text-slate-900 mb-2">Analysis Failed</h3>
          <p className="text-sm text-slate-500 mb-5">{error}</p>
          <button className="btn-primary" onClick={fetchAnalysis}>Retry Analysis</button>
        </div>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-6 animate-fade-in" id="stratos-report">
      {/* Report Header */}
      <div className="card p-6 border-blue-100">
        <div className="flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 size={16} className="text-emerald-600" />
              <span className="text-xs font-medium text-emerald-600">Diagnostic Complete</span>
            </div>
            <h1 className="font-serif text-2xl text-slate-900">
              AI Diagnostic Report — {industryConfig.industry}
            </h1>
            <p className="text-sm text-slate-500 mt-1">
              {industryConfig.department}
              {industryConfig.subDepartment ? ` › ${industryConfig.subDepartment}` : ''}
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <button
              className="btn-secondary flex items-center gap-1.5 text-xs"
              onClick={() => goToStep(4)}
            >
              <MessageSquare size={13} />
              Refine with AI
            </button>
            <button
              className="btn-primary flex items-center gap-1.5 text-xs"
              onClick={() => goToStep(5)}
            >
              <ArrowRight size={13} />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* A. Executive Summary */}
      <div className="card p-6 animate-slide-up delay-1">
        <SectionHeader icon={<BarChart3 size={18} />} title="Executive Summary" />
        <p className="text-sm text-slate-700 leading-relaxed">{report.executiveSummary}</p>
      </div>

      {/* B. Use Cases */}
      <div className="animate-slide-up delay-2">
        <SectionHeader icon={<TrendingUp size={18} />} title="Agentic Use-Case Recommendations" count={report.useCases?.length} />
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {report.useCases?.map((uc, i) => (
            <div key={i} className="card p-5 hover:shadow-card-hover transition-shadow duration-200">
              <div className="flex items-start justify-between gap-3 mb-3">
                <h3 className="text-sm font-semibold text-slate-800 leading-tight">{uc.name}</h3>
                <PriorityBadge priority={uc.priority} />
              </div>

              <p className="text-xs text-slate-600 leading-relaxed mb-3">{uc.description}</p>

              <div className="space-y-2 mb-3">
                <div className="flex gap-2">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wide w-20 shrink-0 mt-0.5">Problem</span>
                  <p className="text-xs text-slate-600">{uc.problemSolved}</p>
                </div>
                <div className="flex gap-2">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wide w-20 shrink-0 mt-0.5">ROI Signal</span>
                  <p className="text-xs font-medium text-emerald-700">{uc.roiSignal}</p>
                </div>
              </div>

              {/* SOP Citation */}
              {uc.sopReference?.filename && uc.sopReference.filename !== 'No documents uploaded' && (
                <div className="flex items-start gap-1.5 p-2.5 bg-blue-50 rounded-lg border border-blue-100 mb-3">
                  <FileText size={12} className="text-blue-500 shrink-0 mt-0.5" />
                  <div className="min-w-0">
                    <div className="text-[10px] font-medium text-blue-600">SOP Reference</div>
                    <div className="text-[10px] text-blue-500 truncate">{uc.sopReference.filename}</div>
                    <div className="text-[10px] text-blue-400">{uc.sopReference.section}</div>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <span className={`inline-flex items-center gap-1 text-[10px] font-medium px-2 py-0.5 rounded-full ${EFFORT_COLORS[uc.effort] || EFFORT_COLORS.Medium}`}>
                  <Clock size={9} />
                  {uc.effort} Effort
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* C. Architecture Overview */}
      {report.architectureOverview && (
        <div className="card p-6 animate-slide-up delay-3">
          <SectionHeader icon={<Layers size={18} />} title="Recommended Architecture Overview" />
          <pre className="bg-slate-900 text-emerald-400 font-mono text-xs p-5 rounded-lg overflow-x-auto leading-relaxed whitespace-pre">
            {report.architectureOverview.ascii}
          </pre>
          {report.architectureOverview.description && (
            <p className="text-sm text-slate-600 mt-3 leading-relaxed">{report.architectureOverview.description}</p>
          )}
        </div>
      )}

      {/* D. Model Stack */}
      {report.modelStack?.length > 0 && (
        <div className="card p-6 animate-slide-up delay-4">
          <SectionHeader icon={<Table2 size={18} />} title="Model & Integration Stack" />
          <div className="overflow-x-auto">
            <table className="w-full text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Component</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Recommendation</th>
                  <th className="text-left px-4 py-2.5 text-xs font-semibold text-slate-500 uppercase tracking-wide">Rationale</th>
                </tr>
              </thead>
              <tbody>
                {report.modelStack.map((row, i) => (
                  <tr key={i} className={`border-b border-slate-100 ${i % 2 === 0 ? 'bg-white' : 'bg-slate-50/50'}`}>
                    <td className="px-4 py-3 text-xs font-medium text-slate-700">{row.component}</td>
                    <td className="px-4 py-3">
                      <code className="text-xs bg-blue-50 text-blue-700 px-1.5 py-0.5 rounded font-mono">{row.recommendation}</code>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">{row.rationale}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* E. Roadmap */}
      {report.roadmap && (
        <div className="card p-6 animate-slide-up delay-5">
          <SectionHeader icon={<MapPin size={18} />} title="Implementation Roadmap" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              {
                key: 'phase1', num: '01',
                cls: { wrap: 'bg-blue-50 border-blue-100', num: 'text-blue-100', dur: 'text-blue-500', title: 'text-blue-800', focus: 'text-blue-600', dot: 'bg-blue-400' }
              },
              {
                key: 'phase2', num: '02',
                cls: { wrap: 'bg-violet-50 border-violet-100', num: 'text-violet-100', dur: 'text-violet-500', title: 'text-violet-800', focus: 'text-violet-600', dot: 'bg-violet-400' }
              },
              {
                key: 'phase3', num: '03',
                cls: { wrap: 'bg-emerald-50 border-emerald-100', num: 'text-emerald-100', dur: 'text-emerald-500', title: 'text-emerald-800', focus: 'text-emerald-600', dot: 'bg-emerald-400' }
              },
            ].map(({ key, num, cls }) => {
              const phase = report.roadmap[key];
              if (!phase) return null;
              return (
                <div key={key} className={`relative border rounded-xl p-5 ${cls.wrap}`}>
                  <div className={`absolute top-4 right-4 text-4xl font-serif font-bold leading-none select-none ${cls.num}`}>
                    {num}
                  </div>
                  <div className={`text-[10px] font-bold tracking-widest uppercase mb-1 ${cls.dur}`}>{phase.duration}</div>
                  <div className={`text-sm font-semibold mb-2 ${cls.title}`}>{phase.title}</div>
                  <p className={`text-xs mb-3 leading-relaxed ${cls.focus}`}>{phase.focus}</p>
                  <ul className="space-y-1.5">
                    {phase.items?.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${cls.dot}`} />
                        <span className="text-xs text-slate-700">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* F. Compliance Flags */}
      {report.complianceFlags?.length > 0 && (
        <div className="card p-6 animate-slide-up delay-6">
          <SectionHeader icon={<Shield size={18} />} title="Risk & Compliance Flags" count={report.complianceFlags.length} />
          <div className="space-y-3">
            {report.complianceFlags.map((flag, i) => (
              <div key={i} className={`flex items-start gap-4 p-4 rounded-lg border ${SEVERITY_COLORS[flag.severity] || SEVERITY_COLORS.Medium}`}>
                <div className="flex-shrink-0">
                  <span className={`text-xs font-bold uppercase tracking-wide`}>{flag.severity}</span>
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-sm font-semibold">{flag.regulation}</span>
                  </div>
                  <p className="text-xs leading-relaxed opacity-80 mb-1">{flag.relevance}</p>
                  {flag.recommendation && (
                    <p className="text-xs font-medium">→ {flag.recommendation}</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Bottom CTA */}
      <div className="flex items-center justify-between pt-2 pb-8">
        <p className="text-xs text-slate-400">
          Generated by StratosAI · {industryConfig.industry} · {new Date().toLocaleDateString()}
        </p>
        <div className="flex gap-3">
          <button className="btn-secondary flex items-center gap-2" onClick={() => goToStep(4)}>
            <MessageSquare size={14} />
            Refine with AI Chat
          </button>
          <button className="btn-primary flex items-center gap-2" onClick={() => goToStep(5)}>
            Export Report
            <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </div>
  );
}

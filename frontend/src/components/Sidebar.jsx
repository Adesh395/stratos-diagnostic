import React from 'react';
import {
  Settings, Upload, BarChart3, MessageSquare, Download,
  Zap, Database, CheckCircle2, Circle, Lock
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const STEPS = [
  { id: 1, label: 'Configure', sublabel: 'Industry & goals', icon: Settings },
  { id: 2, label: 'Upload SOPs', sublabel: 'Build knowledge base', icon: Upload },
  { id: 3, label: 'Diagnostic', sublabel: 'AI analysis report', icon: BarChart3 },
  { id: 4, label: 'Refine', sublabel: 'Interactive chat', icon: MessageSquare },
  { id: 5, label: 'Export', sublabel: 'Download report', icon: Download },
];

export default function Sidebar() {
  const { currentStep, goToStep, report, industryConfig, kbStats } = useApp();

  function isUnlocked(stepId) {
    if (stepId === 1) return true;
    if (stepId === 2) return !!industryConfig.industry;
    if (stepId === 3) return !!industryConfig.industry;
    if (stepId === 4) return !!report;
    if (stepId === 5) return !!report;
    return false;
  }

  return (
    <aside className="w-60 shrink-0 bg-white border-r border-slate-200 flex flex-col min-h-screen">
      {/* Logo */}
      <div className="px-6 py-5 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center">
            <Zap size={16} className="text-white" strokeWidth={2.5} />
          </div>
          <div>
            <div className="font-serif text-lg text-slate-900 leading-none">StratosAI</div>
            <div className="text-[10px] text-slate-400 font-sans tracking-wide mt-0.5">DIAGNOSTIC PLATFORM</div>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4">
        <div className="text-[10px] text-slate-400 font-medium tracking-widest uppercase px-3 mb-3">Workflow</div>
        <ul className="space-y-0.5">
          {STEPS.map((step) => {
            const unlocked = isUnlocked(step.id);
            const active = currentStep === step.id;
            const completed = currentStep > step.id;
            const Icon = step.icon;

            return (
              <li key={step.id}>
                <button
                  onClick={() => unlocked && goToStep(step.id)}
                  disabled={!unlocked}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-all duration-150
                    ${active
                      ? 'bg-blue-50 text-blue-700'
                      : completed && unlocked
                        ? 'text-slate-600 hover:bg-slate-50'
                        : unlocked
                          ? 'text-slate-500 hover:bg-slate-50'
                          : 'text-slate-300 cursor-not-allowed'
                    }`}
                >
                  <div className={`relative flex-shrink-0 w-7 h-7 rounded-md flex items-center justify-center
                    ${active ? 'bg-blue-600' : completed ? 'bg-emerald-100' : unlocked ? 'bg-slate-100' : 'bg-slate-50'}`}>
                    {completed
                      ? <CheckCircle2 size={14} className="text-emerald-600" />
                      : !unlocked
                        ? <Lock size={12} className="text-slate-300" />
                        : <Icon size={14} className={active ? 'text-white' : 'text-slate-500'} />
                    }
                  </div>
                  <div className="min-w-0">
                    <div className={`text-xs font-medium leading-tight ${active ? 'text-blue-700' : ''}`}>
                      {step.label}
                    </div>
                    <div className="text-[10px] text-slate-400 mt-0.5 truncate">{step.sublabel}</div>
                  </div>
                  {active && (
                    <div className="ml-auto w-1.5 h-1.5 rounded-full bg-blue-600 flex-shrink-0" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* KB Stats */}
      <div className="px-4 pb-5 border-t border-slate-100 pt-4">
        <div className="flex items-center gap-2 mb-2">
          <Database size={12} className="text-slate-400" />
          <span className="text-[10px] text-slate-400 font-medium tracking-wide uppercase">Knowledge Base</span>
        </div>
        {kbStats.totalChunks > 0 ? (
          <div className="space-y-1">
            <div className="text-xs text-slate-600 font-medium">{kbStats.totalChunks} chunks indexed</div>
            {Object.entries(kbStats.files).slice(0, 3).map(([name, count]) => (
              <div key={name} className="flex items-center justify-between">
                <span className="text-[10px] text-slate-400 truncate max-w-[110px]">{name}</span>
                <span className="text-[10px] text-slate-400">{count}c</span>
              </div>
            ))}
            {Object.keys(kbStats.files).length > 3 && (
              <div className="text-[10px] text-slate-400">+{Object.keys(kbStats.files).length - 3} more</div>
            )}
          </div>
        ) : (
          <div className="text-[10px] text-slate-400">No documents uploaded</div>
        )}
      </div>
    </aside>
  );
}

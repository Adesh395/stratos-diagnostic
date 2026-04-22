import React from 'react';
import Sidebar from './Sidebar.jsx';
import Stepper from './Stepper.jsx';
import { useApp } from '../context/AppContext.jsx';

const STEP_LABELS = ['', 'Industry Configuration', 'SOP Upload & Ingestion', 'Diagnostic Analysis', 'Interactive Refinement', 'Export Report'];
const STEP_DESC = ['', 'Define your industry vertical, department, and strategic goals', 'Build your private knowledge base from internal SOPs', 'AI-generated report grounded in your actual processes', 'Refine recommendations through contextual conversation', 'Download your diagnostic as PDF, JSON, or Markdown'];

export default function Layout({ children }) {
  const { currentStep } = useApp();

  return (
    <div className="flex min-h-screen bg-slate-50">
      <Sidebar />
      <div className="flex-1 flex flex-col min-h-screen overflow-hidden">
        {/* Top bar */}
        <header className="bg-white border-b border-slate-200 px-8 py-4 flex items-center justify-between gap-8">
          <div className="min-w-0">
            <h1 className="font-serif text-xl text-slate-900 leading-tight truncate">
              {STEP_LABELS[currentStep]}
            </h1>
            <p className="text-xs text-slate-400 mt-0.5 truncate">{STEP_DESC[currentStep]}</p>
          </div>
          <div className="flex-shrink-0">
            <Stepper />
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
}

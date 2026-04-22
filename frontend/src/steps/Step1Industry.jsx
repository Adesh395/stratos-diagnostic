import React, { useState } from 'react';
import { ArrowRight, Building2, Target, AlertTriangle, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { INDUSTRY_DATA, INDUSTRIES } from '../constants/industry.js';

const USP_ITEMS = [
  { icon: '🔍', title: 'RAG over your own SOPs', desc: 'Recommendations grounded in YOUR actual processes, not generic internet knowledge.' },
  { icon: '🏗', title: 'Structured vertical intelligence', desc: 'Industry + department-specific prompting with deep vertical expertise.' },
  { icon: '🔒', title: 'Fully local & private', desc: 'Data never leaves your server. Enterprise-safe. No cloud dependency.' },
  { icon: '📄', title: 'Exportable business documents', desc: 'Structured PDF, JSON, and Markdown — not a chat thread.' },
];

export default function Step1Industry() {
  const { industryConfig, setIndustryConfig, goToStep } = useApp();
  const [errors, setErrors] = useState({});

  const departments = industryConfig.industry
    ? Object.keys(INDUSTRY_DATA[industryConfig.industry]?.departments || {})
    : [];

  const subDepts = industryConfig.industry && industryConfig.department
    ? INDUSTRY_DATA[industryConfig.industry]?.departments?.[industryConfig.department] || []
    : [];

  function update(field, value) {
    setIndustryConfig(prev => {
      const next = { ...prev, [field]: value };
      if (field === 'industry') { next.department = ''; next.subDepartment = ''; }
      if (field === 'department') { next.subDepartment = ''; }
      return next;
    });
    setErrors(e => ({ ...e, [field]: undefined }));
  }

  function validate() {
    const e = {};
    if (!industryConfig.industry) e.industry = 'Select an industry';
    if (!industryConfig.department) e.department = 'Select a department';
    if (!industryConfig.strategicGoal?.trim()) e.strategicGoal = 'Describe your strategic goal';
    if (!industryConfig.painPoints?.trim()) e.painPoints = 'Describe your current pain points';
    setErrors(e);
    return Object.keys(e).length === 0;
  }

  function handleContinue() {
    if (validate()) goToStep(2);
  }

  return (
    <div className="max-w-5xl mx-auto animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

        {/* Form */}
        <div className="lg:col-span-2 space-y-6">
          <div className="card p-6">
            <div className="flex items-center gap-2 mb-5">
              <Building2 size={18} className="text-blue-600" />
              <h2 className="font-serif text-xl text-slate-900">Business Context</h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
              {/* Industry */}
              <div>
                <label className="label">Industry Vertical *</label>
                <select
                  className={`select ${errors.industry ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : ''}`}
                  value={industryConfig.industry}
                  onChange={e => update('industry', e.target.value)}
                >
                  <option value="">Select industry...</option>
                  {INDUSTRIES.map(i => <option key={i}>{i}</option>)}
                </select>
                {errors.industry && <p className="text-xs text-red-500 mt-1">{errors.industry}</p>}
              </div>

              {/* Department */}
              <div>
                <label className="label">Department *</label>
                <select
                  className={`select ${errors.department ? 'border-red-300' : ''}`}
                  value={industryConfig.department}
                  disabled={!industryConfig.industry}
                  onChange={e => update('department', e.target.value)}
                >
                  <option value="">Select department...</option>
                  {departments.map(d => <option key={d}>{d}</option>)}
                </select>
                {errors.department && <p className="text-xs text-red-500 mt-1">{errors.department}</p>}
              </div>

              {/* Sub-Department */}
              <div className="sm:col-span-2">
                <label className="label">Sub-Department <span className="text-slate-400 normal-case font-normal">(optional)</span></label>
                <select
                  className="select"
                  value={industryConfig.subDepartment}
                  disabled={!industryConfig.department}
                  onChange={e => update('subDepartment', e.target.value)}
                >
                  <option value="">Select sub-department...</option>
                  {subDepts.map(s => <option key={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {/* Strategic Goal */}
            <div className="mb-4">
              <label className="label flex items-center gap-1.5">
                <Target size={11} /> Strategic Goal *
              </label>
              <textarea
                className={`input resize-none h-24 ${errors.strategicGoal ? 'border-red-300' : ''}`}
                placeholder="e.g. Reduce manual processing time in our clinical documentation workflow by 60% while maintaining HIPAA compliance..."
                value={industryConfig.strategicGoal}
                onChange={e => update('strategicGoal', e.target.value)}
              />
              {errors.strategicGoal && <p className="text-xs text-red-500 mt-1">{errors.strategicGoal}</p>}
            </div>

            {/* Pain Points */}
            <div>
              <label className="label flex items-center gap-1.5">
                <AlertTriangle size={11} /> Current Pain Points *
              </label>
              <textarea
                className={`input resize-none h-28 ${errors.painPoints ? 'border-red-300' : ''}`}
                placeholder="e.g. Manual data entry taking 3+ hours per day, high error rate in order processing, lack of real-time visibility into inventory levels, compliance reporting requires significant manual effort..."
                value={industryConfig.painPoints}
                onChange={e => update('painPoints', e.target.value)}
              />
              {errors.painPoints && <p className="text-xs text-red-500 mt-1">{errors.painPoints}</p>}
            </div>
          </div>

          <div className="flex justify-end">
            <button className="btn-primary flex items-center gap-2" onClick={handleContinue}>
              Continue to SOP Upload
              <ArrowRight size={16} />
            </button>
          </div>
        </div>

        {/* USP Panel */}
        <div className="space-y-4">
          <div className="card p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles size={15} className="text-blue-600" />
              <h3 className="text-sm font-semibold text-slate-700">Why StratosAI?</h3>
            </div>
            <div className="space-y-4">
              {USP_ITEMS.map((item) => (
                <div key={item.title} className="flex gap-3">
                  <span className="text-lg leading-none mt-0.5">{item.icon}</span>
                  <div>
                    <div className="text-xs font-semibold text-slate-700 mb-0.5">{item.title}</div>
                    <div className="text-xs text-slate-500 leading-relaxed">{item.desc}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="card p-4 bg-blue-50 border-blue-100">
            <div className="text-xs font-semibold text-blue-700 mb-1">vs. ChatGPT / Claude.ai</div>
            <p className="text-xs text-blue-600 leading-relaxed">
              StratosAI reads <strong>your internal SOPs</strong> and cites them by name. Every recommendation traces back to a specific document and section you uploaded — not generic internet knowledge.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

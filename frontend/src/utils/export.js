export function downloadJSON(report, industryConfig) {
  const payload = {
    generatedBy: 'StratosAI',
    generatedAt: new Date().toISOString(),
    business: {
      industry: industryConfig.industry,
      department: industryConfig.department,
      subDepartment: industryConfig.subDepartment,
      strategicGoal: industryConfig.strategicGoal,
      painPoints: industryConfig.painPoints,
    },
    diagnostic: report,
  };

  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  triggerDownload(blob, `stratos-diagnostic-${Date.now()}.json`);
}

export function downloadMarkdown(report, industryConfig) {
  const md = buildMarkdown(report, industryConfig);
  const blob = new Blob([md], { type: 'text/markdown' });
  triggerDownload(blob, `stratos-diagnostic-${Date.now()}.md`);
}

export function downloadGitHubBrief(report, industryConfig) {
  const md = buildGitHubBrief(report, industryConfig);
  const blob = new Blob([md], { type: 'text/markdown' });
  triggerDownload(blob, `diagnostic-brief.md`);
}

export async function downloadPDF(report, industryConfig) {
  const { jsPDF } = await import('jspdf');
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });
  const md = buildMarkdown(report, industryConfig);

  doc.setFont('helvetica');

  let y = 20;
  const pageH = doc.internal.pageSize.getHeight();
  const lineH = 6;
  const margin = 20;
  const maxWidth = 170;

  function addLine(text, size = 10, bold = false, color = [30, 41, 59]) {
    if (y + lineH > pageH - 15) { doc.addPage(); y = 20; }
    doc.setFontSize(size);
    doc.setFont('helvetica', bold ? 'bold' : 'normal');
    doc.setTextColor(...color);
    const lines = doc.splitTextToSize(text, maxWidth);
    doc.text(lines, margin, y);
    y += lines.length * (size * 0.35) + 2;
  }

  function addSpace(h = 4) { y += h; }

  // Title
  addLine('StratosAI Diagnostic Report', 20, true, [37, 99, 235]);
  addLine(`${industryConfig.industry} · ${industryConfig.department}`, 12, false, [100, 116, 139]);
  addLine(new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' }), 9, false, [148, 163, 184]);
  addSpace(6);

  // Executive Summary
  addLine('Executive Summary', 14, true, [15, 23, 42]);
  addSpace(2);
  addLine(report.executiveSummary || '', 10);
  addSpace(6);

  // Use Cases
  addLine('Agentic Use-Case Recommendations', 14, true, [15, 23, 42]);
  addSpace(2);
  (report.useCases || []).forEach((uc, i) => {
    addLine(`${i + 1}. ${uc.name} [${uc.priority}]`, 11, true, [37, 99, 235]);
    addLine(uc.description || '', 9);
    addLine(`ROI Signal: ${uc.roiSignal}`, 9, false, [21, 128, 61]);
    if (uc.sopReference?.filename && uc.sopReference.filename !== 'No documents uploaded') {
      addLine(`Source: ${uc.sopReference.filename} — ${uc.sopReference.section}`, 9, false, [100, 116, 139]);
    }
    addSpace(3);
  });

  // Model Stack
  if (report.modelStack?.length) {
    addLine('Model & Integration Stack', 14, true, [15, 23, 42]);
    addSpace(2);
    report.modelStack.forEach(row => {
      addLine(`${row.component}: ${row.recommendation}`, 10, true);
      addLine(row.rationale, 9, false, [100, 116, 139]);
      addSpace(2);
    });
  }

  // Compliance
  if (report.complianceFlags?.length) {
    addLine('Risk & Compliance Flags', 14, true, [15, 23, 42]);
    addSpace(2);
    report.complianceFlags.forEach(f => {
      addLine(`[${f.severity}] ${f.regulation}`, 10, true, f.severity === 'High' ? [185, 28, 28] : [146, 64, 14]);
      addLine(f.relevance, 9);
      addSpace(2);
    });
  }

  doc.save(`stratos-diagnostic-${Date.now()}.pdf`);
}

function buildMarkdown(report, industryConfig) {
  const useCases = (report.useCases || []).map((uc, i) => `
### ${i + 1}. ${uc.name}

**Priority:** ${uc.priority} | **Effort:** ${uc.effort}

${uc.description}

**Problem Solved:** ${uc.problemSolved}

**ROI Signal:** ${uc.roiSignal}

${uc.sopReference?.filename && uc.sopReference.filename !== 'No documents uploaded'
  ? `> 📄 **SOP Reference:** \`${uc.sopReference.filename}\` — ${uc.sopReference.section}`
  : ''
}
`).join('\n---\n');

  const stack = (report.modelStack || []).map(r =>
    `| ${r.component} | ${r.recommendation} | ${r.rationale} |`
  ).join('\n');

  const roadmap = report.roadmap ? `
### Phase 1: ${report.roadmap.phase1?.title} (${report.roadmap.phase1?.duration})
${(report.roadmap.phase1?.items || []).map(i => `- ${i}`).join('\n')}

### Phase 2: ${report.roadmap.phase2?.title} (${report.roadmap.phase2?.duration})
${(report.roadmap.phase2?.items || []).map(i => `- ${i}`).join('\n')}

### Phase 3: ${report.roadmap.phase3?.title} (${report.roadmap.phase3?.duration})
${(report.roadmap.phase3?.items || []).map(i => `- ${i}`).join('\n')}
` : '';

  const compliance = (report.complianceFlags || []).map(f =>
    `- **[${f.severity}] ${f.regulation}:** ${f.relevance}\n  → ${f.recommendation}`
  ).join('\n');

  return `# StratosAI Diagnostic Report

**Industry:** ${industryConfig.industry} | **Department:** ${industryConfig.department}
**Generated:** ${new Date().toLocaleDateString()}

---

## Executive Summary

${report.executiveSummary}

---

## Agentic Use-Case Recommendations

${useCases}

---

## Recommended Architecture

\`\`\`
${report.architectureOverview?.ascii || ''}
\`\`\`

${report.architectureOverview?.description || ''}

---

## Model & Integration Stack

| Component | Recommendation | Rationale |
|-----------|---------------|-----------|
${stack}

---

## Implementation Roadmap

${roadmap}

---

## Risk & Compliance Flags

${compliance}

---

*Generated by [StratosAI](https://github.com/your-org/stratos-ai) — Autonomous AI Diagnostic Platform*
`;
}

function buildGitHubBrief(report, industryConfig) {
  const topUses = (report.useCases || []).slice(0, 3);
  return `# AI Transformation Diagnostic Brief

> Generated by [StratosAI](https://github.com/your-org/stratos-ai) — ${new Date().toLocaleDateString()}

## Context

- **Industry:** ${industryConfig.industry}
- **Department:** ${industryConfig.department}
- **Strategic Goal:** ${industryConfig.strategicGoal}

## Executive Summary

${report.executiveSummary}

## Top 3 AI Use Cases

${topUses.map((uc, i) => `### ${i + 1}. ${uc.name} (\`${uc.priority}\`)

${uc.description}

- **ROI Signal:** ${uc.roiSignal}
- **Effort:** ${uc.effort}
`).join('\n')}

## Recommended Tech Stack

| Component | Tool |
|-----------|------|
${(report.modelStack || []).map(r => `| ${r.component} | ${r.recommendation} |`).join('\n')}

## 90-Day Roadmap

| Phase | Timeline | Focus |
|-------|----------|-------|
${report.roadmap ? [
  `| Foundation | ${report.roadmap.phase1?.duration} | ${report.roadmap.phase1?.focus} |`,
  `| Automation | ${report.roadmap.phase2?.duration} | ${report.roadmap.phase2?.focus} |`,
  `| Scale | ${report.roadmap.phase3?.duration} | ${report.roadmap.phase3?.focus} |`,
].join('\n') : ''}

---

*This brief was generated by StratosAI — add to your project wiki or Notion for team alignment.*
`;
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

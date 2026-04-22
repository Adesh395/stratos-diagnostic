import React, { createContext, useContext, useState, useCallback } from 'react';

function generateId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36);
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [sessionId] = useState(() => generateId());
  const [currentStep, setCurrentStep] = useState(1);

  const [industryConfig, setIndustryConfig] = useState({
    industry: '',
    department: '',
    subDepartment: '',
    strategicGoal: '',
    painPoints: '',
  });

  const [kbStats, setKbStats] = useState({ totalChunks: 0, files: {} });
  const [report, setReport] = useState(null);
  const [chatHistory, setChatHistory] = useState([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const goToStep = useCallback((step) => setCurrentStep(step), []);

  const addChatMessage = useCallback((role, content, sources = []) => {
    setChatHistory(h => [...h, { role, content, sources, timestamp: Date.now() }]);
  }, []);

  const updateKbStats = useCallback((stats) => setKbStats(stats), []);

  return (
    <AppContext.Provider value={{
      sessionId,
      currentStep,
      goToStep,
      industryConfig,
      setIndustryConfig,
      kbStats,
      updateKbStats,
      report,
      setReport,
      chatHistory,
      addChatMessage,
      isAnalyzing,
      setIsAnalyzing,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be inside AppProvider');
  return ctx;
}

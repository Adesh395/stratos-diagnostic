import React from 'react';
import { AppProvider } from './context/AppContext.jsx';
import Layout from './components/Layout.jsx';
import Step1Industry from './steps/Step1Industry.jsx';
import Step2Upload from './steps/Step2Upload.jsx';
import Step3Analysis from './steps/Step3Analysis.jsx';
import Step4Chat from './steps/Step4Chat.jsx';
import Step5Export from './steps/Step5Export.jsx';
import { useApp } from './context/AppContext.jsx';

function StepRenderer() {
  const { currentStep } = useApp();
  const steps = {
    1: <Step1Industry />,
    2: <Step2Upload />,
    3: <Step3Analysis />,
    4: <Step4Chat />,
    5: <Step5Export />,
  };
  return steps[currentStep] || null;
}

export default function App() {
  return (
    <AppProvider>
      <Layout>
        <StepRenderer />
      </Layout>
    </AppProvider>
  );
}

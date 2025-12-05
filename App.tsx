
import React, { useState } from 'react';
import { Award } from 'lucide-react';
import { StepTemplate } from './components/StepTemplate';
import { StepRecipients } from './components/StepRecipients';
import { StepGenerate } from './components/StepGenerate';
import { AppStep, TemplateConfig, Recipient } from './types';

const INITIAL_CONFIG: TemplateConfig = {
  imageUrl: '',
  nameField: { x: 50, y: 50, fontSize: 36, fontColor: '#000000', textAlign: 'center' },
  width: 0,
  height: 0,
};

function App() {
  const [step, setStep] = useState<AppStep>(AppStep.TEMPLATE_SELECTION);
  const [config, setConfig] = useState<TemplateConfig>(INITIAL_CONFIG);
  const [recipients, setRecipients] = useState<Recipient[]>([]);
  const [certificateName, setCertificateName] = useState('Certificate');

  const handleReset = () => {
    setStep(AppStep.TEMPLATE_SELECTION);
    setConfig(INITIAL_CONFIG);
    setRecipients([]);
    setCertificateName('Certificate');
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center text-white">
              <Award className="w-5 h-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-gray-900">CertiGen<span className="text-brand-600">AI</span></span>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Stepper Indicator */}
        <div className="mb-12">
          <div className="flex items-center justify-between relative max-w-3xl mx-auto">
            <div className="absolute left-0 top-1/2 w-full h-1 bg-gray-200 -z-10 rounded-full"></div>
            {[
              { id: AppStep.TEMPLATE_SELECTION, label: "Template" },
              { id: AppStep.RECIPIENT_INPUT, label: "Recipients" },
              { id: AppStep.GENERATION, label: "Generate" },
            ].map((s) => (
              <div key={s.id} className="flex flex-col items-center gap-2 bg-gray-50 px-2 sm:px-4">
                <div 
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm border-4 transition-colors duration-300
                  ${step >= s.id ? 'bg-brand-600 border-brand-100 text-white' : 'bg-white border-gray-200 text-gray-400'}`}
                >
                  {s.id}
                </div>
                <span className={`text-xs font-medium uppercase tracking-wider ${step >= s.id ? 'text-brand-900' : 'text-gray-400'}`}>
                  {s.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Steps */}
        <div className="mx-auto">
          {step === AppStep.TEMPLATE_SELECTION && (
            <StepTemplate 
              config={config} 
              onConfigChange={setConfig} 
              certificateName={certificateName}
              onCertificateNameChange={setCertificateName}
              onNext={() => setStep(AppStep.RECIPIENT_INPUT)} 
            />
          )}

          {step === AppStep.RECIPIENT_INPUT && (
            <StepRecipients 
              recipients={recipients} 
              setRecipients={setRecipients} 
              onBack={() => setStep(AppStep.TEMPLATE_SELECTION)}
              onNext={() => setStep(AppStep.GENERATION)}
            />
          )}

          {step === AppStep.GENERATION && (
            <StepGenerate 
              config={config} 
              recipients={recipients} 
              certificateName={certificateName}
              onBack={() => setStep(AppStep.RECIPIENT_INPUT)}
              onReset={handleReset}
            />
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-auto">
        <div className="max-w-6xl mx-auto px-4 py-6 text-center text-sm text-gray-500">
          &copy; {new Date().getFullYear()} CertiGen AI. All rights reserved.
        </div>
      </footer>
    </div>
  );
}

export default App;

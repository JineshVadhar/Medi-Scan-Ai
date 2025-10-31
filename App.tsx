
import React, { useState } from 'react';
import MedicineScanner from './components/MedicineScanner';
import SymptomChecker from './components/SymptomChecker';
import FirstAidAI from './components/FirstAidAI';
import MedicineReminder from './components/MedicineReminder';
import Navigation from './components/Navigation';
import type { Tab } from './types';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('scanner');

  const renderContent = () => {
    switch (activeTab) {
      case 'scanner':
        return <MedicineScanner />;
      case 'symptoms':
        return <SymptomChecker />;
      case 'firstaid':
        return <FirstAidAI />;
      case 'reminders':
        return <MedicineReminder />;
      default:
        return <MedicineScanner />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 font-sans flex flex-col">
      <header className="bg-white/80 backdrop-blur-lg sticky top-0 z-20 border-b border-slate-200">
        <div className="container mx-auto px-4 max-w-4xl py-4">
            <h1 className="text-2xl font-bold text-slate-800">MediScan AI</h1>
            <p className="text-sm text-slate-500">Your AI Health Assistant</p>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl flex-grow">
        {renderContent()}
      </main>

      <Navigation activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <footer className="text-center py-6 text-slate-400 text-xs mt-16">
        <p>MediScan AI &copy; {new Date().getFullYear()}. Information is AI-generated and not a substitute for professional medical advice.</p>
      </footer>
    </div>
  );
};

export default App;
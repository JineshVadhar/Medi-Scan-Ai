import React, { useState, useCallback } from 'react';
import { getSymptomAnalysis } from '../services/geminiService';
import type { SymptomAnalysis, PossibleCondition } from '../types';
import Loader from './Loader';

const SymptomChecker: React.FC = () => {
  const [symptoms, setSymptoms] = useState<string>('');
  const [analysis, setAnalysis] = useState<SymptomAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleAnalyze = useCallback(async () => {
    if (!symptoms.trim()) {
      setError('Please describe your symptoms.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setAnalysis(null);

    try {
      const resultText = await getSymptomAnalysis(symptoms);
      const cleanJsonString = resultText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
      const parsedResult: SymptomAnalysis = JSON.parse(cleanJsonString);
      setAnalysis(parsedResult);
    } catch (e) {
      console.error('Symptom Analysis Error:', e);
      setError('Failed to analyze symptoms. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [symptoms]);

  const getSeverityClass = (severity: 'High' | 'Moderate' | 'Low') => {
    switch (severity) {
      case 'High': return 'border-red-500 bg-red-50 text-red-800';
      case 'Moderate': return 'border-orange-500 bg-orange-50 text-orange-800';
      case 'Low': return 'border-yellow-400 bg-yellow-50 text-yellow-800';
      default: return 'border-slate-300 bg-slate-50 text-slate-800';
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-700 text-center">Symptom Checker</h2>
        <p className="text-slate-500 mt-2 text-center mb-6">Describe your symptoms to get AI-powered insights.</p>
        
        <textarea
          value={symptoms}
          onChange={(e) => setSymptoms(e.target.value)}
          placeholder="e.g., I have a headache, sore throat, and a slight fever..."
          className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
          rows={5}
          disabled={isLoading}
        />

        <button
          onClick={handleAnalyze}
          disabled={isLoading}
          className="mt-4 w-full flex items-center justify-center bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-bold py-3 px-6 rounded-full shadow-md hover:opacity-90 disabled:bg-slate-300 disabled:bg-none disabled:cursor-not-allowed transition-all duration-300"
        >
          {isLoading ? <><Loader />Analyzing Symptoms...</> : 'Analyze Symptoms'}
        </button>

        {error && <p className="text-red-600 mt-4 text-center">{error}</p>}
      </div>

      {isLoading && (
        <div className="mt-8 bg-white p-6 rounded-2xl shadow-lg border border-slate-200 w-full animate-pulse">
          <div className="h-5 bg-slate-200 rounded w-3/4 mx-auto mb-6"></div>
          <div className="space-y-4">
            {[...Array(2)].map((_, i) => (
              <div key={i} className="p-4 rounded-lg border border-slate-200">
                <div className="h-6 bg-slate-200 rounded w-1/3 mb-2"></div>
                <div className="h-4 bg-slate-200 rounded w-full"></div>
              </div>
            ))}
            <div className="pt-4 mt-4 border-t border-slate-200">
                <div className="h-5 bg-slate-200 rounded w-1/4 mb-3"></div>
                <div className="h-4 bg-slate-200 rounded w-full"></div>
            </div>
          </div>
        </div>
      )}

      {analysis && (
        <div className="mt-8 bg-white p-6 rounded-2xl shadow-lg border border-slate-200 animate-slide-in-up">
            <div className="p-4 rounded-lg bg-yellow-50 border-l-4 border-yellow-400 text-yellow-800 mb-6">
                <p className="font-bold">Disclaimer:</p>
                <p className="text-sm">{analysis.disclaimer}</p>
            </div>
            
            <h3 className="text-xl font-bold text-slate-700 mb-3">Possible Conditions</h3>
            <div className="space-y-3 mb-6">
                {analysis.possibleConditions.map((cond: PossibleCondition, index: number) => (
                    <div key={index} className={`p-4 border-l-4 rounded-r-lg ${getSeverityClass(cond.severity)}`}>
                        <p className="font-semibold">{cond.name} - <span className="font-bold">{cond.severity} Severity</span></p>
                        <p className="text-sm">{cond.description}</p>
                    </div>
                ))}
            </div>

            <h3 className="text-xl font-bold text-slate-700 mb-3">Recommended Actions</h3>
            <ul className="list-disc list-inside space-y-1 text-slate-600">
                {analysis.recommendedActions.map((action: string, index: number) => <li key={index}>{action}</li>)}
            </ul>
        </div>
      )}
    </div>
  );
};

export default SymptomChecker;

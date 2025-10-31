import React, { useState, useCallback } from 'react';
import { getFirstAidInfo } from '../services/geminiService';
import type { FirstAidInfo, FirstAidStep } from '../types';
import Loader from './Loader';

const FirstAidAI: React.FC = () => {
  const [situation, setSituation] = useState<string>('');
  const [info, setInfo] = useState<FirstAidInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  
  const handleGetInfo = useCallback(async () => {
    if (!situation.trim()) {
      setError('Please describe the situation.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setInfo(null);

    try {
      const resultText = await getFirstAidInfo(situation);
      const cleanJsonString = resultText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
      const parsedResult: FirstAidInfo = JSON.parse(cleanJsonString);
      setInfo(parsedResult);
    } catch (e) {
      console.error('First Aid Info Error:', e);
      setError('Failed to get first-aid information. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [situation]);

  return (
    <div className="animate-fade-in">
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200">
        <h2 className="text-2xl sm:text-3xl font-bold text-slate-700 text-center">First-Aid AI</h2>
        <p className="text-slate-500 mt-2 text-center mb-6">Get instant AI guidance for first-aid situations.</p>
        
        <div className="flex flex-col sm:flex-row gap-2">
            <input
                type="text"
                value={situation}
                onChange={(e) => setSituation(e.target.value)}
                placeholder="e.g., Minor burn, Bee sting, Sprained ankle"
                className="w-full p-3 border border-slate-300 rounded-full focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
                disabled={isLoading}
            />
            <button
                onClick={handleGetInfo}
                disabled={isLoading}
                className="w-full sm:w-auto flex-shrink-0 flex items-center justify-center bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-bold py-3 px-6 rounded-full shadow-md hover:opacity-90 disabled:bg-slate-300 disabled:bg-none disabled:cursor-not-allowed transition-all duration-300"
            >
                {isLoading ? <><Loader />Getting Info...</> : 'Get Steps'}
            </button>
        </div>

        {error && <p className="text-red-600 mt-4 text-center">{error}</p>}
      </div>

      {isLoading && (
        <div className="mt-8 bg-white p-6 rounded-2xl shadow-lg border border-slate-200 w-full animate-pulse">
            <div className="h-6 bg-slate-200 rounded w-1/2 mb-6"></div>
            <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                    <div key={i} className="flex items-start space-x-4">
                        <div className="w-8 h-8 bg-sky-100 rounded-full"></div>
                        <div className="flex-1 space-y-2">
                            <div className="h-4 bg-slate-200 rounded w-full"></div>
                            <div className="h-4 bg-slate-200 rounded w-5/6"></div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
      )}

      {info && (
        <div className="mt-8 bg-white p-6 rounded-2xl shadow-lg border border-slate-200 animate-slide-in-up">
            <div className="p-4 rounded-lg bg-red-50 border-l-4 border-red-400 text-red-800 mb-6">
                <p className="font-bold">Disclaimer:</p>
                <p className="text-sm">{info.disclaimer}</p>
            </div>

            <h3 className="text-2xl font-bold text-slate-800 mb-4">First Aid for: <span className="text-sky-600">{info.situation}</span></h3>
            
            <div className="space-y-4">
                {info.steps.sort((a: FirstAidStep, b: FirstAidStep) => a.step - b.step).map((s: FirstAidStep) => (
                    <div key={s.step} className="flex items-start space-x-4">
                        <div className="flex-shrink-0 w-8 h-8 bg-sky-500 text-white font-bold rounded-full flex items-center justify-center">
                            {s.step}
                        </div>
                        <p className="text-slate-600 mt-1">{s.instruction}</p>
                    </div>
                ))}
            </div>

            {info.warnings && info.warnings.length > 0 && (
                 <div className="mt-6 pt-4 border-t border-slate-200">
                    <h4 className="text-xl font-bold text-red-600 mb-3">Critical Warnings</h4>
                     <ul className="list-disc list-inside space-y-1 text-red-700">
                         {info.warnings.map((warning: string, index: number) => <li key={index}>{warning}</li>)}
                     </ul>
                 </div>
            )}
        </div>
      )}
    </div>
  );
};

export default FirstAidAI;

import React, { useState, useCallback } from 'react';
import { analyzeMedicineImage, checkDrugInteractions } from '../services/geminiService';
import type { MedicineInfo, InteractionInfo, DrugInteraction } from '../types';
import ImageUpload from './ImageUpload';
import MedicineInfoCard from './MedicineInfoCard';
import Loader from './Loader';

const SkeletonCard: React.FC = () => (
  <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200 w-full animate-pulse">
    <div className="flex items-center mb-6 pb-4 border-b border-slate-200">
      <div className="bg-slate-200 p-3 rounded-xl mr-4 w-16 h-16"></div>
      <div>
        <div className="h-8 bg-slate-200 rounded w-48 mb-2"></div>
        <div className="h-4 bg-slate-200 rounded w-32"></div>
      </div>
    </div>
    <div className="space-y-4">
      {[...Array(4)].map((_, i) => (
        <div key={i} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="flex items-center mb-3">
            <div className="w-6 h-6 bg-slate-200 rounded-full mr-3"></div>
            <div className="h-5 bg-slate-200 rounded w-1/3"></div>
          </div>
          <div className="pl-9 space-y-2">
            <div className="h-4 bg-slate-200 rounded w-full"></div>
            <div className="h-4 bg-slate-200 rounded w-5/6"></div>
          </div>
        </div>
      ))}
    </div>
  </div>
);

const MedicineScanner: React.FC = () => {
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imageDataUrl, setImageDataUrl] = useState<string | null>(null);
  const [medicineInfo, setMedicineInfo] = useState<MedicineInfo | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [otherMedsInput, setOtherMedsInput] = useState<string>('');
  const [interactionInfo, setInteractionInfo] = useState<InteractionInfo | null>(null);
  const [isCheckingInteractions, setIsCheckingInteractions] = useState<boolean>(false);
  const [interactionError, setInteractionError] = useState<string | null>(null);

  const handleImageChange = (file: File) => {
    setImageFile(file);
    setMedicineInfo(null);
    setError(null);
    setInteractionInfo(null);
    setOtherMedsInput('');
    const reader = new FileReader();
    reader.onloadend = () => { setImageDataUrl(reader.result as string); };
    reader.readAsDataURL(file);
  };

  const handleAnalyzeClick = useCallback(async () => {
    if (!imageFile) {
      setError('Please upload an image of the medicine first.');
      return;
    }
    setIsLoading(true);
    setError(null);
    setMedicineInfo(null);
    setInteractionInfo(null);

    try {
      const resultText = await analyzeMedicineImage(imageFile);
      const cleanJsonString = resultText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
      const parsedResult: MedicineInfo = JSON.parse(cleanJsonString);
      setMedicineInfo(parsedResult);
    } catch (e) {
      console.error('Analysis Error:', e);
      setError('Failed to analyze the image. Please try another image.');
    } finally {
      setIsLoading(false);
    }
  }, [imageFile]);

  const handleInteractionCheck = useCallback(async () => {
    if (!medicineInfo?.name || !otherMedsInput.trim()) {
        setInteractionError('Please enter at least one other medication.');
        return;
    }
    setIsCheckingInteractions(true);
    setInteractionError(null);
    setInteractionInfo(null);

    try {
        const otherDrugs = otherMedsInput.split(',').map((d: string) => d.trim()).filter(Boolean);
        const resultText = await checkDrugInteractions(medicineInfo.name, otherDrugs);
        const cleanJsonString = resultText.replace(/^```json\s*/, '').replace(/```$/, '').trim();
        const parsedResult: InteractionInfo = JSON.parse(cleanJsonString);
        setInteractionInfo(parsedResult);
    } catch (e) {
        console.error('Interaction Check Error:', e);
        setInteractionError('Could not check for interactions. Please try again.');
    } finally {
        setIsCheckingInteractions(false);
    }
  }, [medicineInfo?.name, otherMedsInput]);

  const getSeverityClass = (severity: 'High' | 'Moderate' | 'Low' | 'None') => {
    switch (severity) {
        case 'High': return 'border-red-500 bg-red-50';
        case 'Moderate': return 'border-orange-500 bg-orange-50';
        case 'Low': return 'border-yellow-400 bg-yellow-50';
        default: return 'border-slate-300 bg-slate-50';
    }
  };

  return (
    <div className="animate-fade-in">
      <div className="bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200">
        <div className="text-center mb-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-700">Medicine Scanner</h2>
          <p className="text-slate-500 mt-2">Get instant, AI-powered information from an image.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <ImageUpload onImageChange={handleImageChange} imageDataUrl={imageDataUrl} />
          <div className="flex flex-col items-center md:items-start">
            <p className="text-slate-600 text-center md:text-left mb-4">
              Ensure the medicine's name is clear for best results.
            </p>
            <button
              onClick={handleAnalyzeClick}
              disabled={!imageFile || isLoading}
              className="w-full sm:w-auto flex items-center justify-center bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-bold py-3 px-8 rounded-full shadow-md hover:opacity-90 disabled:bg-slate-300 disabled:bg-none disabled:cursor-not-allowed transition-all duration-300 focus:outline-none focus:ring-4 focus:ring-sky-300"
            >
              {isLoading ? <><Loader />Analyzing...</> : 'Analyze Medicine'}
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mt-8 bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg text-center animate-fade-in" role="alert">
          <strong className="font-bold">Error: </strong>
          <span className="block sm:inline">{error}</span>
        </div>
      )}

      {isLoading && <div className="mt-8"><SkeletonCard /></div>}

      {medicineInfo && (
        <div className="mt-8 animate-slide-in-up">
          <MedicineInfoCard info={medicineInfo} />
          <div className="mt-8 bg-white p-6 sm:p-8 rounded-2xl shadow-lg border border-slate-200 animate-slide-in-up" style={{ animationDelay: '100ms' }}>
            <h3 className="text-2xl font-bold text-slate-700 mb-4">Drug Interaction Checker</h3>
            <p className="text-slate-600 mb-4">
              Checking interactions for: <strong className="text-sky-600">{medicineInfo.name}</strong>.
              Enter other medications you are taking, separated by commas.
            </p>
            <textarea
              value={otherMedsInput}
              onChange={(e) => setOtherMedsInput(e.target.value)}
              placeholder="e.g., Aspirin, Metformin, Vitamin D"
              className="w-full p-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-sky-400 focus:border-sky-400 transition"
              rows={3}
            />
            <button
              onClick={handleInteractionCheck}
              disabled={isCheckingInteractions}
              className="mt-4 w-full sm:w-auto flex items-center justify-center bg-gradient-to-r from-sky-500 to-cyan-400 text-white font-bold py-3 px-6 rounded-full shadow-md hover:opacity-90 disabled:bg-slate-300 disabled:bg-none disabled:cursor-not-allowed transition-all duration-300"
            >
              {isCheckingInteractions ? <><Loader />Checking...</> : 'Check for Interactions'}
            </button>
            {interactionError && <p className="text-red-600 mt-4">{interactionError}</p>}

            {isCheckingInteractions && (
                <div className="mt-6 p-4 bg-white rounded-lg animate-pulse">
                    <div className="h-4 bg-slate-200 rounded w-1/2 mb-3"></div>
                    <div className="space-y-2">
                        <div className="h-10 bg-slate-100 rounded"></div>
                        <div className="h-10 bg-slate-100 rounded"></div>
                    </div>
                </div>
            )}

            {interactionInfo && (
                <div className="mt-6 animate-fade-in">
                    <h4 className="text-xl font-bold text-slate-700 mb-3">Interaction Results</h4>
                    <p className="text-sm text-slate-500 italic mb-4">{interactionInfo.disclaimer}</p>
                    <div className="space-y-3">
                        {interactionInfo.interactions.length > 0 ? interactionInfo.interactions.map((item: DrugInteraction, index: number) => (
                            <div key={index} className={`p-4 border-l-4 rounded-r-lg ${getSeverityClass(item.severity)}`}>
                                <p className="font-semibold text-slate-800">
                                    {item.drug} - <span className="font-bold">{item.severity} Risk</span>
                                </p>
                                <p className="text-slate-600">{item.description}</p>
                            </div>
                        )) : <p className="text-slate-600">No significant interactions were found based on the provided list.</p>}
                    </div>
                </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicineScanner;

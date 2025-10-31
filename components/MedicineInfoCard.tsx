import React from 'react';
import type { MedicineInfo, MedicineFeature } from '../types';
import { PillIcon, SymptomsIcon, DosageIcon, PrecautionIcon, FeatureIcon, AlternativesIcon, PregnancyIcon } from './icons';

interface MedicineInfoCardProps {
  info: MedicineInfo;
}

const InfoSection: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode; className?: string }> = ({ title, icon, children, className = '' }) => (
    <div className={`bg-slate-50 p-4 rounded-lg border border-slate-200 ${className}`}>
        <div className="flex items-center mb-3">
            <div className="text-sky-500 mr-3">{icon}</div>
            <h3 className="text-lg font-semibold text-slate-700">{title}</h3>
        </div>
        <div className="pl-9 text-slate-600">
            {children}
        </div>
    </div>
);

const MedicineInfoCard: React.FC<MedicineInfoCardProps> = ({ info }) => {
  const pregnancyAdviceColor = info.pregnancy.safe 
    ? 'border-emerald-500 bg-emerald-50' 
    : 'border-red-500 bg-red-50';
  const pregnancyTextColor = info.pregnancy.safe ? 'text-emerald-800' : 'text-red-800';
  const pregnancyIconColor = info.pregnancy.safe ? 'text-emerald-500' : 'text-red-500';

  return (
    <div className="bg-white p-6 rounded-2xl shadow-lg border border-slate-200">
      <div className="flex items-center mb-6 pb-4 border-b border-slate-200">
        <div className="bg-sky-100 text-sky-600 p-3 rounded-xl mr-4">
           <PillIcon className="w-8 h-8"/>
        </div>
        <div>
            <h2 className="text-3xl font-bold text-slate-800">{info.name || 'Name Not Found'}</h2>
            <p className="text-slate-500">AI-Generated Analysis</p>
        </div>
      </div>

      <div className="space-y-4">
        <InfoSection title="Symptoms Treated" icon={<SymptomsIcon className="w-6 h-6"/>}>
          <ul className="list-disc list-inside space-y-1">
            {info.symptoms.map((symptom: string, index: number) => <li key={index}>{symptom}</li>)}
          </ul>
        </InfoSection>

        <InfoSection title="Dosage Guidelines" icon={<DosageIcon className="w-6 h-6"/>}>
          <div className="space-y-2">
            <p><strong>Adults:</strong> {info.dosage.adults}</p>
            <p><strong>Children:</strong> {info.dosage.children}</p>
            <p><strong>Infants:</strong> {info.dosage.infants}</p>
          </div>
        </InfoSection>
        
        <div className={`p-4 rounded-lg border-l-4 ${pregnancyAdviceColor}`}>
             <div className="flex items-center mb-2">
                <div className={`${pregnancyIconColor} mr-3`}><PregnancyIcon className="w-6 h-6"/></div>
                <h3 className={`text-lg font-semibold ${pregnancyTextColor}`}>Pregnancy & Breastfeeding</h3>
            </div>
            <p className={`pl-9 ${pregnancyTextColor}`}>{info.pregnancy.advice}</p>
        </div>

        <InfoSection title="Precautions" icon={<PrecautionIcon className="w-6 h-6"/>}>
          <ul className="list-disc list-inside space-y-1">
            {info.precautions.map((precaution: string, index: number) => <li key={index}>{precaution}</li>)}
          </ul>
        </InfoSection>
        
        {info.genericAlternatives && info.genericAlternatives.length > 0 && (
            <InfoSection title="Generic Alternatives" icon={<AlternativesIcon className="w-6 h-6"/>}>
                 <ul className="list-disc list-inside space-y-1">
                    {info.genericAlternatives.map((alt: string, index: number) => <li key={index}>{alt}</li>)}
                </ul>
            </InfoSection>
        )}

        {info.features && info.features.length > 0 && (
            <InfoSection title="Other Information" icon={<FeatureIcon className="w-6 h-6"/>}>
                <div className="space-y-3">
                    {info.features.map((feature: MedicineFeature, index: number) => (
                        <div key={index}>
                            <h4 className="font-semibold text-slate-700">{feature.title}</h4>
                            <p>{feature.description}</p>
                        </div>
                    ))}
                </div>
            </InfoSection>
        )}
      </div>
    </div>
  );
};

export default MedicineInfoCard;

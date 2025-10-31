export type Tab = 'scanner' | 'symptoms' | 'firstaid' | 'reminders';

export interface MedicineFeature {
  title: string;
  description: string;
}

export interface MedicineInfo {
  name: string;
  symptoms: string[];
  dosage: {
    adults: string;
    children: string;
    infants: string;
  };
  precautions: string[];
  features: MedicineFeature[];
  genericAlternatives: string[];
  pregnancy: {
    safe: boolean;
    advice: string;
  };
}

export interface DrugInteraction {
  drug: string;
  severity: 'High' | 'Moderate' | 'Low' | 'None';
  description: string;
}

export interface InteractionInfo {
    disclaimer: string;
    interactions: DrugInteraction[];
}

export interface PossibleCondition {
  name: string;
  description: string;
  severity: 'High' | 'Moderate' | 'Low';
}

export interface SymptomAnalysis {
    disclaimer: string;
    possibleConditions: PossibleCondition[];
    recommendedActions: string[];
}

export interface FirstAidStep {
    step: number;
    instruction: string;
}

export interface FirstAidInfo {
    disclaimer: string;
    situation: string;
    steps: FirstAidStep[];
    warnings: string[];
}

export interface Reminder {
    id: string;
    medName: string;
    dosage: string;
    time: string; // "HH:MM" format
}

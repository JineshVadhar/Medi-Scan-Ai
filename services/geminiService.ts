import { GoogleGenAI, Type } from "@google/genai";

type InlineDataPart = { inlineData: { data: string; mimeType: string } };
type TextPart = { text: string };
type Part = InlineDataPart | TextPart;

const fileToGenerativePart = async (file: File): Promise<InlineDataPart> => {
  const base64EncodedDataPromise = new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result.split(',')[1]);
      } else {
        resolve(''); 
      }
    };
    reader.readAsDataURL(file);
  });
  return {
    inlineData: { data: await base64EncodedDataPromise, mimeType: file.type },
  };
};

const analysisSchema = {
    type: Type.OBJECT,
    properties: {
        name: { type: Type.STRING, description: "The brand or generic name of the medicine." },
        symptoms: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of symptoms or conditions this medicine treats." },
        dosage: { type: Type.OBJECT, properties: { adults: { type: Type.STRING }, children: { type: Type.STRING }, infants: { type: Type.STRING } }, required: ["adults", "children", "infants"] },
        precautions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of important precautions or warnings." },
        features: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { title: { type: Type.STRING }, description: { type: Type.STRING } }, required: ["title", "description"]}, description: "List of 3-4 other features, like side effects, storage, or drug class." },
        genericAlternatives: { type: Type.ARRAY, items: { type: Type.STRING }, description: "List of cheaper generic alternatives available." },
        pregnancy: { type: Type.OBJECT, properties: { safe: { type: Type.BOOLEAN }, advice: { type: Type.STRING } }, required: ["safe", "advice"] }
    },
    required: ["name", "symptoms", "dosage", "precautions", "features", "genericAlternatives", "pregnancy"]
};

const interactionsSchema = {
    type: Type.OBJECT,
    properties: {
        disclaimer: { type: Type.STRING, description: "A standard disclaimer that this information is AI-generated and a healthcare professional should be consulted." },
        interactions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { drug: { type: Type.STRING }, severity: { type: Type.STRING, enum: ['High', 'Moderate', 'Low', 'None'] }, description: { type: Type.STRING } }, required: ["drug", "severity", "description"] } }
    },
    required: ["disclaimer", "interactions"]
};

const symptomAnalysisSchema = {
    type: Type.OBJECT,
    properties: {
        disclaimer: { type: Type.STRING, description: "Crucial disclaimer: AI analysis is not a substitute for professional medical advice. Advise user to consult a doctor." },
        possibleConditions: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { name: { type: Type.STRING }, description: { type: Type.STRING }, severity: { type: Type.STRING, enum: ['High', 'Moderate', 'Low'] } }, required: ["name", "description", "severity"] } },
        recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Next steps for the user, e.g., 'Rest and hydrate', 'Monitor symptoms', 'Seek immediate medical attention'." }
    },
    required: ["disclaimer", "possibleConditions", "recommendedActions"]
};

const firstAidSchema = {
    type: Type.OBJECT,
    properties: {
        disclaimer: { type: Type.STRING, description: "Standard disclaimer: This is for informational purposes only. Call emergency services in a life-threatening situation." },
        situation: { type: Type.STRING, description: "The first-aid situation identified from the user's query." },
        steps: { type: Type.ARRAY, items: { type: Type.OBJECT, properties: { step: { type: Type.NUMBER }, instruction: { type: Type.STRING } }, required: ["step", "instruction"] } },
        warnings: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Critical warnings, e.g., 'Do not apply ice directly to the burn'." }
    },
    required: ["disclaimer", "situation", "steps", "warnings"]
};

const callGemini = async (prompt: string | { parts: Part[] }, schema: object): Promise<string> => {
    // FIX: The API key must be obtained exclusively from the environment variable `process.env.API_KEY`.
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const contents = typeof prompt === 'string' ? prompt : { parts: prompt.parts };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: contents,
        config: {
            responseMimeType: "application/json",
            responseSchema: schema,
        }
    });
    return response.text;
};

export const analyzeMedicineImage = async (imageFile: File): Promise<string> => {
  const imagePart = await fileToGenerativePart(imageFile);
  const prompt = `Analyze the medicine in the image. Identify it and provide details. If unidentified, indicate in the name field and provide empty values. IMPORTANT: Respond only with a single valid JSON object adhering to the schema.`;
  return callGemini({ parts: [imagePart, { text: prompt }] }, analysisSchema);
};

export const checkDrugInteractions = async (medicineName: string, otherDrugs: string[]): Promise<string> => {
    const prompt = `Analyze the potential drug interactions between "${medicineName}" and the following list of other drugs: [${otherDrugs.join(', ')}]. For each drug in the list, determine the interaction risk. If no significant interaction is found for a drug, you can omit it or mark its severity as 'None'. IMPORTANT: Respond only with a single valid JSON object adhering to the schema.`;
    return callGemini(prompt, interactionsSchema);
};

export const getSymptomAnalysis = async (symptoms: string): Promise<string> => {
    const prompt = `A user has the following symptoms: "${symptoms}". Analyze these symptoms to provide a list of possible conditions, their potential severity (Low, Moderate, High), and recommended actions. Prioritize safety and always strongly advise consulting a healthcare professional. IMPORTANT: Respond only with a single valid JSON object adhering to the schema.`;
    return callGemini(prompt, symptomAnalysisSchema);
};

export const getFirstAidInfo = async (situation: string): Promise<string> => {
    const prompt = `Provide first-aid instructions for the following situation: "${situation}". Give clear, numbered steps and include critical warnings. The advice should be for a layperson. Emphasize when to call emergency services. IMPORTANT: Respond only with a single valid JSON object adhering to the schema.`;
    return callGemini(prompt, firstAidSchema);
};

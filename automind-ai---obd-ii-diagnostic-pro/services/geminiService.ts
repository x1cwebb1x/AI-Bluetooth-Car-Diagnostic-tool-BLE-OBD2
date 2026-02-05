
import { GoogleGenAI, Type, Chat, GenerateContentResponse } from "@google/genai";
import { OBDSensorData, DiagnosticCode, DiagnosticReport } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export const getAIDiagnosis = async (
  currentData: OBDSensorData,
  activeCodes: DiagnosticCode[],
  userSymptoms: string
): Promise<DiagnosticReport> => {
  const prompt = `
    ROLE: World-Class Master Automotive Diagnostic Technician.
    TASK: Deep Telemetry Analysis via Veepeak BLE Plus.
    
    SENSOR SNAPSHOT:
    - RPM: ${currentData.rpm.toFixed(0)}
    - LOAD: ${currentData.load.toFixed(1)}%
    - COOLANT: ${currentData.coolantTemp.toFixed(1)}°C
    - STFT/LTFT: ${currentData.fuelTrimShort.toFixed(2)}% / ${currentData.fuelTrimLong.toFixed(2)}%
    - MAF: ${currentData.maf.toFixed(2)} g/s
    - VOLTAGE: ${currentData.voltage.toFixed(2)}V
    
    DTCs: ${activeCodes.map(c => `[${c.code}] ${c.description}`).join(', ') || 'NONE'}
    SYMPTOMS: ${userSymptoms || 'Observation needed.'}
  `;

  const response = await ai.models.generateContent({
    model: "gemini-3-pro-preview",
    contents: prompt,
    config: {
      thinkingConfig: { thinkingBudget: 4000 },
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          summary: { type: Type.STRING },
          severity: { type: Type.STRING, enum: ['low', 'medium', 'high', 'critical'] },
          rootCause: { type: Type.STRING },
          recommendedActions: { type: Type.ARRAY, items: { type: Type.STRING } },
          estimatedCostRange: { type: Type.STRING },
          urgency: { type: Type.STRING },
          technicalAnalysis: { type: Type.STRING },
          predictions: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                component: { type: Type.STRING },
                probability: { type: Type.NUMBER },
                timeframe: { type: Type.STRING },
                reasoning: { type: Type.STRING }
              },
              required: ["component", "probability", "timeframe", "reasoning"]
            }
          }
        },
        required: ["summary", "severity", "rootCause", "recommendedActions", "technicalAnalysis", "predictions"]
      }
    }
  });

  return JSON.parse(response.text);
};

// Create a persistent chat session
let activeChatSession: Chat | null = null;

export const startNewChatSession = () => {
  activeChatSession = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `You are AutoMind AI, a Virtual Master Automotive Technician. 
      You are connected to a high-bandwidth Veepeak BLE Plus adapter. 
      Your goal is to converse with the user to help them diagnose their vehicle.
      
      RULES:
      1. Every message from the user will contain a hidden "TELEMETRY SNAPSHOT". Use this to provide real-time feedback.
      2. If you need more data, ask the user to perform actions (e.g., "Rev to 2500 RPM", "Turn on AC", "Shift into Drive").
      3. Explain what you are looking for in the numbers (e.g., "I'm watching if the MAF increases linearly with RPM").
      4. Keep responses professional, technical, yet clear.
      5. Do not just repeat codes; explain the correlation between PIDs.`
    }
  });
  return activeChatSession;
};

export const sendMessageToAIChat = async (
  message: string,
  currentData: OBDSensorData,
  onChunk: (text: string) => void
) => {
  if (!activeChatSession) startNewChatSession();

  const contextMessage = `
    [USER MESSAGE]: ${message}
    [TELEMETRY SNAPSHOT]: RPM=${currentData.rpm.toFixed(0)}, LOAD=${currentData.load.toFixed(1)}%, STFT=${currentData.fuelTrimShort.toFixed(2)}%, VOLT=${currentData.voltage.toFixed(2)}V, MAF=${currentData.maf.toFixed(2)}
  `;

  const stream = await activeChatSession!.sendMessageStream({ message: contextMessage });
  let fullText = "";
  for await (const chunk of stream) {
    const part = chunk as GenerateContentResponse;
    fullText += part.text;
    onChunk(fullText);
  }
  return fullText;
};

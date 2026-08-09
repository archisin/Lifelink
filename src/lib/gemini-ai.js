import { GoogleGenAI } from '@google/genai';

const apiKey = import.meta.env.VITE_GEMINI_API_KEY;

// Initialize the Gemini API client
const ai = apiKey ? new GoogleGenAI({ apiKey }) : null;

const SYSTEM_PROMPT =
  "You are the AI assistant for Lifelink, a healthcare platform. Features: Find Doctors (geolocation), Real-time Blood Bank (inventory tracking), Medication Forecasting (stock prediction), and Appointment Booking. Answer all questions in under 30 words.";

// ─── Chat Response ──────────────────────────────────────────────────────────
export const getChatResponse = async (history, message) => {
  if (!ai) {
    throw new Error("Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.");
  }

  // Format history for Gemini API
  // Gemini expects history as: { role: 'user' | 'model', parts: [{ text: '...' }] }
  const formattedHistory = history.map((msg) => ({
    role: msg.role === "user" ? "user" : "model",
    parts: [{ text: msg.text }],
  }));

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        ...formattedHistory,
        { role: "user", parts: [{ text: message }] }
      ],
      config: {
        systemInstruction: SYSTEM_PROMPT,
      }
    });

    return response.text;
  } catch (error) {
    console.error("Gemini Chat Error:", error);
    throw new Error("Cannot connect to Gemini AI. " + error.message);
  }
};

// ─── Prescription Image Analysis (Vision) ───────────────────────────────────
export const analyzePrescription = async (imageFile) => {
  if (!ai) {
    throw new Error("Gemini API key is missing. Please add VITE_GEMINI_API_KEY to your .env file.");
  }

  const base64Image = await fileToBase64(imageFile);

  const prompt = `Analyze this prescription image and extract the data into a strict JSON object.
Extract the patient's name, ALL medications listed (with dosage and frequency), and the upcoming checkup details.
You must output ONLY valid JSON matching this exact structure. Replace the string placeholders with the actual data. IMPORTANT: If there are multiple medications on the prescription, you MUST include every single one as a separate object inside the "medications" array:
{
  "patientName": "actual patient name",
  "medications": [
    {
      "name": "1st medication name",
      "dosage": "dosage",
      "time": "frequency",
      "status": "Pending"
    },
    {
      "name": "2nd medication name",
      "dosage": "dosage",
      "time": "frequency",
      "status": "Pending"
    }
  ],
  "checkup": {
    "doctor": "actual doctor name",
    "type": "Follow-up",
    "date": "actual appointment date"
  }
}
CRITICAL: Include EVERY medication found in the image. Return ONLY the JSON object without backticks or markdown.`;

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: [
        {
          role: 'user',
          parts: [
            { text: prompt },
            { 
              inlineData: {
                data: base64Image,
                mimeType: imageFile.type || "image/jpeg"
              } 
            }
          ]
        }
      ],
      config: {
        responseMimeType: "application/json",
      }
    });

    let text = response.text;
    console.log("Raw Vision Model Output:", text);

    // Fallback block extraction just in case model returns markdown block despite responseMimeType
    let jsonStr = text;
    const blockMatch = text.match(/```(?:json)?\s*(\{[\s\S]*?\})\s*```/);
    if (blockMatch) {
      jsonStr = blockMatch[1];
    } else {
      const firstBrace = text.indexOf('{');
      const lastBrace = text.lastIndexOf('}');
      if (firstBrace !== -1 && lastBrace !== -1 && lastBrace > firstBrace) {
        jsonStr = text.substring(firstBrace, lastBrace + 1);
      }
    }

    jsonStr = jsonStr.replace(/,\s*([\}\]])/g, '$1');

    try {
      return JSON.parse(jsonStr);
    } catch (parseErr) {
      console.error("Failed to parse extracted JSON string:", jsonStr);
      throw new Error("AI returned malformed data that could not be parsed.");
    }
  } catch (error) {
    console.error("Gemini Vision Error:", error);
    throw new Error("Cannot connect to Gemini AI. " + error.message);
  }
};

// ─── Helper ──────────────────────────────────────────────────────────────────
function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      // Strip the data:...;base64, prefix
      const base64 = reader.result.split(",")[1];
      resolve(base64);
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

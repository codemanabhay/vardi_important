
import { GoogleGenAI, Type } from "@google/genai";
import { Language, Subject, Question, Difficulty } from "../types";

export const generateQuestions = async (
  subjects: Subject[], 
  language: Language, 
  count: number = 5,
  difficulty: Difficulty = Difficulty.MEDIUM,
  explanationLanguage?: Language
): Promise<Question[]> => {
  // Always initialize GoogleGenAI directly with process.env.API_KEY as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const subjectsStr = subjects.join(", ");
  const eLang = explanationLanguage || language;
  const prompt = `Generate ${count} high-quality, exam-accurate practice questions for the UP Police Constable Exam. 
  Difficulty Level: ${difficulty}
  Target Subjects: ${subjectsStr}
  Output Language: ${language === 'en' ? 'English' : 'Hindi'}
  Explanation Language: ${eLang === 'en' ? 'English' : 'Hindi'}
  
  Requirements:
  1. Distribute questions equally among: ${subjectsStr}.
  2. STRICT: Questions must be based on the official UP Police Constable syllabus (GK, Hindi, Maths, Reasoning).
  3. Difficulty MUST be exactly ${difficulty}.
  4. Detailed step-by-step explanation for the correct answer.
  5. Return as a clean JSON array.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
      config: {
        // Thinking budget is removed as it's optional and model handles reasoning by default
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              id: { type: Type.STRING },
              subject: { type: Type.STRING, enum: Object.values(Subject) },
              text: { type: Type.STRING },
              options: {
                type: Type.ARRAY,
                items: { type: Type.STRING }
              },
              correctAnswer: { type: Type.INTEGER, description: 'Correct option index (0-3)' },
              explanation: { type: Type.STRING }
            },
            required: ["id", "text", "options", "correctAnswer", "explanation", "subject"]
          }
        }
      }
    });

    const text = response.text;
    if (!text) throw new Error("Empty response");
    return JSON.parse(text.trim());
  } catch (error) {
    console.error("Error generating questions:", error);
    return [];
  }
};

export const askTutor = async (
  question: Question, 
  userQuery: string, 
  language: Language,
  context: { correct: number, incorrect: number, total: number }
): Promise<string> => {
  // Always initialize GoogleGenAI directly with process.env.API_KEY as per guidelines
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  const prompt = `You are a specialized UP Police Exam Tutor. 
  
  Question Context: ${question.text}
  Subject: ${question.subject}
  Correct Answer: ${question.options[question.correctAnswer]}
  Logic/Explanation: ${question.explanation}
  
  Student Performance in session: ${context.correct}/${context.total}
  Student Query: ${userQuery}
  
  Response Language: ${language === 'en' ? 'English' : 'Hindi'}
  Instructions: Provide a concise, professional, and encouraging explanation to help the student master this concept.`;

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-pro-preview",
      contents: prompt,
    });
    return response.text || "Connection to command center timed out.";
  } catch (error) {
    return "Tutor service is temporarily unavailable.";
  }
};

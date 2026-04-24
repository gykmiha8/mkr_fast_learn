import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY;
const genAI = new GoogleGenerativeAI(API_KEY);

export const courseTutorChat = async (prompt: string, materialContext: string, chatHistory: any[]) => {
  const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });

  const history = chatHistory.map(msg => ({
    role: msg.role === 'user' ? 'user' : 'model',
    parts: [{ text: msg.content }],
  }));

  const chat = model.startChat({
    history: [
      {
        role: "user",
        parts: [{ text: `You are a helpful AI tutor. Use the following course material as context for our conversation: "${materialContext}". Keep your answers concise and focused on the material. Use plain text only` }],
      },
      {
        role: "model",
        parts: [{ text: "Understood. I will act as your tutor for this material. How can I help you today?" }],
      },
      ...history
    ],
  });

  const result = await chat.sendMessage(prompt);
  const response = await result.response;
  return response.text();
};

export const globalMentorChat = async (prompt: string, userStats: any) => {
  const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });

  const systemPrompt = `You are a supportive but firm global mentor for "FastLearn Mega Super Duper 3000". 
  The user has the following stats: 
  Provide advice, motivation, or answer questions while acknowledging their progress. Be brief. Use only plain text.`;

  const result = await model.generateContent([systemPrompt, prompt]);
  const response = await result.response;
  return response.text();
};

export const getMotivationalQuote = async () => {
  try {
    const model = genAI.getGenerativeModel({ model: "gemini-3.1-flash-lite-preview" });
    const result = await model.generateContent("Give me a very short, one-sentence motivational or slightly passive-aggressive encouraging quote for a student. No quotes around it.");
    const response = await result.response;
    return response.text();
  } catch (e) {
    return "The best time to learn was yesterday. The second best time is now.";
  }
};

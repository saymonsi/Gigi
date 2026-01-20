
import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getGameCommentary(score: number, coins: number): Promise<string> {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Сгенерируй короткую (макс 15 слов), дерзкую и смешную фразу на русском языке для игрока, который только что проиграл в игру "Гонщик на шоссе". Его счет: ${score}, собрано монет: ${coins}. Фраза должна быть в стиле Subway Surfers - молодежная и энергичная.`,
      config: {
        temperature: 0.9,
      },
    });
    return response.text || "Упс! Попробуй еще раз!";
  } catch (error) {
    console.error("Gemini Error:", error);
    return "Неплохая попытка, гонщик!";
  }
}

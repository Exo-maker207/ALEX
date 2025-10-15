import { GoogleGenAI, Type } from "@google/genai";
import { Question } from '../types';

const MAX_QUESTIONS = 50;

export const generateQuizQuestions = async (subject: string, level: string, lessonUnit: string, lessonContent: string): Promise<Question[]> => {
  try {
    const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Based on the following lesson content for a ${level} ${subject} class, please generate ${MAX_QUESTIONS} multiple-choice questions.

        Lesson Unit: "${lessonUnit}"
        
        Lesson Content:
        ---
        ${lessonContent}
        ---
        
        The questions should be simple, clear, and suitable for a ${level} student. Each question must have exactly four options. Ensure one option is clearly the correct answer.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    questions: {
                        type: Type.ARRAY,
                        description: `A list of ${MAX_QUESTIONS} quiz questions.`,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                questionText: {
                                    type: Type.STRING,
                                    description: 'The question being asked.',
                                },
                                options: {
                                    type: Type.ARRAY,
                                    description: 'A list of exactly 4 possible answers.',
                                    items: {
                                        type: Type.STRING
                                    }
                                },
                                correctAnswer: {
                                    type: Type.STRING,
                                    description: 'The correct answer, which must match one of the items in the options array.'
                                }
                            },
                            required: ["questionText", "options", "correctAnswer"]
                        }
                    }
                },
                required: ["questions"]
            }
        }
    });

    const jsonResponse = JSON.parse(response.text);
    if (jsonResponse.questions && Array.isArray(jsonResponse.questions)) {
      return jsonResponse.questions;
    } else {
      throw new Error("Invalid response format from AI.");
    }
  } catch (error) {
    console.error("Error generating quiz questions:", error);
    // In case of an error, return a fallback question to avoid crashing the app
    return [{
        questionText: "Error generating questions. Please try again. What is 2 + 2?",
        options: ["3", "4", "5", "6"],
        correctAnswer: "4",
    }];
  }
};
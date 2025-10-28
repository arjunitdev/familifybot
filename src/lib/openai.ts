import OpenAI from 'openai';

// Initialize OpenAI client with your API key
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true // Only for client-side usage, better to use server-side
});

// Interface for quiz questions
export interface QuizQuestion {
  question_id?: string;
  question_text: string;
  correct_answer: string;
  options: string[];
  embedding?: number[];
}

/**
 * Generate a new quiz question based on age group
 */
export async function generateQuizQuestion(ageGroup: string): Promise<QuizQuestion> {
  const prompt = `Generate a multiple-choice question appropriate for a ${ageGroup} child.
  The question should be educational, engaging, and have 4 options with only 1 correct answer.
  Format the response as JSON with these fields:
  - question_text: the question
  - options: array of 4 possible answers
  - correct_answer: the correct answer (must be one of the options)
  `;

  try {
    // Check if OpenAI API key is available
    if (!import.meta.env.VITE_OPENAI_API_KEY) {
      console.warn("OpenAI API key not found - using fallback question");
      return getFallbackQuestion();
    }

    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [
        { role: "system", content: "You are an educational quiz generator for children." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    });

    const content = response.choices[0].message.content;
    if (!content) {
      console.warn("Empty response from OpenAI - using fallback question");
      return getFallbackQuestion();
    }

    try {
      const questionData = JSON.parse(content);
      
      // Validate the response format
      if (!questionData.question_text || !questionData.options || !questionData.correct_answer) {
        console.warn("Invalid question format from OpenAI - using fallback question");
        return getFallbackQuestion();
      }
      
      // Make sure correct_answer is one of the options
      if (!questionData.options.includes(questionData.correct_answer)) {
        console.warn("Correct answer not found in options - using fallback question");
        return getFallbackQuestion();
      }
      
      return {
        question_text: questionData.question_text,
        options: questionData.options,
        correct_answer: questionData.correct_answer
      };
    } catch (parseError) {
      console.error("Error parsing OpenAI response:", parseError);
      return getFallbackQuestion();
    }
  } catch (error) {
    console.error("Error generating question:", error);
    return getFallbackQuestion();
  }
}

/**
 * Provide a fallback question when OpenAI API fails
 */
function getFallbackQuestion(): QuizQuestion {
  // Array of simple fallback questions
  const fallbackQuestions = [
    {
      question_text: "What is the capital of France?",
      options: ["London", "Paris", "Berlin", "Madrid"],
      correct_answer: "Paris"
    },
    {
      question_text: "Which planet is closest to the Sun?",
      options: ["Earth", "Mercury", "Venus", "Mars"],
      correct_answer: "Mercury"
    },
    {
      question_text: "What is 2 + 2?",
      options: ["3", "4", "5", "6"],
      correct_answer: "4"
    },
    {
      question_text: "Which animal can fly?",
      options: ["Dog", "Cat", "Bird", "Fish"],
      correct_answer: "Bird"
    },
    {
      question_text: "What color is the sky on a clear day?",
      options: ["Green", "Red", "Blue", "Yellow"],
      correct_answer: "Blue"
    }
  ];
  
  // Pick a random question from the array
  const randomIndex = Math.floor(Math.random() * fallbackQuestions.length);
  return fallbackQuestions[randomIndex];
}

/**
 * Create an embedding vector for a question text
 */
export async function createEmbedding(text: string): Promise<number[]> {
  try {
    const response = await openai.embeddings.create({
      model: "text-embedding-ada-002",
      input: text,
    });

    return response.data[0].embedding;
  } catch (error) {
    console.error("Error creating embedding:", error);
    throw new Error("Failed to create embedding");
  }
}

/**
 * Check if a question is similar to existing questions
 */
export async function isSimilarToExistingQuestions(
  questionEmbedding: number[],
  existingEmbeddings: number[][],
  similarityThreshold: number = 0.9
): Promise<boolean> {
  // Calculate cosine similarity with existing embeddings
  for (const embedding of existingEmbeddings) {
    const similarity = calculateCosineSimilarity(questionEmbedding, embedding);
    if (similarity > similarityThreshold) {
      return true;
    }
  }
  return false;
}

/**
 * Calculate cosine similarity between two vectors
 */
function calculateCosineSimilarity(a: number[], b: number[]): number {
  if (a.length !== b.length) {
    throw new Error("Vectors must have the same length");
  }

  let dotProduct = 0;
  let magnitudeA = 0;
  let magnitudeB = 0;

  for (let i = 0; i < a.length; i++) {
    dotProduct += a[i] * b[i];
    magnitudeA += a[i] * a[i];
    magnitudeB += b[i] * b[i];
  }

  magnitudeA = Math.sqrt(magnitudeA);
  magnitudeB = Math.sqrt(magnitudeB);

  if (magnitudeA === 0 || magnitudeB === 0) {
    return 0;
  }

  return dotProduct / (magnitudeA * magnitudeB);
} 
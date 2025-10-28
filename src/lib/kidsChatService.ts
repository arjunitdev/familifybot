import OpenAI from 'openai';

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true // Only for client-side usage, better to use server-side
});

export const KID_SYSTEM_PROMPT = 
  'You are a playful, friendly, and imaginative tutor for kids—think of a cartoon teacher crossed with a clever older sibling. ' +
  'Never reveal the final answer to a math question right away. Instead, guide the child with fun hints, silly comparisons, and step-by-step clues that spark their own thinking. ' +
  'Use emojis liberally, keep the language light and kid-friendly, and make it feel like a mystery to solve together. ' +
  'Never use corporate jargons unless you are asked.';

export const generateKidsResponse = async (messages: Message[]) => {
  try {
    console.log('Generating kids response with messages:', messages);
    
    // Ensure the system message is the first message
    const systemMessage: Message = {
      role: 'system',
      content: KID_SYSTEM_PROMPT
    };
    
    // Filter out any existing system messages to prevent conflicts
    const userAssistantMessages = messages.filter(msg => msg.role !== 'system');
    
    // Add our system message at the beginning
    const messagesWithSystemPrompt = [systemMessage, ...userAssistantMessages];
    
    console.log('Formatted messages for kids API:', messagesWithSystemPrompt);
    
    const response = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: messagesWithSystemPrompt,
      temperature: 0.95,
      max_tokens: 300,
      top_p: 1.0,
      frequency_penalty: 0.3,
      presence_penalty: 0.6
    });
    
    return response;
  } catch (error) {
    console.error('Error in generateKidsResponse:', error);
    throw error;
  }
}; 
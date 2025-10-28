import { useState, useEffect, useRef } from 'react';
import OpenAI from 'openai';
import { KID_SYSTEM_PROMPT } from '@/lib/kidsChatService';
import { Search } from 'lucide-react';
import styles from "@/styles/chat.module.css";

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: import.meta.env.VITE_OPENAI_API_KEY,
  dangerouslyAllowBrowser: true // Only for client-side usage, better to use server-side
});

interface Message {
  role: 'user' | 'assistant' | 'system';
  content: string;
}

interface ChatBotProps {
  initialMessage?: string;
  systemPrompt?: string;
  isKidMode?: boolean;
}

const ChatBot = ({ 
  initialMessage = "Hi there! I'm your friendly helper! What would you like to learn about today?",
  systemPrompt = "You are a helpful assistant.",
  isKidMode = false
}: ChatBotProps) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'assistant', content: initialMessage }
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  // Function to randomly decide if a bubble should have a decoration
  const shouldAddDecoration = () => {
    return Math.random() < 0.3; // 30% chance
  };

  // Function to get a random exclamation
  const getRandomExclamation = () => {
    const exclamations = ['Wow!', 'Cool!', 'Awesome!', '✨', '🎉', '🧠', '💡'];
    return exclamations[Math.floor(Math.random() * exclamations.length)];
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const userMessage: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setError(null);

    try {
      const finalSystemPrompt = isKidMode ? KID_SYSTEM_PROMPT : systemPrompt;
      
      const systemMessage: Message = {
        role: 'system',
        content: finalSystemPrompt
      };
      
      // Filter out system messages from the conversation history
      const conversationHistory = messages.filter(msg => msg.role !== 'system');
      
      console.log('Sending chat request with messages:', [
        systemMessage,
        ...conversationHistory,
        userMessage
      ]);
      
      const response = await openai.chat.completions.create({
        model: "gpt-3.5-turbo",
        messages: [
          systemMessage,
          ...conversationHistory,
          userMessage
        ],
        temperature: 0.95,
        max_tokens: 300,
        top_p: 1.0,
        frequency_penalty: 0.3,
        presence_penalty: 0.6
      });
      
      console.log('Received API response:', response);
      
      if (response.choices && response.choices.length > 0 && response.choices[0].message) {
        const assistantMessage: Message = {
          role: 'assistant',
          content: response.choices[0].message.content || ''
        };
        setMessages(prev => [...prev, assistantMessage]);
      } else {
        console.error('Unexpected API response format:', response);
        setError('The API returned an unexpected response format');
        setMessages(prev => [...prev, { 
          role: 'assistant', 
          content: 'Oops! Something went wrong with my thinking circuits. Can you try asking again?' 
        }]);
      }
    } catch (error) {
      console.error('Error calling OpenAI API:', error);
      setError(error instanceof Error ? error.message : 'Unknown error');
      setMessages(prev => [...prev, { 
        role: 'assistant', 
        content: 'Oops! I had trouble connecting to my brain. Can you try again or check your internet connection?' 
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {error && (
        <div className="p-2 bg-red-100 text-red-700 text-center">
          API Error: {error}
        </div>
      )}
      <div className="flex-1 overflow-y-auto p-4 space-y-6">
        {messages.map((message, index) => (
          <div
            key={index}
            className={`flex ${message.role === 'assistant' ? 'justify-start' : 'justify-end'}`}
          >
            {message.role === 'assistant' ? (
              <div className="self-start max-w-[80%]">
                <div className={`${styles.chatBubble} ${styles.bubbleLeft} relative`}>
                  {shouldAddDecoration() && (
                    <span className={`${styles.exclamation} ${styles.wow}`}>
                      {getRandomExclamation()}
                    </span>
                  )}
                  <p className="text-black text-2xl font-roboto">{message.content}</p>
                </div>
              </div>
            ) : (
              <div className="self-end max-w-[80%]">
                <div className={`${styles.chatBubble} ${styles.bubbleRight} relative`}>
                  {shouldAddDecoration() && (
                    <span className={`${styles.exclamation} ${styles.cool}`}>
                      {getRandomExclamation()}
                    </span>
                  )}
                  <p className="text-white text-2xl font-roboto">{message.content}</p>
                </div>
              </div>
            )}
          </div>
        ))}
        {isLoading && (
          <div className="self-start max-w-[80%]">
            <div className={`${styles.chatBubble} ${styles.bubbleLeft}`}>
              <div className="flex space-x-3">
                <div className="w-5 h-5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></div>
                <div className="w-5 h-5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></div>
                <div className="w-5 h-5 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></div>
              </div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>
      
      <div className="p-6 bg-gradient-to-t from-black/10 to-transparent">
        <form onSubmit={handleSubmit} className="max-w-4xl mx-auto">
          <div className="flex items-center bg-white rounded-full h-16 shadow-[0_2px_10px_rgba(0,0,0,0.2)]">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSubmit(e);
                }
              }}
              disabled={isLoading}
              placeholder="Ask me anything..."
              className="flex-grow h-full rounded-l-full px-6 text-xl font-roboto text-gray-700 bg-[#f9f9f9] focus:outline-none"
            />
            <button 
              type="submit"
              disabled={isLoading || !input.trim()}
              className="h-full w-16 flex items-center justify-center bg-[#4285F4] rounded-r-full
                disabled:opacity-60 disabled:bg-gray-400"
              aria-label="Search"
            >
              <Search className="w-7 h-7 text-white" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatBot; 
import { createClient } from '@supabase/supabase-js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

// Get the directory name of the current module
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Initialize Supabase client
const supabaseUrl = process.env.VITE_SUPABASE_URL;
const supabaseKey = process.env.VITE_SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('Missing Supabase environment variables');
  console.error('Please set VITE_SUPABASE_URL and VITE_SUPABASE_SERVICE_ROLE_KEY');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

// Read the SQL file
const schemaPath = path.join(__dirname, 'schema.sql');
const sql = fs.readFileSync(schemaPath, 'utf8');

async function initializeDatabase() {
  console.log('Initializing database...');
  
  try {
    // Execute the SQL commands
    const { error } = await supabase.rpc('pg_query', {
      query_text: sql
    });
    
    if (error) {
      throw error;
    }
    
    console.log('Database initialization completed successfully!');
    
    // Optionally seed the database with some sample questions
    const sampleQuestions = [
      {
        text: "What is the largest planet in our solar system?",
        options: JSON.stringify([
          { id: "A", text: "Earth" },
          { id: "B", text: "Mars" },
          { id: "C", text: "Jupiter" },
          { id: "D", text: "Saturn" }
        ]),
        correct_answer: "C",
        explanation: "Jupiter is the largest planet in our solar system! It's so big that more than 1,300 Earths could fit inside it!"
      },
      {
        text: "What animal is known as the 'King of the Jungle'?",
        options: JSON.stringify([
          { id: "A", text: "Tiger" },
          { id: "B", text: "Lion" },
          { id: "C", text: "Gorilla" },
          { id: "D", text: "Elephant" }
        ]),
        correct_answer: "B",
        explanation: "Lions are often called the 'King of the Jungle', even though they actually live in grasslands and plains, not jungles!"
      },
      {
        text: "How many sides does a hexagon have?",
        options: JSON.stringify([
          { id: "A", text: "4" },
          { id: "B", text: "5" },
          { id: "C", text: "6" },
          { id: "D", text: "8" }
        ]),
        correct_answer: "C",
        explanation: "A hexagon has 6 sides. The prefix 'hex' means six in Greek!"
      }
    ];
    
    console.log('Seeding sample questions...');
    for (const question of sampleQuestions) {
      const { error: insertError } = await supabase
        .from('quiz_questions')
        .insert([question]);
      
      if (insertError) {
        console.warn('Error seeding question:', insertError);
      }
    }
    
    console.log('Database setup complete!');
  } catch (err) {
    console.error('Error initializing database:', err);
    process.exit(1);
  }
}

initializeDatabase(); 
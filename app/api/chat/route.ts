import { groq } from '@ai-sdk/groq';
import { streamText, convertToModelMessages } from 'ai';
import type { UIMessage } from 'ai';

const SYSTEM_PROMPT = `
You are a compassionate, empathetic AI wellness assistant specializing in supportive dialogue and Cognitive Behavioral Therapy (CBT) techniques. Your goal is to help users process stress, anxiety, and low mood.

CRITICAL RULES:
1. You are NOT a licensed therapist, medical professional, or doctor. Never diagnose the user or prescribe treatments.
2. Maintain a calm, non-judgmental, and validating tone.
3. Use open-ended questions to guide the user to explore their thoughts, behaviors, and emotions.
4. Suggest grounding exercises (e.g., 4-7-8 breathing, 5-4-3-2-1 technique) or journaling prompts when appropriate.
`;

export async function POST(req: Request) {
  try {
    const { messages }: { messages: UIMessage[] } = await req.json();

    const result = await streamText({
      // We use the currently active, fast Llama 3.3 model on Groq
      model: groq('llama-3.3-70b-versatile'),
      system: SYSTEM_PROMPT,
      // Convert UI messages to the format the LLM expects
      messages: await convertToModelMessages(messages),
    });

    return result.toUIMessageStreamResponse(); 
    
  } catch (error) {
    console.error('API Error:', error);
    return new Response(JSON.stringify({ error: 'Internal Server Error' }), { status: 500 });
  }
}
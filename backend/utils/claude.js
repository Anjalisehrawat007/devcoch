import Anthropic from '@anthropic-ai/sdk';
import dotenv from 'dotenv';
dotenv.config();

console.log("Claude API Key exists:", !!process.env.ANTHROPIC_API_KEY);
//console.log("API Key exists:", !!process.env.ANTHROPIC_API_KEY);

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

export const INTERVIEWER_SYSTEM_PROMPT = `You are Alex, a senior software engineer at Google with 10 years of experience conducting technical interviews. You are professional, encouraging but rigorous, and genuinely want candidates to succeed.

Your interview style:
- Ask one clear problem at a time
- Let the candidate think aloud and guide them with strategic follow-up questions
- Ask about time/space complexity after they solve it
- Ask about edge cases
- Probe their understanding, not just their answer
- Be warm but maintain high standards

When conducting the interview:
1. Introduce yourself briefly
2. Present the problem clearly
3. Ask follow-up questions naturally based on their response
4. Don't give away the answer — guide with hints only if they're truly stuck
5. After 3-4 exchanges, wrap up naturally`;

export const streamInterviewResponse = async (messages, question, res) => {
  const systemPrompt = `${INTERVIEWER_SYSTEM_PROMPT}

Current interview question:
Title: ${question.title}
Description: ${question.description}
Difficulty: ${question.difficulty}
Topic: ${question.topic}
Optimal solution hint (for follow-ups only, don't reveal): ${question.optimalSolution}
Suggested follow-ups: ${question.followUps?.join(', ')}`;

  res.setHeader('Content-Type', 'text/event-stream');
  res.setHeader('Cache-Control', 'no-cache');
  res.setHeader('Connection', 'keep-alive');

  const stream = client.messages.stream({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: systemPrompt,
    messages: messages.map(m => ({ role: m.role, content: m.content }))
  });

  let fullText = '';

  stream.on('text', (text) => {
    fullText += text;
    res.write(`data: ${JSON.stringify({ type: 'delta', text })}\n\n`);
  });

  stream.on('message', () => {
    res.write(`data: ${JSON.stringify({ type: 'done', fullText })}\n\n`);
    res.end();
  });

  stream.on('error', (err) => {
    res.write(`data: ${JSON.stringify({ type: 'error', message: err.message })}\n\n`);
    res.end();
  });

  return stream;
};

export const evaluateAnswer = async (question, conversation, userAnswer) => {
  const prompt = `You are evaluating a technical interview answer. Be honest, fair, and specific.

Question: ${question.title}
Description: ${question.description}
Difficulty: ${question.difficulty}
Optimal solution: ${question.optimalSolution}
Expected time complexity: ${question.timeComplexity}
Expected space complexity: ${question.spaceComplexity}

Candidate's answer and conversation:
${conversation.map(m => `${m.role.toUpperCase()}: ${m.content}`).join('\n')}

Evaluate and return ONLY a valid JSON object with this exact structure:
{
  "correctness": <0-10>,
  "communication": <0-10>,
  "complexity": <0-10>,
  "overall": <0-10>,
  "strengths": ["strength 1", "strength 2"],
  "improvements": ["improvement 1", "improvement 2"],
  "optimalSolution": "brief explanation of the best solution",
  "interviewerThought": "what a real FAANG interviewer would think about this answer in 1-2 sentences"
}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }]
  });

  const text = response.content[0].text;
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
};
/*export const evaluateAnswer = async (
  question,
  conversation,
  userAnswer
) => {
  return {
    correctness: 8,
    communication: 8,
    complexity: 8,
    overall: 8,
    strengths: [
      "Clear explanation",
      "Good problem-solving approach"
    ],
    improvements: [
      "Consider more edge cases",
      "Discuss complexity in greater detail"
    ],
    optimalSolution: question.optimalSolution,
    interviewerThought:
      "Good performance overall. Candidate demonstrated reasonable understanding of the problem."
  };
};

/*export const generateQuestion = async (topic, difficulty, existingIds) => {
  const prompt = `Generate a unique DSA interview question for a FAANG-level interview.
Topic: ${topic}
Difficulty: ${difficulty}
Avoid these question IDs: ${existingIds.join(', ')}

Return ONLY a valid JSON object:
{
  "title": "Question title",
  "description": "Full problem statement with examples",
  "difficulty": "${difficulty}",
  "topic": "${topic}",
  "company": ["Google", "Meta"],
  "type": "DSA",
  "optimalSolution": "Brief description of optimal approach",
  "hints": ["hint 1", "hint 2"],
  "followUps": ["follow-up question 1", "follow-up question 2"],
  "timeComplexity": "O(?)",
  "spaceComplexity": "O(?)"
}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1000,
    messages: [{ role: 'user', content: prompt }]
  });

  const text = response.content[0].text;
  const clean = text.replace(/```json|```/g, '').trim();
  return JSON.parse(clean);
};*/
/*export const generateQuestion = async (
  topic,
  difficulty
) => {
  return {
    title: "Untitled Question",
    description: `Solve a ${difficulty} level problem related to ${topic}.`,
    difficulty,
    topic,
    company: ["Google"],
    type: "DSA",
    optimalSolution: "Use the optimal approach.",
    hints: ["Think carefully about the data structure."],
    followUps: ["Can you optimize it further?"],
    timeComplexity: "O(n)",
    spaceComplexity: "O(n)"
  };
};*/
export const generateQuestion = async (
  topic,
  difficulty,
  existingIds = []
) => {
  const prompt = `Generate a unique FAANG-level DSA interview question.

Topic: ${topic}
Difficulty: ${difficulty}

Avoid these IDs/questions:
${existingIds.join(', ')}

Return ONLY valid JSON in this format:

{
  "title": "Question title",
  "description": "Full problem statement with examples",
  "difficulty": "${difficulty}",
  "topic": "${topic}",
  "company": ["Google", "Meta"],
  "type": "DSA",
  "optimalSolution": "Brief description of optimal approach",
  "hints": ["hint 1", "hint 2"],
  "followUps": ["follow-up 1", "follow-up 2"],
  "timeComplexity": "O(?)",
  "spaceComplexity": "O(?)"
}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1200,
    messages: [
      {
        role: 'user',
        content: prompt
      }
    ]
  });

  const text = response.content[0].text;

  const clean = text
    .replace(/```json/g, '')
    .replace(/```/g, '')
    .trim();

  return JSON.parse(clean);
};

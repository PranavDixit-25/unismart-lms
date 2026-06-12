import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const apiKey = process.env.GEMINI_API_KEY;
const genAI = apiKey ? new GoogleGenerativeAI(apiKey) : null;

export const chatWithAI = async (req, res) => {
  try {
    if (!genAI) {
      return res.status(500).json({ success: false, message: 'Gemini API Key is missing on the server.' });
    }

    const { messages } = req.body; // Expecting an array of previous messages and the new one
    
    // Fallback to gemini-1.5-flash-latest (or gemini-pro) to avoid 404 errors
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-latest" });

    let formattedHistory = messages.slice(0, -1).map(msg => ({
      role: msg.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: msg.content }],
    }));

    // Gemini strictly requires history to start with a 'user' role.
    // Since our chat starts with an assistant greeting, we must strip it out.
    while (formattedHistory.length > 0 && formattedHistory[0].role === 'model') {
      formattedHistory.shift();
    }

    const chat = model.startChat({
      history: formattedHistory,
    });

    const latestMessage = messages[messages.length - 1].content;
    const result = await chat.sendMessage(latestMessage);
    const response = await result.response;
    const text = response.text();

    res.json({ success: true, text });
  } catch (error) {
    console.error('Gemini API Error:', error);
    res.status(500).json({ success: false, message: 'Failed to communicate with AI', error: error.message });
  }
};

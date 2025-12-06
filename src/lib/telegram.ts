import { generateResponse } from "@/ai/flows/generate-response";

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

// A simple in-memory store for conversation history.
// Note: This will reset on server restarts. For production, use a persistent database.
const conversationHistory = new Map<number, string[]>();

async function sendMessage(chatId: number, text: string) {
  if (!BOT_TOKEN) {
    console.error("TELEGRAM_BOT_TOKEN is not configured.");
    return;
  }
  const url = `${API_URL}/sendMessage`;
  try {
    const response = await fetch(url, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        chat_id: chatId,
        text: text,
        parse_mode: "Markdown",
      }),
    });
    if (!response.ok) {
      console.error("Failed to send message:", await response.json());
    }
  } catch (error) {
    console.error("Error sending message:", error);
  }
}

function getHistory(chatId: number): string {
    const history = conversationHistory.get(chatId) || [];
    // Keep only the last 10 messages to avoid oversized prompts
    if (history.length > 10) {
        history.splice(0, history.length - 10);
    }
    return history.join("\n");
}

function updateHistory(chatId: number, userMessage: string, botResponse: string) {
    const history = conversationHistory.get(chatId) || [];
    history.push(`User: ${userMessage}`);
    history.push(`Bot: ${botResponse}`);
    conversationHistory.set(chatId, history);
}

export async function handleMessage(message: any) {
  if (!message || !message.text) {
    return;
  }

  const chatId = message.chat.id;
  const text = message.text;

  if (text.startsWith("/start")) {
    await sendMessage(
      chatId,
      "Welcome to the Telegram Assistant! I'm an AI-powered bot ready to help. Just send me a message!"
    );
    return;
  }

  if (text.startsWith("/help")) {
    await sendMessage(
      chatId,
      "I can answer your questions based on our conversation. Here are the commands I understand:\n\n/start - Begin conversation\n/help - Show this help message\n/clear - Clear our conversation history"
    );
    return;
  }

  if (text.startsWith("/clear")) {
    conversationHistory.delete(chatId);
    await sendMessage(
      chatId,
      "Our conversation history has been cleared."
    );
    return;
  }

  // Generate AI response
  try {
    await fetch(`${API_URL}/sendChatAction`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({chat_id: chatId, action: 'typing'}),
    });

    const conversationContext = getHistory(chatId);
    const aiResponse = await generateResponse({
        message: text,
        conversationHistory: conversationContext,
    });
    
    if (aiResponse.response) {
      await sendMessage(chatId, aiResponse.response);
      updateHistory(chatId, text, aiResponse.response);
    } else {
      await sendMessage(chatId, "I'm sorry, I couldn't generate a response. Please try again.");
    }

  } catch (error) {
    console.error("Error generating AI response:", error);
    await sendMessage(chatId, "I'm having trouble thinking right now. Please try again later.");
  }
}

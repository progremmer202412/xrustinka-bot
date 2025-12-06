import { generateResponse } from "@/ai/flows/generate-response";
import { validatePromocode } from "@/ai/flows/validate-promocode";
import { getOrCreateUser, saveMessageToHistory, getHistoryFromFirestore } from './telegram-helpers';

const BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const API_URL = `https://api.telegram.org/bot${BOT_TOKEN}`;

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
        const errorBody = await response.json();
        console.error("Failed to send message:", errorBody);
    }
  } catch (error) {
    console.error("Error sending message:", error);
  }
}

export async function handleMessage(message: any) {
  if (!message || !message.text || !message.from) {
    return;
  }

  const chatId = message.chat.id;
  const text = message.text;
  const telegramUser = await getOrCreateUser(message.from);
  const telegramUserId = String(telegramUser.id);

  // Save user message to history
  await saveMessageToHistory(telegramUserId, text, true);

  if (text.startsWith("/start")) {
    const responseText = "Welcome to the Telegram Assistant! I'm an AI-powered bot ready to help. To use a promocode, type `/promocode YOUR_CODE`.";
    await sendMessage(chatId, responseText);
    await saveMessageToHistory(telegramUserId, responseText, false);
    return;
  }

  if (text.startsWith("/help")) {
    const responseText = "I can answer your questions and validate promocodes. Here are the commands I understand:\n\n/start - Begin conversation\n/help - Show this help message\n/clear - Clear our conversation history (not yet implemented with DB)\n/promocode `<code>` - Redeem a promotion code";
    await sendMessage(chatId, responseText);
    await saveMessageToHistory(telegramUserId, responseText, false);
    return;
  }

  if (text.startsWith("/promocode")) {
    const parts = text.split(' ');
    if (parts.length < 2 || !parts[1]) {
        const responseText = "Please provide a promocode after the command. Example: `/promocode MYCODE123`";
        await sendMessage(chatId, responseText);
        await saveMessageToHistory(telegramUserId, responseText, false);
        return;
    }
    const promocode = parts[1];

    try {
        await fetch(`${API_URL}/sendChatAction`, {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({chat_id: chatId, action: 'typing'}),
        });

        const validationResult = await validatePromocode({
            promocode: promocode,
            telegramUserId: telegramUserId
        });

        let responseText = validationResult.message;
        if (validationResult.success && validationResult.prize) {
            responseText += `\n\nYour prize: *${validationResult.prize}*`;
        }

        await sendMessage(chatId, responseText);
        await saveMessageToHistory(telegramUserId, responseText, false);

    } catch (error) {
        console.error("Error validating promocode:", error);
        const responseText = "I'm having trouble validating your code right now. Please try again later.";
        await sendMessage(chatId, responseText);
        await saveMessageToHistory(telegramUserId, responseText, false);
    }
    return;
  }

  // Default to AI response for any other message
  try {
    await fetch(`${API_URL}/sendChatAction`, {
      method: 'POST',
      headers: {'Content-Type': 'application/json'},
      body: JSON.stringify({chat_id: chatId, action: 'typing'}),
    });

    const conversationContext = await getHistoryFromFirestore(telegramUserId);
    const aiResponse = await generateResponse({
        message: text,
        conversationHistory: conversationContext,
    });
    
    if (aiResponse.response) {
      await sendMessage(chatId, aiResponse.response);
      await saveMessageToHistory(telegramUserId, aiResponse.response, false);
    } else {
      const responseText = "I'm sorry, I couldn't generate a response. Please try again.";
      await sendMessage(chatId, responseText);
      await saveMessageToHistory(telegramUserId, responseText, false);
    }

  } catch (error) {
    console.error("Error generating AI response:", error);
    const responseText = "I'm having trouble thinking right now. Please try again later.";
    await sendMessage(chatId, responseText);
    await saveMessageToHistory(telegramUserId, responseText, false);
  }
}

import { NextRequest, NextResponse } from 'next/server';
import { handleMessage } from '@/lib/telegram';

const SECRET_TOKEN = process.env.TELEGRAM_SECRET_TOKEN;

export async function POST(req: NextRequest) {
  // Check for secret token to secure the webhook
  const secret = req.headers.get('x-telegram-bot-api-secret-token');
  if (SECRET_TOKEN && secret !== SECRET_TOKEN) {
    console.warn('Invalid secret token received.');
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    
    if (body.message) {
      // Don't await this, so Telegram gets a quick 200 OK.
      // The request will continue to be processed in the background.
      handleMessage(body.message).catch(err => console.error("Error in handleMessage:", err));
    }
    
    // Respond to Telegram immediately to avoid timeouts
    return NextResponse.json({ status: 'ok' });
  } catch (error) {
    console.error('Error processing request:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

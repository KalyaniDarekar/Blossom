import Anthropic from '@anthropic-ai/sdk';

const client = process.env.ANTHROPIC_API_KEY
  ? new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })
  : null;

interface MessageContext {
  customerName: string;
  lastService: string;
  stylistName: string;
  daysSince: number;
  salonName: string;
  channel: 'whatsapp' | 'sms' | 'email';
}

export async function generateRetentionMessage(ctx: MessageContext): Promise<string> {
  if (!client) {
    // Stub response when API key not configured
    return `Hi ${ctx.customerName}! 🌸 It's been a while since your last ${ctx.lastService} with ${ctx.stylistName} at ${ctx.salonName}. We miss you! Book your next appointment and enjoy a special returning-customer discount. Reply to this message or call us to book. 💛`;
  }

  const channelGuide = {
    whatsapp: 'WhatsApp message (friendly, can use emojis, 2–3 short paragraphs)',
    sms: 'SMS (under 160 characters, no emojis, very concise)',
    email: 'email (professional yet warm, subject line + body)',
  }[ctx.channel];

  const prompt = `You are a warm, professional salon assistant helping ${ctx.salonName} reconnect with a valued customer.

Customer: ${ctx.customerName}
Last service received: ${ctx.lastService}
Their regular stylist: ${ctx.stylistName}
Days since last visit: ${ctx.daysSince} days

Write a personalized win-back ${channelGuide}. The message should:
- Be warm and personal, not generic
- Reference their last service naturally
- Include a soft call-to-action (book now / reply to book)
- NOT include any made-up promotions unless it fits naturally
- Feel like it was written by the salon owner, not a robot

Output ONLY the message text, no explanation.`;

  const response = await client.messages.create({
    model: 'claude-3-5-sonnet-20241022',
    max_tokens: 300,
    messages: [{ role: 'user', content: prompt }],
  });

  const block = response.content[0];
  if (block?.type === 'text') return block.text.trim();
  return '';
}

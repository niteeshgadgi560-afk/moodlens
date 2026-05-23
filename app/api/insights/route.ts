import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'
import { JournalEntry } from '@/lib/supabase'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { entries }: { entries: JournalEntry[] } = await req.json()

    if (!entries || entries.length < 3) {
      return NextResponse.json(
        { error: 'Need at least 3 journal entries to generate insights.' },
        { status: 400 }
      )
    }

    // Build a compact summary of entries to send to Claude
    const summary = entries
      .slice(-30)
      .map(
        (e) =>
          `Date: ${e.date} | Mood: ${e.mood} (${e.score}/10) | Emotions: ${e.emotions.join(', ')} | Positives: ${e.positives.join(', ')} | Stressors: ${e.stressors.join(', ') || 'none'}`
      )
      .join('\n')

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 700,
      system: `You are a compassionate mental wellness coach. Analyze mood journal patterns and return ONLY a valid JSON object — no markdown, no extra text. Fields:
- happyInsight: 2-3 sentences about specific themes, activities, or situations that seem to bring this person happiness (be specific to their data, not generic)
- sadInsight: 2-3 warm, actionable suggestions tailored specifically to this person's stressors and patterns (not generic advice like "exercise more")
- dominantMood: "happy", "sad", or "neutral" (whichever appears most in the data)
- patternNote: one concise sentence about the most interesting or notable emotional pattern you observe in their data`,
      messages: [
        {
          role: 'user',
          content: `Here are my journal mood summaries from the past month:\n\n${summary}\n\nGenerate personalized insights based on MY specific patterns.`,
        },
      ],
    })

    const raw = (message.content[0] as { type: string; text: string }).text
    const clean = raw.replace(/```json|```/g, '').trim()
    const result = JSON.parse(clean)

    return NextResponse.json(result)
  } catch (err) {
    console.error('Insights error:', err)
    return NextResponse.json(
      { error: 'Failed to generate insights. Please try again.' },
      { status: 500 }
    )
  }
}

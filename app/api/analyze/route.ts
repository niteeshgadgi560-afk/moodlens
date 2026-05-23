import { NextRequest, NextResponse } from 'next/server'
import Anthropic from '@anthropic-ai/sdk'

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY })

export async function POST(req: NextRequest) {
  try {
    const { text } = await req.json()

    if (!text || text.trim().length < 20) {
      return NextResponse.json(
        { error: 'Journal entry too short. Write at least a sentence or two.' },
        { status: 400 }
      )
    }

    const message = await client.messages.create({
      model: 'claude-sonnet-4-20250514',
      max_tokens: 600,
      system: `You are a compassionate mood analyzer. Analyze journal entries and return ONLY a valid JSON object — no markdown, no explanation, just raw JSON. The object must have exactly these fields:
- mood: "happy", "sad", or "neutral"
- score: integer 1-10 (1=very sad, 10=very happy, 5=neutral)
- emotions: array of 3-5 specific emotion words (e.g. "grateful", "anxious", "excited", "overwhelmed")
- summary: a 1-2 sentence warm, empathetic observation about how the person seems to be feeling, written directly to them (use "you")
- positives: array of 1-3 short phrases describing things from the entry that seem positive or uplifting
- stressors: array of 0-2 short phrases describing things that seem to cause stress or sadness (empty array if none)`,
      messages: [
        {
          role: 'user',
          content: `Analyze this journal entry and return the JSON:\n\n${text}`,
        },
      ],
    })

    const raw = (message.content[0] as { type: string; text: string }).text
    const clean = raw.replace(/```json|```/g, '').trim()
    const result = JSON.parse(clean)

    return NextResponse.json(result)
  } catch (err) {
    console.error('Analyze error:', err)
    return NextResponse.json(
      { error: 'Failed to analyze entry. Please try again.' },
      { status: 500 }
    )
  }
}

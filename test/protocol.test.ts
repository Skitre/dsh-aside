import { describe, expect, it } from 'vitest'
import {
  encodeSseEvent,
  parseBtwStreamRequest,
  resolveRequestSelections,
  type BtwStreamEvent,
} from '../src/protocol.ts'
import { consumeSseChunk } from '../src/client/stream-client.ts'

describe('parseBtwStreamRequest', () => {
  it('accepts a valid request with selection and multi-turn history', () => {
    const res = parseBtwStreamRequest({
      sessionId: 'sess-123',
      question: '为什么这里用 WeakMap？',
      selection: {
        text: 'const cache = new WeakMap()',
        context: 'const cache = new WeakMap() // avoid memory leaks',
        preset: 'explain',
      },
      history: [
        { role: 'user', text: '这段缓存干嘛的？', quotes: ['new WeakMap()'] },
        { role: 'assistant', text: '用于避免循环引用导致内存泄漏。' },
      ],
    })
    expect(res.ok).toBe(true)
    if (res.ok) {
      expect(res.value.sessionId).toBe('sess-123')
      expect(res.value.selection?.preset).toBe('explain')
      expect(res.value.history).toHaveLength(2)
      expect(res.value.history?.[0]?.quotes).toEqual(['new WeakMap()'])
    }
  })

  it('accepts multiple stacked selections with compare/connect presets', () => {
    const res = parseBtwStreamRequest({
      sessionId: 'sess-multi',
      question: '对比 #1 和 #2',
      preset: 'compare',
      selections: [
        { text: 'WeakMap', context: 'WeakMap stores weak object keys' },
        { text: 'Map', context: 'Map holds strong references' },
      ],
    })
    expect(res.ok).toBe(true)
    if (res.ok) {
      const normalized = resolveRequestSelections(res.value)
      expect(normalized).toHaveLength(2)
      expect(normalized[0]?.text).toBe('WeakMap')
      expect(normalized[1]?.text).toBe('Map')
      expect(res.value.preset).toBe('compare')
    }
  })

  it('rejects missing sessionId or empty question', () => {
    expect(parseBtwStreamRequest({ sessionId: '', question: 'hi' }).ok).toBe(false)
    expect(parseBtwStreamRequest({ sessionId: 's1', question: '   ' }).ok).toBe(false)
    expect(parseBtwStreamRequest(null).ok).toBe(false)
  })

  it('ignores unknown preset values safely', () => {
    const res = parseBtwStreamRequest({
      sessionId: 's1',
      question: 'explain this',
      selection: { text: 'foo', preset: 'unknown-preset' },
    })
    expect(res.ok).toBe(true)
    if (res.ok) {
      expect(res.value.selection?.preset).toBeUndefined()
    }
  })
})

describe('SSE framing round-trip', () => {
  it('parses events split across arbitrary chunk boundaries', () => {
    const events: BtwStreamEvent[] = [
      { type: 'meta', provider: 'deepseek-official', model: 'deepseek-v4' },
      { type: 'reasoning-delta', text: '先看一下上下文' },
      { type: 'text-delta', text: 'WeakMap 的键是弱引用。' },
      { type: 'usage', usage: { inputTokens: 120, outputTokens: 32, totalTokens: 152 } },
      { type: 'done', finishKind: 'stop' },
    ]
    const wire = events.map(encodeSseEvent).join('')

    // Feed 13-byte slices to simulate fragmented network chunks.
    let remainder = ''
    const parsed: BtwStreamEvent[] = []
    for (let i = 0; i < wire.length; i += 13) {
      const step = consumeSseChunk(remainder, wire.slice(i, i + 13))
      remainder = step.remainder
      parsed.push(...step.events)
    }

    expect(remainder).toBe('')
    expect(parsed).toEqual(events)
  })
})

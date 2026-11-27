/**
 * Minimal 2-button floating action capsule anchored to the user's text selection inside chat:
 * - "追问 / Ask BTW" (`⌘J` / `Ctrl+J`): quotes/stacks the excerpt into the sole BTW conversation.
 * - "引用 / Quote": inserts the excerpt directly into the main composer as a Markdown blockquote.
 */

import { useLayoutEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import { QuoteIcon, SparkleIcon } from './icons.tsx'
import type { TranslateFn } from './locales.ts'
import { computeCapsulePosition, type ChatSelection, type Point2D } from './selection.ts'

export interface SelectionCapsuleProps {
  readonly selection: ChatSelection
  readonly pendingCount: number
  readonly t: TranslateFn
  readonly onAskBtw: (selection: ChatSelection) => void
  readonly onQuoteToMain: (selection: ChatSelection) => void
}

const isMac =
  typeof navigator !== 'undefined' && /mac|iphone|ipad|ipod/i.test(navigator.platform || navigator.userAgent)

export function SelectionCapsule({
  selection,
  pendingCount,
  t,
  onAskBtw,
  onQuoteToMain,
}: SelectionCapsuleProps) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [pos, setPos] = useState<Point2D>(() =>
    computeCapsulePosition(
      selection.rect,
      { width: 186, height: 38 },
      {
        width: typeof window !== 'undefined' ? window.innerWidth : 1280,
        height: typeof window !== 'undefined' ? window.innerHeight : 800,
      },
    ),
  )

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setPos(
      computeCapsulePosition(
        selection.rect,
        { width: rect.width || 186, height: rect.height || 38 },
        { width: window.innerWidth, height: window.innerHeight },
      ),
    )
  }, [selection.rect, pendingCount])

  if (typeof document === 'undefined') return null

  return createPortal(
    <div
      ref={ref}
      className="dsh-btw-capsule"
      data-dsh-btw-root="capsule"
      role="toolbar"
      aria-label={t('brand.title')}
      style={{ left: `${pos.x}px`, top: `${pos.y}px` }}
      // Prevent mouseDown from collapsing the browser text selection before click runs.
      onMouseDown={(e) => {
        e.preventDefault()
      }}
    >
      <button
        type="button"
        className="dsh-btw-capsule-btn dsh-btw-capsule-btn--primary"
        title={t('capsule.askTitle')}
        onClick={() => onAskBtw(selection)}
      >
        <SparkleIcon size={13} />
        <span>{t('capsule.ask')}</span>
        {pendingCount > 0 && <span className="dsh-btw-capsule-count">{pendingCount}</span>}
        <span className="dsh-btw-capsule-kbd">{isMac ? '⌘J' : 'Ctrl+J'}</span>
      </button>

      <span className="dsh-btw-capsule-sep" aria-hidden="true" />

      <button
        type="button"
        className="dsh-btw-capsule-btn"
        title={t('capsule.quoteTitle')}
        onClick={() => onQuoteToMain(selection)}
      >
        <QuoteIcon size={13} />
        <span>{t('capsule.quote')}</span>
      </button>
    </div>,
    document.body,
  )
}

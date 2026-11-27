/**
 * Compact session-header utility button for toggling the sole BTW window
 * (floating card or Right Sidebar tab) and showing live turn / streaming state.
 */

import { useSyncExternalStore } from 'react'
import type { PropsLocale, PropsRuntime } from '@deepseek-ai/dsh-client-ui-slots'
import type {} from '@deepseek-ai/dsh-client-ui-conversation/client'
import { SparkleIcon } from './icons.tsx'
import { fallbackTranslate, type LOCALE_NS, type TranslateFn } from './locales.ts'
import type { BtwSessionStore } from './store.ts'

export type BtwHeaderButtonProps = PropsRuntime<'conversation.session.header.utilities'> &
  PropsLocale<typeof LOCALE_NS> & {
    readonly store: BtwSessionStore
  }

export function BtwHeaderButton({ t: slotT, store }: BtwHeaderButtonProps) {
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot)
  const t: TranslateFn = slotT ?? fallbackTranslate
  const badgeCount = state.turns.length > 0 ? state.turns.length : state.pendingQuotes.length
  const anyStreaming = state.turns.some((turn) => turn.status === 'streaming')

  return (
    <button
      type="button"
      className="dsh-btw-header-btn"
      data-dsh-btw-root="header-btn"
      title={t('header.tooltip')}
      aria-label={t('header.tooltip')}
      aria-pressed={state.mode !== 'closed'}
      onClick={() => store.toggle(null)}
    >
      {anyStreaming ? <span className="dsh-btw-live-dot" /> : <SparkleIcon size={14} />}
      <span>{t('brand.short')}</span>
      {badgeCount > 0 && <span className="dsh-btw-header-count">{badgeCount}</span>}
    </button>
  )
}

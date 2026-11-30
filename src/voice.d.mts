import type { Shop } from './records-api'

export type SubjectContext = { kind: 'customer' | 'employee'; id: string } | null
export type VoiceDetails = {
  subject?: string; product?: string; date?: string; referenceDate?: string; month?: string; address?: string
  quantity?: string; previousQuantity?: string; unit?: string; amount?: string; paise?: number; dueDay?: string | number
  count?: number; status?: string; items?: VoiceDetails[]; original?: VoiceDetails & { id: string; action: string }
}
export type VoiceOptions = { id: string; label: string }[]
export type VoiceStep =
  | { type: 'question'; key: string; options: VoiceOptions; info: string; draft: unknown; context: SubjectContext }
  | { type: 'proposal'; action: string; key?: string; data: Record<string, unknown>; detail: VoiceDetails; draft: unknown; context: SubjectContext }
  | { type: 'answer'; key: string; detail: VoiceDetails; context: SubjectContext }
  | { type: 'unrecognized'; context: null }
export function interpret(raw: string, shop: Shop, previous?: VoiceStep | null, context?: SubjectContext, selection?: string | null): VoiceStep
export function isConfirm(raw: string): boolean
export function isCancel(raw: string): boolean
export function createReviewGate(): {
  start(): AbortController
  cancel(): void
  accepts(attempt: AbortController): boolean
  finish(attempt: AbortController): void
}


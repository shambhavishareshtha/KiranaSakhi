import { useCallback, useEffect, useRef, useState } from 'react'
import { apiBaseUrl } from './config'
import type { SubjectContext, VoiceDetails, VoiceStep } from './voice.mjs'

type Id = { id: string }
type Dated = { date: string }
export type Customer = Id & { name: string; address: string; phone: string }
export type Shop = {
  today: string
  semanticEnabled?: boolean
  voiceUndo?: (VoiceDetails & { id: string; action: string }) | null
  products: (Id & { name: string; unit: string; stock: number; threshold: number })[]
  purchases: (Id & Dated & { productId: string; quantity: number; unit: string; status: 'pending' | 'received' | 'cancelled' })[]
  customers: Customer[]
  ledger: (Id & Dated & { customerId: string; type: 'credit' | 'repayment'; amount: number; reversalOf?: string })[]
  deliveries: (Id & { customerId: string; address: string; due: string; items: { name: string; quantity: number; unit: string }[]; status: 'pending' | 'completed' })[]
  employees: (Id & { name: string; salary: number; dueDay: number })[]
  attendance: (Id & Dated & { employeeId: string; status: 'present' | 'absent' })[]
  salaries: (Id & { employeeId: string; month: string; salary: number; dueDay: number })[]
  payments: (Id & Dated & { employeeId: string; month: string; amount: number; reversalOf?: string })[]
}

type Command = { id: string; action: string; data: Record<string, unknown>; voice?: string }
export type Save = (action: string, data: Record<string, unknown>, confirm?: string) => Promise<boolean>
export type VoiceRetry = { action: string; saved: boolean }

const pendingKey = 'kirana-pending:' + apiBaseUrl
const api = apiBaseUrl + '/api/shop'
function voiceOwner() {
  const fresh = crypto.randomUUID()
  try {
    const previous = localStorage.getItem('kirana-voice-owner')
    if (previous) return previous
    localStorage.setItem('kirana-voice-owner', fresh)
  } catch { /* Store the identity in memory when browser storage is unavailable. */ }
  return fresh
}
const actor = voiceOwner()
const shopEndpoint = (owner: string) => api + '?voice=' + encodeURIComponent(owner)
const endpoint = shopEndpoint(actor)

export async function semanticReview(text: string, context: SubjectContext, signal: AbortSignal): Promise<{
  status: string; step?: VoiceStep
}> {
  try {
    const response = await fetch(api + '/interpret?voice=' + encodeURIComponent(actor), {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, cache: 'no-store',
      body: JSON.stringify({ text, context, requestId: crypto.randomUUID(), allowSemantic: true }),
      signal: AbortSignal.any([signal, AbortSignal.timeout(13000)]),
    })
    return response.ok ? await response.json() : { status: 'unavailable' }
  } catch { return { status: 'unavailable' } }
}
function restore(): Command | null {
  try {
    const value = JSON.parse(sessionStorage.getItem(pendingKey) ?? 'null')
    return value?.id && value?.data ? value : null
  } catch { return null }
}
function hold(command: Command | null) {
  try {
    if (command) sessionStorage.setItem(pendingKey, JSON.stringify(command))
    else sessionStorage.removeItem(pendingKey)
  } catch { /* The current tab also holds the request in memory. */ }
}

export function useShop(online: boolean, announceResult: (code: string, action: string) => void) {
  const [shop, setShop] = useState<Shop | null>(null)
  const [pending, setPending] = useState(restore)
  const [busy, setBusy] = useState(false)
  const [reachable, setReachable] = useState<boolean | null>(null)
  const [message, setMessage] = useState('')
  const [voiceRetry, setVoiceRetry] = useState<VoiceRetry | null>(null)
  const locked = useRef(false)
  const readVersion = useRef(0)

  const reload = useCallback(async () => {
    const version = ++readVersion.current
    try {
      const response = await fetch(endpoint, { cache: 'no-store', signal: AbortSignal.timeout(7000) })
      if (!response.ok) throw new Error()
      const data = await response.json() as Shop
      if (!Array.isArray(data.products)) throw new Error()
      if (version === readVersion.current && !locked.current) {
        setShop(data)
        setReachable(true)
        return data
      }
    } catch {
      if (version === readVersion.current && !locked.current) setReachable(false)
    }
  }, [])

  useEffect(() => {
    if (online) void reload()
  }, [online, reload])

  async function send(command: Command) {
    if (locked.current || !online) return false
    locked.current = true
    readVersion.current++
    hold(command)
    setPending(command)
    setBusy(true)
    setMessage('')
    try {
      const response = await fetch(command.voice ? shopEndpoint(command.voice) : endpoint, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(command), signal: AbortSignal.timeout(8000), cache: 'no-store',
      })
      const body = await response.json()
      if (response.status === 422) {
        setReachable(true)
        hold(null)
        setPending(null)
        setMessage(body.error)
        announceResult(body.error, command.action)
        return false
      }
      if (!response.ok || !Array.isArray(body.products)) throw new Error()
      setShop(body)
      setReachable(true)
      hold(null)
      setPending(null)
      setMessage('saved')
      announceResult('saved', command.action)
      return true
    } catch {
      setReachable(false)
      announceResult('uncertain', command.action)
      return false
    } finally {
      locked.current = false
      setBusy(false)
    }
  }

  const saveChange = async (action: string, data: Record<string, unknown>, confirmation?: string, voice?: string) => {
    if (pending || locked.current || !online || reachable !== true) return false
    if (confirmation && !window.confirm(confirmation)) return false
    return send({ id: crypto.randomUUID(), action, data, voice })
  }
  const save: Save = (action, data, confirmation) => saveChange(action, data, confirmation)
  const saveVoice: Save = (action, data) => saveChange(action, data, undefined, actor)
  async function retry() {
    if (!pending || locked.current) return
    const saved = await send(pending)
    if (pending.voice) setVoiceRetry({ action: pending.action, saved })
  }
  return { shop, busy, pending, reachable, message, reload, save, saveVoice, retry, voiceRetry }
}


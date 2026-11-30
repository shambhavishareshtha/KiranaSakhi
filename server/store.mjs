import { DatabaseSync } from 'node:sqlite'
import { randomUUID } from 'node:crypto'

const kinds = ['products', 'purchases', 'customers', 'ledger', 'deliveries', 'employees', 'attendance', 'salaries', 'payments']
const shopDate = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Kolkata', year: 'numeric', month: '2-digit', day: '2-digit' })
export const today = () => shopDate.format(new Date())

export class DomainError extends Error {}
export const isId = value => typeof value === 'string' && /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}$/i.test(value)
const requireValue = (ok, code = 'invalid') => { if (!ok) throw new DomainError(code) }
const field = (input, max = 120, optional = false) => {
  requireValue(typeof input === 'string' && input.trim().length <= max && (optional || input.trim()))
  return input.trim()
}
function decimal(input, places, positive = false) {
  requireValue(typeof input === 'string' && new RegExp('^\\d{1,7}(?:\\.\\d{1,' + places + '})?$').test(input))
  const [whole, fraction = ''] = input.split('.')
  const value = Number(whole) * 10 ** places + Number(fraction.padEnd(places, '0'))
  requireValue(!positive || value > 0)
  return value
}
function date(input) {
  requireValue(typeof input === 'string' && /^[1-9]\d{3}-\d{2}-\d{2}$/.test(input))
  const parsed = new Date(input)
  requireValue(Number.isFinite(+parsed) && parsed.toISOString().slice(0, 10) === input)
  return input
}
function month(input) {
  requireValue(typeof input === 'string')
  return date(input + '-01').slice(0, 7)
}
const timestamp = () => new Date().toISOString()

export function openStore(filename) {
  const db = new DatabaseSync(filename)
  db.exec(`
    PRAGMA busy_timeout = 5000;
    PRAGMA journal_mode = WAL;
    CREATE TABLE IF NOT EXISTS records (
      kind TEXT NOT NULL, id TEXT NOT NULL, body TEXT NOT NULL,
      PRIMARY KEY (kind, id)
    );
    CREATE TABLE IF NOT EXISTS receipts (id TEXT PRIMARY KEY, command TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS metadata (key TEXT PRIMARY KEY);
    CREATE TABLE IF NOT EXISTS record_revisions (
      kind TEXT NOT NULL, id TEXT NOT NULL, revision TEXT NOT NULL, PRIMARY KEY (kind, id)
    );
    CREATE TABLE IF NOT EXISTS voice_changes (
      id TEXT PRIMARY KEY, actor TEXT NOT NULL, command TEXT NOT NULL,
      changes TEXT NOT NULL, reversed_by TEXT
    );
    CREATE INDEX IF NOT EXISTS voice_changes_actor ON voice_changes(actor);
  `)
  const all = db.prepare('SELECT kind, body FROM records ORDER BY rowid')
  const one = db.prepare('SELECT body FROM records WHERE kind = ? AND id = ?')
  const group = db.prepare('SELECT body FROM records WHERE kind = ? ORDER BY rowid')
  const put = db.prepare('INSERT INTO records VALUES (?, ?, ?) ON CONFLICT (kind, id) DO UPDATE SET body = excluded.body')
  const receipt = db.prepare('SELECT command FROM receipts WHERE id = ?')
  const saveReceipt = db.prepare('INSERT INTO receipts VALUES (?, ?)')
  const list = (kind) => group.all(kind).map(({ body }) => JSON.parse(body))
  const revision = db.prepare('SELECT revision FROM record_revisions WHERE kind = ? AND id = ?')
  const mark = db.prepare('INSERT INTO record_revisions VALUES (?, ?, ?) ON CONFLICT (kind,id) DO UPDATE SET revision = excluded.revision')
  const remove = db.prepare('DELETE FROM records WHERE kind = ? AND id = ?')
  const latest = db.prepare('SELECT * FROM voice_changes WHERE actor = ? AND reversed_by IS NULL ORDER BY rowid DESC LIMIT 1')
  const log = db.prepare('INSERT INTO voice_changes (id,actor,command,changes) VALUES (?,?,?,?)')
  const reversed = db.prepare('UPDATE voice_changes SET reversed_by = ? WHERE id = ?')
  let requestId
  let captured
  const write = (kind, record) => {
    if (captured) captured.push({ kind, id: record.id, before: one.get(kind, record.id)?.body ?? null, after: record })
    put.run(kind, record.id, JSON.stringify(record))
    if (requestId) mark.run(kind, record.id, requestId)
  }
  const add = (kind, body) => write(kind, { ...body, id: randomUUID() })
  const find = (kind, id) => {
    requireValue(typeof id === 'string', 'missing')
    const row = one.get(kind, id)
    requireValue(row, 'missing')
    return JSON.parse(row.body)
  }
  const transaction = (run) => {
    db.exec('BEGIN IMMEDIATE')
    try {
      const result = run()
      db.exec('COMMIT')
      return result
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  }
  transaction(() => {
    const seeded = db.prepare("INSERT OR IGNORE INTO metadata VALUES ('demo-v1')").run()
    if (!seeded.changes) return
    add('customers', { name: 'Sharma', address: '12 Neem Lane', phone: '' })
    add('customers', { name: 'Sharma', address: '48 Market Road', phone: '' })
    add('products', { name: 'Rice', unit: 'kg', stock: 6000, threshold: 5000 })
    add('products', { name: 'Mustard Oil', unit: 'L', stock: 2000, threshold: 3000 })
    add('employees', { name: 'Meena', salary: 1200000, dueDay: 5 })
  })

  function apply(action, d) {
    const stamp = { date: today(), createdAt: timestamp() }
    switch (action) {
      case 'product':
        return add('products', { name: field(d.name), unit: field(d.unit, 24), stock: decimal(d.stock, 3), threshold: decimal(d.threshold, 3) })
      case 'stock': {
        const product = find('products', d.productId)
        return write('products', { ...product, stock: decimal(d.stock, 3) })
      }
      case 'purchase': {
        const product = find('products', d.productId)
        return add('purchases', { ...stamp, productId: product.id, unit: product.unit, quantity: decimal(d.quantity, 3, true), status: 'pending' })
      }
      case 'receive':
      case 'cancel': {
        const purchase = find('purchases', d.id)
        requireValue(purchase.status === 'pending', 'closed')
        if (action === 'receive') {
          const product = find('products', purchase.productId)
          const stock = product.stock + purchase.quantity
          requireValue(Number.isSafeInteger(stock))
          write('products', { ...product, stock })
        }
        return write('purchases', { ...purchase, status: action === 'receive' ? 'received' : 'cancelled', closedAt: stamp.createdAt })
      }
      case 'customer':
        return add('customers', { name: field(d.name), address: field(d.address, 300, true), phone: field(d.phone, 30, true) })
      case 'credit':
      case 'repayment': {
        const customer = find('customers', d.customerId)
        const amount = decimal(d.amount, 2, true)
        const balance = list('ledger').filter((entry) => entry.customerId === customer.id)
          .reduce((total, entry) => total + (entry.type === 'credit' ? entry.amount : -entry.amount), 0)
        requireValue(action === 'credit' || amount <= balance, 'overpayment')
        requireValue(Number.isSafeInteger(balance + amount))
        return add('ledger', { ...stamp, customerId: customer.id, type: action, amount })
      }
      case 'delivery': {
        const customer = find('customers', d.customerId)
        requireValue(Array.isArray(d.items) && d.items.length > 0 && d.items.length <= 30)
        const items = d.items.map((item) => {
          requireValue(item && typeof item === 'object')
          return { name: field(item.name), quantity: decimal(item.quantity, 3, true), unit: field(item.unit, 24) }
        })
        return add('deliveries', { ...stamp, customerId: customer.id, address: field(d.address, 300), due: date(d.due), items, status: 'pending' })
      }
      case 'complete': {
        const delivery = find('deliveries', d.id)
        requireValue(delivery.status === 'pending', 'closed')
        return write('deliveries', { ...delivery, status: 'completed', completedAt: stamp.createdAt })
      }
      case 'employee':
      case 'settings': {
        const salary = decimal(d.salary, 2, true)
        const dueDay = Number(field(d.dueDay, 2))
        requireValue(/^\d{1,2}$/.test(d.dueDay) && Number.isInteger(dueDay) && dueDay >= 1 && dueDay <= 31)
        if (action === 'employee') return add('employees', { name: field(d.name), salary, dueDay })
        const employee = find('employees', d.employeeId)
        return write('employees', { ...employee, salary, dueDay })
      }
      case 'attendance': {
        const employee = find('employees', d.employeeId)
        const day = date(d.date)
        requireValue(day <= stamp.date && ['present', 'absent'].includes(d.status))
        return write('attendance', { id: employee.id + ':' + day, employeeId: employee.id, date: day, status: d.status })
      }
      case 'payment': {
        const employee = find('employees', d.employeeId)
        const period = month(d.month)
        const amount = decimal(d.amount, 2, true)
        const key = employee.id + ':' + period
        const row = one.get('salaries', key)
        const salary = row ? JSON.parse(row.body) : { id: key, employeeId: employee.id, month: period, salary: employee.salary, dueDay: employee.dueDay }
        const paid = list('payments').filter((item) => item.employeeId === employee.id && item.month === period)
          .reduce((total, item) => total + item.amount, 0)
        requireValue(amount <= salary.salary - paid, 'overpayment')
        if (!row) write('salaries', salary)
        return add('payments', { ...stamp, employeeId: employee.id, month: period, amount })
      }
      default:
        throw new DomainError('invalid')
    }
  }

  function undo(actor, id) {
    const change = latest.get(actor)
    requireValue(change?.id === id, 'unsafeUndo')
    const changes = JSON.parse(change.changes)
    for (const item of changes) {
      requireValue(revision.get(item.kind, item.id)?.revision === change.id, 'unsafeUndo')
    }
    const record = changes.at(-1)
    const item = record.after
    const stamp = { date: today(), createdAt: timestamp(), reversalOf: item.id }
    if (record.kind === 'ledger') {
      const history = list('ledger').filter(entry => entry.customerId === item.customerId)
      requireValue(history.at(-1)?.id === item.id, 'unsafeUndo')
      add('ledger', { ...stamp, customerId: item.customerId, amount: item.amount,
        type: item.type === 'credit' ? 'repayment' : 'credit' })
    } else if (record.kind === 'payments') {
      const history = list('payments').filter(entry => entry.employeeId === item.employeeId && entry.month === item.month)
      requireValue(history.at(-1)?.id === item.id, 'unsafeUndo')
      add('payments', { ...stamp, employeeId: item.employeeId, month: item.month, amount: -item.amount })
    } else {
      if (record.kind === 'customers') {
        requireValue(!['ledger','deliveries'].some(kind => list(kind).some(entry => entry.customerId === item.id)), 'unsafeUndo')
      }
      for (const entry of [...changes].reverse()) {
        if (entry.before) write(entry.kind, JSON.parse(entry.before))
        else if (entry.kind === 'purchases') write(entry.kind, { ...entry.after, status: 'cancelled', closedAt: stamp.createdAt })
        else {
          remove.run(entry.kind, entry.id)
          mark.run(entry.kind, entry.id, requestId)
        }
      }
    }
    reversed.run(requestId, id)
  }

  function undoSummary(actor) {
    const change = isId(actor) && latest.get(actor)
    if (!change) return null
    const { action } = JSON.parse(change.command)
    const changes = JSON.parse(change.changes)
    const item = changes.at(-1).after
    const previous = changes.at(-1).before
    const subject = (kind, id) => id && one.get(kind, id) ? find(kind, id) : null
    const product = subject('products', item.productId)
    const person = subject('customers', item.customerId) ?? subject('employees', item.employeeId) ?? product
    return {
      id: change.id, action, subject: [person?.name ?? item.name, person?.address || person?.phone].filter(Boolean).join(' · '),
      date: item.date ?? item.due, month: item.month, status: item.status,
      amount: item.amount == null ? (action === 'settings' ? String(item.salary / 100) : undefined) : String(item.amount / 100),
      quantity: item.quantity != null ? String(item.quantity / 1000) : item.stock != null ? String(item.stock / 1000) : undefined,
      unit: item.unit, address: item.address, dueDay: item.dueDay,
      previousQuantity: action === 'stock' && previous ? String(JSON.parse(previous).stock / 1000) : undefined,
    }
  }

  return {
    read(actor) {
      const data = Object.fromEntries(kinds.map((kind) => [kind, []]))
      for (const { kind, body } of all.all()) data[kind].push(JSON.parse(body))
      return { ...data, today: today(), voiceUndo: undoSummary(actor) }
    },
    mutate({ id, action, data, voice }) {
      requireValue(isId(id))
      requireValue(voice === undefined || isId(voice))
      requireValue(data && typeof data === 'object' && !Array.isArray(data))
      const command = JSON.stringify({ action, data, voice })
      return transaction(() => {
        const previous = receipt.get(id)
        if (previous) {
          requireValue(previous.command === command, 'requestConflict')
          return
        }
        requestId = id
        captured = voice && action !== 'undoVoice' ? [] : null
        try {
          if (action === 'undoVoice') {
            requireValue(isId(voice), 'unsafeUndo')
            undo(voice, data.changeId)
          } else {
            apply(action, data)
            if (captured?.length) log.run(id, voice, command, JSON.stringify(captured))
          }
          saveReceipt.run(id, command)
        } finally {
          requestId = undefined
          captured = null
        }
      })
    },
    close: () => db.close(),
  }
}


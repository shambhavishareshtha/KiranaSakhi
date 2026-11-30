import assert from 'node:assert/strict'
import { test } from 'node:test'
import { randomUUID } from 'node:crypto'
import { mkdtempSync, rmdirSync, unlinkSync } from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import { openStore } from './store.mjs'

function fixture(t) {
  const store = openStore(':memory:')
  t.after(() => store.close())
  return store
}
const command = (action, data) => ({ id: randomUUID(), action, data })
const save = (store, action, data) => store.mutate(command(action, data))

test('money uses paise, retries are idempotent, and same-name customers remain separate', (t) => {
  const store = fixture(t)
  const [first, second] = store.read().customers
  assert.equal(first.name, second.name)
  assert.notEqual(first.address, second.address)
  const credit = command('credit', { customerId: first.id, amount: '350' })
  store.mutate(credit)
  store.mutate(credit)
  assert.throws(() => store.mutate({ ...credit, data: { ...credit.data, amount: '351' } }), /requestConflict/)
  save(store, 'repayment', { customerId: first.id, amount: '100' })
  assert.throws(() => save(store, 'repayment', { customerId: first.id, amount: '250.01' }), /overpayment/)
  assert.throws(() => save(store, 'credit', { customerId: second.id, amount: '1.005' }), /invalid/)
  assert.throws(() => save(store, 'credit', { customerId: second.id, amount: '-1' }), /invalid/)
  const { ledger, today } = store.read()
  assert.equal(ledger.length, 2)
  assert.ok(ledger.every((entry) => entry.customerId === first.id && entry.date === today))
  assert.equal(ledger[0].amount - ledger[1].amount, 25000)
})

test('receipt uses the stored product unit and closes a purchase only once', (t) => {
  const store = fixture(t)
  const product = store.read().products.find((item) => item.unit === 'L')
  save(store, 'purchase', { productId: product.id, quantity: '1.25', unit: 'kg' })
  const [purchase] = store.read().purchases
  assert.equal(purchase.unit, 'L')
  const receipt = command('receive', { id: purchase.id })
  store.mutate(receipt)
  store.mutate(receipt)
  assert.throws(() => save(store, 'receive', receipt.data), /closed/)
  assert.equal(store.read().products.find((item) => item.id === product.id).stock, product.stock + 1250)
  assert.equal(store.read().purchases[0].status, 'received')
  save(store, 'purchase', { productId: product.id, quantity: '2' })
  save(store, 'cancel', { id: store.read().purchases[1].id })
  assert.equal(store.read().purchases[1].status, 'cancelled')
  assert.equal(store.read().products.find((item) => item.id === product.id).stock, product.stock + 1250)
})

test('delivery completion changes neither inventory nor the credit ledger', (t) => {
  const store = fixture(t)
  const before = store.read()
  save(store, 'delivery', { customerId: before.customers[0].id, address: 'Demo Lane', due: before.today,
    items: [{ name: 'Rice', quantity: '2.5', unit: 'kg' }, { name: 'Oil', quantity: '1', unit: 'L' }] })
  save(store, 'complete', { id: store.read().deliveries[0].id })
  const after = store.read()
  assert.equal(after.deliveries[0].status, 'completed')
  assert.equal(after.deliveries[0].items[0].quantity, 2500)
  assert.deepEqual(after.products, before.products)
  assert.deepEqual(after.ledger, before.ledger)
})

test('salary payments stay in their month and freeze terms independently of attendance', (t) => {
  const store = fixture(t)
  const { today, employees: [employee] } = store.read()
  const employeeId = employee.id
  save(store, 'attendance', { employeeId, date: today, status: 'absent' })
  assert.equal(store.read().employees[0].salary, employee.salary)
  assert.throws(() => save(store, 'attendance', { employeeId, date: '2024-02-30', status: 'absent' }), /invalid/)
  save(store, 'payment', { employeeId, month: '2024-01', amount: '100.10' })
  save(store, 'settings', { employeeId, salary: '13000', dueDay: '12' })
  save(store, 'payment', { employeeId, month: '2024-02', amount: '200' })
  assert.throws(() => save(store, 'payment', { employeeId, month: '2024-01', amount: '11900' }), /overpayment/)
  const { payments, salaries } = store.read()
  assert.deepEqual(payments.map(({ month, amount }) => [month, amount]), [['2024-01', 10010], ['2024-02', 20000]])
  assert.deepEqual(salaries.map(({ salary, dueDay }) => [salary, dueDay]), [[1200000, 5], [1300000, 12]])
})

test('records, seed state and idempotency receipts survive reopening the database', () => {
  const directory = mkdtempSync(join(tmpdir(), 'kirana-test-'))
  const filename = join(directory, 'shop.sqlite')
  const initial = openStore(filename)
  const credit = command('credit', { customerId: initial.read().customers[0].id, amount: '350' })
  initial.mutate(credit)
  initial.close()
  const reopened = openStore(filename)
  try {
    reopened.mutate(credit)
    assert.equal(reopened.read().ledger.length, 1)
    assert.equal(reopened.read().customers.length, 2)
  } finally {
    reopened.close()
    unlinkSync(filename)
    rmdirSync(directory)
  }
})


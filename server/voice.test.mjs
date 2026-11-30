import assert from 'node:assert/strict'
import { randomUUID } from 'node:crypto'
import { test } from 'node:test'
import { openStore } from './store.mjs'
import { interpret, isCancel, isConfirm } from '../src/voice.mjs'

function fixture(t) {
  const store = openStore(':memory:')
  t.after(() => store.close())
  const actor = randomUUID()
  const save = (action, data, voice) => store.mutate({ id: randomUUID(), action, data, voice })
  save('product', { name: 'Sugar', unit: 'kg', stock: '12', threshold: '3' })
  save('product', { name: 'Atta', unit: 'kg', stock: '9', threshold: '2' })
  save('employee', { name: 'Raju', salary: '12000', dueDay: '5' })
  save('customer', { name: 'Gupta', address: 'Gali 2', phone: '' })
  const shop = () => store.read(actor)
  const parse = (text, previous, context, option) => interpret(text, shop(), previous, context, option)
  const commit = step => {
    assert.equal(step.type, 'proposal')
    save(step.action, step.data, actor)
  }
  return { store, actor, save, shop, parse, commit }
}

test('Hindi, Hinglish and English purchase transcripts share the same parser', t => {
  const { parse, shop } = fixture(t)
  const id = shop().products.find(p => p.name === 'Sugar').id
  for (const text of ['पाँच किलो चीनी मंगवानी है।', 'Purchase list mein five kilo sugar add karo.',
    'Add five kilograms of sugar to the purchase list.', 'Add ५ kg chini to the purchase list.',
    'Add ٥ kg cheeni to the purchase list.']) {
    assert.deepEqual(parse(text).data, { productId: id, quantity: '5' }, text)
  }
  assert.equal(parse('Add dhai kilo cheeni to the purchase list').data.quantity, '2.5')
  assert.equal(parse('How much sugar is left?').detail.quantity, '12')
  assert.equal(parse('Aaj kya mangwana hai?').key, 'purchaseList')
  assert.equal(parse('Please add some sugar to the purchase list').key, 'quantity')
  const wrong = parse('Cheeni ka stock 3 L kar do')
  assert.equal(wrong.key, 'unit')
  assert.equal(parse('kg', wrong, wrong.context).data.stock, '3')
})

test('same-name choice, local amounts, meaningful follow-up and current balance', t => {
  const { parse, commit, shop } = fixture(t)
  const [a,b] = shop().customers
  for (const text of ['शर्मा जी के नाम ₹३५० उधार लिखो।', 'Add 350 rupees to Sharma ji’s credit.',
    'Sharma ji ke naam teen sau pachaas udhaar likh do', 'Record three hundred fifty rupees credit for Sharma']) {
    const ambiguous = parse(text)
    assert.equal(ambiguous.key, 'customer', text)
    assert.equal(ambiguous.options.length, 2)
    const ready = parse('Neem Lane', ambiguous, ambiguous.context)
    assert.deepEqual(ready.data, { customerId: a.id, amount: '350' }, text)
  }
  const draft = parse('Record ₹350 credit for Sharma ji, 12 Neem Lane')
  assert.equal(draft.action, 'credit')
  assert.equal(shop().ledger.length, 0)
  commit(draft)
  const paid = parse('Unhone 100 rupaye wapas de diye.', null, draft.context)
  assert.deepEqual(paid.data, { customerId: a.id, amount: '100' })
  commit(paid)
  assert.equal(parse('What is the balance for Sharma 12 Neem Lane?').detail.paise, 25000)
  assert.equal(parse('Sharma 48 Market Road ka kitna bakaya hai?').detail.paise, 0)
  assert.notEqual(a.id,b.id)
  assert.equal(parse('Record a 100-rupee repayment from Sharma.').key, 'customer')
})

test('address numbers and imperative do never fill a missing amount', t => {
  const { parse } = fixture(t)
  for (const text of ['Gupta Gali 2 ka udhar likh do', 'Gupta गली २ के नाम उधार लिख दो',
    'Add credit for Sharma at 48 Market Road']) {
    const step = parse(text)
    assert.equal(step.key, 'amount', text)
    const next = parse('dedh sau',step,step.context)
    assert.equal(next.data.amount,'150')
  }
  assert.equal(parse('Gupta ₹350 baaki hain').key,'meaning')
  const unresolved = parse('Gupta ke naam ₹350 aur ₹500 credit likh do')
  assert.notEqual(unresolved.type,'proposal')
  assert.equal(parse('Sharma ko credit likh do; Raju absent hai').key,'oneAtATime')
})

test('corrections only change a proposal and a subject change prevents stale pronouns', t => {
  const { parse, shop } = fixture(t)
  const proposal = parse('Gupta ko credit 350 likho')
  const corrected = parse('Nahi, 350 nahi, 250.', proposal, proposal.context)
  assert.equal(corrected.data.amount, '250')
  assert.equal(proposal.data.amount, '350')
  assert.equal(parse('Five hundred—actually one hundred fifty.', corrected, corrected.context).data.amount,'150')
  assert.equal(shop().ledger.length,0)
  assert.ok(['Haan','हाँ','Yes','Confirm.'].every(isConfirm))
  assert.ok(['Cancel','रद्द करो','Rehne do'].every(isCancel))
  const employee = parse('Raju aaj absent hai', null, corrected.context)
  assert.equal(parse('Unhone 100 rupaye wapas de diye',null,employee.context).key, 'customer')
  assert.equal(parse('Unhone 100 rupaye wapas de diye',null,parse('How much sugar is left?',null,corrected.context).context).key, 'customer')
  assert.equal(parse('Naya customer Shanti').action, 'customer')
  assert.equal(shop().customers.some(person => person.name === 'Shanti'), false)
})

test('voice links purchases and deliveries to their saved item, quantity, address and date', t => {
  const { parse, commit, shop, store, actor } = fixture(t)
  const purchase = parse('Add five kilograms of sugar to the purchase list')
  commit(purchase)
  const receipt = parse('Cheeni aa gayi.')
  assert.equal(receipt.detail.unit,'kg')
  const command = { id: randomUUID(), action: receipt.action, data: receipt.data, voice: actor }
  store.mutate(command)
  store.mutate(command)
  assert.equal(parse('How much sugar is left?').detail.quantity,'17')
  assert.equal(parse('Cheeni aa gayi.').key,'noPurchase')
  const delivery = parse('Kal Sharma ji ko do kilo atta bhejna.')
  const proposed = parse('Market Road', delivery, delivery.context)
  const expected = new Date(shop().today + 'T00:00Z')
  expected.setUTCDate(expected.getUTCDate()+1)
  assert.equal(proposed.data.due, expected.toISOString().slice(0,10))
  assert.equal(proposed.data.address, '48 Market Road')
  assert.deepEqual(proposed.data.items,[{name:'Atta', quantity:'2',unit:'kg'}])
  commit(proposed)
  const finish = parse('Sharma ji ki delivery ho gayi', null, proposed.context)
  assert.equal(finish.key,'customer')
  const specific = parse('48 Market Road',finish,finish.context)
  commit(specific)
  assert.equal(shop().deliveries[0].status,'completed')
  assert.equal(shop().ledger.length,0)
})

test('employee salary settings, attendance dates and payments use separate slots', t => {
  const { parse, commit, shop } = fixture(t)
  const attendance = parse('Raju aaj absent hai.')
  assert.equal(attendance.data.date,shop().today)
  commit(attendance)
  assert.equal(parse('राजू आज हाज़िर है।').data.status,'present')
  assert.equal(parse('Mark Raju present today.').data.status,'present')
  assert.equal(parse('Raju aaj nahi aaya.').data.status,'absent')
  assert.equal(parse('Mark Raju present.').key,'attendanceDate')
  assert.equal(parse('I paid ₹100 back to Sharma.').key,'outgoing')
  const salary = parse('Raju ki salary ₹12,000 hai, har mahine paanch tareekh ko deni hai.')
  assert.equal(salary.data.salary,'12000')
  assert.equal(salary.data.dueDay,'5')
  commit(salary)
  const payment = parse('Raju ko is mahine ki salary mein 5000 de diye.')
  assert.equal(payment.data.month, shop().today.slice(0,7))
  commit(payment)
  const question = parse('How much salary is still due to Raju?')
  assert.equal(question.key,'month')
  assert.equal(parse('this month',question,question.context).detail.paise,700000)
  assert.equal(parse('Raju is mahine kitne din absent tha?').detail.count,1)
})

test('undo creates one linked financial reversal and idempotently rejects a new duplicate', t => {
  const { parse, commit, shop, store, actor, save } = fixture(t)
  commit(parse('Gupta ko ₹350 credit likho'))
  const original = shop().ledger[0]
  const draft = parse('Pichhli entry undo karo')
  assert.equal(draft.detail.original.amount,'350')
  const undo = { id: randomUUID(), action: draft.action, data: draft.data, voice: actor }
  store.mutate(undo)
  store.mutate(undo)
  assert.throws(() => save(undo.action,undo.data,actor), /unsafeUndo/)
  assert.equal(shop().ledger[1].reversalOf,original.id)
  assert.equal(shop().ledger[1].type,'repayment')
  assert.equal(parse('What is the balance for Gupta?').detail.paise,0)
  assert.equal(parse('Undo my last entry').key,'noUndo')
})

test('later manual writes block an unsafe reversal and salary reversals retain the original month', t => {
  const { parse, commit, shop, save } = fixture(t)
  const first = parse('Gupta ko ₹350 credit likho')
  commit(first)
  save('repayment',{customerId:first.data.customerId, amount:'150'})
  assert.throws(() => commit(parse('Undo my last entry')), /unsafeUndo/)
  assert.equal(shop().ledger.length,2)
  const payment = parse('Raju ko is mahine ki salary mein 5000 de diye')
  commit(payment)
  commit(parse('Undo my last entry'))
  const [entry,reversal] = shop().payments
  assert.equal(reversal.reversalOf,entry.id)
  assert.equal(reversal.month,entry.month)
  assert.equal(reversal.amount,-entry.amount)
})


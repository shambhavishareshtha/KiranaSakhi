import { normalize, numberFields, numbers, tokens, unitKey } from './voice-numbers.mjs'

const boundary = '[^\\p{L}\\p{M}\\p{N}]'
const word = (text, pattern) => new RegExp('(?:^|' + boundary + ')(?:' + pattern + ')(?:$|' + boundary + ')', 'u').test(text)
const plain = (value) => tokens(value.replace(/['’]s(?=\s|$)/gi, '')).map(part => part.value).join(' ')
const contains = (text, value) => value !== '' && (' ' + text + ' ').includes(' ' + value + ' ')
const pronoun = (text) => word(text, 'unhone|unhon|unka|unki|unko|unhe|them|they|their|उन्हें|उन्होंने|उनका|उनकी|उनको|उसने')
const aliases = ['cheeni chini sugar चीनी शक्कर shakkar', 'atta aata flour आटा आटे', 'rice chawal चावल', 'mustard-oil sarson सरसों']
  .map(group => group.split(' ').map(name => plain(name)))
const personName = (name) => plain(name).replace(/ (ji|जी)$/, '')
const nameAliases = [['sharma','शर्मा'], ['raju','राजू'], ['meena','mina','मीना']]
const moneyWord = 'udhaar|udhar|उधार|credit|repayment|repay|bakaya|baaki|baki|balance|बकाया|बाकी'
const salaryWord = 'salary|salaries|tankhwa|tankhwah|vetan|तनख्वाह|तनख़्वाह|तनख्वा|वेतन|सैलरी'
const inquiry = 'how much|how many|what|kitna|kitni|kitne|kya|कितना|कितनी|कितने|क्या|बताओ|batao'
const completion = 'aa gayi|aa gaya|aa gyi|aagayi|aagaya|arrived|received|receive|mil gaya|मिल गया|आ गया|आ गई|आ गयी|ho gayi|ho gaya|ho gyi|हो गई|हो गयी|हो गया|completed|complete|delivered|पूरी हुई'
const purchaseListWord = 'purchase list|shopping list|buying list|order list|purchase requirement|खरीदारी की सूची|खरीद की सूची|kharidne ki list|kharidari ki list'
const addPurchase = 'mangwana|mangwani|mangwaani|mangvaani|mangvana|mangao|मंगवानी|मँगवानी|मंगवाना|मँगवाना|मंगाओ|मँगाओ|order|ordering|reorder|reordering|buy|buying|purchase|purchasing|kharidne|kharidari|खरीदारी|खरीदना|खरीद'
const addToList = 'add|put|include|daal|dal|जोड़|जोड़ो|डाल|डालो'
const replenish = 'restock|restocking|refill|refilling|replenish'
const repaymentWord = 'repayment|repay|paid back|gave back|paid me|returned|wapas|waapas|वापस|चुकाए|चुकाया|repaid'
const payWord = 'paid|payment|pay|de diye|diye|de diya|दिए|दे दिए|दे दिये|भुगतान'
const stockWord = 'stock|inventory|स्टॉक'
const negatedPresence = 'nahi aaya|nahin aaya|nahi ayi|nahin aayi|नहीं आया|नहीं आई|did not come|did not show up|not present'
const absence = 'absent|gair hazir|gairhazir|गैरहाजिर|ग़ैरहाज़िर|गैरहाज़िर|अनुपस्थित|' + negatedPresence
const present = 'present|hazir|हाजिर|हाज़िर|उपस्थित|आया'
const deliveryWord = 'delivery|deliver|bhejna|bhejo|भेजना|भेजो|भेज देना|डिलीवरी'
const writeWord = 'write|add|record|note|likh|likho|likhna|लिख|लिखो|लिखना|जोड़ो|दर्ज'

export const intents = ['purchase','stock','receive','purchaseList','stockQuery','credit','repayment','balance',
  'delivery','complete','attendance','settings','payment','salaryQuery','absenceQuery','customer','undo']

function classify(text, hasProductContext) {
  const has = (pattern) => word(text, pattern)
  if (has('undo|revert|वापस लो|पूर्ववत')) return 'undo'
  if (has('add customer|add a customer|new customer|naya customer|naya grahak|नया ग्राहक|ग्राहक जोड़ो')) return 'customer'
  if (has(salaryWord)) {
    if (has(inquiry) || has('still due|remaining|baaki|बाकी')) return 'salaryQuery'
    return has(payWord) && !has('deni hai|dena hai|देनी है|देना है|tareekh|तारीख|तारीख़|every month|har mahine|हर महीने') ? 'payment' : 'settings'
  }
  if (has(absence) || has(present)) return has(inquiry) || has('days|din|दिन') ? 'absenceQuery' : 'attendance'
  if (has(deliveryWord)) return has(completion) ? 'complete' : 'delivery'
  if (has('i owe|we owe|we paid|i paid|i returned|i gave|paid to|paid back to|maine wapas|मैंने वापस|हमने वापस')) return 'outgoing'
  if (has(repaymentWord)) return 'repayment'
  if (has(moneyWord)) {
    if (has(inquiry) || has('outstanding')) return 'balance'
    if (has(writeWord)) return 'credit'
    if (has('bakaya|baaki|baki|balance|बकाया|बाकी')) return 'debtMeaning'
    return 'credit'
  }
  const stock = has(stockWord)
  const listDestination = has('(?:to|on|into) (?:(?:the|my|our|a) )?list|list mein|सूची में')
  const adding = has(addToList)
  const listRequest = has(purchaseListWord) || (listDestination && adding && hasProductContext())
  const buying = has(addPurchase)
  const restocking = has(replenish)
  if (listRequest || buying || (restocking && has(inquiry))) {
    if (has(inquiry)) return 'purchaseList'
    if (stock && !listRequest && buying && has('or|ya|या|set|update|change|correct')) return 'purchaseOrStock'
    return 'purchase'
  }
  if (!has(inquiry) && ((restocking && !has('set|update|change|correct')) ||
    (adding && !has('set|update|change|correct') && hasProductContext()))) return 'purchaseOrStock'
  if (stock || has('left|remaining|bacha|bachi|बचा|बची')) {
    return has(inquiry) || has('left|remaining|bacha|bachi|बचा|बची') ? 'stockQuery' : 'stock'
  }
  if (has(completion)) return 'receive'
  return null
}

function candidates(text, list, kind) {
  const phrase = plain(text)
  return list.filter(record => {
    const name = kind === 'product' ? plain(record.name) : personName(record.name)
    if (contains(phrase, name)) return true
    if (kind === 'product') return aliases.some(group => group.includes(name) && group.some(alias => contains(phrase, alias)))
    if (nameAliases.some(group => group.includes(name.split(' ')[0]) && group.some(alias => contains(phrase, alias)))) return true
    return name.length >= 3 && contains(phrase, name.split(' ')[0])
  })
}
function addressMatch(text, candidates) {
  const phrase = plain(text)
  const exact = candidates.filter(record => contains(phrase, plain(record.address ?? '')) || contains(phrase, plain(record.phone ?? '')) ||
    contains(phrase, record.id.slice(0, 8)))
  if (exact.length) return exact
  const words = [...new Set(phrase.split(' ').filter(part => part.length >= 2))]
  const unique = words.flatMap(part => {
    const matched = candidates.filter(record => contains(plain(record.address ?? ''), part) || contains(plain(record.phone ?? ''), part))
    return matched.length === 1 ? matched : []
  })
  return [...new Map(unique.map(record => [record.id, record])).values()]
}

const customerActions = new Set(['credit','repayment','balance','delivery','complete','debtMeaning'])
const employeeActions = new Set(['attendance','settings','payment','salaryQuery','absenceQuery'])
const productActions = new Set(['purchase','stock','receive','stockQuery','purchaseOrStock'])
const amountActions = new Set(['credit','repayment','settings','payment'])
const monthNames = [
  'january jan जनवरी', 'february feb फ़रवरी फरवरी', 'march mar मार्च', 'april apr अप्रैल',
  'may मई', 'june jun जून', 'july jul जुलाई', 'august aug अगस्त', 'september sep सितम्बर सितंबर',
  'october oct अक्टूबर', 'november nov नवंबर नवम्बर', 'december dec दिसंबर दिसम्बर',
]
function shiftDate(date, days) {
  const value = new Date(date + 'T00:00:00Z')
  value.setUTCDate(value.getUTCDate() + days)
  return value.toISOString().slice(0, 10)
}
function validDate(text) {
  const date = text.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]
  if (!date) return null
  const value = new Date(date + 'T00:00:00Z')
  return Number.isFinite(+value) && value.toISOString().slice(0, 10) === date ? date : null
}
function dateFor(text, today, intent) {
  const date = validDate(text)
  if (date) return date
  if (word(text,'tomorrow|kal|कल')) return shiftDate(today, intent === 'attendance' && !word(text,'tomorrow') ? -1 : 1)
  if (word(text,'yesterday|beete kal|बीता कल')) return shiftDate(today,-1)
  return word(text,'today|aaj|आज') ? today : null
}
function monthFor(text, today) {
  const iso = text.match(/\b([1-9]\d{3})-(0[1-9]|1[012])(?:\b|$)/)
  if (iso) return iso[1] + '-' + iso[2]
  if (word(text,'last month|pichhle mahine|pichle mahine|पिछले महीने')) return shiftDate(today.slice(0,7)+'-01',-1).slice(0,7)
  if (word(text,'this month|current month|is mahine|iss mahine|इस महीने')) return today.slice(0,7)
  const current = monthNames.findIndex(month => word(text, month.split(' ').join('|')))
  if (current < 0) return null
  const year = text.match(/\b[12]\d{3}\b/)?.[0] ?? today.slice(0,4)
  return year + '-' + String(current + 1).padStart(2,'0')
}
const who = record => [record.name, record.address || record.phone, record.id.slice(0,8)].filter(Boolean).join(' · ')
const entryLabel = item => [item.date ?? item.due, item.quantity ? item.quantity / 1000 + ' ' + item.unit : item.address, item.id.slice(0,8)].filter(Boolean).join(' · ')
const version = (context, draft) => {
  if (draft.customerId) return { kind: 'customer', id: draft.customerId }
  if (draft.employeeId) return { kind: 'employee', id: draft.employeeId }
  return context
}

function fillSlots(draft, text, shop, question) {
  const facts = numberFields(text, shop.products.map(record => record.unit))
  const { intent } = draft
  if (amountActions.has(intent) && !draft.amount) {
    const amounts = facts.money.length ? facts.money : facts.loose
    if (!/(?:^|[\s₹])-\s*\d/.test(text) && amounts.length === 1 && amounts[0].value > 0) draft.amount = String(amounts[0].value)
  }
  if (['purchase','stock','delivery','purchaseOrStock'].includes(intent)) {
    if (facts.quantities.length === 1) {
      const item = facts.quantities[0]
      draft.quantity = String(item.value)
      draft.unit = item.unit
    } else if (!draft.quantity && facts.loose.length === 1 && (intent !== 'delivery' || question === 'quantity')) {
      draft.quantity = String(facts.loose[0].value)
    }
    const units = new Set(shop.products.map(record => unitKey(record.unit)))
    if (!facts.quantities.length && (question === 'unit' || (!draft.unit && question === 'quantity'))) {
      const unit = tokens(text).find(part => units.has(unitKey(part.value)))
      if (unit) draft.unit = unit.value
    }
  }
  if (intent === 'settings' && !draft.dueDay) {
    const days = facts.dueDays.length ? facts.dueDays : question === 'dueDay' ? facts.loose : []
    if (days.length === 1 && Number.isInteger(days[0].value) && days[0].value >= 1 && days[0].value <= 31) draft.dueDay = String(days[0].value)
  }
  if (intent === 'attendance') {
    const withoutNegation = text.replace(new RegExp(negatedPresence, 'gu'), '')
    const isAbsent = word(text, absence)
    const isPresent = word(withoutNegation, present)
    if (isAbsent !== isPresent) draft.status = isAbsent ? 'absent' : 'present'
    draft.date ||= dateFor(text, shop.today, intent)
  }
  if (intent === 'delivery') draft.date ||= dateFor(text, shop.today, intent)
  if (['payment','salaryQuery','absenceQuery'].includes(intent)) draft.month ||= monthFor(text, shop.today)
  return draft
}

// The semantic interpreter can suggest an intent. All fields and record IDs
// are resolved again from the submitted text and the current shop snapshot.
export function fromSemanticIntent(raw, intent, shop, context = null, evidence = {}) {
  if (!intents.includes(intent) || ['undo', 'customer'].includes(intent)) return { type: 'unrecognized', context: null }
  const text = normalize(raw)
  const nextContext = pronoun(text) ? context : null
  const draft = attach({ intent }, text, shop, nextContext, '')
  fillSlots(draft, text, shop, '')
  if (evidence.numberRoles) {
    const facts = numberFields(text, shop.products.map(record => record.unit)).ordinary
    for (const slot of ['amount', 'quantity', 'dueDay']) {
      if (draft[slot] && !facts.some((fact, index) => evidence.numberRoles[index] === slot && String(fact.value) === draft[slot])) {
        delete draft[slot]
      }
    }
  }
  if (evidence.dateKind && evidence.dateKind !== 'day') delete draft.date
  if (evidence.dateKind && evidence.dateKind !== 'month') delete draft.month
  return resolve(draft, shop, nextContext)
}

export function mentionedCandidates(raw, shop) {
  return [
    ...candidates(raw, shop.customers, 'customer').map(record => ({ kind: 'customer', record })),
    ...candidates(raw, shop.employees, 'employee').map(record => ({ kind: 'employee', record })),
    ...candidates(raw, shop.products, 'product').map(record => ({ kind: 'product', record })),
  ]
}

function resolve(draft, shop, context) {
  const { intent } = draft
  const ask = (key, options = [], info = '') => ({ type: 'question', key, options, info, draft, context: version(context, draft) })
  const answer = (key, detail = {}) => ({ type: 'answer', key, detail, context: version(context, draft) })
  const proposal = (action, data, detail = {}) => ({ type: 'proposal', action, data, detail, draft, context: version(context, draft) })
  if (intent === 'undo') return shop.voiceUndo
    ? proposal('undoVoice', { changeId: shop.voiceUndo.id }, { original: shop.voiceUndo })
    : answer('noUndo')
  if (intent === 'outgoing') return answer('outgoing')
  if (intent === 'purchaseOrStock') {
    return ask('purchaseOrStock', [{ id: 'purchase', label: 'purchase' }, { id: 'stock', label: 'stock' }])
  }
  if (intent === 'customer') {
    if (!draft.name) return ask('newName')
    return proposal('customer', { name: draft.name, address: '', phone: '' }, { subject: draft.name })
  }
  if (intent === 'purchaseList') {
    return answer('purchaseList', { items: shop.purchases.filter(item => item.status === 'pending').map(item => ({
      subject: shop.products.find(p => p.id === item.productId)?.name ?? '', quantity: String(item.quantity / 1000), unit: item.unit,
    })) })
  }
  const customer = shop.customers.find(record => record.id === draft.customerId)
  const employee = shop.employees.find(record => record.id === draft.employeeId)
  const product = shop.products.find(record => record.id === draft.productId)
  for (const [needed, found, key, group] of [
    [customerActions.has(intent), customer, 'customer', shop.customers],
    [employeeActions.has(intent), employee, 'employee', shop.employees],
    [productActions.has(intent) || intent === 'delivery', product, 'product', shop.products],
  ]) {
    if (!needed || found) continue
    const matching = group.filter(record => (draft.options?.[key] ?? []).includes(record.id))
    return ask(key, matching.map(record => ({ id: record.id, label: key === 'product' ? record.name + ' · ' + record.unit : who(record) })))
  }
  const subject = customer ? who(customer) : employee ? who(employee) : product?.name
  const subjectId = customer?.id ?? employee?.id ?? product?.id
  if (intent === 'debtMeaning') return ask('meaning', [{ id: 'credit', label: 'credit' }, { id: 'balance', label: 'balance' }])
  if (amountActions.has(intent) && !draft.amount) return ask('amount')
  if (intent === 'stockQuery') return answer('stockQuery', { subject, quantity: String(product.stock / 1000), unit: product.unit })
  if (intent === 'balance') {
    const amount = shop.ledger.filter(item => item.customerId === subjectId).reduce((sum,item) => sum + (item.type === 'credit' ? item.amount : -item.amount),0)
    return answer('balance', { subject, paise: amount })
  }
  if (intent === 'receive' || intent === 'complete') {
    const list = intent === 'receive' ? shop.purchases.filter(item => item.productId === subjectId && item.status === 'pending')
      : shop.deliveries.filter(item => item.customerId === subjectId && item.status === 'pending')
    if (!list.length) return answer(intent === 'receive' ? 'noPurchase' : 'noDelivery', { subject })
    const entry = list.find(item => item.id === draft.entryId) ?? (list.length === 1 ? list[0] : null)
    if (!entry) return ask('entry', list.map(item => ({ id: item.id, label: entryLabel(item) })))
    const detail = intent === 'receive' ? { subject, quantity: String(entry.quantity / 1000), unit: entry.unit, date: shop.today, referenceDate: entry.date }
      : { subject, date: shop.today, referenceDate: entry.due, address: entry.address }
    return proposal(intent, { id: entry.id }, detail)
  }
  if (['purchase','stock','delivery'].includes(intent)) {
    if (draft.quantity == null || (Number(draft.quantity) <= 0 && intent !== 'stock')) return ask('quantity', [], product.unit)
    if (!draft.unit || unitKey(product.unit) !== unitKey(draft.unit)) return ask('unit', [], product.unit)
    const summary = { subject, product: product.name, quantity: draft.quantity, unit: product.unit }
    if (intent === 'delivery') {
      if (!draft.date) return ask('date')
      const address = draft.address || customer.address
      if (!address || (draft.addressNeedsReview && !draft.address)) return ask('address')
      return proposal('delivery', { customerId: customer.id, address, due: draft.date,
        items: [{ name: product.name, quantity: draft.quantity, unit: product.unit }] },
        { ...summary, address, date: draft.date })
    }
    return proposal(intent, { productId: product.id, [intent === 'stock' ? 'stock' : 'quantity']: draft.quantity }, {
      ...summary, date: shop.today, previousQuantity: intent === 'stock' ? String(product.stock / 1000) : undefined,
    })
  }
  if (intent === 'attendance') {
    if (!draft.status) return ask('attendance')
    if (!draft.date || draft.date > shop.today) { draft.date = null; return ask('attendanceDate') }
    return proposal(intent, { employeeId: subjectId, date: draft.date, status: draft.status }, { subject, date: draft.date, status: draft.status })
  }
  if (intent === 'settings') {
    if (!draft.dueDay) return ask('dueDay')
    return proposal(intent, { employeeId: subjectId, salary: draft.amount, dueDay: draft.dueDay },
      { subject, amount: draft.amount, dueDay: draft.dueDay })
  }
  if (['payment','salaryQuery','absenceQuery'].includes(intent) && !draft.month) return ask('month')
  if (intent === 'absenceQuery') return answer('absenceQuery', { subject, month: draft.month,
    count: shop.attendance.filter(item => item.employeeId === subjectId && item.date.startsWith(draft.month) && item.status === 'absent').length })
  if (intent === 'salaryQuery') {
    const terms = shop.salaries.find(item => item.employeeId === subjectId && item.month === draft.month) ?? employee
    const paid = shop.payments.filter(item => item.employeeId === subjectId && item.month === draft.month).reduce((sum,item) => sum + item.amount,0)
    return answer('salaryQuery', { subject, month: draft.month, paise: terms.salary - paid })
  }
  if (intent === 'payment') return proposal(intent, { employeeId: subjectId, month: draft.month, amount: draft.amount },
    { subject, month: draft.month, amount: draft.amount, date: shop.today })
  return proposal(intent, { customerId: subjectId, amount: draft.amount }, { subject, amount: draft.amount, date: shop.today })
}

function attach(draft, text, shop, context, question, selection) {
  const next = { ...draft, options: { ...draft.options } }
  for (const [kind, needed, list] of [
    ['customer',customerActions.has(next.intent),shop.customers],
    ['employee',employeeActions.has(next.intent),shop.employees],
    ['product',productActions.has(next.intent) || next.intent === 'delivery',shop.products],
  ]) {
    if (!needed || next[kind+'Id']) continue
    const prior = list.filter(record => (next.options[kind] ?? []).includes(record.id))
    let matches = candidates(text,list,kind)
    if (selection && question === kind) matches = list.filter(record => record.id === selection)
    if (!matches.length && prior.length && question === kind) {
      const number = numberFields(text).ordinary
      const bareOrdinal = tokens(text).length === 1 && number.length === 1
      matches = bareOrdinal && prior[number[0].value - 1] ? [prior[number[0].value - 1]] : addressMatch(text,prior)
    }
    if (!matches.length && ['customer','employee'].includes(kind) && pronoun(text) && context?.kind === kind) {
      matches = list.filter(record => record.id === context.id)
    }
    if (kind === 'customer' && matches.length > 1) {
      const filtered = addressMatch(text,matches)
      if (filtered.length) matches = filtered
    }
    if (matches.length === 1) next[kind+'Id'] = matches[0].id
    else if (matches.length > 1) next.options[kind] = matches.map(record => record.id)
  }
  return next
}
function newName(raw) {
  return raw.replace(/^(?:please\s+)?(?:add (?:a )?(?:new )?customer|new customer|naya customer|naya grahak|नया ग्राहक|ग्राहक जोड़ो)\s*/iu,'')
    .replace(/[।.!?]+$/u,'').trim().slice(0,120)
}

export function isConfirm(raw) {
  return /^(?:yes|yep|confirm|haan|han|ha|हाँ|हां|जी हाँ|जी हां|ठीक है|theek hai)[.!। ]*$/iu.test(raw.trim())
}
export function isCancel(raw) {
  return /^(?:cancel(?: it)?|stop|rehne do|rahne do|रद्द(?: करो| करें)?|रहने दो|छोड़ो|chhodo)[.!। ]*$/iu.test(raw.trim())
}
const correctionWord = 'actually|instead|no|nahi|nahin|nhi|नहीं|नही|rather|sorry|सुधार'

export function correction(raw) {
  const normalized = normalize(raw)
  if (!word(normalized, correctionWord)) return null
  if (/(?:^|[\s₹])-\s*\d/.test(normalized)) return null
  const facts = numberFields(normalized)
  const last = facts.ordinary.at(-1)
  const parts = tokens(normalized)
  const spans = numbers(parts)
  if (parts.some(({ value }, index) => !spans.some(span => index >= span.start && index < span.end) &&
    !facts.quantities.some(quantity => index === quantity.end) &&
    !word(value, correctionWord + '|please|make|it|just|only|i|meant|₹|rupee|rupees|rupaye|रुपये|रुपए'))) return null
  return last ? { value: String(last.value), unit: facts.quantities.find(item => item.start === last.start)?.unit, raw: normalized } : null
}

export function createReviewGate() {
  let current = null
  function cancel() {
    current?.abort()
    current = null
  }
  return {
    start() { cancel(); current = new AbortController(); return current },
    cancel,
    accepts(attempt) { return current === attempt && !attempt.signal.aborted },
    finish(attempt) { if (current === attempt) current = null },
  }
}

export function interpret(raw, shop, previous = null, context = null, selection = null) {
  const text = normalize(raw)
  const units = shop.products.map(record => record.unit)
  const classifyCommand = phrase => classify(phrase, () => numberFields(phrase, units).quantities.length > 0 ||
    candidates(phrase, shop.products, 'product').length > 0)
  const intent = classifyCommand(text)
  const mutating = new Set(['purchase','stock','purchaseOrStock','receive','credit','repayment','delivery','complete','attendance','settings','payment','customer','undo'])
  const clauses = text.split(/\s+(?:and then|then|aur|और|फिर|and)\s+|[,;।\n]+/).map(classifyCommand).filter(value => mutating.has(value))
  if (clauses.length > 1 && !selection) return { type: 'answer', key: 'oneAtATime', detail: {}, context: null }
  if (previous?.type === 'proposal' && !intent && word(text, correctionWord)) {
    const corrected = correction(raw)
    const unclear = { type: 'answer', key: 'correctionUnclear', detail: {}, context: null }
    if (!corrected) return unclear
    const draft = { ...previous.draft }
    if (['purchase','stock','delivery'].includes(draft.intent)) {
      draft.quantity = corrected.value
      if (corrected.unit) draft.unit = corrected.unit
    } else if (amountActions.has(draft.intent) && !corrected.unit && Number(corrected.value) > 0) draft.amount = corrected.value
    else return unclear
    return resolve(draft, shop, context)
  }
  // An explicit new instruction replaces a draft. Short slot replies keep it.
  const purchaseChoice = previous?.type === 'question' && previous.key === 'purchaseOrStock'
  const choice = purchaseChoice && (selection ?? (
    /^(?:the )?(?:purchase(?: list)?|shopping list|buy|order|खरीद(?:ारी)?|सूची)[.!।]?$/.test(text.trim()) ? 'purchase'
      : /^(?:set |update )?(?:stock|inventory|स्टॉक)[.!।]?$/.test(text.trim()) ? 'stock' : null))
  const shortReply = text.trim().replace(/[.!?।]+$/u, '')
  const attendanceReply = previous?.key === 'attendance' && new RegExp('^(?:' + absence + '|' + present + ')$', 'u').test(shortReply)
  const meaning = previous?.key === 'meaning' && (selection ?? (
    /^(?:total|balance|total balance|बाकी|बकाया|कुल)$/.test(shortReply) ? 'balance'
      : /^(?:new|add|credit|new credit|नया|जोड़ो|नया उधार)$/.test(shortReply) ? 'credit' : null))
  const continueDraft = previous?.type === 'question' && (selection || choice || !intent || attendanceReply || meaning)
  let draft = continueDraft ? { ...previous.draft } : { intent }
  if (!draft.intent) return { type: 'unrecognized', context: null }
  const question = continueDraft ? previous.key : ''
  if (!continueDraft && !pronoun(text)) context = null
  if (continueDraft && (choice === 'purchase' || choice === 'stock')) draft.intent = choice
  if (question === 'meaning') {
    if (meaning) draft.intent = meaning
  }
  if (question === 'entry' && selection) draft.entryId = selection
  if (question === 'entry' && !selection) {
    const choices = previous.options
    const number = numberFields(text).ordinary
    const match = choices.filter(item => text.trim() && normalize(item.label).includes(text.trim()))
    if (match.length === 1) draft.entryId = match[0].id
    else if (tokens(text).length === 1 && number.length === 1) draft.entryId = choices[number[0].value - 1]?.id
  }
  if (question === 'address' && raw.trim()) draft.address = raw.trim().slice(0,300)
  if (!continueDraft && draft.intent === 'delivery') {
    const address = raw.match(/(?:address|pata|पता)\s*[:：]\s*(.+)$/iu)?.[1]?.trim()
    if (address) draft.address = address.slice(0,300)
    else if (word(text,'gali|galli|lane|street|road|गली|मार्ग')) draft.addressNeedsReview = true
  }
  if (draft.intent === 'customer' && !draft.name) draft.name = newName(raw)
  draft = attach(draft, text, shop, context, question, selection)
  // Identity and address replies must never be interpreted as money or quantities.
  if (!selection && !['customer','employee','product','entry','address','meaning','newName'].includes(question)) fillSlots(draft, text, shop, question)
  if (draft.intent === 'debtMeaning' && !draft.amount) {
    const facts = numberFields(text)
    if (facts.money.length === 1) draft.amount = String(facts.money[0].value)
  }
  return resolve(draft, shop, context)
}


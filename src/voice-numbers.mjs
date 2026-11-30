const words = new Map()
const groups = [
  'zero shunya शून्य', 'one ek एक', 'two do दो', 'three teen tin तीन', 'four char chaar चार',
  'five paanch panch पांच पाँच', 'six chhe chhah छह छः', 'seven saat sat सात',
  'eight aath ath आठ', 'nine nau nao नौ', 'ten das दस', 'eleven gyarah ग्यारह',
  'twelve barah बारह', 'thirteen terah तेरह', 'fourteen chaudah चौदह', 'fifteen pandrah पंद्रह',
  'sixteen solah सोलह', 'seventeen satrah सत्रह', 'eighteen atharah अठारह', 'nineteen unnis उन्नीस',
]
groups.forEach((group, index) => group.split(' ').forEach(word => words.set(word, index)))
for (const [value, aliases] of [
  [20, 'twenty bees bis बीस'], [25, 'pachis pachchis पच्चीस'], [30, 'thirty tees तीस'],
  [35, 'paintis पैंतीस'], [40, 'forty chalis चालिस चालीस'], [45, 'paintalis पैंतालीस'],
  [50, 'fifty pachas pachaas पचास'], [55, 'pachpan पचपन'], [60, 'sixty saath साठ'],
  [70, 'seventy sattar सत्तर'], [80, 'eighty assi अस्सी'], [90, 'ninety nabbe नब्बे'],
  [1.5, 'dedh derh डेढ़ डेढ़'], [2.5, 'dhai dhaai ढाई ढ़ाई'], [0.5, 'half aadha adha आधा आधी'],
  [2, 'second दूसरी दूसरा'], [5, 'fifth पांचवीं पाँचवीं'], [1, 'first पहली पहला'],
]) for (const alias of aliases.split(' ')) words.set(alias.normalize('NFC'), value)

const scales = new Map([['hundred',100],['sau',100],['सौ',100],['thousand',1000],['hazar',1000],
  ['hazaar',1000],['हजार',1000],['हज़ार',1000],['lakh',100000],['लाख',100000]])

export function digits(text) {
  return text.replace(/[०-९]/g, char => String(char.charCodeAt(0) - 2406))
    .replace(/[٠-٩]/g, char => String(char.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, char => String(char.charCodeAt(0) - 1776))
}
export function normalize(text) {
  return digits(text.normalize('NFC')).toLowerCase().replace(/[’']/g, "'")
    .replace(/(\d),(?=\d{2,3}(?:\D|$))/g, '$1')
    .replace(/([\p{L}\p{M}])[-–—]([\p{L}\p{M}])/gu, '$1 $2')
    .replace(/(\d)[-–—](?=\p{L})/gu, '$1 ')
}
export function tokens(text) {
  return Array.from(normalize(text).matchAll(/\d{4}-\d{2}(?:-\d{2})?|\d+(?:\.\d+)?|₹|[\p{L}\p{M}]+(?:'[\p{L}\p{M}]+)?/gu),
    match => ({ value: match[0], index: match.index }))
}
export function numbers(parts) {
  const list = []
  for (let i = 0; i < parts.length; i++) {
    const start = i
    const first = parts[i].value
    if (/^\d+(?:\.\d+)?$/.test(first)) {
      list.push({ start, end: i + 1, value: Number(first) })
      continue
    }
    if (!words.has(first) && !scales.has(first)) continue
    let big = 0
    let small = 0
    let consumed = false
    let previous = ''
    let previousScale = Infinity
    for (; i < parts.length; i++) {
      const word = parts[i].value
      if (scales.has(word)) {
        const scale = scales.get(word)
        if (scale >= previousScale) break
        if (scale === 100) small = (small || 1) * scale
        else { big += (small || 1) * scale; small = 0 }
        previousScale = scale
      } else if (words.has(word)) {
        if (word === 'do' && consumed && previous !== 'and') break
        if (previous && words.has(previous) && !(words.get(previous) >= 20 && words.get(previous) % 10 === 0 && words.get(word) < 10)) break
        small += words.get(word)
      } else if (!(word === 'and' && consumed && scales.has(previous) && words.has(parts[i + 1]?.value))) break
      previous = word
      consumed = true
    }
    list.push({ start, end: i, value: big + small })
    i--
  }
  return list
}

export const unitAliases = {
  kg: 'kg|kgs|kilo|kilos|kilogram|kilograms|किलो|किलोग्राम',
  g: 'g|gram|grams|gramme|ग्राम',
  L: 'l|ltr|liter|liters|litre|litres|लीटर',
  ml: 'ml|milliliter|milliliters|मिलीलीटर',
  packet: 'packet|packets|pack|packs|पैकेट',
  piece: 'piece|pieces|pc|pcs|पीस|नग',
}
export function unitKey(unit) {
  const value = normalize(unit).trim()
  return Object.entries(unitAliases).find(([, aliases]) => aliases.split('|').includes(value))?.[0] ?? value
}
const currency = new Set(['₹','rs','rupee','rupees','rupaye','rupay','rupayein','rupya','रुपये','रुपए','रुपया','रु'])
const street = new Set(['gali','galli','lane','road','street','गली','मार्ग','मकान','house','plot','flat','sector','सेक्टर'])
const imperative = new Set(['kar','karo','likh','laga','bata','de','bhej','rakh','add','daal','dal','कर','लिख','लगा','बता','दे','भेज','जोड़','डाल'])
export function numberFields(text, units = []) {
  const parts = tokens(text)
  const ordinary = numbers(parts).filter(n => {
    const before = parts[n.start - 1]?.value
    const after = parts.slice(n.end, n.end + 3).map(part => part.value)
    const streetSuffix = !currency.has(before) && !currency.has(after[0]) &&
      after.some(part => ['lane','road','street','मार्ग'].includes(part))
    return !street.has(before) && !streetSuffix && !(['do','दो'].includes(parts[n.start].value) && imperative.has(before))
  })
  const acceptedUnits = new Set([...Object.keys(unitAliases), ...units].map(unitKey))
  const money = ordinary.filter(n => currency.has(parts[n.start - 1]?.value) || currency.has(parts[n.end]?.value))
  const quantities = ordinary.filter(n => acceptedUnits.has(unitKey(parts[n.end]?.value ?? '')))
    .map(n => ({ ...n, unit: parts[n.end].value }))
  const dueDays = ordinary.filter(n => ['tareekh','tarikh','तारीख','तारीख़','date','दिन'].includes(parts[n.end]?.value) ||
    parts[n.start - 1]?.value === 'day' || (parts[n.start - 1]?.value === 'the' && parts[n.start - 2]?.value === 'on'))
  const loose = ordinary.filter(n => ![...money, ...quantities, ...dueDays].some(item => item.start === n.start))
  return { ordinary, money, quantities, dueDays, loose }
}


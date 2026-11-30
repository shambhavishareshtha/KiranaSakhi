import { recordsCopy } from './records-copy'
import type { Language } from './translations'
import type { VoiceDetails, VoiceStep } from './voice.mjs'

export const voiceCopy = {
  en: {
    heading: 'Manage your shop by voice',
    field: 'Shop command or answer', focus: 'Speak with Wispr Flow', review: 'Review', confirm: 'Confirm', cancel: 'Cancel',
    instructions: 'Click this box, activate Wispr using your configured shortcut or device control, speak, then press Review.',
    firstUse: 'Set up Wispr Flow',
    setup: ['Install and open Wispr Flow on your device.', 'Tap the highlighted box. Use your configured desktop shortcut or the Wispr dictation control on your phone.', 'Speak, check the inserted text, then press Review. Confirm any proposed change you want to save.'],
    wisprSite: 'Official Wispr Flow website',
    semanticOptIn: 'Use Gemini when a submitted command needs more interpretation',
    clarification: 'Clarification', proposal: 'Proposed action', result: 'Result', examplesLabel: 'Example commands',
    examples: ['How much rice is left?', 'Record ₹350 credit for Sharma.', 'Mark Meena present today.'],
    transcript: 'Submitted text', ready: 'Ready for a shop command.', reviewing: 'Reviewing your command…', saving: 'Saving the confirmed change…',
    success: 'Saved.', reversed: 'Reversal saved.', cancelled: 'Draft cancelled.', safeRetry: 'Check the save status above. If the result is uncertain, retry the same request there.',
    unavailable: 'Connect to the shop server to review a command.', explainConfirm: 'Confirm this change, say a correction, or cancel.',
    stop: 'Stop speech', replay: 'Read reply again', voice: 'Reply voice',
    noVoice: 'A Hindi or Indian English device voice is unavailable for this interface. The reply stays visible.',
    speechError: 'Playback did not start. Try Read reply again or read the reply on screen.',
    questions: {
      customer: 'Which customer? Give a name or choose a matching record. To create one, start a new “Add customer” command.',
      employee: 'Which employee? Give the saved name.',
      product: 'Which product? Give its saved name.',
      purchaseOrStock: 'Add it to the purchase list or set the recorded stock?',
      entry: 'Which pending entry? Choose one or say its number.',
      meaning: 'Does this add new credit, or describe the total already owed?', amount: 'How many rupees?',
      quantity: 'How much? Include the quantity and unit.', unit: 'Which unit? This product uses',
      date: 'Which date? Say today, tomorrow, or enter YYYY-MM-DD.', attendanceDate: 'Which attendance date? Say today or a past date.',
      month: 'Which salary or attendance month? Say this month or enter YYYY-MM.',
      address: 'What is the delivery address?', dueDay: 'Which day of the month is salary due?',
      attendance: 'Was the employee present or absent?', newName: 'What is the new customer’s name?',
    },
    answers: {
      semanticNotConfigured: 'This instruction needs more detail. The Gemini key is not configured. Try a clearer command or use the manual form.',
      semanticDisabled: 'Gemini is off for this workspace session. Enable it and review again, or try a clearer command.',
      semanticTooLong: 'This instruction exceeds the Gemini input limit. Try a shorter command.',
      semanticUnavailable: 'Gemini is unavailable. Try a simpler command or use the manual form.',
      semanticLimited: 'Gemini’s request limit has been reached. Local commands and manual forms are available.',
      outgoing: 'Was this money the shop received? To record a repayment, say who repaid the shop and how much.',
      noUndo: 'There are no confirmed voice entries to undo on this browser.',
      noPurchase: 'No pending purchase requirement', noDelivery: 'No pending delivery', emptyPurchases: 'The purchase list has no pending requirements.',
      oneAtATime: 'Please give one update at a time.', startAgain: 'That names a different record. Please submit the full instruction again.',
      correctionUnclear: 'What should change? Give the full command again.',
      unrecognized: 'I couldn’t match that command. Try a single update with a product or person’s name.',
    },
    buy: 'Add to purchase list', receive: 'Receive purchase and increase stock', setStock: 'Set stock',
    undo: 'Reverse last voice entry', salary: 'Salary remaining', absence: 'Absences',
    newCredit: 'New credit', existingBalance: 'Total already owed', current: 'Current', originalDate: 'Original date',
  },
  hi: {
    heading: 'बोलकर काम करें',
    field: 'दुकान का निर्देश या जवाब', focus: 'Wispr Flow से बोलें', review: 'समझो', confirm: 'पुष्टि करें', cancel: 'रद्द करें',
    instructions: 'इस बॉक्स पर क्लिक करें, अपने शॉर्टकट या डिवाइस के बटन से Wispr चालू करें, बोलें, फिर समझो दबाएँ।',
    firstUse: 'Wispr Flow सेट करें',
    setup: ['अपने डिवाइस पर Wispr Flow इंस्टॉल करके खोलें।', 'दिख रहे बॉक्स पर टैप करें। कंप्यूटर पर अपना शॉर्टकट या फ़ोन पर Wispr का बोलने वाला बटन इस्तेमाल करें।', 'बोलें, लिखा हुआ निर्देश देखें और समझो दबाएँ। बदलाव सहेजने से पहले पुष्टि करें।'],
    wisprSite: 'Wispr Flow की आधिकारिक वेबसाइट',
    semanticOptIn: 'मुश्किल निर्देश समझने के लिए Gemini इस्तेमाल करें',
    clarification: 'स्पष्टीकरण', proposal: 'सुझाया गया बदलाव', result: 'नतीजा', examplesLabel: 'निर्देशों के उदाहरण',
    examples: ['कितना चावल बचा है?', 'शर्मा जी के नाम ₹३५० उधार लिखो।', 'मीना आज हाज़िर है।'],
    transcript: 'भेजा गया संदेश', ready: 'दुकान का निर्देश दें।', reviewing: 'आपका निर्देश समझ रहे हैं…', saving: 'पुष्टि किया गया बदलाव सहेज रहे हैं…',
    success: 'सहेज दिया गया।', reversed: 'उलटी प्रविष्टि सहेज दी गई।', cancelled: 'बदलाव का मसौदा रद्द कर दिया गया।', safeRetry: 'ऊपर सहेजने की स्थिति देखें। नतीजा पता न चले तो वहीं वही अनुरोध फिर भेजें।',
    unavailable: 'निर्देश समझने के लिए दुकान के सर्वर से जुड़ें।', explainConfirm: 'बदलाव की पुष्टि करें, सुधार बोलें या रद्द करें।',
    stop: 'आवाज़ रोकें', replay: 'जवाब फिर सुनें', voice: 'जवाब की आवाज़',
    noVoice: 'इस भाषा के लिए डिवाइस पर हिन्दी या भारतीय अंग्रेज़ी की आवाज़ उपलब्ध नहीं है। जवाब स्क्रीन पर पढ़ सकते हैं।',
    speechError: 'आवाज़ शुरू नहीं हुई। जवाब फिर सुनें दबाएँ या उसे स्क्रीन पर पढ़ें।',
    questions: {
      customer: 'कौन से ग्राहक? नाम बताएँ या सूची से चुनें। नया ग्राहक जोड़ने के लिए अलग से “नया ग्राहक” बोलें।',
      employee: 'कौन से कर्मचारी? दर्ज नाम बताएँ।',
      product: 'कौन सा सामान? दर्ज नाम बताएँ।',
      purchaseOrStock: 'इसे खरीद की सूची में जोड़ें या दर्ज स्टॉक तय करें?',
      entry: 'कौन सी बाकी प्रविष्टि? सूची से चुनें या उसका क्रमांक बोलें।',
      meaning: 'क्या यह नया उधार है या पहले से बाकी कुल रकम?', amount: 'कितने रुपये?',
      quantity: 'कितनी मात्रा और कौन सी इकाई?', unit: 'कौन सी इकाई? इस सामान की इकाई है',
      date: 'किस तारीख़ को? आज या कल कहें, या YYYY-MM-DD लिखें।', attendanceDate: 'हाज़िरी किस तारीख़ की है? आज या बीती तारीख़ बताएँ।',
      month: 'किस महीने का हिसाब? इस महीने कहें या YYYY-MM लिखें।',
      address: 'डिलीवरी का पता क्या है?', dueDay: 'हर महीने किस तारीख़ को तनख़्वाह देनी है?',
      attendance: 'कर्मचारी हाज़िर थे या ग़ैरहाज़िर?', newName: 'नए ग्राहक का नाम क्या है?',
    },
    answers: {
      semanticNotConfigured: 'निर्देश में और जानकारी चाहिए। Gemini की कुंजी सेट नहीं है। थोड़ा स्पष्ट निर्देश दें या फ़ॉर्म इस्तेमाल करें।',
      semanticDisabled: 'इस सत्र में Gemini बंद है। उसे चालू करके फिर समझो दबाएँ, या थोड़ा स्पष्ट निर्देश दें।',
      semanticTooLong: 'यह निर्देश Gemini की सीमा से लंबा है। छोटा निर्देश दें।',
      semanticUnavailable: 'Gemini अभी उपलब्ध नहीं है। आसान निर्देश दें या फ़ॉर्म इस्तेमाल करें।',
      semanticLimited: 'Gemini की अनुरोध सीमा पूरी हो गई है। सामान्य निर्देश और फ़ॉर्म अभी काम करते हैं।',
      outgoing: 'क्या दुकान को ये पैसे मिले? अगर हाँ, तो बताएँ किस ग्राहक ने कितने रुपये लौटाए।',
      noUndo: 'इस ब्राउज़र में वापस लेने के लिए कोई पुष्ट बोलकर दर्ज की गई प्रविष्टि नहीं है।',
      noPurchase: 'कोई खरीद बाकी नहीं है', noDelivery: 'कोई डिलीवरी बाकी नहीं है', emptyPurchases: 'खरीद की सूची में कुछ बाकी नहीं है।',
      oneAtATime: 'एक बार में एक बदलाव बताएँ।', startAgain: 'यह किसी दूसरे रिकॉर्ड का नाम है। कृपया पूरा निर्देश फिर से दें।',
      correctionUnclear: 'क्या बदलना है? पूरा निर्देश फिर से दें।',
      unrecognized: 'यह निर्देश समझ नहीं आया। सामान या व्यक्ति के नाम के साथ एक बदलाव बताएँ।',
    },
    buy: 'खरीद की सूची में जोड़ें', receive: 'माल मिलने पर स्टॉक बढ़ाएँ', setStock: 'स्टॉक तय करें',
    undo: 'बोलकर दर्ज पिछली प्रविष्टि उलटें', salary: 'बाकी तनख़्वाह', absence: 'ग़ैरहाज़िरी',
    newCredit: 'नया उधार', existingBalance: 'पहले से बाकी कुल रकम', current: 'मौजूदा', originalDate: 'मूल तारीख़',
  },
}

export type Notice = 'ready' | 'reviewing' | 'saving' | 'success' | 'reversed' | 'cancelled' | 'safeRetry' | 'unavailable'
type Copy = typeof voiceCopy.en
function paise(value: number, language: Language) {
  return Intl.NumberFormat(language === 'hi' ? 'hi-IN' : 'en-IN', {
    style: 'currency', currency: 'INR', minimumFractionDigits: value % 100 === 0 ? 0 : 2,
  }).format(value / 100)
}
function actionLabel(action: string, t: Copy, language: Language) {
  const r = recordsCopy[language]
  const actions: Record<string, string> = {
    purchase: t.buy, receive: t.receive, stock: t.setStock, credit: r.credit, repayment: r.repayment,
    delivery: r.addDelivery, complete: r.complete, attendance: r.saveAttendance,
    settings: r.saveSettings, payment: r.payment, customer: r.addCustomer, undoVoice: t.undo,
  }
  return actions[action]
}
function details(d: VoiceDetails, t: Copy, language: Language) {
  const r = recordsCopy[language]
  return [
    d.subject, d.product !== d.subject ? d.product : undefined,
    d.quantity != null && [d.quantity, d.unit].filter(Boolean).join(' '),
    d.previousQuantity != null && `${t.current} ${d.previousQuantity} ${d.unit ?? ''}`,
    d.amount != null && '₹' + d.amount, d.status === 'present' || d.status === 'absent' ? r[d.status] : undefined,
    d.month, d.dueDay != null && `${r.dueLabel} ${d.dueDay}`, d.date,
    d.referenceDate && `${t.originalDate} ${d.referenceDate}`, d.address,
  ].filter(Boolean).join(' · ')
}

export function voiceCaption(step: VoiceStep, language: Language) {
  const t = voiceCopy[language]
  const r = recordsCopy[language]
  if (step.type === 'unrecognized') return t.answers.unrecognized
  if (step.type === 'question') return [t.questions[step.key as keyof Copy['questions']], step.info].filter(Boolean).join(' ')
  const d = step.detail
  if (step.type === 'proposal') {
    const original = d.original
    const summary = original ? [actionLabel(original.action, t, language), details(original, t, language)].filter(Boolean).join(' · ')
      : details(d, t, language)
    return [actionLabel(step.action, t, language), summary, t.explainConfirm].filter(Boolean).join('. ')
  }
  if (step.key === 'stockQuery') return details(d,t,language)
  if (step.key === 'balance' || step.key === 'salaryQuery') return [d.subject, d.month,
    step.key === 'balance' ? r.balance : t.salary, paise(d.paise ?? 0,language)].filter(Boolean).join(' · ')
  if (step.key === 'absenceQuery') return [d.subject,d.month,t.absence,d.count].join(' · ')
  if (step.key === 'purchaseList') return d.items?.length ? [r.purchases, ...d.items.map(item => details(item,t,language))].join('. ') : t.answers.emptyPurchases
  return [t.answers[step.key as keyof Copy['answers']], d.subject].filter(Boolean).join(' · ')
}


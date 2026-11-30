export type Language = 'en' | 'hi'
export type Section = 'overview' | 'products' | 'customers' | 'employees'

export const sections: Section[] = ['overview', 'products', 'customers', 'employees']

export const copy = {
  en: {
    workspace: 'Shop workspace',
    navigation: 'Workspace navigation',
    main: 'Skip to main content',
    language: 'Language',
    replay: 'Replay introduction',
    overview: 'Overview',
    products: 'Products',
    customers: 'Customers',
    employees: 'Employees',
    welcome: 'Welcome to your shop',
    overviewDetail: 'Keep stock, customer accounts and staff in one place.',
    chooseSection: 'Shop sections',
    features: {
      products: { detail: 'Track stock levels and what you need to buy.', empty: 'No products yet', next: 'Product records and purchase requirements will be available in Phase 2.' },
      customers: { detail: 'Manage udhaar, repayments and deliveries.', empty: 'No customers yet', next: 'Customer accounts and delivery records will be available in Phase 2.' },
      employees: { detail: 'Keep track of attendance and salaries.', empty: 'No employees yet', next: 'Employee records, attendance and salaries will be available in Phase 2.' },
    },
    voice: 'Voice commands',
    voiceStatus: 'Coming in Phase 3',
    voiceDetail: 'You’ll be able to speak in your own words and review each update before it’s recorded.',
    voiceExample: 'Note ₹350 in udhaar for Sharma ji.',
    voiceFoot: 'Voice commands will require a connection.',
    offline: 'You’re offline. You can browse the workspace. Voice and record updates will require a connection.',
    install: 'Install Kirana Sakhi',
    installHelp: 'Open your browser’s menu and look for Install or Add to Home Screen.',
    installIOS: 'In Safari, open Share, choose Add to Home Screen and turn on Open as Web App if shown.',
  },
  hi: {
    workspace: 'दुकान का कामकाज',
    navigation: 'कामकाज के हिस्से',
    main: 'मुख्य सामग्री पर जाएँ',
    language: 'भाषा',
    replay: 'परिचय दोबारा देखें',
    overview: 'एक नज़र में',
    products: 'सामान',
    customers: 'ग्राहक',
    employees: 'कर्मचारी',
    welcome: 'अपनी दुकान में आपका स्वागत है',
    overviewDetail: 'स्टॉक, ग्राहकों का हिसाब और कर्मचारियों की जानकारी एक जगह रखें।',
    chooseSection: 'दुकान के हिस्से',
    features: {
      products: { detail: 'देखें कितना सामान बचा है और क्या मँगाना है।', empty: 'अभी कोई सामान दर्ज नहीं है', next: 'सामान और खरीदारी की सूची दूसरे चरण में उपलब्ध होंगी।' },
      customers: { detail: 'उधार, चुकाए गए पैसे और डिलीवरी का हिसाब रखें।', empty: 'अभी कोई ग्राहक दर्ज नहीं है', next: 'ग्राहकों का हिसाब और डिलीवरी की जानकारी दूसरे चरण में उपलब्ध होगी।' },
      employees: { detail: 'हाज़िरी और तनख़्वाह का हिसाब रखें।', empty: 'अभी कोई कर्मचारी दर्ज नहीं है', next: 'कर्मचारियों की जानकारी, हाज़िरी और तनख़्वाह दूसरे चरण में उपलब्ध होंगी।' },
    },
    voice: 'बोलकर काम करें',
    voiceStatus: 'तीसरे चरण में उपलब्ध',
    voiceDetail: 'आप अपने शब्दों में बोल सकेंगे और दर्ज करने से पहले हर बदलाव देख सकेंगे।',
    voiceExample: 'शर्मा जी के नाम ₹350 उधार लिख दो।',
    voiceFoot: 'बोलकर काम करने के लिए इंटरनेट चाहिए होगा।',
    offline: 'आप ऑफ़लाइन हैं। आप कामकाज के हिस्से देख सकते हैं। बोलकर काम करने और हिसाब बदलने के लिए इंटरनेट चाहिए होगा।',
    install: 'Kirana Sakhi इंस्टॉल करें',
    installHelp: 'ब्राउज़र का मेनू खोलें और इंस्टॉल या होम स्क्रीन पर जोड़ने का विकल्प देखें।',
    installIOS: 'Safari में शेयर मेनू खोलें और होम स्क्रीन पर जोड़ने का विकल्प चुनें। अगर वेब ऐप के रूप में खोलने का विकल्प दिखे, तो उसे चालू करें।',
  },
}


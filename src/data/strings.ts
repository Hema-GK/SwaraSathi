export type LanguageCode =
  | 'en-IN'
  | 'hi-IN'
  | 'kn-IN'
  | 'ta-IN'
  | 'te-IN'
  | 'bn-IN'
  | 'mr-IN';

export interface LanguageOption {
  code: LanguageCode;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en-IN', name: 'English (India)', nativeName: 'English' },
  { code: 'hi-IN', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'kn-IN', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ta-IN', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te-IN', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'bn-IN', name: 'Bengali', nativeName: 'বাংলা' },
  { code: 'mr-IN', name: 'Marathi', nativeName: 'मराठी' },
];

export const GREETING_EXACT =
  'Welcome to SwaraSaathi! I am your personal voice assistant. Please tell me your name, and which language you want me to speak with you: English, Hindi, Kannada, Tamil, Telugu, Bengali, or Marathi?';

export interface LocalizedStrings {
  pleaseRepeat: string;
  listeningPaused: string;
  resumingListening: string;
  networkError: string;
  networkFailed: string;
  micDenied: string;
  listeningExplainer: string;
  fileTooBig: string;
  unreadableFile: string;
  uploadFormInstruction: string;
  uploadDocInstruction: string;
  silenceTypedHint: string;
  otpInstruction: string;
  otpInvalid: string;
  otpVerified: string;
  invalidPhone: string;
  invalidEmail: string;
  invalidDob: string;
  invalidLast4: string;
  invalidNumber: string;
  invalidRequired: string;
  formSubmitted: string;
  scannedFormSubmitted: string;
  orderPlaced: string;
  cartEmpty: string;
  askConfirmForm: string;
  askConfirmOrder: string;
  cancelled: string;
  sensitiveFieldSkip: string;
  bookingComingSoon: string;
  statusListening: string;
  statusThinking: string;
  statusSpeaking: string;
  statusPaused: string;
  statusIdle: string;
  helpIntro: string;
  helpVoice: string;
  helpForm: string;
  helpShopping: string;
  helpExit: string;
  pensionFieldLabels: {
    fullName: string;
    phone: string;
    email: string;
    dob: string;
    aadhaarLast4: string;
    bankAccountLast4: string;
    address: string;
  };
  languageConfirmed: string;
  formTitlePension: string;
  formOpenedAskReady: (formTitle: string, total: number, fieldNamesList: string) => string;
  scannedFormOpenedAskReady: (
    formTitle: string,
    purpose: string,
    total: number,
    hasSensitive: boolean
  ) => string;
  formStartStep: (step: number, total: number, fieldLabel: string) => string;
  formNotReadyYet: string;
  formIntroPrefix: string;
  formStepAsk: (step: number, total: number, fieldLabel: string) => string;
  formSavedNext: (fieldLabel: string, value: string, step: number, total: number, nextLabel: string) => string;
  formReviewSummary: (itemsSummary: string) => string;
  formEmptyVal: string;
  referenceAnnounce: (ref: string) => string;
  deliveryLabel: string;
  searchNoResults: (query: string) => string;
  searchFoundOptions: (count: number, itemsText: string) => string;
  addedToCartMsg: (qty: number, itemLabel: string, totalText: string) => string;
  removedFromCartEmpty: (itemLabel: string) => string;
  removedFromCartTotal: (itemLabel: string, totalText: string) => string;
  compareSameUnit: (
    firstLabel: string,
    firstPerUnit: string,
    secondLabel: string,
    secondPerUnit: string,
    unitLabel: string,
    cheaperLabel: string
  ) => string;
  compareDiffUnit: (
    firstLabel: string,
    firstPrice: string,
    secondLabel: string,
    secondPrice: string
  ) => string;
  cartSummaryMsg: (itemsText: string, totalText: string) => string;
  orderConfirmPrompt: (itemsText: string, totalText: string) => string;
  orderConfirmedMsg: (orderId: string, totalText: string) => string;
  docAmountsPrefix: string;
  docDeadlinesPrefix: string;
  docScannedIntro: (
    docType: string,
    summary: string,
    amountsPart: string,
    deadlinesPart: string
  ) => string;
  tabFormAnnounce: string;
  tabShoppingAnnounce: string;
  tabDocumentAnnounce: string;
  tabHomeAnnounce: string;
  askNameFirst: string;
  welcomeBackNamed: (name: string, askLanguageToo?: boolean) => string;
  formReadAloud: (formTitle: string, fieldsSummary: string, remainingCount: number) => string;
  noDocumentLoaded: string;
}

export const STRINGS: Record<LanguageCode, LocalizedStrings> = {
  'en-IN': {
    pleaseRepeat: "Sorry, I didn't catch that, please say it again.",
    listeningPaused: 'Listening paused. Say resume when ready.',
    resumingListening: 'Resuming listening. How can I help you?',
    networkError: 'Connection problem, I will try again.',
    networkFailed: 'Still having trouble connecting. You can type your message below.',
    micDenied: 'Microphone permission was denied. Please allow microphone access and press Retry.',
    listeningExplainer: 'Microphone is on. I will keep listening automatically after I speak, so you do not need to press any buttons.',
    fileTooBig: 'That file is larger than 8 megabytes. Please choose a smaller file.',
    unreadableFile: 'I could not read that file clearly. Please try a clearer photo or PDF.',
    uploadFormInstruction: 'Please press the Upload button. It is the first button in the form area, or press the U key.',
    uploadDocInstruction: 'Please press the Upload document button, or press the U key.',
    silenceTypedHint: 'Typed input is available at the bottom of the screen. Moving focus there now.',
    otpInstruction: 'An OTP was sent to your phone. Please type it in the box on your device, I cannot hear or see it.',
    otpInvalid: 'That OTP did not match. Please check the demo OTP and try again.',
    otpVerified: 'OTP verified. Submitting your demo form now.',
    invalidPhone: 'Please give a valid 10-digit Indian mobile number starting with 6, 7, 8, or 9.',
    invalidEmail: 'That email address does not look valid. Please say or type it again.',
    invalidDob: 'Please give a valid past date of birth in day month year format.',
    invalidLast4: 'Please give exactly the last 4 digits.',
    invalidNumber: 'Please give a valid number.',
    invalidRequired: 'Please provide a valid value.',
    formSubmitted: 'Your demo pension form is complete. This is a demo submission and was not sent to any real department.',
    scannedFormSubmitted: 'Your scanned form is complete. This is a demo submission and nothing was sent anywhere.',
    orderPlaced: 'Your demo order is placed. This is a demo order and not a real purchase.',
    cartEmpty: 'Your cart is empty. Tell me what item you would like to search for.',
    askConfirmForm: 'Shall I submit? Say yes to confirm.',
    askConfirmOrder: 'Shall I place this demo order? Say yes to confirm.',
    cancelled: 'Okay, I cancelled that action.',
    sensitiveFieldSkip: 'This field is private. Please type it directly on your device when ready.',
    bookingComingSoon: 'Booking is coming soon. Right now I can help you fill forms, shop, or read documents.',
    statusListening: 'Listening…',
    statusThinking: 'Thinking…',
    statusSpeaking: 'Speaking…',
    statusPaused: 'Paused',
    statusIdle: 'Ready',
    helpIntro: 'Help mode is on. I will guide you through voice control, form scanning, and shopping. First, with voice control, you can speak naturally without pressing buttons, interrupt me anytime by speaking, or say stop listening to pause. Say next for form scanning, ask a question, or say exit help.',
    helpVoice: 'For voice control, just speak after the beep and I listen automatically. You can interrupt me while I speak, switch languages anytime, or say stop listening to pause.',
    helpForm: 'For form scanning, open Fill form and press the Upload button or the U key to pick a photo or PDF. I will read the form and ask one question at a time while keeping private fields on your device.',
    helpShopping: 'For shopping, say what you want like milk or rice, ask me to compare the first two items, and tell me which one to add to your cart. I will always read your total and ask yes before placing a demo order.',
    helpExit: 'Exited help mode. How can I help you now?',
    pensionFieldLabels: {
      fullName: 'Full Name',
      phone: '10-digit Mobile Number',
      email: 'Email Address',
      dob: 'Date of Birth',
      aadhaarLast4: 'Aadhaar Last 4 Digits',
      bankAccountLast4: 'Bank Account Last 4 Digits',
      address: 'Residential Address',
    },
    languageConfirmed: 'English is selected. From now on our entire conversation will be in English. How can I help you?',
    formTitlePension: 'Pension Details Update demo form',
    formOpenedAskReady: (formTitle, total, fieldNamesList) =>
      `I have opened the ${formTitle}. It has ${total} fields: ${fieldNamesList}. Are you ready to fill this form now? Please say yes when ready, or say scan a form to upload a paper form.`,
    scannedFormOpenedAskReady: (formTitle, purpose, total, hasSensitive) =>
      `I have opened the scanned form ${formTitle}. ${purpose}${hasSensitive ? ' Private fields stay on your device.' : ''} ${total > 0 ? `There are ${total} voice fields. Are you ready to fill this form now? Please say yes to begin.` : 'You can fill the private fields directly on your device.'}`,
    formStartStep: (step, total, fieldLabel) =>
      `Great, let us start filling the form field by field. Step ${step} of ${total}: Please tell me your ${fieldLabel}.`,
    formNotReadyYet: 'No problem. Tell me yes whenever you are ready to fill this form, or say scan a form.',
    formIntroPrefix: 'I have opened the Pension Details demo form with 7 steps. I will ask you one field at a time.',
    formStepAsk: (step, total, fieldLabel) =>
      `Step ${step} of ${total}: Please tell me your ${fieldLabel}.`,
    formSavedNext: (fieldLabel, value, step, total, nextLabel) =>
      `Saved ${fieldLabel} as ${value}. Now step ${step} of ${total}: Please tell me your ${nextLabel}.`,
    formReviewSummary: (itemsSummary) =>
      `All fields are filled. Let me read back your answers: ${itemsSummary}. Are all of these details correct? Shall I submit the form? Say yes to submit, or tell me which field to change.`,
    formEmptyVal: 'empty',
    referenceAnnounce: (ref) => `Reference number ${ref}.`,
    deliveryLabel: 'delivery',
    searchNoResults: (query) =>
      `No products found matching ${query}. Please try milk, rice, atta, dal, tea, or eggs.`,
    searchFoundOptions: (count, itemsText) =>
      `I found ${count} options. ${itemsText}. Which one should I add?`,
    addedToCartMsg: (qty, itemLabel, totalText) =>
      `Added ${qty} ${itemLabel}. Your cart total is now ${totalText}.`,
    removedFromCartEmpty: (itemLabel) =>
      `Removed ${itemLabel}. Your cart is now empty.`,
    removedFromCartTotal: (itemLabel, totalText) =>
      `Removed ${itemLabel}. Your cart total is now ${totalText}.`,
    compareSameUnit: (firstLabel, firstPerUnit, secondLabel, secondPerUnit, unitLabel, cheaperLabel) =>
      `${firstLabel} is ${firstPerUnit} per ${unitLabel}. ${secondLabel} is ${secondPerUnit} per ${unitLabel}. ${cheaperLabel} is cheaper per ${unitLabel}.`,
    compareDiffUnit: (firstLabel, firstPrice, secondLabel, secondPrice) =>
      `${firstLabel} costs ${firstPrice}, and ${secondLabel} costs ${secondPrice}.`,
    cartSummaryMsg: (itemsText, totalText) =>
      `Your cart has ${itemsText}. Total is ${totalText}.`,
    orderConfirmPrompt: (itemsText, totalText) =>
      `Your demo order has ${itemsText}, total ${totalText}. Shall I place this demo order? Say yes to confirm.`,
    orderConfirmedMsg: (orderId, totalText) =>
      `Order ID ${orderId}. Total was ${totalText}.`,
    docAmountsPrefix: 'Amounts:',
    docDeadlinesPrefix: 'Deadlines:',
    docScannedIntro: (docType, summary, amountsPart, deadlinesPart) =>
      `${docType}. ${summary} ${amountsPart} ${deadlinesPart} You can ask me anything about this document.`.replace(/\s+/g, ' ').trim(),
    tabFormAnnounce: 'Opened Fill form. You can fill the Pension demo form step by step by voice, or say scan a form to upload a photo or PDF.',
    tabShoppingAnnounce: 'Opened Shop. Tell me what grocery item you want to search for, like milk, rice, or atta.',
    tabDocumentAnnounce: 'Opened Read document. Press the Upload button or the U key to pick a bill, letter, or PDF.',
    tabHomeAnnounce: 'Opened Home. Tell me if you want to fill a form, shop for groceries, or read a document.',
    askNameFirst:
      'Welcome to SwaraSaathi! Before we begin, please tell me your name and which language you would like me to speak: English, Hindi, Kannada, Tamil, Telugu, Bengali, or Marathi?',
    welcomeBackNamed: (name, askLanguageToo) =>
      askLanguageToo
        ? `Welcome back, ${name}! Which language would you prefer today: Hindi, English, Kannada, Tamil, Telugu, Bengali, or Marathi?`
        : `Welcome back, ${name}! I can help you fill forms, shop for groceries, or read documents. How can I help you today?`,
    formReadAloud: (formTitle, fieldsSummary, remainingCount) =>
      `${formTitle}. Here are the fields: ${fieldsSummary}. ${remainingCount > 0 ? `${remainingCount} fields remaining. Tell me your answer or say yes to start guided filling.` : 'All fields are filled. Shall I submit this form?'}`,
    noDocumentLoaded: 'No document is uploaded yet. Press the Upload document button or the U key to choose a bill, letter, or PDF.',
  },
  'hi-IN': {
    pleaseRepeat: 'माफ़ कीजिए, मैं समझ नहीं पाई, कृपया फिर से बोलिए।',
    listeningPaused: 'सुनना रोका गया है। तैयार होने पर फिर से शुरू करने को कहें।',
    resumingListening: 'मैं फिर से सुन रही हूँ। बताइए मैं कैसे मदद करूँ?',
    networkError: 'कनेक्शन में समस्या है, मैं फिर से कोशिश कर रही हूँ।',
    networkFailed: 'कनेक्शन नहीं हो पा रहा है। आप नीचे टाइप भी कर सकते हैं।',
    micDenied: 'माइक्रोफ़ोन की अनुमति नहीं मिली। कृपया अनुमति दें और रीट्राई दबाएँ।',
    listeningExplainer: 'माइक्रोफ़ोन चालू है। मेरे बोलने के बाद मैं अपने आप सुनती रहूँगी।',
    fileTooBig: 'यह फ़ाइल 8 मेगाबाइट से बड़ी है। कृपया छोटी फ़ाइल चुनें।',
    unreadableFile: 'मैं यह फ़ाइल साफ़ नहीं पढ़ पाई। कृपया साफ़ फ़ोटो या पीडीएफ दें।',
    uploadFormInstruction: 'कृपया अपलोड बटन दबाएँ। यह फ़ॉर्म हिस्से में पहला बटन है, या यू कुंजी दबाएँ।',
    uploadDocInstruction: 'कृपया दस्तावेज़ अपलोड बटन दबाएँ, या यू कुंजी दबाएँ।',
    silenceTypedHint: 'नीचे टाइप करने का बॉक्स भी उपलब्ध है। मैं फ़ोकस वहाँ ले जा रही हूँ।',
    otpInstruction: 'आपके फ़ोन पर एक ओटीपी भेजा गया है। कृपया इसे अपने डिवाइस के बॉक्स में टाइप करें, मैं इसे सुन या देख नहीं सकती।',
    otpInvalid: 'यह ओटीपी सही नहीं है। कृपया डेमो ओटीपी देखकर फिर से कोशिश करें।',
    otpVerified: 'ओटीपी की पुष्टि हो गई। आपका डेमो फ़ॉर्म जमा हो रहा है।',
    invalidPhone: 'कृपया 6, 7, 8 या 9 से शुरू होने वाला सही 10 अंकों का मोबाइल नंबर बताएँ।',
    invalidEmail: 'यह ईमेल पता सही नहीं लग रहा। कृपया फिर से बताएँ।',
    invalidDob: 'कृपया सही पुरानी जन्म तिथि बताएँ।',
    invalidLast4: 'कृपया केवल आखिरी 4 अंक बताएँ।',
    invalidNumber: 'कृपया सही संख्या बताएँ।',
    invalidRequired: 'कृपया सही जानकारी दें।',
    formSubmitted: 'आपका डेमो पेंशन फ़ॉर्म पूरा हो गया है। यह केवल डेमो है और किसी विभाग को नहीं भेजा गया है।',
    scannedFormSubmitted: 'आपका स्कैन किया गया फ़ॉर्म पूरा हो गया है। यह डेमो है, कहीं भेजा नहीं गया है।',
    orderPlaced: 'आपका डेमो ऑर्डर हो गया है। यह असली खरीदारी नहीं है।',
    cartEmpty: 'आपका कार्ट खाली है। बताइए क्या खोजना है?',
    askConfirmForm: 'क्या मैं फ़ॉर्म जमा करूँ? पुष्टि करने के लिए हाँ बोलिए।',
    askConfirmOrder: 'क्या मैं यह डेमो ऑर्डर करूँ? पुष्टि के लिए हाँ बोलिए।',
    cancelled: 'ठीक है, मैंने वह रद्द कर दिया।',
    sensitiveFieldSkip: 'यह निजी जानकारी है। कृपया इसे खुद अपने डिवाइस पर टाइप करें।',
    bookingComingSoon: 'बुकिंग सुविधा जल्द आ रही है। अभी मैं फ़ॉर्म भरने, खरीदारी और दस्तावेज़ पढ़ने में मदद कर सकती हूँ।',
    statusListening: 'सुन रही हूँ…',
    statusThinking: 'सोच रही हूँ…',
    statusSpeaking: 'बोल रही हूँ…',
    statusPaused: 'रुका हुआ',
    statusIdle: 'तैयार',
    helpIntro: 'हेल्प मोड शुरू हो गया है। मैं आपको वॉइस कंट्रोल, फ़ॉर्म स्कैनिंग और शॉपिंग के बारे में बताऊँगी। सबसे पहले, वॉइस कंट्रोल में आप बिना बटन दबाए बोल सकते हैं, मुझे बीच में रोक सकते हैं, या सुनना बंद करने के लिए रुको कह सकते हैं। आगे सुनने के लिए अगला कहें, कोई सवाल पूछें, या बाहर निकलने के लिए एग्जिट हेल्प कहें।',
    helpVoice: 'वॉइस कंट्रोल के लिए बीप के बाद बोलें, मैं अपने आप सुनती हूँ। आप बोलते समय मुझे बीच में टोक सकते हैं, भाषा बदल सकते हैं, या रुकने के लिए रुको कह सकते हैं।',
    helpForm: 'फ़ॉर्म स्कैन करने के लिए फ़ॉर्म भरें खोलें और अपलोड बटन या यू कुंजी दबाकर फ़ोटो या पीडीएफ चुनें। मैं एक-एक करके सवाल पूछूँगी और निजी जानकारी आपके डिवाइस पर सुरक्षित रखूँगी।',
    helpShopping: 'खरीदारी के लिए दूध या चावल जैसा सामान बोलकर खोजें, पहले दो सामान की तुलना करने को कहें, और कार्ट में जोड़ें। मैं हमेशा कुल राशि बताकर आपकी हाँ के बाद ही डेमो ऑर्डर करूँगी।',
    helpExit: 'हेल्प मोड बंद हो गया है। बताइए अब मैं कैसे मदद करूँ?',
    pensionFieldLabels: {
      fullName: 'पूरा नाम',
      phone: '10 अंकों का मोबाइल नंबर',
      email: 'ईमेल पता',
      dob: 'जन्म तिथि',
      aadhaarLast4: 'आधार के आखिरी 4 अंक',
      bankAccountLast4: 'बैंक खाते के आखिरी 4 अंक',
      address: 'घर का पता',
    },
    languageConfirmed: 'हिन्दी चुनी गई है। अब से हमारी पूरी बातचीत हिन्दी में ही होगी। बताइए मैं आपकी क्या मदद करूँ?',
    formTitlePension: 'पेंशन विवरण अपडेट डेमो फ़ॉर्म',
    formOpenedAskReady: (formTitle, total, fieldNamesList) =>
      `मैंने ${formTitle} खोल दिया है। इसमें ${total} जानकारी भरनी हैं: ${fieldNamesList}। क्या आप अभी यह फ़ॉर्म भरने के लिए तैयार हैं? तैयार होने पर हाँ बोलिए, या कागज़ का फ़ॉर्म स्कैन करने के लिए फ़ॉर्म स्कैन करें कहिए।`,
    scannedFormOpenedAskReady: (formTitle, purpose, total, hasSensitive) =>
      `मैंने स्कैन किया गया फ़ॉर्म ${formTitle} खोल दिया है। ${purpose}${hasSensitive ? ' निजी जानकारी आपको खुद अपने डिवाइस पर टाइप करनी होगी।' : ''} ${total > 0 ? `इसमें ${total} जानकारी बोलकर भरनी हैं। क्या आप अभी यह फ़ॉर्म भरने के लिए तैयार हैं? शुरू करने के लिए हाँ बोलिए।` : 'आप निजी जानकारी अपने डिवाइस पर भर सकते हैं।'}`,
    formStartStep: (step, total, fieldLabel) =>
      `बहुत अच्छा, अब हम एक-एक करके फ़ॉर्म भरना शुरू करते हैं। चरण ${step} / ${total}: कृपया अपना ${fieldLabel} बताइए।`,
    formNotReadyYet: 'कोई बात नहीं। जब आप यह फ़ॉर्म भरने के लिए तैयार हों तो हाँ कहिए, या फ़ॉर्म स्कैन करने को कहिए।',
    formIntroPrefix: 'मैंने 7 चरणों वाला पेंशन विवरण डेमो फ़ॉर्म खोल दिया है। मैं एक-एक करके हर जानकारी पूछूँगी।',
    formStepAsk: (step, total, fieldLabel) =>
      `चरण ${step} / ${total}: कृपया अपना ${fieldLabel} बताइए।`,
    formSavedNext: (fieldLabel, value, step, total, nextLabel) =>
      `${fieldLabel} में ${value} सहेजा गया। अब चरण ${step} / ${total}: कृपया अपना ${nextLabel} बताइए।`,
    formReviewSummary: (itemsSummary) =>
      `सभी जानकारी भर गई है। मैं आपके जवाब पढ़कर सुनाती हूँ: ${itemsSummary}। क्या यह सब सही है? क्या मैं फ़ॉर्म जमा करूँ? पुष्टि करने के लिए हाँ बोलिए, या बताइए क्या बदलना है।`,
    formEmptyVal: 'खाली',
    referenceAnnounce: (ref) => `संदर्भ संख्या ${ref} है।`,
    deliveryLabel: 'डिलीवरी',
    searchNoResults: (query) =>
      `मुझे ${query} से मिलता कोई सामान नहीं मिला। कृपया दूध, चावल, आटा, दाल, चाय या अंडे बोलकर देखें।`,
    searchFoundOptions: (count, itemsText) =>
      `मुझे ${count} विकल्प मिले हैं। ${itemsText}। बताइए कौन सा जोड़ूँ?`,
    addedToCartMsg: (qty, itemLabel, totalText) =>
      `${qty} ${itemLabel} कार्ट में जोड़ा गया। अब आपका कुल बिल ${totalText} है।`,
    removedFromCartEmpty: (itemLabel) =>
      `${itemLabel} हटा दिया गया। अब आपका कार्ट खाली है।`,
    removedFromCartTotal: (itemLabel, totalText) =>
      `${itemLabel} हटा दिया गया। अब आपका कुल बिल ${totalText} है।`,
    compareSameUnit: (firstLabel, firstPerUnit, secondLabel, secondPerUnit, unitLabel, cheaperLabel) =>
      `${firstLabel} की कीमत ${firstPerUnit} प्रति ${unitLabel} है। ${secondLabel} की कीमत ${secondPerUnit} प्रति ${unitLabel} है। प्रति ${unitLabel} ${cheaperLabel} ज़्यादा सस्ता है।`,
    compareDiffUnit: (firstLabel, firstPrice, secondLabel, secondPrice) =>
      `${firstLabel} की कीमत ${firstPrice} है और ${secondLabel} की कीमत ${secondPrice} है।`,
    cartSummaryMsg: (itemsText, totalText) =>
      `आपके कार्ट में ${itemsText} है। कुल राशि ${totalText} है।`,
    orderConfirmPrompt: (itemsText, totalText) =>
      `आपके डेमो ऑर्डर में ${itemsText} है, कुल राशि ${totalText}। क्या मैं यह डेमो ऑर्डर करूँ? पुष्टि करने के लिए हाँ बोलिए।`,
    orderConfirmedMsg: (orderId, totalText) =>
      `ऑर्डर आईडी ${orderId}। कुल राशि ${totalText} थी।`,
    docAmountsPrefix: 'राशि:',
    docDeadlinesPrefix: 'अंतिम तिथि:',
    docScannedIntro: (docType, summary, amountsPart, deadlinesPart) =>
      `${docType}। ${summary} ${amountsPart} ${deadlinesPart} आप इस दस्तावेज़ के बारे में कुछ भी पूछ सकते हैं।`.replace(/\s+/g, ' ').trim(),
    tabFormAnnounce: 'फ़ॉर्म भरने का हिस्सा खुल गया है। आप बोलकर पेंशन डेमो फ़ॉर्म भर सकते हैं, या फ़ॉर्म स्कैन करने को कह सकते हैं।',
    tabShoppingAnnounce: 'खरीदारी का हिस्सा खुल गया है। बताइए आपको क्या खोजना है, जैसे दूध, चावल या आटा।',
    tabDocumentAnnounce: 'दस्तावेज़ पढ़ने का हिस्सा खुल गया है। बिल या पत्र चुनने के लिए अपलोड बटन या यू कुंजी दबाएँ।',
    tabHomeAnnounce: 'होम खुल गया है। बताइए क्या आप फ़ॉर्म भरना, खरीदारी करना या दस्तावेज़ पढ़ना चाहते हैं?',
    askNameFirst: 'स्वरासाथी में आपका स्वागत है! शुरू करने से पहले, आपका शुभ नाम क्या है?',
    welcomeBackNamed: (name, askLanguageToo) =>
      askLanguageToo
        ? `फिर से स्वागत है, ${name} जी! आज आप किस भाषा में बात करना पसंद करेंगे: हिन्दी, अंग्रेज़ी, कन्नड़, तमिल, तेलुगु, बंगाली या मराठी?`
        : `फिर से स्वागत है, ${name} जी! मैं फ़ॉर्म भरने, किराना खरीदारी करने या दस्तावेज़ पढ़ने में मदद कर सकती हूँ। आज मैं आपकी क्या मदद करूँ?`,
    formReadAloud: (formTitle, fieldsSummary, remainingCount) =>
      `${formTitle}। इसमें ये जानकारी हैं: ${fieldsSummary}। ${remainingCount > 0 ? `अभी ${remainingCount} जानकारी भरनी बाकी हैं। भरने के लिए हाँ बोलें या जवाब बताएँ।` : 'सभी जानकारी भर चुकी हैं। क्या मैं फ़ॉर्म जमा करूँ?'}`,
    noDocumentLoaded: 'अभी कोई दस्तावेज़ अपलोड नहीं हुआ है। बिल, पत्र या पीडीएफ चुनने के लिए अपलोड बटन या U कुंजी दबाएँ।',
  },
  'kn-IN': {
    pleaseRepeat: 'ಕ್ಷಮಿಸಿ, ನನಗೆ ಸರಿಯಾಗಿ ಕೇಳಿಸಲಿಲ್ಲ, ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ.',
    listeningPaused: 'ಕೇಳುವುದನ್ನು ನಿಲ್ಲಿಸಲಾಗಿದೆ. ಸಿದ್ಧವಾದಾಗ ರೆಸ್ಯೂಮ್ ಎಂದು ಹೇಳಿ.',
    resumingListening: 'ಮತ್ತೆ ಕೇಳುತ್ತಿದ್ದೇನೆ. ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
    networkError: 'ನೆಟ್‌ವರ್ಕ್ ಸಮಸ್ಯೆ ಇದೆ, ಮತ್ತೆ ಪ್ರಯತ್ನಿಸುತ್ತೇನೆ.',
    networkFailed: 'ಸಂಪರ್ಕ ಸಾಧ್ಯವಾಗುತ್ತಿಲ್ಲ. ನೀವು ಕೆಳಗೆ ಟೈಪ್ ಮಾಡಬಹುದು.',
    micDenied: 'ಮೈಕ್ರೋಫೋನ್ ಅನುಮತಿ ನಿರಾಕರಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಅನುಮತಿ ನೀಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    listeningExplainer: 'ಮೈಕ್ರೋಫೋನ್ ಆನ್ ಆಗಿದೆ. ನಾನು ಮಾತನಾಡಿದ ನಂತರ ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕೇಳುತ್ತೇನೆ.',
    fileTooBig: 'ಈ ಫೈಲ್ 8 ಎಂಬಿಗಿಂತ ದೊಡ್ಡದಾಗಿದೆ. ದಯವಿಟ್ಟು ಚಿಕ್ಕ ಫೈಲ್ ಆಯ್ಕೆಮಾಡಿ.',
    unreadableFile: 'ಈ ಫೈಲ್ ಸ್ಪಷ್ಟವಾಗಿ ಓದಲು ಸಾಧ್ಯವಾಗಲಿಲ್ಲ. ಸ್ಪಷ್ಟವಾದ ಫೋಟೋ ಅಥವಾ ಪಿಡಿಎಫ್ ನೀಡಿ.',
    uploadFormInstruction: 'ದಯವಿಟ್ಟು ಅಪ್‌ಲೋಡ್ ಬಟನ್ ಒತ್ತಿ. ಇದು ಫಾರ್ಮ್ ವಿಭಾಗದ ಮೊದಲ ಬಟನ್, ಅಥವಾ ಯು ಕೀ ಒತ್ತಿ.',
    uploadDocInstruction: 'ದಯವಿಟ್ಟು ಡಾಕ್ಯುಮೆಂಟ್ ಅಪ್‌ಲೋಡ್ ಬಟನ್ ಒತ್ತಿ, ಅಥವಾ ಯು ಕೀ ಒತ್ತಿ.',
    silenceTypedHint: 'ಕೆಳಗೆ ಟೈಪ್ ಮಾಡುವ ಆಯ್ಕೆ ಇದೆ. ಅಲ್ಲಿಗೆ ಫೋಕಸ್ ಮಾಡುತ್ತಿದ್ದೇನೆ.',
    otpInstruction: 'ನಿಮ್ಮ ಫೋನ್‌ಗೆ ಒಟಿಪಿ ಕಳುಹಿಸಲಾಗಿದೆ. ದಯವಿಟ್ಟು ಅದನ್ನು ನಿಮ್ಮ ಸಾಧನದ ಬಾಕ್ಸ್‌ನಲ್ಲಿ ಟೈಪ್ ಮಾಡಿ, ನನಗೆ ಅದು ಕೇಳುವುದಿಲ್ಲ ಅಥವಾ ಕಾಣುವುದಿಲ್ಲ.',
    otpInvalid: 'ಆ ಒಟಿಪಿ ಸರಿಯಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಡೆಮೊ ಒಟಿಪಿ ನೋಡಿ ಮತ್ತೆ ಪ್ರಯತ್ನಿಸಿ.',
    otpVerified: 'ಒಟಿಪಿ ದೃಢೀಕರಿಸಲಾಗಿದೆ. ನಿಮ್ಮ ಡೆಮೊ ಫಾರ್ಮ್ ಸಲ್ಲಿಸಲಾಗುತ್ತಿದೆ.',
    invalidPhone: 'ದಯವಿಟ್ಟು 6, 7, 8 ಅಥವಾ 9 ರಿಂದ ಪ್ರಾರಂಭವಾಗುವ 10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆಯನ್ನು ನೀಡಿ.',
    invalidEmail: 'ಈ ಇಮೇಲ್ ವಿಳಾಸ ಸರಿಯಾಗಿಲ್ಲ. ದಯವಿಟ್ಟು ಮತ್ತೆ ಹೇಳಿ.',
    invalidDob: 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಹಳೆಯ ಜನ್ಮ ದಿನಾಂಕವನ್ನು ನೀಡಿ.',
    invalidLast4: 'ದಯವಿಟ್ಟು ಕೊನೆಯ 4 ಅಂಕಿಗಳನ್ನು ಮಾತ್ರ ನೀಡಿ.',
    invalidNumber: 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಸಂಖ್ಯೆಯನ್ನು ನೀಡಿ.',
    invalidRequired: 'ದಯವಿಟ್ಟು ಸರಿಯಾದ ಮಾಹಿತಿಯನ್ನು ನೀಡಿ.',
    formSubmitted: 'ನಿಮ್ಮ ಡೆಮೊ ಪಿಂಚಣಿ ಫಾರ್ಮ್ ಪೂರ್ಣಗೊಂಡಿದೆ. ಇದು ಡೆಮೊ ಸಲ್ಲಿಕೆಯಾಗಿದೆ, ಯಾವುದೇ ಇಲಾಖೆಗೆ ಕಳುಹಿಸಲಾಗಿಲ್ಲ.',
    scannedFormSubmitted: 'ನಿಮ್ಮ ಸ್ಕ್ಯಾನ್ ಮಾಡಿದ ಫಾರ್ಮ್ ಪೂರ್ಣಗೊಂಡಿದೆ. ಇದು ಡೆಮೊ ಸಲ್ಲಿಕೆಯಾಗಿದೆ.',
    orderPlaced: 'ನಿಮ್ಮ ಡೆಮೊ ಆರ್ಡರ್ ಮಾಡಲಾಗಿದೆ. ಇದು ನಿಜವಾದ ಖರೀದಿಯಲ್ಲ.',
    cartEmpty: 'ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿಯಾಗಿದೆ. ಏನು ಹುಡುಕಬೇಕು ಎಂದು ಹೇಳಿ.',
    askConfirmForm: 'ನಾನು ಸಲ್ಲಿಸಲೇ? ದೃಢೀಕರಿಸಲು ಹೌದು ಎಂದು ಹೇಳಿ.',
    askConfirmOrder: 'ಈ ಡೆಮೊ ಆರ್ಡರ್ ಮಾಡಲೇ? ದೃಢೀಕರಿಸಲು ಹೌದು ಎಂದು ಹೇಳಿ.',
    cancelled: 'ಸರಿ, ಅದನ್ನು ರದ್ದುಗೊಳಿಸಿದ್ದೇನೆ.',
    sensitiveFieldSkip: 'ಇದು ಖಾಸಗಿ ಮಾಹಿತಿಯಾಗಿದೆ. ದಯವಿಟ್ಟು ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ನೇರವಾಗಿ ಟೈಪ್ ಮಾಡಿ.',
    bookingComingSoon: 'ಬುಕಿಂಗ್ ಶೀಘ್ರದಲ್ಲೇ ಬರಲಿದೆ. ಸದ್ಯಕ್ಕೆ ಫಾರ್ಮ್, ಶಾಪಿಂಗ್ ಮತ್ತು ದಾಖಲೆ ಓದಲು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ.',
    statusListening: 'ಕೇಳುತ್ತಿದ್ದೇನೆ…',
    statusThinking: 'ಯೋಚಿಸುತ್ತಿದ್ದೇನೆ…',
    statusSpeaking: 'ಮಾತನಾಡುತ್ತಿದ್ದೇನೆ…',
    statusPaused: 'ನಿಲ್ಲಿಸಲಾಗಿದೆ',
    statusIdle: 'ಸಿದ್ಧ',
    helpIntro: 'ಸಹಾಯ ಮೋಡ್ ಆರಂಭವಾಗಿದೆ. ನಾನು ಧ್ವನಿ ನಿಯಂತ್ರಣ, ಫಾರ್ಮ್ ಸ್ಕ್ಯಾನಿಂಗ್ ಮತ್ತು ಶಾಪಿಂಗ್ ಬಗ್ಗೆ ತಿಳಿಸುತ್ತೇನೆ. ಮೊದಲು, ಧ್ವನಿ ನಿಯಂತ್ರಣದಲ್ಲಿ ಬಟನ್ ಒತ್ತದೆ ಮಾತನಾಡಬಹುದು, ನಾನು ಮಾತನಾಡುವಾಗಲೇ ತಡೆದು ಮಾತನಾಡಬಹುದು, ಅಥವಾ ನಿಲ್ಲಿಸು ಎಂದು ಹೇಳಬಹುದು. ಮುಂದುವರಿಯಲು ನೆಕ್ಸ್ಟ್ ಹೇಳಿ, ಪ್ರಶ್ನೆ ಕೇಳಿ, ಅಥವಾ ಹೊರಬರಲು ಎಕ್ಸಿಟ್ ಹೆಲ್ಪ್ ಹೇಳಿ.',
    helpVoice: 'ಧ್ವನಿ ನಿಯಂತ್ರಣಕ್ಕಾಗಿ ಬೀಪ್ ನಂತರ ಮಾತನಾಡಿ, ನಾನು ಸ್ವಯಂಚಾಲಿತವಾಗಿ ಕೇಳುತ್ತೇನೆ. ನಾನು ಮಾತನಾಡುವಾಗಲೇ ನೀವು ಮಾತನಾಡಬಹುದು, ಭಾಷೆ ಬದಲಾಯಿಸಬಹುದು, ಅಥವಾ ನಿಲ್ಲಿಸಲು ನಿಲ್ಲಿಸು ಎಂದು ಹೇಳಬಹುದು.',
    helpForm: 'ಫಾರ್ಮ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ಫಾರ್ಮ್ ವಿಭಾಗದಲ್ಲಿ ಅಪ್‌ಲೋಡ್ ಬಟನ್ ಅಥವಾ ಯು ಕೀ ಒತ್ತಿ ಫೋಟೋ ಅಥವಾ ಪಿಡಿಎಫ್ ಆಯ್ಕೆಮಾಡಿ. ನಾನು ಒಂದೊಂದೇ ಪ್ರಶ್ನೆ ಕೇಳುತ್ತೇನೆ ಮತ್ತು ಖಾಸಗಿ ಮಾಹಿತಿಯನ್ನು ನಿಮ್ಮ ಸಾಧನದಲ್ಲೇ ಇಡುತ್ತೇನೆ.',
    helpShopping: 'ಶಾಪಿಂಗ್‌ಗಾಗಿ ಹಾಲು ಅಥವಾ ಅಕ್ಕಿ ಎಂದು ಹುಡುಕಿ, ಮೊದಲ ಎರಡು ವಸ್ತುಗಳನ್ನು ಹೋಲಿಸಲು ಹೇಳಿ, ಮತ್ತು ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಿ. ನಾನು ಒಟ್ಟು ಮೊತ್ತ ಓದಿ ನೀವು ಹೌದು ಎಂದ ನಂತರವೇ ಡೆಮೊ ಆರ್ಡರ್ ಮಾಡುತ್ತೇನೆ.',
    helpExit: 'ಸಹಾಯ ಮೋಡ್‌ನಿಂದ ಹೊರಬಂದಿದ್ದೇವೆ. ಈಗ ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
    pensionFieldLabels: {
      fullName: 'ಪೂರ್ಣ ಹೆಸರು',
      phone: '10 ಅಂಕಿಯ ಮೊಬೈಲ್ ಸಂಖ್ಯೆ',
      email: 'ಇಮೇಲ್ ವಿಳಾಸ',
      dob: 'ಜನ್ಮ ದಿನಾಂಕ',
      aadhaarLast4: 'ಆಧಾರ್ ಕೊನೆಯ 4 ಅಂಕಿಗಳು',
      bankAccountLast4: 'ಬ್ಯಾಂಕ್ ಖಾತೆಯ ಕೊನೆಯ 4 ಅಂಕಿಗಳು',
      address: 'ಮನೆಯ ವಿಳಾಸ',
    },
    languageConfirmed: 'ಕನ್ನಡವನ್ನು ಆಯ್ಕೆ ಮಾಡಲಾಗಿದೆ. ಇನ್ನು ಮುಂದೆ ನಮ್ಮ ಎಲ್ಲಾ ಸಂಭಾಷಣೆ ಕನ್ನಡದಲ್ಲಿಯೇ ಇರುತ್ತದೆ. ನಾನು ನಿಮಗೆ ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?',
    formTitlePension: 'ಪಿಂಚಣಿ ವಿವರಗಳ ನವೀಕರಣ ಡೆಮೊ ಫಾರ್ಮ್',
    formOpenedAskReady: (formTitle, total, fieldNamesList) =>
      `ನಾನು ${formTitle} ತೆರೆದಿದ್ದೇನೆ. ಇದರಲ್ಲಿ ${total} ವಿವರಗಳಿವೆ: ${fieldNamesList}. ನೀವು ಈಗ ಈ ಫಾರ್ಮ್ ತುಂಬಲು ಸಿದ್ಧರಿದ್ದೀರಾ? ಸಿದ್ಧರಿದ್ದರೆ ಹೌದು ಎಂದು ಹೇಳಿ, ಅಥವಾ ಕಾಗದದ ಫಾರ್ಮ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ಫಾರ್ಮ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಎಂದು ಹೇಳಿ.`,
    scannedFormOpenedAskReady: (formTitle, purpose, total, hasSensitive) =>
      `ನಾನು ಸ್ಕ್ಯಾನ್ ಮಾಡಿದ ಫಾರ್ಮ್ ${formTitle} ತೆರೆದಿದ್ದೇನೆ. ${purpose}${hasSensitive ? ' ಖಾಸಗಿ ಮಾಹಿತಿಯನ್ನು ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ನೀವೇ ಟೈಪ್ ಮಾಡಬೇಕು.' : ''} ${total > 0 ? `ಇದರಲ್ಲಿ ಧ್ವನಿಯಿಂದ ತುಂಬಲು ${total} ವಿವರಗಳಿವೆ. ನೀವು ಈಗ ಈ ಫಾರ್ಮ್ ತುಂಬಲು ಸಿದ್ಧರಿದ್ದೀರಾ? ಪ್ರಾರಂಭಿಸಲು ಹೌದು ಎಂದು ಹೇಳಿ.` : 'ನೀವು ಖಾಸಗಿ ವಿವರಗಳನ್ನು ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ತುಂಬಬಹುದು.'}`,
    formStartStep: (step, total, fieldLabel) =>
      `ಸರಿ, ಈಗ ಒಂದೊಂದಾಗಿ ಫಾರ್ಮ್ ತುಂಬಲು ಪ್ರಾರಂಭಿಸೋಣ. ಹಂತ ${step} ರಲ್ಲಿ ${total}: ದಯವಿಟ್ಟು ನಿಮ್ಮ ${fieldLabel} ಹೇಳಿ.`,
    formNotReadyYet: 'ಪರವಾಗಿಲ್ಲ. ನೀವು ಫಾರ್ಮ್ ತುಂಬಲು ಸಿದ್ಧರಾದಾಗ ಹೌದು ಎಂದು ಹೇಳಿ, ಅಥವಾ ಫಾರ್ಮ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಿ ಎಂದು ಹೇಳಿ.',
    formIntroPrefix: 'ನಾನು 7 ಹಂತಗಳ ಪಿಂಚಣಿ ವಿವರ ಡೆಮೊ ಫಾರ್ಮ್ ತೆರೆದಿದ್ದೇನೆ. ನಾನು ಒಂದೊಂದೇ ವಿವರವನ್ನು ಕೇಳುತ್ತೇನೆ.',
    formStepAsk: (step, total, fieldLabel) =>
      `ಹಂತ ${step} ರಲ್ಲಿ ${total}: ದಯವಿಟ್ಟು ನಿಮ್ಮ ${fieldLabel} ಹೇಳಿ.`,
    formSavedNext: (fieldLabel, value, step, total, nextLabel) =>
      `${fieldLabel} ${value} ಎಂದು ಉಳಿಸಲಾಗಿದೆ. ಈಗ ಹಂತ ${step} ರಲ್ಲಿ ${total}: ದಯವಿಟ್ಟು ನಿಮ್ಮ ${nextLabel} ಹೇಳಿ.`,
    formReviewSummary: (itemsSummary) =>
      `ಎಲ್ಲಾ ವಿವರಗಳನ್ನು ಭರ್ತಿ ಮಾಡಲಾಗಿದೆ. ನಿಮ್ಮ ಉತ್ತರಗಳನ್ನು ಓದಿ ಹೇಳುತ್ತೇನೆ: ${itemsSummary}. ಇವೆಲ್ಲವೂ ಸರಿಯಾಗಿವೆಯೇ? ನಾನು ಫಾರ್ಮ್ ಸಲ್ಲಿಸಲೇ? ಸಲ್ಲಿಸಲು ಹೌದು ಎಂದು ಹೇಳಿ, ಅಥವಾ ಏನನ್ನು ಬದಲಾಯಿಸಬೇಕು ಎಂದು ತಿಳಿಸಿ.`,
    formEmptyVal: 'ಖಾಲಿ',
    referenceAnnounce: (ref) => `ಉಲ್ಲೇಖ ಸಂಖ್ಯೆ ${ref}.`,
    deliveryLabel: 'ವಿತರಣೆ',
    searchNoResults: (query) =>
      `${query} ಗೆ ಯಾವುದೇ ವಸ್ತುಗಳು ಕಂಡುಬಂದಿಲ್ಲ. ದಯವಿಟ್ಟು ಹಾಲು, ಅಕ್ಕಿ, ಹಿಟ್ಟು, ಬೇಳೆ, ಚಹಾ ಅಥವಾ ಮೊಟ್ಟೆ ಎಂದು ಕೇಳಿ.`,
    searchFoundOptions: (count, itemsText) =>
      `ನನಗೆ ${count} ಆಯ್ಕೆಗಳು ಸಿಕ್ಕಿವೆ. ${itemsText}. ಯಾವುದನ್ನು ಸೇರಿಸಲಿ?`,
    addedToCartMsg: (qty, itemLabel, totalText) =>
      `${qty} ${itemLabel} ಕಾರ್ಟ್‌ಗೆ ಸೇರಿಸಲಾಗಿದೆ. ಈಗ ನಿಮ್ಮ ಒಟ್ಟು ಮೊತ್ತ ${totalText}.`,
    removedFromCartEmpty: (itemLabel) =>
      `${itemLabel} ತೆಗೆದುಹಾಕಲಾಗಿದೆ. ಈಗ ನಿಮ್ಮ ಕಾರ್ಟ್ ಖಾಲಿಯಾಗಿದೆ.`,
    removedFromCartTotal: (itemLabel, totalText) =>
      `${itemLabel} ತೆಗೆದುಹಾಕಲಾಗಿದೆ. ಈಗ ನಿಮ್ಮ ಒಟ್ಟು ಮೊತ್ತ ${totalText}.`,
    compareSameUnit: (firstLabel, firstPerUnit, secondLabel, secondPerUnit, unitLabel, cheaperLabel) =>
      `${firstLabel} ಬೆಲೆ ಪ್ರತಿ ${unitLabel} ಗೆ ${firstPerUnit}. ${secondLabel} ಬೆಲೆ ಪ್ರತಿ ${unitLabel} ಗೆ ${secondPerUnit}. ಪ್ರತಿ ${unitLabel} ಗೆ ${cheaperLabel} ಕಡಿಮೆ ಬೆಲೆಯದ್ದಾಗಿದೆ.`,
    compareDiffUnit: (firstLabel, firstPrice, secondLabel, secondPrice) =>
      `${firstLabel} ಬೆಲೆ ${firstPrice} ಮತ್ತು ${secondLabel} ಬೆಲೆ ${secondPrice}.`,
    cartSummaryMsg: (itemsText, totalText) =>
      `ನಿಮ್ಮ ಕಾರ್ಟ್‌ನಲ್ಲಿ ${itemsText} ಇವೆ. ಒಟ್ಟು ಮೊತ್ತ ${totalText}.`,
    orderConfirmPrompt: (itemsText, totalText) =>
      `ನಿಮ್ಮ ಡೆಮೊ ಆರ್ಡರ್‌ನಲ್ಲಿ ${itemsText} ಇವೆ, ಒಟ್ಟು ಮೊತ್ತ ${totalText}. ಈ ಡೆಮೊ ಆರ್ಡರ್ ಮಾಡಲೇ? ದೃಢೀಕರಿಸಲು ಹೌದು ಎಂದು ಹೇಳಿ.`,
    orderConfirmedMsg: (orderId, totalText) =>
      `ಆರ್ಡರ್ ಐಡಿ ${orderId}. ಒಟ್ಟು ಮೊತ್ತ ${totalText} ಆಗಿತ್ತು.`,
    docAmountsPrefix: 'ಮೊತ್ತಗಳು:',
    docDeadlinesPrefix: 'ಕೊನೆಯ ದಿನಾಂಕಗಳು:',
    docScannedIntro: (docType, summary, amountsPart, deadlinesPart) =>
      `${docType}. ${summary} ${amountsPart} ${deadlinesPart} ಈ ದಾಖಲೆಯ ಬಗ್ಗೆ ನೀವು ಏನು ಬೇಕಾದರೂ ಕೇಳಬಹುದು.`.replace(/\s+/g, ' ').trim(),
    tabFormAnnounce: 'ಫಾರ್ಮ್ ವಿಭಾಗ ತೆರೆಯಲಾಗಿದೆ. ನೀವು ಧ್ವನಿಯ ಮೂಲಕ ಪಿಂಚಣಿ ಫಾರ್ಮ್ ತುಂಬಬಹುದು, ಅಥವಾ ಫಾರ್ಮ್ ಸ್ಕ್ಯಾನ್ ಮಾಡಲು ಹೇಳಬಹುದು.',
    tabShoppingAnnounce: 'ಶಾಪಿಂಗ್ ವಿಭಾಗ ತೆರೆಯಲಾಗಿದೆ. ಹಾಲು, ಅಕ್ಕಿ ಅಥವಾ ಹಿಟ್ಟು ಏನು ಹುಡುಕಬೇಕು ಎಂದು ಹೇಳಿ.',
    tabDocumentAnnounce: 'ದಾಖಲೆ ಓದುವ ವಿಭಾಗ ತೆರೆಯಲಾಗಿದೆ. ಬಿಲ್ ಅಥವಾ ಪತ್ರ ಆಯ್ಕೆಮಾಡಲು ಅಪ್‌ಲೋಡ್ ಬಟನ್ ಅಥವಾ ಯು ಕೀ ಒತ್ತಿ.',
    tabHomeAnnounce: 'ಹೋಮ್ ತೆರೆಯಲಾಗಿದೆ. ಫಾರ್ಮ್ ತುಂಬಬೇಕೇ, ಶಾಪಿಂಗ್ ಮಾಡಬೇಕೇ ಅಥವಾ ದಾಖಲೆ ಓದಬೇಕೇ ಎಂದು ಹೇಳಿ.',
    askNameFirst: 'ಸ್ವರಸಾಥಿಗೆ ಸ್ವಾಗತ! ನಾವು ಪ್ರಾರಂಭಿಸುವ ಮೊದಲು, ನಿಮ್ಮ ಹೆಸರೇನು?',
    welcomeBackNamed: (name, askLanguageToo) =>
      askLanguageToo
        ? `ಮತ್ತೆ ಸ್ವಾಗತ, ${name}! ಇಂದು ನೀವು ಯಾವ ಭಾಷೆಯನ್ನು ಆಯ್ಕೆ ಮಾಡುತ್ತೀರಿ: ಕನ್ನಡ, ಹಿಂದಿ, ಇಂಗ್ಲಿಷ್, ತಮಿಳು, ತೆಲುಗು, ಬಂಗಾಳಿ ಅಥವಾ ಮರಾಠಿ?`
        : `ಮತ್ತೆ ಸ್ವಾಗತ, ${name}! ಫಾರ್ಮ್ ತುಂಬಲು, ದಿನಸಿ ಶಾಪಿಂಗ್ ಮಾಡಲು ಅಥವಾ ದಾಖಲೆಗಳನ್ನು ಓದಲು ನಾನು ಸಹಾಯ ಮಾಡಬಲ್ಲೆ. ಇಂದು ನಾನು ಹೇಗೆ ಸಹಾಯ ಮಾಡಲಿ?`,
    formReadAloud: (formTitle, fieldsSummary, remainingCount) =>
      `${formTitle}. ಇದರಲ್ಲಿರುವ ವಿವರಗಳು: ${fieldsSummary}. ${remainingCount > 0 ? `ಇನ್ನೂ ${remainingCount} ವಿವರಗಳು ಬಾಕಿ ಇವೆ. ತುಂಬಲು ಹೌದು ಎಂದು ಹೇಳಿ ಅಥವಾ ಉತ್ತರ ತಿಳಿಸಿ.` : 'ಎಲ್ಲಾ ವಿವರಗಳು ಭರ್ತಿಯಾಗಿವೆ. ನಾನು ಫಾರ್ಮ್ ಸಲ್ಲಿಸಲೇ?'}`,
    noDocumentLoaded: 'ಇನ್ನೂ ಯಾವುದೇ ದಾಖಲೆ ಅಪ್‌ಲೋಡ್ ಮಾಡಿಲ್ಲ. ಬಿಲ್, ಪತ್ರ ಅಥವಾ ಪಿಡಿಎಫ್ ಆಯ್ಕೆಮಾಡಲು ಅಪ್‌ಲೋಡ್ ಬಟನ್ ಅಥವಾ U ಕೀ ಒತ್ತಿ.',
  },
  'ta-IN': {
    pleaseRepeat: 'மன்னிக்கவும், எனக்குப் புரியவில்லை, தயவுசெய்து மீண்டும் சொல்லுங்கள்.',
    listeningPaused: 'கேட்பது நிறுத்தப்பட்டது. தயாரானதும் ரெஸ்யூம் என்று சொல்லுங்கள்.',
    resumingListening: 'மீண்டும் கேட்கிறேன். நான் எப்படி உதவ முடியும்?',
    networkError: 'இணைப்பில் சிக்கல், மீண்டும் முயற்சிக்கிறேன்.',
    networkFailed: 'இணைக்க முடியவில்லை. நீங்கள் கீழே தட்டச்சு செய்யலாம்.',
    micDenied: 'மைக்ரோஃபோன் அனுமதி மறுக்கப்பட்டது. அனுமதி அளித்து மீண்டும் முயற்சிக்கவும்.',
    listeningExplainer: 'மைக்ரோஃபோன் இயக்கத்தில் உள்ளது. நான் பேசிய பிறகு தானாகவே கேட்பேன்.',
    fileTooBig: 'இந்தக் கோப்பு 8 மெகாபைட்டை விடப் பெரியது. சிறிய கோப்பைத் தேர்ந்தெடுக்கவும்.',
    unreadableFile: 'இந்தக் கோப்பைத் தெளிவாகப் படிக்க முடியவில்லை. தெளிவான படம் அல்லது பிடிஎஃப் கொடுக்கவும்.',
    uploadFormInstruction: 'தயவுசெய்து பதிவேற்று பொத்தானை அழுத்தவும். இது படிவப் பகுதியில் முதல் பொத்தான், அல்லது U விசையை அழுத்தவும்.',
    uploadDocInstruction: 'தயவுசெய்து ஆவணப் பதிவேற்று பொத்தானை அழுத்தவும், அல்லது U விசையை அழுத்தவும்.',
    silenceTypedHint: 'கீழே தட்டச்சு செய்யும் வசதி உள்ளது. அங்கே செல்கிறேன்.',
    otpInstruction: 'உங்கள் தொலைபேசிக்கு ஒரு ஓடிபி அனுப்பப்பட்டுள்ளது. தயவுசெய்து அதை உங்கள் சாதனத்தின் பெட்டியில் உள்ளிடவும், என்னால் அதைக் கேட்கவோ பார்க்கவோ முடியாது.',
    otpInvalid: 'அந்த ஓடிபி பொருந்தவில்லை. டெமோ ஓடிபியைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.',
    otpVerified: 'ஓடிபி சரிபார்க்கப்பட்டது. உங்கள் டெமோ படிவம் சமர்ப்பிக்கப்படுகிறது.',
    invalidPhone: '6, 7, 8 அல்லது 9 இல் தொடங்கும் சரியான 10 இலக்க மொபைல் எண்ணைக் கொடுக்கவும்.',
    invalidEmail: 'இந்த மின்னஞ்சல் முகவரி சரியாக இல்லை. மீண்டும் சொல்லவும்.',
    invalidDob: 'சரியான பழைய பிறந்த தேதியைக் கொடுக்கவும்.',
    invalidLast4: 'கடைசி 4 இலக்கங்களை மட்டும் கொடுக்கவும்.',
    invalidNumber: 'சரியான எண்ணைக் கொடுக்கவும்.',
    invalidRequired: 'சரியான தகவலைக் கொடுக்கவும்.',
    formSubmitted: 'உங்கள் டெமோ ஓய்வூதியப் படிவம் முடிந்தது. இது ஒரு டெமோ மட்டுமே, எந்தத் துறைக்கும் அனுப்பப்படவில்லை.',
    scannedFormSubmitted: 'உங்கள் ஸ்கேன் செய்யப்பட்ட படிவம் முடிந்தது. இது டெமோ மட்டுமே.',
    orderPlaced: 'உங்கள் டெமோ ஆர்டர் செய்யப்பட்டது. இது உண்மையான கொள்முதல் அல்ல.',
    cartEmpty: 'உங்கள் கூடை காலியாக உள்ளது. என்ன தேட வேண்டும் என்று சொல்லுங்கள்.',
    askConfirmForm: 'சமர்ப்பிக்கவா? உறுதிப்படுத்த ஆம் என்று சொல்லுங்கள்.',
    askConfirmOrder: 'இந்த டெமோ ஆர்டரை வைக்கவா? உறுதிப்படுத்த ஆம் என்று சொல்லுங்கள்.',
    cancelled: 'சரி, அதை ரத்து செய்துவிட்டேன்.',
    sensitiveFieldSkip: 'இது தனிப்பட்ட தகவல். தயவுசெய்து உங்கள் சாதனத்தில் நேரடியாகத் தட்டச்சு செய்யவும்.',
    bookingComingSoon: 'முன்பதிவு விரைவில் வருகிறது. இப்போது படிவங்கள், ஷாப்பிங் மற்றும் ஆவணங்களைப் படிக்க உதவ முடியும்.',
    statusListening: 'கேட்கிறேன்…',
    statusThinking: 'சிந்திக்கிறேன்…',
    statusSpeaking: 'பேசுகிறேன்…',
    statusPaused: 'நிறுத்தப்பட்டது',
    statusIdle: 'தயார்',
    helpIntro: 'உதவி முறை தொடங்கியுள்ளது. குரல் கட்டுப்பாடு, படிவம் ஸ்கேன் மற்றும் ஷாப்பிங் பற்றி எளிமையாகச் சொல்கிறேன். முதலில், குரல் கட்டுப்பாட்டில் பொத்தான் அழுத்தாமல் பேசலாம், நான் பேசும்போது குறுக்கிட்டுப் பேசலாம், அல்லது நிறுத்த நிறுத்து என்று சொல்லலாம். தொடர நெக்ஸ்ட் சொல்லுங்கள், கேள்வி கேளுங்கள், அல்லது வெளியேற எக்சிட் ஹெல்ப் சொல்லுங்கள்.',
    helpVoice: 'குரல் கட்டுப்பாட்டிற்கு பீப் சத்தத்திற்குப் பிறகு பேசுங்கள், நான் தானாகவே கேட்பேன். நான் பேசும்போதே நீங்கள் பேசலாம், மொழி மாற்றலாம், அல்லது நிறுத்த நிறுத்து என்று சொல்லலாம்.',
    helpForm: 'படிவத்தை ஸ்கேன் செய்ய படிவம் நிரப்பு பகுதியில் பதிவேற்று பொத்தான் அல்லது U விசையை அழுத்தி படம் அல்லது பிடிஎஃப் தேர்வு செய்யவும். நான் ஒரு நேரத்தில் ஒரு கேள்வி கேட்பேன்.',
    helpShopping: 'ஷாப்பிங்கிற்கு பால் அல்லது அரிசி எனத் தேடி, முதல் இரண்டு பொருட்களை ஒப்பிடச் சொல்லி, கூடையில் சேர்க்கவும். மொத்தத் தொகையைச் சொல்லி நீங்கள் ஆம் என்ற பிறகே டெமோ ஆர்டர் செய்வேன்.',
    helpExit: 'உதவி முறையிலிருந்து வெளியேறிவிட்டோம். இப்போது எப்படி உதவலாம்?',
    pensionFieldLabels: {
      fullName: 'முழுப் பெயர்',
      phone: '10 இலக்க மொபைல் எண்',
      email: 'மின்னஞ்சல் முகவரி',
      dob: 'பிறந்த தேதி',
      aadhaarLast4: 'ஆதார் கடைசி 4 இலக்கங்கள்',
      bankAccountLast4: 'வங்கிக் கணக்கு கடைசி 4 இலக்கங்கள்',
      address: 'வீட்டு முகவரி',
    },
    languageConfirmed: 'தமிழ் தேர்ந்தெடுக்கப்பட்டது. இனி நம்முடைய முழு உரையாடலும் தமிழிலேயே நடைபெறும். நான் எப்படி உதவ முடியும்?',
    formTitlePension: 'ஓய்வூதிய விவரப் புதுப்பிப்பு டெமோ படிவம்',
    formOpenedAskReady: (formTitle, total, fieldNamesList) =>
      `நான் ${formTitle} திறந்துள்ளேன். இதில் ${total} விவரங்கள் உள்ளன: ${fieldNamesList}. இப்போது இந்தப் படிவத்தை நிரப்பத் தயாராக இருக்கிறீர்களா? தயாரானதும் ஆம் என்று சொல்லுங்கள், அல்லது காகிதப் படிவத்தை ஸ்கேன் செய்ய படிவம் ஸ்கேன் செய் என்று சொல்லுங்கள்.`,
    scannedFormOpenedAskReady: (formTitle, purpose, total, hasSensitive) =>
      `ஸ்கேன் செய்யப்பட்ட ${formTitle} படிவத்தைத் திறந்துள்ளேன். ${purpose}${hasSensitive ? ' தனிப்பட்ட தகவல்களை உங்கள் சாதனத்தில் நேரடியாக உள்ளிட வேண்டும்.' : ''} ${total > 0 ? `குரல் மூலம் நிரப்ப ${total} விவரங்கள் உள்ளன. இப்போது இந்தப் படிவத்தை நிரப்பத் தயாராக இருக்கிறீர்களா? தொடங்க ஆம் என்று சொல்லுங்கள்.` : 'தனிப்பட்ட தகவல்களை உங்கள் சாதனத்தில் நிரப்பலாம்.'}`,
    formStartStep: (step, total, fieldLabel) =>
      `நல்லது, இப்போது படிப்படியாகப் படிவத்தை நிரப்பத் தொடங்குவோம். படி ${step} / ${total}: தயவுசெய்து உங்கள் ${fieldLabel} சொல்லுங்கள்.`,
    formNotReadyYet: 'பரவாயில்லை. படிவத்தை நிரப்பத் தயாரானதும் ஆம் என்று சொல்லுங்கள், அல்லது படிவம் ஸ்கேன் செய்யச் சொல்லுங்கள்.',
    formIntroPrefix: '7 படிகள் கொண்ட ஓய்வூதிய விவர டெமோ படிவத்தைத் திறந்துள்ளேன். ஒவ்வொரு தகவலாகக் கேட்கிறேன்.',
    formStepAsk: (step, total, fieldLabel) =>
      `படி ${step} / ${total}: தயவுசெய்து உங்கள் ${fieldLabel} சொல்லுங்கள்.`,
    formSavedNext: (fieldLabel, value, step, total, nextLabel) =>
      `${fieldLabel} ${value} என சேமிக்கப்பட்டது. இப்போது படி ${step} / ${total}: தயவுசெய்து உங்கள் ${nextLabel} சொல்லுங்கள்.`,
    formReviewSummary: (itemsSummary) =>
      `அனைத்து தகவல்களும் நிரப்பப்பட்டன. உங்கள் பதில்களைப் படித்துக் காட்டுகிறேன்: ${itemsSummary}. இவை அனைத்தும் சரியா? படிவத்தைச் சமர்ப்பிக்கவா? உறுதிப்படுத்த ஆம் என்று சொல்லுங்கள், அல்லது எதை மாற்ற வேண்டும் என்று கூறுங்கள்.`,
    formEmptyVal: 'காலி',
    referenceAnnounce: (ref) => `குறிப்பு எண் ${ref}.`,
    deliveryLabel: 'டெலிவரி',
    searchNoResults: (query) =>
      `${query} க்குப் பொருத்தமான பொருட்கள் எதுவும் கிடைக்கவில்லை. பால், அரிசி, மாவு, பருப்பு, தேநீர் அல்லது முட்டை எனத் தேடுங்கள்.`,
    searchFoundOptions: (count, itemsText) =>
      `${count} விருப்பங்கள் கிடைத்துள்ளன. ${itemsText}. எதைச் சேர்க்க வேண்டும்?`,
    addedToCartMsg: (qty, itemLabel, totalText) =>
      `${qty} ${itemLabel} கூடையில் சேர்க்கப்பட்டது. உங்கள் மொத்தத் தொகை இப்போது ${totalText}.`,
    removedFromCartEmpty: (itemLabel) =>
      `${itemLabel} நீக்கப்பட்டது. உங்கள் கூடை இப்போது காலியாக உள்ளது.`,
    removedFromCartTotal: (itemLabel, totalText) =>
      `${itemLabel} நீக்கப்பட்டது. உங்கள் மொத்தத் தொகை இப்போது ${totalText}.`,
    compareSameUnit: (firstLabel, firstPerUnit, secondLabel, secondPerUnit, unitLabel, cheaperLabel) =>
      `${firstLabel} விலை ஒரு ${unitLabel} க்கு ${firstPerUnit}. ${secondLabel} விலை ஒரு ${unitLabel} க்கு ${secondPerUnit}. ஒரு ${unitLabel} க்கு ${cheaperLabel} விலை குறைவு.`,
    compareDiffUnit: (firstLabel, firstPrice, secondLabel, secondPrice) =>
      `${firstLabel} விலை ${firstPrice}, மற்றும் ${secondLabel} விலை ${secondPrice}.`,
    cartSummaryMsg: (itemsText, totalText) =>
      `உங்கள் கூடையில் ${itemsText} உள்ளன. மொத்தத் தொகை ${totalText}.`,
    orderConfirmPrompt: (itemsText, totalText) =>
      `உங்கள் டெமோ ஆர்டரில் ${itemsText} உள்ளன, மொத்தம் ${totalText}. இந்த டெமோ ஆர்டரை வைக்கவா? உறுதிப்படுத்த ஆம் என்று சொல்லுங்கள்.`,
    orderConfirmedMsg: (orderId, totalText) =>
      `ஆர்டர் ஐடி ${orderId}. மொத்தத் தொகை ${totalText}.`,
    docAmountsPrefix: 'தொகைகள்:',
    docDeadlinesPrefix: 'கடைசி தேதிகள்:',
    docScannedIntro: (docType, summary, amountsPart, deadlinesPart) =>
      `${docType}. ${summary} ${amountsPart} ${deadlinesPart} இந்த ஆவணத்தைப் பற்றி எதையும் என்னிடம் கேட்கலாம்.`.replace(/\s+/g, ' ').trim(),
    tabFormAnnounce: 'படிவம் நிரப்பும் பகுதி திறக்கப்பட்டது. குரல் மூலம் ஓய்வூதியப் படிவத்தை நிரப்பலாம், அல்லது படிவம் ஸ்கேன் செய்யச் சொல்லலாம்.',
    tabShoppingAnnounce: 'ஷாப்பிங் பகுதி திறக்கப்பட்டது. பால், அரிசி அல்லது மாவு என எதைத் தேட வேண்டும் என்று சொல்லுங்கள்.',
    tabDocumentAnnounce: 'ஆவணம் படிக்கும் பகுதி திறக்கப்பட்டது. ரசீது அல்லது கடிதத்தைத் தேர்வு செய்ய பதிவேற்று பொத்தான் அல்லது U விசையை அழுத்தவும்.',
    tabHomeAnnounce: 'முகப்பு திறக்கப்பட்டது. படிவம் நிரப்பவா, ஷாப்பிங் செய்யவா, அல்லது ஆவணம் படிக்கவா என்று சொல்லுங்கள்.',
    askNameFirst: 'ஸ்வரசாத்திக்கு நல்வரவு! நாம் தொடங்குவதற்கு முன், உங்கள் பெயர் என்ன?',
    welcomeBackNamed: (name, askLanguageToo) =>
      askLanguageToo
        ? `மீண்டும் வருக, ${name}! இன்று நீங்கள் எந்த மொழியை விரும்புகிறீர்கள்: தமிழ், இந்தி, ஆங்கிலம், கன்னடம், தெலுங்கு, வங்காளம் அல்லது மராத்தி?`
        : `மீண்டும் வருக, ${name}! படிவங்களை நிரப்பவும், மளிகை வாங்கவும், ஆவணங்களைப் படிக்கவும் நான் உதவுவேன். இன்று நான் எப்படி உதவ முடியும்?`,
    formReadAloud: (formTitle, fieldsSummary, remainingCount) =>
      `${formTitle}. இதில் உள்ள விவரங்கள்: ${fieldsSummary}. ${remainingCount > 0 ? `இன்னும் ${remainingCount} விவரங்கள் நிரப்ப வேண்டியுள்ளன. நிரப்ப ஆம் என்று சொல்லுங்கள்.` : 'அனைத்து விவரங்களும் நிரப்பப்பட்டன. சமர்ப்பிக்கவா?'}`,
    noDocumentLoaded: 'இன்னும் எந்த ஆவணமும் பதிவேற்றப்படவில்லை. ரசீது, கடிதம் அல்லது பிடிஎஃப் தேர்வு செய்ய பதிவேற்று பொத்தான் அல்லது U விசையை அழுத்தவும்.',
  },
  'te-IN': {
    pleaseRepeat: 'క్షమించండి, నాకు సరిగ్గా వినిపించలేదు, దయచేసి మళ్లీ చెప్పండి.',
    listeningPaused: 'వినడం ఆపబడింది. సిద్ధంగా ఉన్నప్పుడు రెస్యూమ్ అని చెప్పండి.',
    resumingListening: 'మళ్లీ వింటున్నాను. నేను ఎలా సహాయం చేయగలను?',
    networkError: 'నెట్‌వర్క్ సమస్య ఉంది, మళ్లీ ప్రయత్నిస్తాను.',
    networkFailed: 'కనెక్ట్ అవ్వడం లేదు. మీరు క్రింద టైప్ చేయవచ్చు.',
    micDenied: 'మైక్రోఫోన్ అనుమతి నిరాకరించబడింది. దయచేసి అనుమతి ఇచ్చి మళ్లీ ప్రయత్నించండి.',
    listeningExplainer: 'మైక్రోఫోన్ ఆన్‌లో ఉంది. నేను మాట్లాడిన తర్వాత స్వయంచాలకంగా వింటాను.',
    fileTooBig: 'ఈ ఫైల్ 8 ఎంబీ కంటే పెద్దదిగా ఉంది. దయచేసి చిన్న ఫైల్ ఎంచుకోండి.',
    unreadableFile: 'ఈ ఫైల్ స్పష్టంగా చదవలేకపోయాను. స్పష్టమైన ఫోటో లేదా పిడిఎఫ్ ఇవ్వండి.',
    uploadFormInstruction: 'దయచేసి అప్‌లోడ్ బటన్ నొక్కండి. ఇది ఫారమ్ విభాగంలో మొదటి బటన్, లేదా U కీ నొక్కండి.',
    uploadDocInstruction: 'దయచేసి డాక్యుమెంట్ అప్‌లోడ్ బటన్ నొక్కండి, లేదా U కీ నొక్కండి.',
    silenceTypedHint: 'క్రింద టైప్ చేసే బాక్స్ అందుబాటులో ఉంది. అక్కడికి వెళ్తున్నాను.',
    otpInstruction: 'మీ ఫోన్‌కు ఒక ఓటీపీ పంపబడింది. దయచేసి దానిని మీ పరికరంలోని బాక్స్‌లో టైప్ చేయండి, నేను దానిని వినలేను లేదా చూడలేను.',
    otpInvalid: 'ఆ ఓటీపీ సరిపోలలేదు. దయచేసి డెమో ఓటీపీ చూసి మళ్లీ ప్రయత్నించండి.',
    otpVerified: 'ఓటీపీ ధృవీకరించబడింది. మీ డెమో ఫారమ్ సమర్పించబడుతోంది.',
    invalidPhone: 'దయచేసి 6, 7, 8 లేదా 9 తో ప్రారంభమయ్యే 10 అంకెల మొబైల్ నంబర్ ఇవ్వండి.',
    invalidEmail: 'ఈ ఇమెయిల్ చిరునామా సరిగ్గా లేదు. దయచేసి మళ్లీ చెప్పండి.',
    invalidDob: 'దయచేసి సరైన పాత పుట్టిన తేదీ ఇవ్వండి.',
    invalidLast4: 'దయచేసి చివరి 4 అంకెలు మాత్రమే ఇవ్వండి.',
    invalidNumber: 'దయచేసి సరైన సంఖ్య ఇవ్వండి.',
    invalidRequired: 'దయచేసి సరైన విలువ ఇవ్వండి.',
    formSubmitted: 'మీ డెమో పెన్షన్ ఫారమ్ పూర్తయింది. ఇది డెమో మాత్రమే, ఏ శాఖకు పంపబడలేదు.',
    scannedFormSubmitted: 'మీ స్కాన్ చేసిన ఫారమ్ పూర్తయింది. ఇది డెమో మాత్రమే.',
    orderPlaced: 'మీ డెమో ఆర్డర్ చేయబడింది. ఇది నిజమైన కొనుగోలు కాదు.',
    cartEmpty: 'మీ కార్ట్ ఖాళీగా ఉంది. ఏమి వెతకాలో చెప్పండి.',
    askConfirmForm: 'సమర్పించమంటారా? నిర్ధారించడానికి అవును అని చెప్పండి.',
    askConfirmOrder: 'ఈ డెమో ఆర్డర్ చేయమంటారా? నిర్ధారించడానికి అవును అని చెప్పండి.',
    cancelled: 'సరే, నేను దానిని రద్దు చేశాను.',
    sensitiveFieldSkip: 'ఇది వ్యక్తిగత సమాచారం. దయచేసి మీ పరికరంలో నేరుగా టైప్ చేయండి.',
    bookingComingSoon: 'బుకింగ్ త్వరలో వస్తోంది. ప్రస్తుతం ఫారమ్‌లు, షాపింగ్ మరియు పత్రాలు చదవడానికి సహాయం చేయగలను.',
    statusListening: 'వింటున్నాను…',
    statusThinking: 'ఆలోచిస్తున్నాను…',
    statusSpeaking: 'మాట్లాడుతున్నాను…',
    statusPaused: 'ఆపబడింది',
    statusIdle: 'సిద్ధం',
    helpIntro: 'సహాయ మోడ్ ప్రారంభమైంది. వాయిస్ కంట్రోల్, ఫారమ్ స్కానింగ్ మరియు షాపింగ్ గురించి వివరిస్తాను. ముందుగా, వాయిస్ కంట్రోల్‌లో బటన్ నొక్కకుండానే మాట్లాడవచ్చు, నేను మాట్లాడుతున్నప్పుడే మధ్యలో మాట్లాడవచ్చు, లేదా ఆపడానికి ఆపు అని చెప్పవచ్చు. తర్వాత అంశం కోసం నెక్స్ట్ చెప్పండి, ప్రశ్న అడగండి, లేదా బయటకు రావడానికి ఎగ్జిట్ హెల్ప్ చెప్పండి.',
    helpVoice: 'వాయిస్ కంట్రోల్ కోసం బీప్ తర్వాత మాట్లాడండి, నేను స్వయంచాలకంగా వింటాను. నేను మాట్లాడుతుండగానే మీరు మాట్లాడవచ్చు, భాష మార్చవచ్చు, లేదా ఆపడానికి ఆపు అని చెప్పవచ్చు.',
    helpForm: 'ఫారమ్ స్కాన్ చేయడానికి ఫారమ్ నింపండి లో అప్‌లోడ్ బటన్ లేదా U కీ నొక్కి ఫోటో లేదా పిడిఎఫ్ ఎంచుకోండి. నేను ఒక్కొక్క ప్రశ్న అడుగుతాను మరియు వ్యక్తిగత వివరాలను మీ పరికరంలోనే ఉంచుతాను.',
    helpShopping: 'షాపింగ్ కోసం పాలు లేదా బియ్యం అని వెతికి, మొదటి రెండు వస్తువులను పోల్చమని చెప్పి, కార్ట్‌లో చేర్చండి. మొత్తం ధర చెప్పి మీరు అవును అన్న తర్వాతే డెమో ఆర్డర్ చేస్తాను.',
    helpExit: 'సహాయ మోడ్ నుండి బయటకు వచ్చాము. ఇప్పుడు ఎలా సహాయం చేయగలను?',
    pensionFieldLabels: {
      fullName: 'పూర్తి పేరు',
      phone: '10 అంకెల మొబైల్ నంబర్',
      email: 'ఇమెయిల్ చిరునామా',
      dob: 'పుట్టిన తేదీ',
      aadhaarLast4: 'ఆధార్ చివరి 4 అంకెలు',
      bankAccountLast4: 'బ్యాంక్ ఖాతా చివరి 4 అంకెలు',
      address: 'ఇంటి చిరునామా',
    },
    languageConfirmed: 'తెలుగు ఎంచుకోబడింది. ఇకపై మన పూర్తి సంభాషణ తెలుగులోనే జరుగుతుంది. నేను ఎలా సహాయం చేయగలను?',
    formTitlePension: 'పెన్షన్ వివరాల నవీకరణ డెమో ఫారమ్',
    formOpenedAskReady: (formTitle, total, fieldNamesList) =>
      `నేను ${formTitle} తెరిచాను. ఇందులో ${total} వివరాలు ఉన్నాయి: ${fieldNamesList}. మీరు ఇప్పుడు ఈ ఫారమ్ నింపడానికి సిద్ధంగా ఉన్నారా? సిద్ధంగా ఉంటే అవును అని చెప్పండి, లేదా కాగితపు ఫారమ్ స్కాన్ చేయడానికి ఫారమ్ స్కాన్ చేయండి అని చెప్పండి.`,
    scannedFormOpenedAskReady: (formTitle, purpose, total, hasSensitive) =>
      `నేను స్కాన్ చేసిన ${formTitle} ఫారమ్ తెరిచాను. ${purpose}${hasSensitive ? ' వ్యక్తిగత వివరాలను మీ పరికరంలో మీరే టైప్ చేయాలి.' : ''} ${total > 0 ? `వాయిస్ ద్వారా నింపడానికి ${total} వివరాలు ఉన్నాయి. మీరు ఇప్పుడు ఈ ఫారమ్ నింపడానికి సిద్ధంగా ఉన్నారా? ప్రారంభించడానికి అవును అని చెప్పండి.` : 'మీరు వ్యక్తిగత వివరాలను మీ పరికరంలో నింపవచ్చు.'}`,
    formStartStep: (step, total, fieldLabel) =>
      `బాగుంది, ఇప్పుడు ఒక్కొక్కటిగా ఫారమ్ నింపడం ప్రారంభిద్దాం. దశ ${step} / ${total}: దయచేసి మీ ${fieldLabel} చెప్పండి.`,
    formNotReadyYet: 'పర్వాలేదు. మీరు ఫారమ్ నింపడానికి సిద్ధమైనప్పుడు అవును అని చెప్పండి, లేదా ఫారమ్ స్కాన్ చేయమని చెప్పండి.',
    formIntroPrefix: '7 దశల పెన్షన్ వివరాల డెమో ఫారమ్ తెరిచాను. ఒక్కొక్క సమాచారం అడుగుతాను.',
    formStepAsk: (step, total, fieldLabel) =>
      `దశ ${step} / ${total}: దయచేసి మీ ${fieldLabel} చెప్పండి.`,
    formSavedNext: (fieldLabel, value, step, total, nextLabel) =>
      `${fieldLabel} ${value} గా సేవ్ చేయబడింది. ఇప్పుడు దశ ${step} / ${total}: దయచేసి మీ ${nextLabel} చెప్పండి.`,
    formReviewSummary: (itemsSummary) =>
      `అన్ని వివరాలు పూర్తయ్యాయి. మీ సమాధానాలను చదివి వినిపిస్తున్నాను: ${itemsSummary}. ఇవన్నీ సరైనవేనా? ఫారమ్ సమర్పించమంటారా? నిర్ధారించడానికి అవును చెప్పండి, లేదా ఏది మార్చాలో చెప్పండి.`,
    formEmptyVal: 'ఖాళీ',
    referenceAnnounce: (ref) => `రిఫరెన్స్ నంబర్ ${ref}.`,
    deliveryLabel: 'డెలివరీ',
    searchNoResults: (query) =>
      `${query} కు సరిపోయే వస్తువులు ఏవీ దొరకలేదు. దయచేసి పాలు, బియ్యం, పిండి, పప్పు, టీ లేదా గుడ్లు అని వెతకండి.`,
    searchFoundOptions: (count, itemsText) =>
      `నాకు ${count} ఎంపికలు దొరికాయి. ${itemsText}. ఏది జోడించమంటారు?`,
    addedToCartMsg: (qty, itemLabel, totalText) =>
      `${qty} ${itemLabel} కార్ట్‌లో చేర్చబడింది. ఇప్పుడు మీ కార్ట్ మొత్తం ${totalText}.`,
    removedFromCartEmpty: (itemLabel) =>
      `${itemLabel} తీసివేయబడింది. ఇప్పుడు మీ కార్ట్ ఖాళీగా ఉంది.`,
    removedFromCartTotal: (itemLabel, totalText) =>
      `${itemLabel} తీసివేయబడింది. ఇప్పుడు మీ కార్ట్ మొత్తం ${totalText}.`,
    compareSameUnit: (firstLabel, firstPerUnit, secondLabel, secondPerUnit, unitLabel, cheaperLabel) =>
      `${firstLabel} ధర ఒక ${unitLabel} కు ${firstPerUnit}. ${secondLabel} ధర ఒక ${unitLabel} కు ${secondPerUnit}. ఒక ${unitLabel} కు ${cheaperLabel} తక్కువ ధరలో ఉంది.`,
    compareDiffUnit: (firstLabel, firstPrice, secondLabel, secondPrice) =>
      `${firstLabel} ధర ${firstPrice}, మరియు ${secondLabel} ధర ${secondPrice}.`,
    cartSummaryMsg: (itemsText, totalText) =>
      `మీ కార్ట్‌లో ${itemsText} ఉన్నాయి. మొత్తం ధర ${totalText}.`,
    orderConfirmPrompt: (itemsText, totalText) =>
      `మీ డెమో ఆర్డర్‌లో ${itemsText} ఉన్నాయి, మొత్తం ${totalText}. ఈ డెమో ఆర్డర్ చేయమంటారా? నిర్ధారించడానికి అవును అని చెప్పండి.`,
    orderConfirmedMsg: (orderId, totalText) =>
      `ఆర్డర్ ఐడీ ${orderId}. మొత్తం ధర ${totalText}.`,
    docAmountsPrefix: 'మొత్తాలు:',
    docDeadlinesPrefix: 'చివరి తేదీలు:',
    docScannedIntro: (docType, summary, amountsPart, deadlinesPart) =>
      `${docType}. ${summary} ${amountsPart} ${deadlinesPart} ఈ పత్రం గురించి మీరు ఏదైనా అడగవచ్చు.`.replace(/\s+/g, ' ').trim(),
    tabFormAnnounce: 'ఫారమ్ నింపే భాగం తెరవబడింది. వాయిస్ ద్వారా పెన్షన్ ఫారమ్ నింపవచ్చు, లేదా ఫారమ్ స్కాన్ చేయమని చెప్పవచ్చు.',
    tabShoppingAnnounce: 'షాపింగ్ భాగం తెరవబడింది. పాలు, బియ్యం లేదా పిండి ఏమి వెతకాలో చెప్పండి.',
    tabDocumentAnnounce: 'పత్రం చదివే భాగం తెరవబడింది. బిల్లు లేదా లేఖ ఎంచుకోవడానికి అప్‌లోడ్ బటన్ లేదా U కీ నొక్కండి.',
    tabHomeAnnounce: 'హోమ్ తెరవబడింది. ఫారమ్ నింపాలా, షాపింగ్ చేయాలా లేదా పత్రం చదవాలా అని చెప్పండి.',
    askNameFirst: 'స్వరసాథీకి స్వాగతం! మనం ప్రారంభించే ముందు, మీ పేరు ఏమిటి?',
    welcomeBackNamed: (name, askLanguageToo) =>
      askLanguageToo
        ? `మళ్లీ స్వాగతం, ${name}! ఈరోజు మీరు ఏ భాషను ఎంచుకుంటారు: తెలుగు, హిందీ, ఇంగ్లీష్, కన్నడ, తమిళం, బెంగాలీ లేదా మరాఠీ?`
        : `మళ్లీ స్వాగతం, ${name}! ఫారమ్‌లు నింపడానికి, కిరాణా షాపింగ్ చేయడానికి లేదా పత్రాలు చదవడానికి నేను సహాయం చేయగలను. ఈరోజు నేను ఎలా సహాయం చేయగలను?`,
    formReadAloud: (formTitle, fieldsSummary, remainingCount) =>
      `${formTitle}. ఇందులో ఉన్న వివరాలు: ${fieldsSummary}. ${remainingCount > 0 ? `ఇంకా ${remainingCount} వివరాలు నింపాల్సి ఉంది. నింపడానికి అవును అని చెప్పండి.` : 'అన్ని వివరాలు నింపబడ్డాయి. సమర్పించమంటారా?'}`,
    noDocumentLoaded: 'ఇంకా ఏ పత్రం అప్‌లోడ్ చేయలేదు. బిల్లు, లేఖ లేదా పిడిఎఫ్ ఎంచుకోవడానికి అప్‌లోడ్ బటన్ లేదా U కీ నొక్కండి.',
  },
  'bn-IN': {
    pleaseRepeat: 'দুঃখিত, আমি বুঝতে পারিনি, অনুগ্রহ করে আবার বলুন।',
    listeningPaused: 'শোনা থামানো হয়েছে। প্রস্তুত হলে রিজিউম বলুন।',
    resumingListening: 'আবার শুনছি। আমি কীভাবে সাহায্য করতে পারি?',
    networkError: 'সংযোগে সমস্যা হচ্ছে, আমি আবার চেষ্টা করছি।',
    networkFailed: 'সংযোগ করা যাচ্ছে না। আপনি নিচে টাইপ করতে পারেন।',
    micDenied: 'মাইক্রোফোনের অনুমতি দেওয়া হয়নি। অনুগ্রহ করে অনুমতি দিন এবং পুনরায় চেষ্টা করুন।',
    listeningExplainer: 'মাইক্রোফোন চালু আছে। আমার বলার পর আমি নিজেই শুনতে থাকব।',
    fileTooBig: 'এই ফাইলটি ৮ মেগাবাইটের চেয়ে বড়। অনুগ্রহ করে ছোট ফাইল বেছে নিন।',
    unreadableFile: 'আমি ফাইলটি পরিষ্কারভাবে পড়তে পারিনি। অনুগ্রহ করে পরিষ্কার ছবি বা পিডিএফ দিন।',
    uploadFormInstruction: 'অনুগ্রহ করে আপলোড বোতাম চাপুন। এটি ফর্ম এলাকার প্রথম বোতাম, অথবা U কী চাপুন।',
    uploadDocInstruction: 'অনুগ্রহ করে ডকুমেন্ট আপলোড বোতাম চাপুন, অথবা U কী চাপুন।',
    silenceTypedHint: 'নিচে টাইপ করার বক্স রয়েছে। সেখানে ফোকাস সরানো হচ্ছে।',
    otpInstruction: 'আপনার ফোনে একটি ওটিপি পাঠানো হয়েছে। অনুগ্রহ করে এটি আপনার ডিভাইসের বক্সে টাইপ করুন, আমি এটি শুনতে বা দেখতে পারি না।',
    otpInvalid: 'ওটিপি মেলেনি। অনুগ্রহ করে ডেমো ওটিপি দেখে আবার চেষ্টা করুন।',
    otpVerified: 'ওটিপি যাচাই হয়েছে। আপনার ডেমো ফর্ম জমা দেওয়া হচ্ছে।',
    invalidPhone: 'অনুগ্রহ করে ৬, ৭, ৮ বা ৯ দিয়ে শুরু হওয়া ১০ সংখ্যার মোবাইল নম্বর দিন।',
    invalidEmail: 'এই ইমেইল ঠিকানাটি সঠিক নয়। অনুগ্রহ করে আবার বলুন।',
    invalidDob: 'অনুগ্রহ করে সঠিক জন্ম তারিখ দিন।',
    invalidLast4: 'অনুগ্রহ করে শুধু শেষ ৪টি সংখ্যা দিন।',
    invalidNumber: 'অনুগ্রহ করে সঠিক সংখ্যা দিন।',
    invalidRequired: 'অনুগ্রহ করে সঠিক তথ্য দিন।',
    formSubmitted: 'আপনার ডেমো পেনশন ফর্ম সম্পন্ন হয়েছে। এটি কেবল ডেমো, কোনো দপ্তরে পাঠানো হয়নি।',
    scannedFormSubmitted: 'আপনার স্ক্যান করা ফর্ম সম্পন্ন হয়েছে। এটি ডেমো, কোথাও পাঠানো হয়নি।',
    orderPlaced: 'আপনার ডেমো অর্ডার সম্পন্ন হয়েছে। এটি আসল কেনাকাটা নয়।',
    cartEmpty: 'আপনার কার্ট খালি। কী খুঁজতে চান বলুন।',
    askConfirmForm: 'আমি কি জমা দেব? নিশ্চিত করতে হ্যাঁ বলুন।',
    askConfirmOrder: 'আমি কি এই ডেমো অর্ডার করব? নিশ্চিত করতে হ্যাঁ বলুন।',
    cancelled: 'ঠিক আছে, আমি সেটি বাতিল করেছি।',
    sensitiveFieldSkip: 'এটি ব্যক্তিগত তথ্য। অনুগ্রহ করে সরাসরি আপনার ডিভাইসে টাইপ করুন।',
    bookingComingSoon: 'বুকিং সুবিধা শীঘ্রই আসছে। এখন আমি ফর্ম পূরণ, কেনাকাটা ও নথি পড়তে সাহায্য করতে পারি।',
    statusListening: 'শুনছি…',
    statusThinking: 'ভাবছি…',
    statusSpeaking: 'বলছি…',
    statusPaused: 'থামানো',
    statusIdle: 'প্রস্তুত',
    helpIntro: 'হেল্প মোড চালু হয়েছে। আমি আপনাকে ভয়েস কন্ট্রোল, ফর্ম স্ক্যানিং ও শপিং সম্পর্কে সহজভাবে বলব। প্রথমে, ভয়েস কন্ট্রোলে বোতাম না চেপেই কথা বলতে পারবেন, আমার কথার মাঝেই কথা বলতে পারবেন, অথবা থামতে থামো বলতে পারবেন। পরের ধাপের জন্য নেক্সট বলুন, প্রশ্ন করুন, বা বের হতে এক্সিট হেল্প বলুন।',
    helpVoice: 'ভয়েস কন্ট্রোলের জন্য বিপ শব্দের পর কথা বলুন, আমি নিজেই শুনব। আমার বলার সময়ই আপনি কথা বলতে পারেন, ভাষা বদলাতে পারেন, বা থামো বলতে পারেন।',
    helpForm: 'ফর্ম স্ক্যান করতে ফর্ম পূরণ অংশে আপলোড বোতাম বা U কী চেপে ছবি বা পিডিএফ দিন। আমি একটি করে প্রশ্ন করব এবং ব্যক্তিগত তথ্য আপনার ডিভাইসেই রাখব।',
    helpShopping: 'কেনাকাটার জন্য দুধ বা চাল খুঁজে প্রথম দুটি জিনিস তুলনা করতে বলুন এবং কার্টে যোগ করুন। আমি মোট দাম বলে আপনার হ্যাঁ শোনার পরই ডেমো অর্ডার করব।',
    helpExit: 'হেল্প মোড বন্ধ হয়েছে। এখন কীভাবে সাহায্য করতে পারি?',
    pensionFieldLabels: {
      fullName: 'পুরো নাম',
      phone: '১০ সংখ্যার মোবাইল নম্বর',
      email: 'ইমেইল ঠিকানা',
      dob: 'জন্ম তারিখ',
      aadhaarLast4: 'আধারের শেষ ৪টি সংখ্যা',
      bankAccountLast4: 'ব্যাংক অ্যাকাউন্টের শেষ ৪টি সংখ্যা',
      address: 'বাড়ির ঠিকানা',
    },
    languageConfirmed: 'বাংলা নির্বাচন করা হয়েছে। এখন থেকে আমাদের সম্পূর্ণ কথোপকথন বাংলাতেই হবে। আমি কীভাবে সাহায্য করতে পারি?',
    formTitlePension: 'পেনশন তথ্য আপডেট ডেমো ফর্ম',
    formOpenedAskReady: (formTitle, total, fieldNamesList) =>
      `আমি ${formTitle} খুলেছি। এতে ${total}টি তথ্য রয়েছে: ${fieldNamesList}। আপনি কি এখন এই ফর্মটি পূরণ করতে প্রস্তুত? প্রস্তুত হলে হ্যাঁ বলুন, অথবা কাগজের ফর্ম স্ক্যান করতে ফর্ম স্ক্যান করুন বলুন।`,
    scannedFormOpenedAskReady: (formTitle, purpose, total, hasSensitive) =>
      `আমি স্ক্যান করা ${formTitle} ফর্মটি খুলেছি। ${purpose}${hasSensitive ? ' ব্যক্তিগত তথ্য আপনার ডিভাইসে আপনাকেই টাইপ করতে হবে।' : ''} ${total > 0 ? `ভয়েসে পূরণ করার জন্য ${total}টি তথ্য রয়েছে। আপনি কি এখন এই ফর্মটি পূরণ করতে প্রস্তুত? শুরু করতে হ্যাঁ বলুন।` : 'আপনি ব্যক্তিগত তথ্য আপনার ডিভাইসে পূরণ করতে পারেন।'}`,
    formStartStep: (step, total, fieldLabel) =>
      `ভালো, এবার একের পর এক ফর্ম পূরণ শুরু করা যাক। ধাপ ${step} / ${total}: অনুগ্রহ করে আপনার ${fieldLabel} বলুন।`,
    formNotReadyYet: 'কোনো সমস্যা নেই। যখন এই ফর্মটি পূরণ করতে প্রস্তুত হবেন তখন হ্যাঁ বলুন, অথবা ফর্ম স্ক্যান করতে বলুন।',
    formIntroPrefix: 'আমি ৭ ধাপের পেনশন তথ্য ডেমো ফর্ম খুলেছি। আমি একটি করে তথ্য জিজ্ঞাসা করব।',
    formStepAsk: (step, total, fieldLabel) =>
      `ধাপ ${step} / ${total}: অনুগ্রহ করে আপনার ${fieldLabel} বলুন।`,
    formSavedNext: (fieldLabel, value, step, total, nextLabel) =>
      `${fieldLabel} হিসেবে ${value} সংরক্ষিত হয়েছে। এবার ধাপ ${step} / ${total}: অনুগ্রহ করে আপনার ${nextLabel} বলুন।`,
    formReviewSummary: (itemsSummary) =>
      `সব তথ্য পূরণ হয়েছে। আমি আপনার উত্তরগুলো পড়ে শোনাচ্ছি: ${itemsSummary}। সব কি সঠিক আছে? আমি কি ফর্ম জমা দেব? নিশ্চিত করতে হ্যাঁ বলুন, অথবা কী বদলাতে হবে জানান।`,
    formEmptyVal: 'খালি',
    referenceAnnounce: (ref) => `রেফারেন্স নম্বর ${ref}।`,
    deliveryLabel: 'ডেলিভারি',
    searchNoResults: (query) =>
      `${query}-এর সাথে মেলে এমন কোনো পণ্য পাওয়া যায়নি। অনুগ্রহ করে দুধ, চাল, আটা, ডাল, চা বা ডিম বলে দেখুন।`,
    searchFoundOptions: (count, itemsText) =>
      `আমি ${count}টি বিকল্প পেয়েছি। ${itemsText}। কোনটি কার্টে যোগ করব?`,
    addedToCartMsg: (qty, itemLabel, totalText) =>
      `${qty} ${itemLabel} কার্টে যোগ করা হয়েছে। আপনার কার্টের মোট মূল্য এখন ${totalText}।`,
    removedFromCartEmpty: (itemLabel) =>
      `${itemLabel} সরানো হয়েছে। আপনার কার্ট এখন খালি।`,
    removedFromCartTotal: (itemLabel, totalText) =>
      `${itemLabel} সরানো হয়েছে। আপনার কার্টের মোট মূল্য এখন ${totalText}।`,
    compareSameUnit: (firstLabel, firstPerUnit, secondLabel, secondPerUnit, unitLabel, cheaperLabel) =>
      `${firstLabel}-এর দাম প্রতি ${unitLabel} ${firstPerUnit}। ${secondLabel}-এর দাম প্রতি ${unitLabel} ${secondPerUnit}। প্রতি ${unitLabel} ${cheaperLabel} বেশি সাশ্রয়ী।`,
    compareDiffUnit: (firstLabel, firstPrice, secondLabel, secondPrice) =>
      `${firstLabel}-এর দাম ${firstPrice}, এবং ${secondLabel}-এর দাম ${secondPrice}।`,
    cartSummaryMsg: (itemsText, totalText) =>
      `আপনার কার্টে ${itemsText} আছে। মোট দাম ${totalText}।`,
    orderConfirmPrompt: (itemsText, totalText) =>
      `আপনার ডেমো অর্ডারে ${itemsText} আছে, মোট ${totalText}। আমি কি এই ডেমো অর্ডার করব? নিশ্চিত করতে হ্যাঁ বলুন।`,
    orderConfirmedMsg: (orderId, totalText) =>
      `অর্ডার আইডি ${orderId}। মোট ছিল ${totalText}।`,
    docAmountsPrefix: 'পরিমাণ:',
    docDeadlinesPrefix: 'শেষ তারিখ:',
    docScannedIntro: (docType, summary, amountsPart, deadlinesPart) =>
      `${docType}। ${summary} ${amountsPart} ${deadlinesPart} এই নথি সম্পর্কে আপনি আমাকে যেকোনো প্রশ্ন করতে পারেন।`.replace(/\s+/g, ' ').trim(),
    tabFormAnnounce: 'ফর্ম পূরণের অংশ খোলা হয়েছে। আপনি কথা বলে পেনশন ফর্ম পূরণ করতে পারেন, অথবা ফর্ম স্ক্যান করতে বলতে পারেন।',
    tabShoppingAnnounce: 'কেনাকাটার অংশ খোলা হয়েছে। দুধ, চাল বা আটা কী খুঁজতে চান বলুন।',
    tabDocumentAnnounce: 'নথি পড়ার অংশ খোলা হয়েছে। বিল বা চিঠি বেছে নিতে আপলোড বোতাম বা U কী চাপুন।',
    tabHomeAnnounce: 'হোম খোলা হয়েছে। ফর্ম পূরণ, কেনাকাটা না নথি পড়া কোনটি করবেন বলুন।',
    askNameFirst: 'স্বরসাথীতে স্বাগতম! শুরু করার আগে, আপনার নাম কী?',
    welcomeBackNamed: (name, askLanguageToo) =>
      askLanguageToo
        ? `আবার স্বাগতম, ${name}! আজ আপনি কোন ভাষা পছন্দ করবেন: বাংলা, হিন্দি, ইংরেজি, কন্নড়, তামিল, তেলেগু নাকি মারাঠি?`
        : `আবার স্বাগতম, ${name}! আমি ফর্ম পূরণ, বাজার করা বা নথি পড়তে সাহায্য করতে পারি। আজ আপনাকে কীভাবে সাহায্য করতে পারি?`,
    formReadAloud: (formTitle, fieldsSummary, remainingCount) =>
      `${formTitle}। এতে এই তথ্যগুলো রয়েছে: ${fieldsSummary}। ${remainingCount > 0 ? `আরও ${remainingCount}টি তথ্য বাকি আছে। পূরণ করতে হ্যাঁ বলুন।` : 'সব তথ্য পূরণ হয়েছে। আমি কি জমা দেব?'}`,
    noDocumentLoaded: 'এখনও কোনো নথি আপলোড করা হয়নি। বিল, চিঠি বা পিডিএফ বাছাই করতে আপলোড বোতাম বা U কী চাপুন।',
  },
  'mr-IN': {
    pleaseRepeat: 'माफ करा, मला नीट ऐकू आले नाही, कृपया पुन्हा सांगा.',
    listeningPaused: 'ऐकणे थांबवले आहे. तयार झाल्यावर रेझ्युम म्हणा.',
    resumingListening: 'पुन्हा ऐकत आहे. मी कशी मदत करू?',
    networkError: 'कनेक्शनची समस्या आहे, मी पुन्हा प्रयत्न करत आहे.',
    networkFailed: 'संपर्क होऊ शकत नाही. तुम्ही खाली टाइप करू शकता.',
    micDenied: 'मायक्रोफोनची परवानगी नाकारली आहे. कृपया परवानगी द्या आणि पुन्हा प्रयत्न करा.',
    listeningExplainer: 'मायक्रोफोन चालू आहे. मी बोलल्यानंतर आपोआप ऐकत राहीन.',
    fileTooBig: 'ही फाइल ८ मेगाबाइटपेक्षा मोठी आहे. कृपया लहान फाइल निवडा.',
    unreadableFile: 'मला ही फाइल स्पष्ट वाचता आली नाही. कृपया स्पष्ट फोटो किंवा पीडीएफ द्या.',
    uploadFormInstruction: 'कृपया अपलोड बटण दाबा. हे फॉर्म भागातील पहिले बटण आहे, किंवा U की दाबा.',
    uploadDocInstruction: 'कृपया दस्तऐवज अपलोड बटण दाबा, किंवा U की दाबा.',
    silenceTypedHint: 'खाली टाइप करण्याची सोय आहे. तिथे फोकस नेत आहे.',
    otpInstruction: 'तुमच्या फोनवर एक ओटीपी पाठवला आहे. कृपया तो तुमच्या डिव्हाइसवरील बॉक्समध्ये टाइप करा, मी तो ऐकू किंवा पाहू शकत नाही.',
    otpInvalid: 'तो ओटीपी जुळला नाही. कृपया डेमो ओटीपी पाहून पुन्हा प्रयत्न करा.',
    otpVerified: 'ओटीपी तपासला गेला. तुमचा डेमो फॉर्म सबमिट होत आहे.',
    invalidPhone: 'कृपया ६, ७, ८ किंवा ९ ने सुरू होणारा १० अंकी मोबाइल नंबर द्या.',
    invalidEmail: 'हा ईमेल पत्ता योग्य वाटत नाही. कृपया पुन्हा सांगा.',
    invalidDob: 'कृपया योग्य जुनी जन्मतारीख द्या.',
    invalidLast4: 'कृपया फक्त शेवटचे ४ अंक द्या.',
    invalidNumber: 'कृपया योग्य संख्या द्या.',
    invalidRequired: 'कृपया योग्य माहिती द्या.',
    formSubmitted: 'तुमचा डेमो पेन्शन फॉर्म पूर्ण झाला आहे. हा फक्त डेमो आहे, कोणत्याही विभागाकडे पाठवलेला नाही.',
    scannedFormSubmitted: 'तुमचा स्कॅन केलेला फॉर्म पूर्ण झाला आहे. हा डेमो आहे.',
    orderPlaced: 'तुमची डेमो ऑर्डर दिली गेली आहे. ही खरी खरेदी नाही.',
    cartEmpty: 'तुमची कार्ट रिकामी आहे. काय शोधायचे ते सांगा.',
    askConfirmForm: 'मी सबमिट करू का? खात्री करण्यासाठी हो म्हणा.',
    askConfirmOrder: 'मी ही डेमो ऑर्डर देऊ का? खात्री करण्यासाठी हो म्हणा.',
    cancelled: 'ठीक आहे, मी ते रद्द केले.',
    sensitiveFieldSkip: 'ही खाजगी माहिती आहे. कृपया ती थेट तुमच्या डिव्हाइसवर टाइप करा.',
    bookingComingSoon: 'बुकिंग सुविधा लवकरच येत आहे. सध्या मी फॉर्म भरणे, खरेदी आणि दस्तऐवज वाचण्यास मदत करू शकते.',
    statusListening: 'ऐकत आहे…',
    statusThinking: 'विचार करत आहे…',
    statusSpeaking: 'बोलत आहे…',
    statusPaused: 'थांबले',
    statusIdle: 'तयार',
    helpIntro: 'हेल्प मोड सुरू झाला आहे. मी तुम्हाला व्हॉइस कंट्रोल, फॉर्म स्कॅनिंग आणि शॉपिंग समजावून सांगेन. प्रथम, व्हॉइस कंट्रोलमध्ये बटण न दाबता बोलता येते, मी बोलत असतानाच मध्ये बोलता येते, किंवा थांबण्यासाठी थांबा म्हणता येते. पुढे जाण्यासाठी नेक्स्ट म्हणा, प्रश्न विचारा, किंवा बाहेर पडण्यासाठी एक्झिट हेल्प म्हणा.',
    helpVoice: 'व्हॉइस कंट्रोलसाठी बीप नंतर बोला, मी आपोआप ऐकते. मी बोलत असतानाही तुम्ही बोलू शकता, भाषा बदलू शकता, किंवा थांबण्यासाठी थांबा म्हणू शकता.',
    helpForm: 'फॉर्म स्कॅन करण्यासाठी फॉर्म भरा विभागात अपलोड बटण किंवा U की दाबून फोटो किंवा पीडीएफ निवडा. मी एक-एक प्रश्न विचारेन आणि खाजगी माहिती तुमच्या डिव्हाइसवरच ठेवेन.',
    helpShopping: 'खरेदीसाठी दूध किंवा तांदूळ शोधून पहिल्या दोन वस्तूंची तुलना करण्यास सांगा आणि कार्टमध्ये जोडा. मी एकूण रक्कम सांगून तुम्ही हो म्हणाल्यावरच डेमो ऑर्डर करेन.',
    helpExit: 'हेल्प मोडमधून बाहेर आलो आहोत. आता मी कशी मदत करू?',
    pensionFieldLabels: {
      fullName: 'पूर्ण नाव',
      phone: '१० अंकी मोबाइल नंबर',
      email: 'ईमेल पत्ता',
      dob: 'जन्मतारीख',
      aadhaarLast4: 'आधारचे शेवटचे ४ अंक',
      bankAccountLast4: 'बँक खात्याचे शेवटचे ४ अंक',
      address: 'घरचा पत्ता',
    },
    languageConfirmed: 'मराठी भाषा निवडली आहे. आतापासून आपले पुढील सर्व संभाषण मराठीतच होईल. मी तुम्हाला कशी मदत करू?',
    formTitlePension: 'पेन्शन तपशील अपडेट डेमो फॉर्म',
    formOpenedAskReady: (formTitle, total, fieldNamesList) =>
      `मी ${formTitle} उघडला आहे. यात ${total} रकाने आहेत: ${fieldNamesList}. तुम्ही आता हा फॉर्म भरण्यास तयार आहात का? तयार असल्यास हो म्हणा, किंवा कागदी फॉर्म स्कॅन करण्यासाठी फॉर्म स्कॅन करा म्हणा.`,
    scannedFormOpenedAskReady: (formTitle, purpose, total, hasSensitive) =>
      `मी स्कॅन केलेला ${formTitle} फॉर्म उघडला आहे. ${purpose}${hasSensitive ? ' खाजगी माहिती तुम्हाला स्वतः तुमच्या डिव्हाइसवर टाइप करावी लागेल.' : ''} ${total > 0 ? `बोलून भरण्यासाठी ${total} रकाने आहेत. तुम्ही आता हा फॉर्म भरण्यास तयार आहात का? सुरू करण्यासाठी हो म्हणा.` : 'तुम्ही खाजगी माहिती तुमच्या डिव्हाइसवर भरू शकता.'}`,
    formStartStep: (step, total, fieldLabel) =>
      `छान, आता आपण एक-एक करून फॉर्म भरायला सुरुवात करूया. टप्पा ${step} / ${total}: कृपया तुमचे ${fieldLabel} सांगा.`,
    formNotReadyYet: 'हरकत नाही. जेव्हा तुम्ही हा फॉर्म भरण्यास तयार असाल तेव्हा हो म्हणा, किंवा फॉर्म स्कॅन करायला सांगा.',
    formIntroPrefix: 'मी ७ टप्प्यांचा पेन्शन तपशील डेमो फॉर्म उघडला आहे. मी एक-एक माहिती विचारते.',
    formStepAsk: (step, total, fieldLabel) =>
      `टप्पा ${step} / ${total}: कृपया तुमचे ${fieldLabel} सांगा.`,
    formSavedNext: (fieldLabel, value, step, total, nextLabel) =>
      `${fieldLabel} मध्ये ${value} जतन केले आहे. आता टप्पा ${step} / ${total}: कृपया तुमचे ${nextLabel} सांगा.`,
    formReviewSummary: (itemsSummary) =>
      `सर्व माहिती भरली आहे. मी तुमची उत्तरे वाचून दाखवते: ${itemsSummary}. ही सर्व माहिती बरोबर आहे का? मी फॉर्म सबमिट करू का? खात्री करण्यासाठी हो म्हणा, किंवा काय बदलायचे ते सांगा.`,
    formEmptyVal: 'रिकामे',
    referenceAnnounce: (ref) => `संदर्भ क्रमांक ${ref}.`,
    deliveryLabel: 'वितरण',
    searchNoResults: (query) =>
      `${query} शी जुळणारी कोणतीही वस्तू सापडली नाही. कृपया दूध, तांदूळ, पीठ, डाळ, चहा किंवा अंडी शोधून पहा.`,
    searchFoundOptions: (count, itemsText) =>
      `मला ${count} पर्याय सापडले आहेत. ${itemsText}. कोणते कार्टमध्ये जोडू?`,
    addedToCartMsg: (qty, itemLabel, totalText) =>
      `${qty} ${itemLabel} कार्टमध्ये जोडले आहे. आता तुमची एकूण रक्कम ${totalText} आहे.`,
    removedFromCartEmpty: (itemLabel) =>
      `${itemLabel} काढले आहे. आता तुमची कार्ट रिकामी आहे.`,
    removedFromCartTotal: (itemLabel, totalText) =>
      `${itemLabel} काढले आहे. आता तुमची एकूण रक्कम ${totalText} आहे.`,
    compareSameUnit: (firstLabel, firstPerUnit, secondLabel, secondPerUnit, unitLabel, cheaperLabel) =>
      `${firstLabel} ची किंमत प्रति ${unitLabel} ${firstPerUnit} आहे. ${secondLabel} ची किंमत प्रति ${unitLabel} ${secondPerUnit} आहे. प्रति ${unitLabel} ${cheaperLabel} अधिक स्वस्त आहे.`,
    compareDiffUnit: (firstLabel, firstPrice, secondLabel, secondPrice) =>
      `${firstLabel} ची किंमत ${firstPrice} आहे, आणि ${secondLabel} ची किंमत ${secondPrice} आहे.`,
    cartSummaryMsg: (itemsText, totalText) =>
      `तुमच्या कार्टमध्ये ${itemsText} आहे. एकूण रक्कम ${totalText} आहे.`,
    orderConfirmPrompt: (itemsText, totalText) =>
      `तुमच्या डेमो ऑर्डरमध्ये ${itemsText} आहे, एकूण ${totalText}. मी ही डेमो ऑर्डर देऊ का? खात्री करण्यासाठी हो म्हणा.`,
    orderConfirmedMsg: (orderId, totalText) =>
      `ऑर्डर आयडी ${orderId}. एकूण रक्कम ${totalText} होती.`,
    docAmountsPrefix: 'रक्कम:',
    docDeadlinesPrefix: 'अंतिम तारीख:',
    docScannedIntro: (docType, summary, amountsPart, deadlinesPart) =>
      `${docType}. ${summary} ${amountsPart} ${deadlinesPart} या दस्तऐवजाबद्दल तुम्ही मला काहीही विचारू शकता.`.replace(/\s+/g, ' ').trim(),
    tabFormAnnounce: 'फॉर्म भरण्याचा विभाग उघडला आहे. तुम्ही बोलून पेन्शन फॉर्म भरू शकता, किंवा फॉर्म स्कॅन करायला सांगू शकता.',
    tabShoppingAnnounce: 'खरेदीचा विभाग उघडला आहे. दूध, तांदूळ किंवा पीठ काय शोधायचे ते सांगा.',
    tabDocumentAnnounce: 'दस्तऐवज वाचण्याचा विभाग उघडला आहे. बिल किंवा पत्र निवडण्यासाठी अपलोड बटण किंवा U की दाबा.',
    tabHomeAnnounce: 'होम उघडले आहे. फॉर्म भरायचा, खरेदी करायची की दस्तऐवज वाचायचे ते सांगा.',
    askNameFirst: 'स्वरासाथीमध्ये तुमचे स्वागत आहे! सुरू करण्यापूर्वी, तुमचे नाव काय आहे?',
    welcomeBackNamed: (name, askLanguageToo) =>
      askLanguageToo
        ? `पुन्हा स्वागत आहे, ${name}! आज तुम्हाला कोणती भाषा आवडेल: मराठी, हिंदी, इंग्रजी, कन्नड, तमिळ, तेलुगू की बंगाली?`
        : `पुन्हा स्वागत आहे, ${name}! मी फॉर्म भरणे, किराणा खरेदी करणे किंवा दस्तऐवज वाचण्यात मदत करू शकते. आज मी कशी मदत करू?`,
    formReadAloud: (formTitle, fieldsSummary, remainingCount) =>
      `${formTitle}. यामध्ये हे रकाने आहेत: ${fieldsSummary}. ${remainingCount > 0 ? `अजून ${remainingCount} रकाने भरायचे आहेत. भरण्यासाठी हो म्हणा.` : 'सर्व रकाने भरले आहेत. मी सबमिट करू का?'}`,
    noDocumentLoaded: 'अजून कोणताही दस्तऐवज अपलोड केलेला नाही. बिल, पत्र किंवा पीडीएफ निवडण्यासाठी अपलोड बटण किंवा U की दाबा.',
  },
};

export const STOP_KEYWORDS = [
  'stop listening',
  'pause listening',
  'ruko',
  'band karo',
  'रुको',
  'बंद करो',
  'ನಿಲ್ಲಿಸು',
  'நிறுத்து',
  'ఆపు',
  'থামো',
  'थांबा',
];

export const RESUME_KEYWORDS = [
  'resume',
  'resume listening',
  'start listening',
  'shuru karo',
  'शुरू करो',
  'चला',
  'ಚಾಲನೆ ಮಾಡು',
  'தொடங்கு',
  'ప్రారంభించు',
  'শুরু করো',
  'सुरू करा',
];

export const HELP_KEYWORDS = [
  'help',
  'help mode',
  'open help',
  'start help',
  'madad',
  'मदद',
  'सहायता',
  'ಸಹಾಯ',
  'உதவி',
  'సహాయం',
  'সাহায্য',
  'मदत',
];

export const EXIT_HELP_KEYWORDS = [
  'exit help',
  'stop help',
  'close help',
  'leave help',
  'quit help',
  'madad band',
  'मदद बंद',
  'हेल्प बंद',
  'ಸಹಾಯ ನಿಲ್ಲಿಸು',
  'உதவி நிறுத்து',
  'సహాయం ఆపు',
  'সাহায্য বন্ধ',
  'मदत थांबवा',
];

export function getStrings(lang: LanguageCode | 'unknown'): LocalizedStrings {
  if (lang === 'unknown') return STRINGS['en-IN'];
  return STRINGS[lang] || STRINGS['en-IN'];
}

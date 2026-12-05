"""Wallet namespace (wallet, withdraw, add money, receipt, earnings) in all five languages.

Run: python3 scripts/i18n/ns_wallet.py  → writes src/i18n/locales/<lng>/wallet.json
Conventional terms stay Latin: PAN, KYC, TDS, IFSC, UPI, ID.
"""
import json, os

WALLET = {
 "en": {
  "title": "Wallet",
  "header": {"bank": "Payout bank account"},
  "balance": {"label": "Available balance", "hide": "Hide balance", "show": "Show balance", "withdraw": "Withdraw", "addMoney": "Add money", "pending": "Pending payout", "arrives": "Arrives {{date}}", "noPending": "Nothing pending", "totalEarned": "Total earned", "afterDeductions": "After TDS & charges"},
  "earningsLink": {"title": "Earnings", "last30": "{{amount}} in the last 30 days", "last30Hidden": "Last 30 days", "sparkLabel_one": "Income, last {{count}} day", "sparkLabel_other": "Income, last {{count}} days"},
  "history": {
   "title": "Transactions", "count_one": "{{count}} transaction", "count_other": "{{count}} transactions",
   "directionLabel": "Money direction", "direction": {"all": "All", "in": "Money in", "out": "Money out"},
   "typeLabel": "Transaction type",
   "types": {"all": "All types", "binary": "Binary", "matching": "Matching", "level": "Level", "repurchase": "Repurchase", "reward": "Rewards", "withdrawal": "Withdrawals", "purchase": "Orders", "add_money": "Money added", "transfer": "Transfers", "refund": "Refunds"},
   "today": "Today", "yesterday": "Yesterday", "dayNet": "Net for the day",
   "showOlder_one": "Show {{count}} older transaction", "showOlder_other": "Show {{count}} older transactions",
   "empty": "No transactions yet", "emptyBody": "Income, withdrawals and orders will show up here.",
   "emptyFiltered": "Nothing matches these filters", "emptyFilteredBody": "Try another type or direction.", "clearFilters": "Clear filters"
  },
  "quickLabel": "Quick amounts",
  "keypad": {"back": "Delete last digit (hold to clear)"},
  "copyFailed": "Couldn't copy. Try again.",
  "breakdown": {"gross": "Amount", "tds": "TDS ({{rate}}%)", "admin": "Admin charge ({{rate}}%)"},
  "bank": {"ifsc": "IFSC {{code}}", "unverified": "Not verified"},
  "block": {
   "kyc": {"title": "Complete KYC to withdraw", "body": "Payouts can only go to a verified account. Upload your PAN and Aadhaar — it takes about 5 minutes.", "action": "Complete KYC"},
   "kyc_review": {"title": "KYC is under review", "body": "We're checking your documents. You can withdraw as soon as they're verified — usually within a day.", "action": "View KYC status"},
   "bank": {"title": "Verify your bank account", "body": "Add a cancelled cheque or passbook photo so we can send payouts to this account.", "action": "Verify bank account"}
  },
  "withdraw": {
   "title": "Withdraw", "amountLabel": "Withdrawal amount", "available": "Available {{amount}}",
   "limits": "Min {{min}} · Max {{max}} per request", "tooLow": "You need at least {{min}} to withdraw.", "max": "Max",
   "toBank": "To your bank", "fromWallet": "From wallet", "review": "Review · {{amount}}", "reviewIdle": "Enter an amount",
   "confirmTitle": "Confirm withdrawal", "youReceive": "You'll receive", "expected": "In your bank by {{date}}", "destination": "Paying to",
   "confirmCta": "Withdraw {{amount}}", "fridayNote": "Payouts go out every Friday. TDS is deposited against your PAN.",
   "successTitle": "Withdrawal requested", "successBody": "{{net}} will reach {{bank}} by {{date}}."
  },
  "detail": {"status": "Status", "expected": "Expected", "to": "To", "from": "From", "reference": "Reference no.", "copyReference": "Copy reference number", "method": "Paid with", "when": "Date & time", "order": "Order"},
  "success": {"viewReceipt": "View receipt"},
  "add": {
   "title": "Add money", "demoBadge": "Demo", "amountLabel": "Amount to add", "balance": "Balance {{amount}}", "balanceLoading": "Balance",
   "limits": "Min {{min}} · Max {{max}}", "continue": "Continue · {{amount}}", "continueIdle": "Enter an amount",
   "demoTitle": "Demo — no real payment.", "demoBody": "Nothing is charged; the sample wallet is topped up instantly.",
   "sheetTitle": "How do you want to add {{amount}}?", "methodLabel": "Payment method",
   "methods": {"upi": {"title": "UPI", "subtitle": "Any UPI app"}, "card": {"title": "Debit or credit card", "subtitle": "All major cards"}, "netbanking": {"title": "Netbanking", "subtitle": "All major banks"}},
   "pay": "Pay {{amount}}", "processing": "Processing payment", "processingBody": "Confirming with {{method}}…",
   "successTitle": "Money added", "successBody": "Your new balance is {{balance}}."
  },
  "receipt": {"title": "Receipt", "status": "Status", "breakdown": "Payout breakdown", "netCredited": "Credited to wallet", "details": "Details", "help": "Need help with this?", "helpBody": "Raise a ticket — we reply within a day.", "notFound": "Transaction not found", "notFoundBody": "It may have been removed, or the link is wrong.", "backToWallet": "Back to wallet"},
  "share": {"cta": "Share receipt", "title": "Transaction receipt", "text": "{{type}}: {{amount}}\n{{status}} · {{date}}\nRef. {{reference}}", "copied": "Receipt copied — paste it anywhere."},
  "timeline": {
   "by": "By {{date}}",
   "withdrawal": {"created": "Withdrawal requested", "processing": "Processing with your bank", "completed": "Credited to your bank", "failed": "Failed — money returned to wallet", "expected": "Expected in your bank"},
   "income": {"created": "Income calculated", "processing": "TDS & admin charge applied", "completed": "Credited to wallet", "failed": "Credit failed", "expected": "Expected in wallet"},
   "other": {"created": "Initiated", "processing": "Processing", "completed": "Completed", "failed": "Failed", "expected": "Expected"}
  },
  "earnings": {
   "title": "Earnings", "subtitle": "Every amount is after TDS and admin charges.", "totalEarned": "Total earned", "thisMonth": "This month", "lastMonth": "Last month",
   "vsSameDays": "{{delta}} vs same days last month", "monthToDate": "Month to date",
   "chartTitle": "Income", "periodLabel": "Income period", "chartLabel": "Running total of income over the selected period", "vsPrevious": "vs previous period",
   "scrubLine": "{{date}} · {{amount}}", "bestDay": "Best day", "bestWeek": "Best week", "avgDay": "Daily average", "avgWeek": "Weekly average", "paidDays": "Payout days", "paidWeeks": "Payout weeks",
   "mixTitle": "Income by type", "mixEmpty": "No income in this period yet", "payouts_one": "{{count}} payout", "payouts_other": "{{count}} payouts", "share": "{{value}}%"
  },
  "statement": {
   "listTitle": "Monthly statements", "title": "Statement · {{month}}",
   "grossShort": "Gross {{amount}}", "mtdShort": "Month to date", "monthToDate": "Month to date — figures update with every payout.",
   "credits_one": "{{count}} credit", "credits_other": "{{count}} credits", "net": "Net income", "gross": "Gross income",
   "tdsNote": "TDS under Section 194H is deposited against your PAN and shows in Form 26AS. The admin charge covers payout processing.",
   "shareText": "Statement · {{month}}\nGross: {{gross}}\nTDS: {{tds}}\nAdmin charge: {{admin}}\nNet: {{net}}",
   "empty": "No statements yet", "emptyBody": "Your first statement appears after your first payout."
  }
 },
 "hi": {
  "title": "वॉलेट",
  "header": {"bank": "पेआउट बैंक खाता"},
  "balance": {"label": "उपलब्ध बैलेंस", "hide": "बैलेंस छिपाएँ", "show": "बैलेंस दिखाएँ", "withdraw": "निकालें", "addMoney": "पैसे जोड़ें", "pending": "पेंडिंग पेआउट", "arrives": "{{date}} तक आएगा", "noPending": "कुछ भी पेंडिंग नहीं", "totalEarned": "कुल कमाई", "afterDeductions": "TDS और चार्ज कटने के बाद"},
  "earningsLink": {"title": "कमाई", "last30": "पिछले 30 दिनों में {{amount}}", "last30Hidden": "पिछले 30 दिन", "sparkLabel_one": "आय, पिछला {{count}} दिन", "sparkLabel_other": "आय, पिछले {{count}} दिन"},
  "history": {
   "title": "लेन-देन", "count_one": "{{count}} लेन-देन", "count_other": "{{count}} लेन-देन",
   "directionLabel": "पैसे की दिशा", "direction": {"all": "सभी", "in": "पैसे आए", "out": "पैसे गए"},
   "typeLabel": "लेन-देन का प्रकार",
   "types": {"all": "सभी प्रकार", "binary": "बाइनरी", "matching": "मैचिंग", "level": "लेवल", "repurchase": "रीपर्चेज़", "reward": "इनाम", "withdrawal": "निकासी", "purchase": "ऑर्डर", "add_money": "जोड़े गए पैसे", "transfer": "ट्रांसफ़र", "refund": "रिफंड"},
   "today": "आज", "yesterday": "कल", "dayNet": "दिन का कुल",
   "showOlder_one": "{{count}} पुराना लेन-देन देखें", "showOlder_other": "{{count}} पुराने लेन-देन देखें",
   "empty": "अभी कोई लेन-देन नहीं", "emptyBody": "आय, निकासी और ऑर्डर यहाँ दिखेंगे।",
   "emptyFiltered": "इन फ़िल्टर से कुछ नहीं मिला", "emptyFilteredBody": "कोई दूसरा प्रकार या दिशा चुनकर देखें।", "clearFilters": "फ़िल्टर हटाएँ"
  },
  "quickLabel": "तुरंत चुनें",
  "keypad": {"back": "आख़िरी अंक मिटाएँ (सब मिटाने के लिए दबाकर रखें)"},
  "copyFailed": "कॉपी नहीं हो सका। फिर कोशिश करें।",
  "breakdown": {"gross": "राशि", "tds": "TDS ({{rate}}%)", "admin": "एडमिन चार्ज ({{rate}}%)"},
  "bank": {"ifsc": "IFSC {{code}}", "unverified": "सत्यापित नहीं"},
  "block": {
   "kyc": {"title": "पैसे निकालने के लिए KYC पूरा करें", "body": "पेआउट सिर्फ़ सत्यापित खाते में जाता है। अपना PAN और आधार अपलोड करें — लगभग 5 मिनट लगते हैं।", "action": "KYC पूरा करें"},
   "kyc_review": {"title": "KYC की जाँच चल रही है", "body": "हम आपके दस्तावेज़ जाँच रहे हैं। सत्यापन होते ही आप पैसे निकाल सकेंगे — आमतौर पर एक दिन में।", "action": "KYC स्थिति देखें"},
   "bank": {"title": "अपना बैंक खाता सत्यापित करें", "body": "कैंसल चेक या पासबुक की फ़ोटो जोड़ें, ताकि हम इसी खाते में पेआउट भेज सकें।", "action": "बैंक खाता सत्यापित करें"}
  },
  "withdraw": {
   "title": "पैसे निकालें", "amountLabel": "निकासी राशि", "available": "उपलब्ध {{amount}}",
   "limits": "कम से कम {{min}} · एक बार में अधिकतम {{max}}", "tooLow": "पैसे निकालने के लिए कम से कम {{min}} चाहिए।", "max": "अधिकतम",
   "toBank": "आपके बैंक में", "fromWallet": "वॉलेट से", "review": "आगे बढ़ें · {{amount}}", "reviewIdle": "राशि डालें",
   "confirmTitle": "निकासी की पुष्टि करें", "youReceive": "आपको मिलेंगे", "expected": "{{date}} तक आपके बैंक में", "destination": "इस खाते में",
   "confirmCta": "{{amount}} निकालें", "fridayNote": "पेआउट हर शुक्रवार भेजे जाते हैं। TDS आपके PAN पर जमा होता है।",
   "successTitle": "निकासी का अनुरोध हो गया", "successBody": "{{net}} {{date}} तक {{bank}} में पहुँच जाएँगे।"
  },
  "detail": {"status": "स्थिति", "expected": "कब तक", "to": "प्राप्तकर्ता", "from": "भेजने वाले", "reference": "रेफ़रेंस नंबर", "copyReference": "रेफ़रेंस नंबर कॉपी करें", "method": "भुगतान का तरीका", "when": "तारीख और समय", "order": "ऑर्डर"},
  "success": {"viewReceipt": "रसीद देखें"},
  "add": {
   "title": "पैसे जोड़ें", "demoBadge": "डेमो", "amountLabel": "जोड़ने की राशि", "balance": "बैलेंस {{amount}}", "balanceLoading": "बैलेंस",
   "limits": "कम से कम {{min}} · अधिकतम {{max}}", "continue": "आगे बढ़ें · {{amount}}", "continueIdle": "राशि डालें",
   "demoTitle": "डेमो — कोई असली भुगतान नहीं।", "demoBody": "कोई पैसा नहीं कटेगा; नमूना वॉलेट में राशि तुरंत जुड़ जाएगी।",
   "sheetTitle": "{{amount}} कैसे जोड़ना चाहेंगे?", "methodLabel": "भुगतान का तरीका",
   "methods": {"upi": {"title": "UPI", "subtitle": "कोई भी UPI ऐप"}, "card": {"title": "डेबिट या क्रेडिट कार्ड", "subtitle": "सभी प्रमुख कार्ड"}, "netbanking": {"title": "नेटबैंकिंग", "subtitle": "सभी प्रमुख बैंक"}},
   "pay": "{{amount}} का भुगतान करें", "processing": "भुगतान हो रहा है", "processingBody": "{{method}} से पुष्टि की जा रही है…",
   "successTitle": "पैसे जुड़ गए", "successBody": "आपका नया बैलेंस {{balance}} है।"
  },
  "receipt": {"title": "रसीद", "status": "स्थिति", "breakdown": "पेआउट का ब्योरा", "netCredited": "वॉलेट में जमा", "details": "विवरण", "help": "इसमें मदद चाहिए?", "helpBody": "टिकट बनाएँ — हम एक दिन में जवाब देते हैं।", "notFound": "लेन-देन नहीं मिला", "notFoundBody": "शायद यह हटा दिया गया है या लिंक गलत है।", "backToWallet": "वॉलेट पर जाएँ"},
  "share": {"cta": "रसीद शेयर करें", "title": "लेन-देन की रसीद", "text": "{{type}}: {{amount}}\n{{status}} · {{date}}\nरेफ़. {{reference}}", "copied": "रसीद कॉपी हो गई — कहीं भी पेस्ट करें।"},
  "timeline": {
   "by": "{{date}} तक",
   "withdrawal": {"created": "निकासी का अनुरोध किया", "processing": "बैंक में प्रोसेस हो रहा है", "completed": "आपके बैंक में जमा", "failed": "असफल — पैसे वॉलेट में लौटा दिए गए", "expected": "आपके बैंक में आना बाकी"},
   "income": {"created": "आय की गणना हुई", "processing": "TDS और एडमिन चार्ज काटे गए", "completed": "वॉलेट में जमा", "failed": "जमा नहीं हो सका", "expected": "वॉलेट में आना बाकी"},
   "other": {"created": "शुरू हुआ", "processing": "प्रोसेस हो रहा है", "completed": "पूरा हुआ", "failed": "असफल", "expected": "अनुमानित"}
  },
  "earnings": {
   "title": "कमाई", "subtitle": "हर राशि TDS और एडमिन चार्ज कटने के बाद की है।", "totalEarned": "कुल कमाई", "thisMonth": "इस महीने", "lastMonth": "पिछले महीने",
   "vsSameDays": "पिछले महीने के इन्हीं दिनों से {{delta}}", "monthToDate": "महीने की शुरुआत से अब तक",
   "chartTitle": "आय", "periodLabel": "आय की अवधि", "chartLabel": "चुनी गई अवधि में आय का बढ़ता कुल", "vsPrevious": "पिछली अवधि से",
   "scrubLine": "{{date}} · {{amount}}", "bestDay": "सबसे अच्छा दिन", "bestWeek": "सबसे अच्छा हफ़्ता", "avgDay": "रोज़ का औसत", "avgWeek": "हफ़्ते का औसत", "paidDays": "पेआउट वाले दिन", "paidWeeks": "पेआउट वाले हफ़्ते",
   "mixTitle": "प्रकार अनुसार आय", "mixEmpty": "इस अवधि में अभी कोई आय नहीं", "payouts_one": "{{count}} पेआउट", "payouts_other": "{{count}} पेआउट", "share": "{{value}}%"
  },
  "statement": {
   "listTitle": "मासिक स्टेटमेंट", "title": "स्टेटमेंट · {{month}}",
   "grossShort": "कुल {{amount}}", "mtdShort": "अब तक", "monthToDate": "महीने की शुरुआत से अब तक — हर पेआउट के साथ आँकड़े बदलते हैं।",
   "credits_one": "{{count}} क्रेडिट", "credits_other": "{{count}} क्रेडिट", "net": "शुद्ध आय", "gross": "कुल आय",
   "tdsNote": "धारा 194H के तहत कटा TDS आपके PAN पर जमा होता है और फ़ॉर्म 26AS में दिखता है। एडमिन चार्ज पेआउट प्रोसेसिंग के लिए है।",
   "shareText": "स्टेटमेंट · {{month}}\nकुल: {{gross}}\nTDS: {{tds}}\nएडमिन चार्ज: {{admin}}\nशुद्ध: {{net}}",
   "empty": "अभी कोई स्टेटमेंट नहीं", "emptyBody": "पहले पेआउट के बाद आपका पहला स्टेटमेंट यहाँ दिखेगा।"
  }
 },
 "mr": {
  "title": "वॉलेट",
  "header": {"bank": "पेआउट बँक खाते"},
  "balance": {"label": "उपलब्ध शिल्लक", "hide": "शिल्लक लपवा", "show": "शिल्लक दाखवा", "withdraw": "रक्कम काढा", "addMoney": "पैसे जोडा", "pending": "प्रलंबित पेआउट", "arrives": "{{date}} पर्यंत येईल", "noPending": "काहीही प्रलंबित नाही", "totalEarned": "एकूण कमाई", "afterDeductions": "TDS व शुल्क वजा करून"},
  "earningsLink": {"title": "कमाई", "last30": "मागील 30 दिवसांत {{amount}}", "last30Hidden": "मागील 30 दिवस", "sparkLabel_one": "उत्पन्न, मागील {{count}} दिवस", "sparkLabel_other": "उत्पन्न, मागील {{count}} दिवस"},
  "history": {
   "title": "व्यवहार", "count_one": "{{count}} व्यवहार", "count_other": "{{count}} व्यवहार",
   "directionLabel": "पैशांची दिशा", "direction": {"all": "सर्व", "in": "पैसे आले", "out": "पैसे गेले"},
   "typeLabel": "व्यवहाराचा प्रकार",
   "types": {"all": "सर्व प्रकार", "binary": "बायनरी", "matching": "मॅचिंग", "level": "लेव्हल", "repurchase": "रिपर्चेस", "reward": "बक्षीस", "withdrawal": "काढलेली रक्कम", "purchase": "ऑर्डर", "add_money": "जोडलेले पैसे", "transfer": "ट्रान्सफर", "refund": "परतावा"},
   "today": "आज", "yesterday": "काल", "dayNet": "दिवसाची निव्वळ रक्कम",
   "showOlder_one": "आणखी {{count}} जुना व्यवहार पहा", "showOlder_other": "आणखी {{count}} जुने व्यवहार पहा",
   "empty": "अजून कोणताही व्यवहार नाही", "emptyBody": "उत्पन्न, काढलेली रक्कम आणि ऑर्डर इथे दिसतील.",
   "emptyFiltered": "या फिल्टरनुसार काहीही सापडले नाही", "emptyFilteredBody": "दुसरा प्रकार किंवा दिशा निवडून पहा.", "clearFilters": "फिल्टर काढा"
  },
  "quickLabel": "झटपट रक्कम",
  "keypad": {"back": "शेवटचा अंक पुसा (सर्व पुसण्यासाठी दाबून ठेवा)"},
  "copyFailed": "कॉपी झाले नाही. पुन्हा प्रयत्न करा.",
  "breakdown": {"gross": "रक्कम", "tds": "TDS ({{rate}}%)", "admin": "ॲडमिन शुल्क ({{rate}}%)"},
  "bank": {"ifsc": "IFSC {{code}}", "unverified": "पडताळले नाही"},
  "block": {
   "kyc": {"title": "रक्कम काढण्यासाठी KYC पूर्ण करा", "body": "पेआउट फक्त पडताळलेल्या खात्यातच जातो. तुमचे PAN आणि आधार अपलोड करा — सुमारे 5 मिनिटे लागतात.", "action": "KYC पूर्ण करा"},
   "kyc_review": {"title": "KYC ची तपासणी सुरू आहे", "body": "आम्ही तुमची कागदपत्रे तपासत आहोत. पडताळणी होताच तुम्ही रक्कम काढू शकाल — साधारण एका दिवसात.", "action": "KYC स्थिती पहा"},
   "bank": {"title": "तुमचे बँक खाते पडताळा", "body": "रद्द केलेला चेक किंवा पासबुकचा फोटो जोडा, म्हणजे आम्ही याच खात्यात पेआउट पाठवू शकू.", "action": "बँक खाते पडताळा"}
  },
  "withdraw": {
   "title": "रक्कम काढा", "amountLabel": "काढायची रक्कम", "available": "उपलब्ध {{amount}}",
   "limits": "किमान {{min}} · एका वेळी कमाल {{max}}", "tooLow": "रक्कम काढण्यासाठी किमान {{min}} हवेत.", "max": "कमाल",
   "toBank": "तुमच्या बँकेत", "fromWallet": "वॉलेटमधून", "review": "पुढे · {{amount}}", "reviewIdle": "रक्कम टाका",
   "confirmTitle": "रक्कम काढणे निश्चित करा", "youReceive": "तुम्हाला मिळतील", "expected": "{{date}} पर्यंत तुमच्या बँकेत", "destination": "या खात्यात",
   "confirmCta": "{{amount}} काढा", "fridayNote": "पेआउट दर शुक्रवारी पाठवले जातात. TDS तुमच्या PAN वर जमा होतो.",
   "successTitle": "रक्कम काढण्याची विनंती झाली", "successBody": "{{net}} {{date}} पर्यंत {{bank}} मध्ये पोहोचतील."
  },
  "detail": {"status": "स्थिती", "expected": "अपेक्षित", "to": "प्राप्तकर्ता", "from": "पाठवणारे", "reference": "संदर्भ क्रमांक", "copyReference": "संदर्भ क्रमांक कॉपी करा", "method": "पेमेंटची पद्धत", "when": "तारीख व वेळ", "order": "ऑर्डर"},
  "success": {"viewReceipt": "पावती पहा"},
  "add": {
   "title": "पैसे जोडा", "demoBadge": "डेमो", "amountLabel": "जोडायची रक्कम", "balance": "शिल्लक {{amount}}", "balanceLoading": "शिल्लक",
   "limits": "किमान {{min}} · कमाल {{max}}", "continue": "पुढे · {{amount}}", "continueIdle": "रक्कम टाका",
   "demoTitle": "डेमो — खरे पेमेंट नाही.", "demoBody": "कोणतेही पैसे कापले जाणार नाहीत; नमुना वॉलेटमध्ये रक्कम लगेच जमा होईल.",
   "sheetTitle": "{{amount}} कसे जोडायचे?", "methodLabel": "पेमेंटची पद्धत",
   "methods": {"upi": {"title": "UPI", "subtitle": "कोणतेही UPI ॲप"}, "card": {"title": "डेबिट किंवा क्रेडिट कार्ड", "subtitle": "सर्व प्रमुख कार्ड"}, "netbanking": {"title": "नेटबँकिंग", "subtitle": "सर्व प्रमुख बँका"}},
   "pay": "{{amount}} भरा", "processing": "पेमेंट सुरू आहे", "processingBody": "{{method}} कडून खात्री केली जात आहे…",
   "successTitle": "पैसे जोडले गेले", "successBody": "तुमची नवीन शिल्लक {{balance}} आहे."
  },
  "receipt": {"title": "पावती", "status": "स्थिती", "breakdown": "पेआउटचा तपशील", "netCredited": "वॉलेटमध्ये जमा", "details": "तपशील", "help": "यात मदत हवी आहे?", "helpBody": "तिकीट तयार करा — आम्ही एका दिवसात उत्तर देतो.", "notFound": "व्यवहार सापडला नाही", "notFoundBody": "कदाचित तो काढून टाकला असेल किंवा लिंक चुकीची आहे.", "backToWallet": "वॉलेटवर परत जा"},
  "share": {"cta": "पावती शेअर करा", "title": "व्यवहाराची पावती", "text": "{{type}}: {{amount}}\n{{status}} · {{date}}\nसंदर्भ {{reference}}", "copied": "पावती कॉपी झाली — कुठेही पेस्ट करा."},
  "timeline": {
   "by": "{{date}} पर्यंत",
   "withdrawal": {"created": "रक्कम काढण्याची विनंती केली", "processing": "बँकेकडे प्रक्रिया सुरू", "completed": "तुमच्या बँकेत जमा", "failed": "अयशस्वी — पैसे वॉलेटमध्ये परत", "expected": "तुमच्या बँकेत जमा होणे बाकी"},
   "income": {"created": "उत्पन्नाची गणना झाली", "processing": "TDS व ॲडमिन शुल्क वजा केले", "completed": "वॉलेटमध्ये जमा", "failed": "जमा होऊ शकले नाही", "expected": "वॉलेटमध्ये जमा होणे बाकी"},
   "other": {"created": "सुरू केले", "processing": "प्रक्रिया सुरू", "completed": "पूर्ण", "failed": "अयशस्वी", "expected": "अपेक्षित"}
  },
  "earnings": {
   "title": "कमाई", "subtitle": "प्रत्येक रक्कम TDS व ॲडमिन शुल्क वजा करून दाखवली आहे.", "totalEarned": "एकूण कमाई", "thisMonth": "या महिन्यात", "lastMonth": "मागील महिन्यात",
   "vsSameDays": "मागील महिन्याच्या याच दिवसांपेक्षा {{delta}}", "monthToDate": "महिन्याच्या सुरुवातीपासून",
   "chartTitle": "उत्पन्न", "periodLabel": "उत्पन्नाचा कालावधी", "chartLabel": "निवडलेल्या कालावधीतील उत्पन्नाची वाढती बेरीज", "vsPrevious": "मागील कालावधीपेक्षा",
   "scrubLine": "{{date}} · {{amount}}", "bestDay": "सर्वोत्तम दिवस", "bestWeek": "सर्वोत्तम आठवडा", "avgDay": "रोजची सरासरी", "avgWeek": "आठवड्याची सरासरी", "paidDays": "पेआउटचे दिवस", "paidWeeks": "पेआउटचे आठवडे",
   "mixTitle": "प्रकारानुसार उत्पन्न", "mixEmpty": "या कालावधीत अजून उत्पन्न नाही", "payouts_one": "{{count}} पेआउट", "payouts_other": "{{count}} पेआउट", "share": "{{value}}%"
  },
  "statement": {
   "listTitle": "मासिक स्टेटमेंट", "title": "स्टेटमेंट · {{month}}",
   "grossShort": "एकूण {{amount}}", "mtdShort": "आतापर्यंत", "monthToDate": "महिन्याच्या सुरुवातीपासून आतापर्यंत — प्रत्येक पेआउटसोबत आकडे बदलतात.",
   "credits_one": "{{count}} क्रेडिट", "credits_other": "{{count}} क्रेडिट", "net": "निव्वळ उत्पन्न", "gross": "एकूण उत्पन्न",
   "tdsNote": "कलम 194H अंतर्गत कापलेला TDS तुमच्या PAN वर जमा होतो आणि फॉर्म 26AS मध्ये दिसतो. ॲडमिन शुल्क पेआउट प्रक्रियेसाठी आहे.",
   "shareText": "स्टेटमेंट · {{month}}\nएकूण: {{gross}}\nTDS: {{tds}}\nॲडमिन शुल्क: {{admin}}\nनिव्वळ: {{net}}",
   "empty": "अजून स्टेटमेंट नाही", "emptyBody": "पहिल्या पेआउटनंतर तुमचे पहिले स्टेटमेंट इथे दिसेल."
  }
 },
 "te": {
  "title": "వాలెట్",
  "header": {"bank": "పేఅవుట్ బ్యాంక్ ఖాతా"},
  "balance": {"label": "అందుబాటులో ఉన్న బ్యాలెన్స్", "hide": "బ్యాలెన్స్ దాచండి", "show": "బ్యాలెన్స్ చూపండి", "withdraw": "విత్‌డ్రా", "addMoney": "డబ్బు జమ", "pending": "పెండింగ్ పేఅవుట్", "arrives": "{{date}} లోపు వస్తుంది", "noPending": "ఏమీ పెండింగ్ లేదు", "totalEarned": "మొత్తం సంపాదన", "afterDeductions": "TDS, ఛార్జీలు పోగా"},
  "earningsLink": {"title": "సంపాదన", "last30": "గత 30 రోజుల్లో {{amount}}", "last30Hidden": "గత 30 రోజులు", "sparkLabel_one": "ఆదాయం, గత {{count}} రోజు", "sparkLabel_other": "ఆదాయం, గత {{count}} రోజులు"},
  "history": {
   "title": "లావాదేవీలు", "count_one": "{{count}} లావాదేవీ", "count_other": "{{count}} లావాదేవీలు",
   "directionLabel": "డబ్బు దిశ", "direction": {"all": "అన్నీ", "in": "వచ్చినవి", "out": "వెళ్ళినవి"},
   "typeLabel": "లావాదేవీ రకం",
   "types": {"all": "అన్ని రకాలు", "binary": "బైనరీ", "matching": "మ్యాచింగ్", "level": "లెవల్", "repurchase": "రీపర్చేస్", "reward": "బహుమతులు", "withdrawal": "విత్‌డ్రాలు", "purchase": "ఆర్డర్లు", "add_money": "జమ చేసినవి", "transfer": "ట్రాన్స్‌ఫర్లు", "refund": "రీఫండ్‌లు"},
   "today": "ఈరోజు", "yesterday": "నిన్న", "dayNet": "ఆ రోజు నికరం",
   "showOlder_one": "మరో {{count}} పాత లావాదేవీ చూడండి", "showOlder_other": "మరో {{count}} పాత లావాదేవీలు చూడండి",
   "empty": "ఇంకా లావాదేవీలు లేవు", "emptyBody": "ఆదాయం, విత్‌డ్రాలు, ఆర్డర్లు ఇక్కడ కనిపిస్తాయి.",
   "emptyFiltered": "ఈ ఫిల్టర్లకు ఏమీ సరిపోలలేదు", "emptyFilteredBody": "వేరే రకం లేదా దిశ ఎంచుకుని చూడండి.", "clearFilters": "ఫిల్టర్లు తొలగించండి"
  },
  "quickLabel": "త్వరిత మొత్తాలు",
  "keypad": {"back": "చివరి అంకె తొలగించండి (అన్నీ తొలగించడానికి నొక్కి పట్టుకోండి)"},
  "copyFailed": "కాపీ కాలేదు. మళ్ళీ ప్రయత్నించండి.",
  "breakdown": {"gross": "మొత్తం", "tds": "TDS ({{rate}}%)", "admin": "అడ్మిన్ ఛార్జీ ({{rate}}%)"},
  "bank": {"ifsc": "IFSC {{code}}", "unverified": "ధృవీకరించలేదు"},
  "block": {
   "kyc": {"title": "విత్‌డ్రా కోసం KYC పూర్తి చేయండి", "body": "పేఅవుట్ ధృవీకరించిన ఖాతాకే వెళ్తుంది. మీ PAN, ఆధార్ అప్‌లోడ్ చేయండి — సుమారు 5 నిమిషాలు పడుతుంది.", "action": "KYC పూర్తి చేయండి"},
   "kyc_review": {"title": "KYC పరిశీలనలో ఉంది", "body": "మీ పత్రాలను పరిశీలిస్తున్నాం. ధృవీకరణ పూర్తవగానే విత్‌డ్రా చేయవచ్చు — సాధారణంగా ఒక రోజులో.", "action": "KYC స్థితి చూడండి"},
   "bank": {"title": "మీ బ్యాంక్ ఖాతాను ధృవీకరించండి", "body": "రద్దు చేసిన చెక్ లేదా పాస్‌బుక్ ఫోటో జత చేయండి, అప్పుడు ఈ ఖాతాకే పేఅవుట్ పంపగలం.", "action": "బ్యాంక్ ఖాతా ధృవీకరించండి"}
  },
  "withdraw": {
   "title": "విత్‌డ్రా", "amountLabel": "విత్‌డ్రా మొత్తం", "available": "అందుబాటులో {{amount}}",
   "limits": "కనీసం {{min}} · ఒకసారికి గరిష్ఠం {{max}}", "tooLow": "విత్‌డ్రా చేయాలంటే కనీసం {{min}} ఉండాలి.", "max": "గరిష్ఠం",
   "toBank": "మీ బ్యాంక్‌కు", "fromWallet": "వాలెట్ నుండి", "review": "కొనసాగించండి · {{amount}}", "reviewIdle": "మొత్తం ఇవ్వండి",
   "confirmTitle": "విత్‌డ్రాను నిర్ధారించండి", "youReceive": "మీకు అందేది", "expected": "{{date}} లోపు మీ బ్యాంక్‌లో", "destination": "ఈ ఖాతాకు",
   "confirmCta": "{{amount}} విత్‌డ్రా చేయండి", "fridayNote": "పేఅవుట్‌లు ప్రతి శుక్రవారం పంపుతాం. TDS మీ PAN పై జమ అవుతుంది.",
   "successTitle": "విత్‌డ్రా అభ్యర్థన అందింది", "successBody": "{{net}} {{date}} లోపు {{bank}} కు చేరుతుంది."
  },
  "detail": {"status": "స్థితి", "expected": "అంచనా", "to": "స్వీకర్త", "from": "పంపినవారు", "reference": "రిఫరెన్స్ నంబర్", "copyReference": "రిఫరెన్స్ నంబర్ కాపీ చేయండి", "method": "చెల్లింపు విధానం", "when": "తేదీ, సమయం", "order": "ఆర్డర్"},
  "success": {"viewReceipt": "రసీదు చూడండి"},
  "add": {
   "title": "డబ్బు జమ", "demoBadge": "డెమో", "amountLabel": "జమ చేసే మొత్తం", "balance": "బ్యాలెన్స్ {{amount}}", "balanceLoading": "బ్యాలెన్స్",
   "limits": "కనీసం {{min}} · గరిష్ఠం {{max}}", "continue": "కొనసాగించండి · {{amount}}", "continueIdle": "మొత్తం ఇవ్వండి",
   "demoTitle": "డెమో — నిజమైన చెల్లింపు కాదు.", "demoBody": "ఎలాంటి డబ్బూ కట్ అవదు; నమూనా వాలెట్‌లో వెంటనే జమ అవుతుంది.",
   "sheetTitle": "{{amount}} ఎలా జమ చేయాలి?", "methodLabel": "చెల్లింపు విధానం",
   "methods": {"upi": {"title": "UPI", "subtitle": "ఏ UPI యాప్ అయినా"}, "card": {"title": "డెబిట్ లేదా క్రెడిట్ కార్డ్", "subtitle": "అన్ని ప్రధాన కార్డ్‌లు"}, "netbanking": {"title": "నెట్‌బ్యాంకింగ్", "subtitle": "అన్ని ప్రధాన బ్యాంకులు"}},
   "pay": "{{amount}} చెల్లించండి", "processing": "చెల్లింపు జరుగుతోంది", "processingBody": "{{method}} తో నిర్ధారిస్తున్నాం…",
   "successTitle": "డబ్బు జమ అయింది", "successBody": "మీ కొత్త బ్యాలెన్స్ {{balance}}."
  },
  "receipt": {"title": "రసీదు", "status": "స్థితి", "breakdown": "పేఅవుట్ వివరాలు", "netCredited": "వాలెట్‌లో జమ", "details": "వివరాలు", "help": "దీనిపై సహాయం కావాలా?", "helpBody": "టికెట్ పెట్టండి — ఒక రోజులో జవాబిస్తాం.", "notFound": "లావాదేవీ కనబడలేదు", "notFoundBody": "బహుశా తొలగించి ఉండవచ్చు, లేదా లింక్ తప్పు.", "backToWallet": "వాలెట్‌కు వెళ్ళండి"},
  "share": {"cta": "రసీదు షేర్ చేయండి", "title": "లావాదేవీ రసీదు", "text": "{{type}}: {{amount}}\n{{status}} · {{date}}\nరిఫ. {{reference}}", "copied": "రసీదు కాపీ అయింది — ఎక్కడైనా పేస్ట్ చేయండి."},
  "timeline": {
   "by": "{{date}} లోపు",
   "withdrawal": {"created": "విత్‌డ్రా అభ్యర్థించారు", "processing": "బ్యాంక్‌తో ప్రాసెస్ అవుతోంది", "completed": "మీ బ్యాంక్‌లో జమ అయింది", "failed": "విఫలమైంది — డబ్బు వాలెట్‌కు తిరిగి వచ్చింది", "expected": "మీ బ్యాంక్‌లో జమ కావాల్సి ఉంది"},
   "income": {"created": "ఆదాయం లెక్కించారు", "processing": "TDS, అడ్మిన్ ఛార్జీ మినహాయించారు", "completed": "వాలెట్‌లో జమ అయింది", "failed": "జమ కాలేదు", "expected": "వాలెట్‌లో జమ కావాల్సి ఉంది"},
   "other": {"created": "ప్రారంభమైంది", "processing": "ప్రాసెస్ అవుతోంది", "completed": "పూర్తయింది", "failed": "విఫలమైంది", "expected": "అంచనా"}
  },
  "earnings": {
   "title": "సంపాదన", "subtitle": "ప్రతి మొత్తం TDS, అడ్మిన్ ఛార్జీలు పోగా చూపించాం.", "totalEarned": "మొత్తం సంపాదన", "thisMonth": "ఈ నెల", "lastMonth": "గత నెల",
   "vsSameDays": "గత నెల ఇవే రోజులతో పోలిస్తే {{delta}}", "monthToDate": "నెల మొదటి నుండి",
   "chartTitle": "ఆదాయం", "periodLabel": "ఆదాయ కాలం", "chartLabel": "ఎంచుకున్న కాలంలో పెరుగుతున్న ఆదాయ మొత్తం", "vsPrevious": "గత కాలంతో పోలిస్తే",
   "scrubLine": "{{date}} · {{amount}}", "bestDay": "ఉత్తమ రోజు", "bestWeek": "ఉత్తమ వారం", "avgDay": "రోజువారీ సగటు", "avgWeek": "వారపు సగటు", "paidDays": "పేఅవుట్ రోజులు", "paidWeeks": "పేఅవుట్ వారాలు",
   "mixTitle": "రకాల వారీగా ఆదాయం", "mixEmpty": "ఈ కాలంలో ఇంకా ఆదాయం లేదు", "payouts_one": "{{count}} పేఅవుట్", "payouts_other": "{{count}} పేఅవుట్‌లు", "share": "{{value}}%"
  },
  "statement": {
   "listTitle": "నెలవారీ స్టేట్‌మెంట్‌లు", "title": "స్టేట్‌మెంట్ · {{month}}",
   "grossShort": "స్థూలం {{amount}}", "mtdShort": "ఇప్పటివరకు", "monthToDate": "నెల మొదటి నుండి ఇప్పటివరకు — ప్రతి పేఅవుట్‌తో అంకెలు మారుతాయి.",
   "credits_one": "{{count}} క్రెడిట్", "credits_other": "{{count}} క్రెడిట్‌లు", "net": "నికర ఆదాయం", "gross": "స్థూల ఆదాయం",
   "tdsNote": "సెక్షన్ 194H కింద మినహాయించిన TDS మీ PAN పై జమ అవుతుంది, ఫారం 26AS లో కనిపిస్తుంది. అడ్మిన్ ఛార్జీ పేఅవుట్ ప్రాసెసింగ్ కోసం.",
   "shareText": "స్టేట్‌మెంట్ · {{month}}\nస్థూలం: {{gross}}\nTDS: {{tds}}\nఅడ్మిన్ ఛార్జీ: {{admin}}\nనికరం: {{net}}",
   "empty": "ఇంకా స్టేట్‌మెంట్‌లు లేవు", "emptyBody": "మొదటి పేఅవుట్ తర్వాత మీ మొదటి స్టేట్‌మెంట్ ఇక్కడ కనిపిస్తుంది."
  }
 },
 "fr": {
  "title": "Portefeuille",
  "header": {"bank": "Compte bancaire de versement"},
  "balance": {"label": "Solde disponible", "hide": "Masquer le solde", "show": "Afficher le solde", "withdraw": "Retirer", "addMoney": "Ajouter", "pending": "Versement en attente", "arrives": "Arrive le {{date}}", "noPending": "Rien en attente", "totalEarned": "Total gagné", "afterDeductions": "Après TDS et frais"},
  "earningsLink": {"title": "Gains", "last30": "{{amount}} sur les 30 derniers jours", "last30Hidden": "30 derniers jours", "sparkLabel_one": "Revenus, {{count}} dernier jour", "sparkLabel_other": "Revenus, {{count}} derniers jours"},
  "history": {
   "title": "Transactions", "count_one": "{{count}} transaction", "count_other": "{{count}} transactions",
   "directionLabel": "Sens", "direction": {"all": "Tout", "in": "Entrées", "out": "Sorties"},
   "typeLabel": "Type de transaction",
   "types": {"all": "Tous les types", "binary": "Binaire", "matching": "Parité", "level": "Niveau", "repurchase": "Réachat", "reward": "Primes", "withdrawal": "Retraits", "purchase": "Commandes", "add_money": "Ajouts", "transfer": "Transferts", "refund": "Remboursements"},
   "today": "Aujourd'hui", "yesterday": "Hier", "dayNet": "Solde net du jour",
   "showOlder_one": "Afficher {{count}} transaction plus ancienne", "showOlder_other": "Afficher {{count}} transactions plus anciennes",
   "empty": "Aucune transaction", "emptyBody": "Vos revenus, retraits et commandes apparaîtront ici.",
   "emptyFiltered": "Aucun résultat pour ces filtres", "emptyFilteredBody": "Essayez un autre type ou un autre sens.", "clearFilters": "Effacer les filtres"
  },
  "quickLabel": "Montants rapides",
  "keypad": {"back": "Effacer le dernier chiffre (maintenir pour tout effacer)"},
  "copyFailed": "Copie impossible. Réessayez.",
  "breakdown": {"gross": "Montant", "tds": "TDS ({{rate}} %)", "admin": "Frais de gestion ({{rate}} %)"},
  "bank": {"ifsc": "IFSC {{code}}", "unverified": "Non vérifié"},
  "block": {
   "kyc": {"title": "Complétez votre KYC pour retirer", "body": "Les versements ne vont que vers un compte vérifié. Téléversez votre PAN et votre Aadhaar — environ 5 minutes.", "action": "Compléter le KYC"},
   "kyc_review": {"title": "KYC en cours de vérification", "body": "Nous vérifions vos documents. Vous pourrez retirer dès leur validation — en général sous 24 h.", "action": "Voir le statut KYC"},
   "bank": {"title": "Vérifiez votre compte bancaire", "body": "Ajoutez un chèque annulé ou une photo du livret pour recevoir vos versements sur ce compte.", "action": "Vérifier le compte"}
  },
  "withdraw": {
   "title": "Retirer", "amountLabel": "Montant du retrait", "available": "Disponible : {{amount}}",
   "limits": "Min. {{min}} · max. {{max}} par demande", "tooLow": "Il faut au moins {{min}} pour retirer.", "max": "Max",
   "toBank": "Vers votre banque", "fromWallet": "Depuis le portefeuille", "review": "Vérifier · {{amount}}", "reviewIdle": "Saisissez un montant",
   "confirmTitle": "Confirmer le retrait", "youReceive": "Vous recevrez", "expected": "Sur votre compte d'ici le {{date}}", "destination": "Versé sur",
   "confirmCta": "Retirer {{amount}}", "fridayNote": "Les versements partent chaque vendredi. Le TDS est déclaré sur votre PAN.",
   "successTitle": "Retrait demandé", "successBody": "{{net}} arrivera chez {{bank}} d'ici le {{date}}."
  },
  "detail": {"status": "Statut", "expected": "Prévu", "to": "Destinataire", "from": "Expéditeur", "reference": "N° de référence", "copyReference": "Copier la référence", "method": "Payé par", "when": "Date et heure", "order": "Commande"},
  "success": {"viewReceipt": "Voir le reçu"},
  "add": {
   "title": "Ajouter de l'argent", "demoBadge": "Démo", "amountLabel": "Montant à ajouter", "balance": "Solde : {{amount}}", "balanceLoading": "Solde",
   "limits": "Min. {{min}} · max. {{max}}", "continue": "Continuer · {{amount}}", "continueIdle": "Saisissez un montant",
   "demoTitle": "Démo — aucun paiement réel.", "demoBody": "Rien n'est débité ; le portefeuille d'exemple est crédité immédiatement.",
   "sheetTitle": "Comment ajouter {{amount}} ?", "methodLabel": "Moyen de paiement",
   "methods": {"upi": {"title": "UPI", "subtitle": "Toute application UPI"}, "card": {"title": "Carte de débit ou de crédit", "subtitle": "Toutes les grandes cartes"}, "netbanking": {"title": "Banque en ligne", "subtitle": "Toutes les grandes banques"}},
   "pay": "Payer {{amount}}", "processing": "Paiement en cours", "processingBody": "Confirmation avec {{method}}…",
   "successTitle": "Argent ajouté", "successBody": "Votre nouveau solde est de {{balance}}."
  },
  "receipt": {"title": "Reçu", "status": "Statut", "breakdown": "Détail du versement", "netCredited": "Crédité au portefeuille", "details": "Détails", "help": "Besoin d'aide ?", "helpBody": "Ouvrez un ticket — réponse sous 24 h.", "notFound": "Transaction introuvable", "notFoundBody": "Elle a peut-être été supprimée, ou le lien est incorrect.", "backToWallet": "Retour au portefeuille"},
  "share": {"cta": "Partager le reçu", "title": "Reçu de transaction", "text": "{{type}} : {{amount}}\n{{status}} · {{date}}\nRéf. {{reference}}", "copied": "Reçu copié — collez-le où vous voulez."},
  "timeline": {
   "by": "D'ici le {{date}}",
   "withdrawal": {"created": "Retrait demandé", "processing": "En traitement par la banque", "completed": "Crédité sur votre compte", "failed": "Échec — montant rendu au portefeuille", "expected": "Attendu sur votre compte"},
   "income": {"created": "Revenu calculé", "processing": "TDS et frais déduits", "completed": "Crédité au portefeuille", "failed": "Crédit échoué", "expected": "Attendu au portefeuille"},
   "other": {"created": "Initié", "processing": "En cours", "completed": "Terminé", "failed": "Échoué", "expected": "Prévu"}
  },
  "earnings": {
   "title": "Gains", "subtitle": "Tous les montants sont nets de TDS et de frais.", "totalEarned": "Total gagné", "thisMonth": "Ce mois-ci", "lastMonth": "Mois dernier",
   "vsSameDays": "{{delta}} vs mêmes jours du mois dernier", "monthToDate": "Depuis le début du mois",
   "chartTitle": "Revenus", "periodLabel": "Période des revenus", "chartLabel": "Cumul des revenus sur la période choisie", "vsPrevious": "vs période précédente",
   "scrubLine": "{{date}} · {{amount}}", "bestDay": "Meilleur jour", "bestWeek": "Meilleure semaine", "avgDay": "Moyenne / jour", "avgWeek": "Moyenne / semaine", "paidDays": "Jours versés", "paidWeeks": "Semaines versées",
   "mixTitle": "Revenus par type", "mixEmpty": "Aucun revenu sur cette période", "payouts_one": "{{count}} versement", "payouts_other": "{{count}} versements", "share": "{{value}} %"
  },
  "statement": {
   "listTitle": "Relevés mensuels", "title": "Relevé · {{month}}",
   "grossShort": "Brut {{amount}}", "mtdShort": "En cours", "monthToDate": "Mois en cours — mis à jour à chaque versement.",
   "credits_one": "{{count}} crédit", "credits_other": "{{count}} crédits", "net": "Revenu net", "gross": "Revenu brut",
   "tdsNote": "Le TDS (section 194H) est déclaré sur votre PAN et figure sur le formulaire 26AS. Les frais de gestion couvrent le traitement des versements.",
   "shareText": "Relevé · {{month}}\nBrut : {{gross}}\nTDS : {{tds}}\nFrais de gestion : {{admin}}\nNet : {{net}}",
   "empty": "Aucun relevé", "emptyBody": "Votre premier relevé apparaîtra après votre premier versement."
  }
 }
}

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'i18n', 'locales')
for lng, data in WALLET.items():
    os.makedirs(os.path.join(ROOT, lng), exist_ok=True)
    with open(os.path.join(ROOT, lng, 'wallet.json'), 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write('\n')
print('wrote wallet for', ', '.join(WALLET.keys()))

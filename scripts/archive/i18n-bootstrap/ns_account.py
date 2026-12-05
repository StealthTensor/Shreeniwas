"""Account namespace (account, profile, KYC, bank, nominee, language, appearance, support, news).

Run: python3 scripts/i18n/ns_account.py  →  writes src/i18n/locales/<lng>/account.json
Conventional terms stay in Latin in every language: PV, BV, KYC, ID, PAN, Aadhaar, IFSC, UPI, OTP.
"""
import json
import os
import re

EN = {
 "title": "Account",
 "copyFailed": "Couldn't copy. Long-press the text to select it instead.",
 "card": {"label": "Member card", "member": "Member", "open": "Show member pass for {{name}}", "copyId": "Copy member ID", "idCopied": "Member ID copied", "since": "Member since", "sponsor": "Sponsor", "showPass": "Show pass"},
 "pass": {"title": "Member pass", "subtitle": "Show this at events and offices for quick check-in.", "scan": "Scan to verify membership", "brightness": "Turn up screen brightness for faster scanning.", "demo": "Demo pass · sample data · not valid for entry"},
 "kycStrip": {
  "verified": {"title": "KYC verified", "body": "Payouts are enabled · {{done}} of {{total}} documents"},
  "pending": {"title": "KYC under review", "body": "Payouts start as soon as it's approved"},
  "rejected": {"title": "KYC needs attention", "body": "Re-upload the rejected document to get paid"},
  "not_submitted": {"title": "Complete your KYC", "body": "Payouts stay on hold until KYC is verified"},
  "action": "Complete"
 },
 "groups": {"membership": "Membership", "preferences": "Preferences", "help": "Help", "session": "Session"},
 "rows": {"profile": "Profile", "kyc": "KYC documents", "bank": "Bank account", "nominee": "Nominee", "language": "Language", "appearance": "Appearance", "support": "Help & support", "news": "News & events", "reset": "Reset demo data", "signOut": "Sign out"},
 "rowSub": {"kyc": "{{done}} of {{total}} verified", "openTickets_one": "{{count}} open", "openTickets_other": "{{count}} open", "upcoming_one": "{{count}} upcoming", "upcoming_other": "{{count}} upcoming", "reset": "Restore the original sample data", "signOut": "Sign back in any time with the demo member"},
 "reset": {"title": "Reset demo data?", "body": "Wallet, team, orders, tickets and nominee go back to the original sample. Your language and theme stay as they are.", "confirm": "Reset"},
 "signOut": {"title": "Sign out?", "body": "You'll need a fresh one-time code to sign in again.", "confirm": "Sign out"},
 "footer": {"version": "Version {{version}}", "demo": "Concept demo · sample data"},
 "relation": {"spouse": "Spouse", "son": "Son", "daughter": "Daughter", "father": "Father", "mother": "Mother", "brother": "Brother", "sister": "Sister"},
 "gender": {"male": "Male", "female": "Female", "other": "Other"},
 "package": {"starter-kit": "Starter kit", "business-kit": "Business kit", "pro-kit": "Pro kit"},
 "profile": {"title": "Profile", "personal": "Personal details", "name": "Full name", "phone": "Mobile", "email": "Email", "notAdded": "Not added", "gender": "Gender", "dob": "Date of birth", "membership": "Membership", "memberId": "Member ID", "joined": "Joined", "activated": "Activated", "package": "Joining package", "sponsor": "Sponsor", "placement": "Placement", "leg": {"left": "Left leg", "right": "Right leg"}, "address": "Address", "editNote": "These details are locked to match your KYC. To change any of them, raise a ticket and our team will update it.", "editViaSupport": "Request a change"},
 "kyc": {
  "title": "KYC", "overall": "Verification", "progress": "{{done}} of {{total}} documents verified",
  "state": {"complete": {"title": "KYC complete", "body": "All {{total}} documents verified"}, "review": {"title": "Under review", "body": "{{done}} of {{total}} verified · we'll notify you"}, "action": {"title": "Action needed", "body": "{{done}} of {{total}} verified"}},
  "why": "Payouts go only to verified members — PAN is needed to deduct TDS correctly.",
  "documents": "Documents", "updated": "Updated {{date}}", "notUploaded": "Not uploaded", "noNumber": "No number on file", "empty": "No documents required",
  "privacy": "Numbers are masked. Full documents are seen only by the verification team.",
  "docs": {"pan": {"title": "PAN card", "hint": "Needed for TDS on your income."}, "aadhaar": {"title": "Aadhaar", "hint": "Confirms your identity and address."}, "bank_proof": {"title": "Bank proof", "hint": "Cancelled cheque or passbook front page."}, "photo": {"title": "Photo", "hint": "A clear, recent photo of your face."}},
  "sheet": {"verifiedNote": "This document is verified. Replace it only if your details have changed — it will go back for review.", "pendingNote": "Our team is reviewing this document. You'll get a notification once it's done.", "replace": "Replace", "camera": "Take a photo", "cameraBody": "Use your phone camera", "file": "Choose a file", "fileBody": "JPG, PNG or PDF", "tips": {"corners": "All four corners visible, nothing cut off", "glare": "No glare or blur — text must be readable", "size": "Up to 5 MB"}, "demoNote": "This demo never opens your camera or files — a sample is used. Never upload a real ID here.", "size": "{{size}} MB", "uploading": "Uploading securely…", "doneTitle": "Submitted for review", "doneBody": "We usually verify within 2 working days. You'll get a notification."}
 },
 "bank": {"title": "Bank account", "cardLabel": "Payout bank account", "savings": "Savings account", "verified": "Verified", "unverified": "Not verified", "account": "Account number", "accountEnding": "Account ending {{last4}}", "holder": "Account holder", "ifsc": "IFSC", "copyIfsc": "Copy IFSC", "ifscCopied": "IFSC copied", "payouts": "Payouts", "schedule": "Schedule", "scheduleValue": "Weekly, every Friday", "next": "Next payout", "min": "Minimum withdrawal", "max": "Maximum per request", "deductions": "Deductions", "deductionsValue": "TDS {{tds}} + admin {{admin}}", "credit": "Bank credit", "creditValue": "Within 1–2 working days", "change": "Change bank account", "changeNote": "For your safety, bank changes are verified by our team before the next payout."},
 "nominee": {"title": "Nominee", "subtitle": "The person who receives your earnings if something happens to you.", "age_one": "{{count}} yr", "age_other": "{{count}} yrs", "name": "Full name", "namePlaceholder": "As on their ID", "relation": "Relation", "dob": "Date of birth", "saved": "Nominee updated", "why": "Keep this current. Your wallet balance and pending income go to your nominee.", "errors": {"dob": "Enter a valid date of birth.", "dobFuture": "Date of birth can't be in the future.", "nameLong": "Keep the name under 60 characters.", "summary": "Please fix the highlighted fields."}},
 "language": {"title": "Language", "subtitle": "Applies instantly across the app.", "preview": "Preview", "sample": "Your next payout of {{amount}} is due on {{date}}.", "choose": "Choose language", "digits": "Amounts and numbers always use 0–9 digits, in every language."},
 "appearance": {"title": "Appearance", "theme": "Theme", "autoNote": "Auto follows your phone's light or dark setting.", "privacy": "Privacy", "hideBalance": "Hide balance", "hideBalanceBody": "Show ₹ •••• instead of amounts on Home.", "motion": "Motion", "reducedOn": "Reduce motion is on", "reducedOff": "Full motion", "reducedBody": "Animations follow your device's Reduce motion setting. Turn it on in your phone's accessibility settings to keep the screen still."},
 "support": {"title": "Help & support", "heroTitle": "How can we help?", "heroBody": "Raise a ticket — most get a reply within 24 hours.", "newTicket": "New ticket", "yourTickets": "Your tickets", "openCount_one": "{{count}} open", "openCount_other": "{{count}} open", "empty": "No tickets yet", "emptyBody": "When you raise one, you can follow the replies here.", "faqTitle": "Common questions", "contactTitle": "Other ways to reach us", "notInDemo": "Not in demo", "contact": {"call": {"title": "Call the helpline", "body": "Mon–Sat · 9 AM – 7 PM"}, "whatsapp": {"title": "Chat on WhatsApp", "body": "Replies during office hours"}, "email": {"title": "Email support", "body": "Reply within 2 working days"}}},
 "faq": {
  "payoutDay": {"q": "When do I get my payout?", "a": "Payouts are released every Friday for withdrawals requested before Thursday midnight. The money usually reaches your bank within 1–2 working days."},
  "deductions": {"q": "Why is the amount less than my income?", "a": "Every payout has 2% TDS (deducted against your PAN) and a 5% admin charge. You can see the full breakdown on each transaction in Wallet."},
  "kycWhy": {"q": "Why do I need KYC?", "a": "Payouts can only be sent to verified members. PAN is needed for TDS, and bank proof makes sure the money reaches the right account."},
  "orderTrack": {"q": "How do I track my order?", "a": "Open Shop → Orders to see the status of every order. Most orders ship within 2 days and arrive in 3–5 days."},
  "joinNew": {"q": "How do I add a new member?", "a": "Tap Add member on Home, fill in their details and choose the left or right leg. They get an SMS to finish signing up."},
  "pvBv": {"q": "What are PV and BV?", "a": "PV (point value) counts toward your rank and matching. BV (business volume) is used to calculate income. Every product shows both."}
 },
 "category": {
  "payout": {"label": "Payout", "hint": "Withdrawals, TDS, income", "prompt": "Mention the date and amount of the payout."},
  "kyc": {"label": "KYC", "hint": "Documents, verification", "prompt": "Tell us which document and what went wrong."},
  "order": {"label": "Order", "hint": "Delivery, damage, returns", "prompt": "Include your order number, like ORD-24291."},
  "account": {"label": "Account", "hint": "Profile, bank, nominee", "prompt": "Tell us what should change and why."},
  "other": {"label": "Something else", "hint": "Anything not listed above", "prompt": "Describe what you need in a sentence or two."}
 },
 "ticketStatus": {"open": "Open", "in_progress": "In progress", "resolved": "Resolved"},
 "newTicket": {"title": "New ticket", "subtitle": "We'll reply right here, usually within 24 hours.", "category": "What is it about?", "subject": "Subject", "subjectPlaceholder": "A short summary", "body": "Describe the issue", "bodyPlaceholder": "What happened, and when?", "counter": "{{count}}/{{max}}", "privacy": "Never share your OTP, PIN or full card numbers in a ticket.", "submit": "Submit ticket", "created": "Ticket {{id}} created", "errors": {"category": "Choose a category."}},
 "ticket": {"title": "Ticket", "opened": "Opened {{date}}", "thread": "Conversation", "agent": "Shreeniwas Support", "today": "Today", "yesterday": "Yesterday", "sending": "Sending…", "reply": "Reply", "placeholder": "Write a reply…", "send": "Send reply", "failed": "Couldn't send. Your message is back in the box.", "resolvedNote": "Marked resolved. You can still add a message.", "notFound": "Ticket not found", "notFoundBody": "It may have been closed, or the link is wrong.", "backToSupport": "Back to support"},
 "news": {"title": "News & events", "filter": "Show", "all": "All", "events": "Events", "news": "News", "upcoming": "Upcoming events", "latest": "Latest news", "inDays_one": "In {{count}} day", "inDays_other": "In {{count}} days", "empty": "Nothing here yet", "emptyBody": "New announcements and events will show up here."}
}

HI = {
 "title": "खाता",
 "copyFailed": "कॉपी नहीं हो सका। टेक्स्ट को दबाकर रखें और चुनें।",
 "card": {"label": "मेंबर कार्ड", "member": "मेंबर", "open": "{{name}} का मेंबर पास दिखाएँ", "copyId": "मेंबर ID कॉपी करें", "idCopied": "मेंबर ID कॉपी हो गया", "since": "मेंबर कब से", "sponsor": "स्पॉन्सर", "showPass": "पास दिखाएँ"},
 "pass": {"title": "मेंबर पास", "subtitle": "इवेंट और ऑफ़िस में जल्दी चेक-इन के लिए यह दिखाएँ।", "scan": "मेंबरशिप जाँचने के लिए स्कैन करें", "brightness": "जल्दी स्कैन के लिए स्क्रीन की ब्राइटनेस बढ़ाएँ।", "demo": "डेमो पास · नमूना डेटा · प्रवेश के लिए मान्य नहीं"},
 "kycStrip": {
  "verified": {"title": "KYC सत्यापित", "body": "पेआउट चालू हैं · {{total}} में से {{done}} दस्तावेज़"},
  "pending": {"title": "KYC की जाँच जारी है", "body": "मंज़ूरी मिलते ही पेआउट शुरू हो जाएँगे"},
  "rejected": {"title": "KYC पर ध्यान दें", "body": "पेआउट के लिए अस्वीकृत दस्तावेज़ फिर से अपलोड करें"},
  "not_submitted": {"title": "अपना KYC पूरा करें", "body": "KYC सत्यापित होने तक पेआउट रुके रहेंगे"},
  "action": "पूरा करें"
 },
 "groups": {"membership": "मेंबरशिप", "preferences": "पसंद", "help": "मदद", "session": "सेशन"},
 "rows": {"profile": "प्रोफ़ाइल", "kyc": "KYC दस्तावेज़", "bank": "बैंक खाता", "nominee": "नॉमिनी", "language": "भाषा", "appearance": "दिखावट", "support": "मदद और सपोर्ट", "news": "खबरें और इवेंट", "reset": "डेमो डेटा रीसेट करें", "signOut": "साइन आउट"},
 "rowSub": {"kyc": "{{total}} में से {{done}} सत्यापित", "openTickets_one": "{{count}} खुला", "openTickets_other": "{{count}} खुले", "upcoming_one": "{{count}} आगामी", "upcoming_other": "{{count}} आगामी", "reset": "शुरुआती नमूना डेटा वापस लाएँ", "signOut": "डेमो मेंबर से कभी भी फिर साइन इन करें"},
 "reset": {"title": "डेमो डेटा रीसेट करें?", "body": "वॉलेट, टीम, ऑर्डर, टिकट और नॉमिनी शुरुआती नमूना डेटा पर लौट आएँगे। आपकी भाषा और थीम वैसी ही रहेंगी।", "confirm": "रीसेट करें"},
 "signOut": {"title": "साइन आउट करें?", "body": "दोबारा साइन इन करने के लिए नया वन-टाइम कोड लगेगा।", "confirm": "साइन आउट"},
 "footer": {"version": "वर्ज़न {{version}}", "demo": "कॉन्सेप्ट डेमो · नमूना डेटा"},
 "relation": {"spouse": "पति/पत्नी", "son": "बेटा", "daughter": "बेटी", "father": "पिता", "mother": "माँ", "brother": "भाई", "sister": "बहन"},
 "gender": {"male": "पुरुष", "female": "महिला", "other": "अन्य"},
 "package": {"starter-kit": "स्टार्टर किट", "business-kit": "बिज़नेस किट", "pro-kit": "प्रो किट"},
 "profile": {"title": "प्रोफ़ाइल", "personal": "व्यक्तिगत जानकारी", "name": "पूरा नाम", "phone": "मोबाइल", "email": "ईमेल", "notAdded": "नहीं जोड़ा गया", "gender": "लिंग", "dob": "जन्म तिथि", "membership": "मेंबरशिप", "memberId": "मेंबर ID", "joined": "जुड़ने की तारीख", "activated": "सक्रिय होने की तारीख", "package": "जॉइनिंग पैकेज", "sponsor": "स्पॉन्सर", "placement": "प्लेसमेंट", "leg": {"left": "बायाँ लेग", "right": "दायाँ लेग"}, "address": "पता", "editNote": "ये जानकारी आपके KYC से मेल खाने के लिए लॉक है। कुछ बदलना हो तो टिकट बनाएँ, हमारी टीम अपडेट कर देगी।", "editViaSupport": "बदलाव का अनुरोध करें"},
 "kyc": {
  "title": "KYC", "overall": "सत्यापन", "progress": "{{total}} में से {{done}} दस्तावेज़ सत्यापित",
  "state": {"complete": {"title": "KYC पूरा", "body": "सभी {{total}} दस्तावेज़ सत्यापित"}, "review": {"title": "जाँच जारी है", "body": "{{total}} में से {{done}} सत्यापित · हम आपको सूचित करेंगे"}, "action": {"title": "कार्रवाई ज़रूरी", "body": "{{total}} में से {{done}} सत्यापित"}},
  "why": "पेआउट केवल सत्यापित मेंबर्स को मिलता है — सही TDS कटौती के लिए PAN ज़रूरी है।",
  "documents": "दस्तावेज़", "updated": "{{date}} को अपडेट", "notUploaded": "अपलोड नहीं हुआ", "noNumber": "कोई नंबर दर्ज नहीं", "empty": "किसी दस्तावेज़ की ज़रूरत नहीं",
  "privacy": "नंबर छिपे रहते हैं। पूरे दस्तावेज़ सिर्फ़ सत्यापन टीम देखती है।",
  "docs": {"pan": {"title": "PAN कार्ड", "hint": "आपकी आय पर TDS के लिए ज़रूरी।"}, "aadhaar": {"title": "Aadhaar", "hint": "आपकी पहचान और पते की पुष्टि करता है।"}, "bank_proof": {"title": "बैंक प्रूफ़", "hint": "कैंसल चेक या पासबुक का पहला पन्ना।"}, "photo": {"title": "फ़ोटो", "hint": "आपके चेहरे की साफ़ और हाल की फ़ोटो।"}},
  "sheet": {"verifiedNote": "यह दस्तावेज़ सत्यापित है। जानकारी बदली हो तभी इसे बदलें — यह फिर से जाँच में जाएगा।", "pendingNote": "हमारी टीम इस दस्तावेज़ की जाँच कर रही है। पूरा होते ही आपको सूचना मिलेगी।", "replace": "बदलें", "camera": "फ़ोटो लें", "cameraBody": "फ़ोन का कैमरा इस्तेमाल करें", "file": "फ़ाइल चुनें", "fileBody": "JPG, PNG या PDF", "tips": {"corners": "चारों कोने दिखें, कुछ भी कटा न हो", "glare": "चमक या धुंधलापन न हो — लिखावट पढ़ने लायक हो", "size": "अधिकतम 5 MB"}, "demoNote": "यह डेमो आपका कैमरा या फ़ाइलें नहीं खोलता — नमूना फ़ाइल इस्तेमाल होती है। यहाँ कभी असली ID अपलोड न करें।", "size": "{{size}} MB", "uploading": "सुरक्षित रूप से अपलोड हो रहा है…", "doneTitle": "जाँच के लिए जमा हो गया", "doneBody": "आम तौर पर 2 कामकाजी दिनों में सत्यापन हो जाता है। आपको सूचना मिलेगी।"}
 },
 "bank": {"title": "बैंक खाता", "cardLabel": "पेआउट बैंक खाता", "savings": "बचत खाता", "verified": "सत्यापित", "unverified": "सत्यापित नहीं", "account": "खाता नंबर", "accountEnding": "{{last4}} पर खत्म होने वाला खाता", "holder": "खाताधारक", "ifsc": "IFSC", "copyIfsc": "IFSC कॉपी करें", "ifscCopied": "IFSC कॉपी हो गया", "payouts": "पेआउट", "schedule": "शेड्यूल", "scheduleValue": "हर हफ़्ते, शुक्रवार को", "next": "अगला पेआउट", "min": "न्यूनतम निकासी", "max": "एक बार में अधिकतम", "deductions": "कटौती", "deductionsValue": "TDS {{tds}} + एडमिन {{admin}}", "credit": "बैंक में जमा", "creditValue": "1–2 कामकाजी दिनों में", "change": "बैंक खाता बदलें", "changeNote": "आपकी सुरक्षा के लिए, बैंक में बदलाव अगले पेआउट से पहले हमारी टीम जाँचती है।"},
 "nominee": {"title": "नॉमिनी", "subtitle": "आपको कुछ होने पर आपकी कमाई जिसे मिलेगी, वह व्यक्ति।", "age_one": "{{count}} वर्ष", "age_other": "{{count}} वर्ष", "name": "पूरा नाम", "namePlaceholder": "जैसा उनके ID पर लिखा है", "relation": "रिश्ता", "dob": "जन्म तिथि", "saved": "नॉमिनी अपडेट हो गया", "why": "इसे अपडेट रखें। आपका वॉलेट बैलेंस और बकाया आय आपके नॉमिनी को मिलेगी।", "errors": {"dob": "सही जन्म तिथि डालें।", "dobFuture": "जन्म तिथि भविष्य की नहीं हो सकती।", "nameLong": "नाम 60 अक्षरों से छोटा रखें।", "summary": "कृपया चिह्नित जानकारी ठीक करें।"}},
 "language": {"title": "भाषा", "subtitle": "पूरे ऐप में तुरंत लागू हो जाती है।", "preview": "झलक", "sample": "आपका अगला पेआउट {{amount}} — {{date}} को आएगा।", "choose": "भाषा चुनें", "digits": "रकम और नंबर हर भाषा में 0–9 अंकों में ही दिखते हैं।"},
 "appearance": {"title": "दिखावट", "theme": "थीम", "autoNote": "ऑटो आपके फ़ोन की लाइट या डार्क सेटिंग के हिसाब से बदलता है।", "privacy": "प्राइवेसी", "hideBalance": "बैलेंस छिपाएँ", "hideBalanceBody": "होम पर रकम की जगह ₹ •••• दिखाएँ।", "motion": "मोशन", "reducedOn": "कम मोशन चालू है", "reducedOff": "पूरा मोशन", "reducedBody": "एनिमेशन आपके डिवाइस की 'कम मोशन' सेटिंग के हिसाब से चलते हैं। स्क्रीन स्थिर रखनी हो तो फ़ोन की एक्सेसिबिलिटी सेटिंग में इसे चालू करें।"},
 "support": {"title": "मदद और सपोर्ट", "heroTitle": "हम कैसे मदद करें?", "heroBody": "टिकट बनाएँ — ज़्यादातर का जवाब 24 घंटे में मिल जाता है।", "newTicket": "नया टिकट", "yourTickets": "आपके टिकट", "openCount_one": "{{count}} खुला", "openCount_other": "{{count}} खुले", "empty": "अभी कोई टिकट नहीं", "emptyBody": "टिकट बनाने के बाद उसके जवाब यहाँ देख सकेंगे।", "faqTitle": "आम सवाल", "contactTitle": "हमसे जुड़ने के और तरीके", "notInDemo": "डेमो में नहीं", "contact": {"call": {"title": "हेल्पलाइन पर कॉल करें", "body": "सोम–शनि · सुबह 9 – शाम 7"}, "whatsapp": {"title": "WhatsApp पर चैट करें", "body": "ऑफ़िस समय में जवाब"}, "email": {"title": "ईमेल सपोर्ट", "body": "2 कामकाजी दिनों में जवाब"}}},
 "faq": {
  "payoutDay": {"q": "मेरा पेआउट कब आएगा?", "a": "गुरुवार आधी रात से पहले माँगी गई निकासी का पेआउट हर शुक्रवार जारी होता है। पैसे आम तौर पर 1–2 कामकाजी दिनों में बैंक में आ जाते हैं।"},
  "deductions": {"q": "रकम मेरी आय से कम क्यों है?", "a": "हर पेआउट पर 2% TDS (आपके PAN पर) और 5% एडमिन चार्ज कटता है। पूरा हिसाब वॉलेट में हर लेन-देन पर दिखता है।"},
  "kycWhy": {"q": "KYC क्यों ज़रूरी है?", "a": "पेआउट सिर्फ़ सत्यापित मेंबर्स को भेजा जा सकता है। TDS के लिए PAN चाहिए, और बैंक प्रूफ़ से पैसा सही खाते में पहुँचता है।"},
  "orderTrack": {"q": "अपना ऑर्डर कैसे ट्रैक करूँ?", "a": "शॉप → ऑर्डर खोलें, वहाँ हर ऑर्डर की स्थिति दिखती है। ज़्यादातर ऑर्डर 2 दिन में भेज दिए जाते हैं और 3–5 दिन में पहुँचते हैं।"},
  "joinNew": {"q": "नया मेंबर कैसे जोड़ूँ?", "a": "होम पर 'मेंबर जोड़ें' दबाएँ, उनकी जानकारी भरें और बायाँ या दायाँ लेग चुनें। साइन-अप पूरा करने के लिए उन्हें SMS मिलेगा।"},
  "pvBv": {"q": "PV और BV क्या हैं?", "a": "PV (पॉइंट वैल्यू) आपकी रैंक और मैचिंग में गिना जाता है। BV (बिज़नेस वॉल्यूम) से आय की गणना होती है। हर प्रोडक्ट पर दोनों लिखे होते हैं।"}
 },
 "category": {
  "payout": {"label": "पेआउट", "hint": "निकासी, TDS, आय", "prompt": "पेआउट की तारीख और रकम बताएँ।"},
  "kyc": {"label": "KYC", "hint": "दस्तावेज़, सत्यापन", "prompt": "कौन सा दस्तावेज़ है और क्या गड़बड़ हुई, बताएँ।"},
  "order": {"label": "ऑर्डर", "hint": "डिलीवरी, नुकसान, वापसी", "prompt": "अपना ऑर्डर नंबर लिखें, जैसे ORD-24291।"},
  "account": {"label": "खाता", "hint": "प्रोफ़ाइल, बैंक, नॉमिनी", "prompt": "क्या बदलना है और क्यों, बताएँ।"},
  "other": {"label": "कुछ और", "hint": "ऊपर दिए के अलावा कुछ भी", "prompt": "एक-दो वाक्य में बताएँ कि आपको क्या चाहिए।"}
 },
 "ticketStatus": {"open": "खुला", "in_progress": "काम जारी", "resolved": "हल हो गया"},
 "newTicket": {"title": "नया टिकट", "subtitle": "हम यहीं जवाब देंगे, आम तौर पर 24 घंटे में।", "category": "किस बारे में है?", "subject": "विषय", "subjectPlaceholder": "छोटा सा सार", "body": "समस्या बताएँ", "bodyPlaceholder": "क्या हुआ और कब?", "counter": "{{count}}/{{max}}", "privacy": "टिकट में कभी OTP, PIN या पूरा कार्ड नंबर न लिखें।", "submit": "टिकट जमा करें", "created": "टिकट {{id}} बन गया", "errors": {"category": "एक श्रेणी चुनें।"}},
 "ticket": {"title": "टिकट", "opened": "{{date}} को खोला गया", "thread": "बातचीत", "agent": "श्रीनिवास सपोर्ट", "today": "आज", "yesterday": "कल", "sending": "भेजा जा रहा है…", "reply": "जवाब", "placeholder": "जवाब लिखें…", "send": "जवाब भेजें", "failed": "भेजा नहीं जा सका। आपका संदेश बॉक्स में वापस है।", "resolvedNote": "हल के रूप में चिह्नित। आप अब भी संदेश जोड़ सकते हैं।", "notFound": "टिकट नहीं मिला", "notFoundBody": "हो सकता है यह बंद हो गया हो या लिंक गलत हो।", "backToSupport": "सपोर्ट पर वापस जाएँ"},
 "news": {"title": "खबरें और इवेंट", "filter": "दिखाएँ", "all": "सभी", "events": "इवेंट", "news": "खबरें", "upcoming": "आगामी इवेंट", "latest": "ताज़ा खबरें", "inDays_one": "{{count}} दिन में", "inDays_other": "{{count}} दिन में", "empty": "अभी यहाँ कुछ नहीं", "emptyBody": "नई घोषणाएँ और इवेंट यहाँ दिखेंगे।"}
}

MR = {
 "title": "खाते",
 "copyFailed": "कॉपी झाले नाही. मजकूर दाबून धरा आणि निवडा.",
 "card": {"label": "मेंबर कार्ड", "member": "मेंबर", "open": "{{name}} यांचा मेंबर पास दाखवा", "copyId": "मेंबर ID कॉपी करा", "idCopied": "मेंबर ID कॉपी झाला", "since": "मेंबर कधीपासून", "sponsor": "स्पॉन्सर", "showPass": "पास दाखवा"},
 "pass": {"title": "मेंबर पास", "subtitle": "इव्हेंट आणि ऑफिसमध्ये झटपट चेक-इनसाठी हा पास दाखवा.", "scan": "मेंबरशिप तपासण्यासाठी स्कॅन करा", "brightness": "झटपट स्कॅनसाठी स्क्रीनची ब्राइटनेस वाढवा.", "demo": "डेमो पास · नमुना डेटा · प्रवेशासाठी वैध नाही"},
 "kycStrip": {
  "verified": {"title": "KYC पडताळले", "body": "पेआउट सुरू आहेत · {{total}} पैकी {{done}} कागदपत्रे"},
  "pending": {"title": "KYC ची तपासणी सुरू आहे", "body": "मंजुरी मिळताच पेआउट सुरू होतील"},
  "rejected": {"title": "KYC कडे लक्ष द्या", "body": "पेआउटसाठी नाकारलेले कागदपत्र पुन्हा अपलोड करा"},
  "not_submitted": {"title": "तुमचे KYC पूर्ण करा", "body": "KYC पडताळले जाईपर्यंत पेआउट थांबलेले राहतील"},
  "action": "पूर्ण करा"
 },
 "groups": {"membership": "मेंबरशिप", "preferences": "पसंती", "help": "मदत", "session": "सेशन"},
 "rows": {"profile": "प्रोफाइल", "kyc": "KYC कागदपत्रे", "bank": "बँक खाते", "nominee": "नॉमिनी", "language": "भाषा", "appearance": "दिसणे", "support": "मदत आणि सपोर्ट", "news": "बातम्या आणि इव्हेंट", "reset": "डेमो डेटा रीसेट करा", "signOut": "साइन आउट"},
 "rowSub": {"kyc": "{{total}} पैकी {{done}} पडताळले", "openTickets_one": "{{count}} खुले", "openTickets_other": "{{count}} खुली", "upcoming_one": "{{count}} आगामी", "upcoming_other": "{{count}} आगामी", "reset": "मूळ नमुना डेटा परत आणा", "signOut": "डेमो मेंबरने कधीही पुन्हा साइन इन करा"},
 "reset": {"title": "डेमो डेटा रीसेट करायचा?", "body": "वॉलेट, टीम, ऑर्डर, तिकिटे आणि नॉमिनी मूळ नमुना डेटावर परत जातील. तुमची भाषा आणि थीम तशीच राहील.", "confirm": "रीसेट करा"},
 "signOut": {"title": "साइन आउट करायचे?", "body": "पुन्हा साइन इन करण्यासाठी नवीन वन-टाइम कोड लागेल.", "confirm": "साइन आउट"},
 "footer": {"version": "आवृत्ती {{version}}", "demo": "संकल्पना डेमो · नमुना डेटा"},
 "relation": {"spouse": "पती/पत्नी", "son": "मुलगा", "daughter": "मुलगी", "father": "वडील", "mother": "आई", "brother": "भाऊ", "sister": "बहीण"},
 "gender": {"male": "पुरुष", "female": "स्त्री", "other": "इतर"},
 "package": {"starter-kit": "स्टार्टर किट", "business-kit": "बिझनेस किट", "pro-kit": "प्रो किट"},
 "profile": {"title": "प्रोफाइल", "personal": "वैयक्तिक माहिती", "name": "पूर्ण नाव", "phone": "मोबाइल", "email": "ईमेल", "notAdded": "जोडलेले नाही", "gender": "लिंग", "dob": "जन्मतारीख", "membership": "मेंबरशिप", "memberId": "मेंबर ID", "joined": "सामील झाल्याची तारीख", "activated": "सक्रिय झाल्याची तारीख", "package": "जॉइनिंग पॅकेज", "sponsor": "स्पॉन्सर", "placement": "प्लेसमेंट", "leg": {"left": "डावी लेग", "right": "उजवी लेग"}, "address": "पत्ता", "editNote": "ही माहिती तुमच्या KYC शी जुळावी म्हणून लॉक आहे. काही बदलायचे असल्यास तिकीट तयार करा, आमची टीम ती अपडेट करेल.", "editViaSupport": "बदलाची विनंती करा"},
 "kyc": {
  "title": "KYC", "overall": "पडताळणी", "progress": "{{total}} पैकी {{done}} कागदपत्रे पडताळली",
  "state": {"complete": {"title": "KYC पूर्ण", "body": "सर्व {{total}} कागदपत्रे पडताळली"}, "review": {"title": "तपासणी सुरू आहे", "body": "{{total}} पैकी {{done}} पडताळली · आम्ही तुम्हाला कळवू"}, "action": {"title": "कृती आवश्यक", "body": "{{total}} पैकी {{done}} पडताळली"}},
  "why": "पेआउट फक्त पडताळलेल्या मेंबर्सना मिळतात — योग्य TDS कपातीसाठी PAN आवश्यक आहे.",
  "documents": "कागदपत्रे", "updated": "{{date}} रोजी अपडेट", "notUploaded": "अपलोड केलेले नाही", "noNumber": "नंबर नोंदवलेला नाही", "empty": "कोणत्याही कागदपत्राची गरज नाही",
  "privacy": "नंबर लपवलेले असतात. पूर्ण कागदपत्रे फक्त पडताळणी टीम पाहते.",
  "docs": {"pan": {"title": "PAN कार्ड", "hint": "तुमच्या उत्पन्नावरील TDS साठी आवश्यक."}, "aadhaar": {"title": "Aadhaar", "hint": "तुमची ओळख आणि पत्ता निश्चित करते."}, "bank_proof": {"title": "बँक पुरावा", "hint": "रद्द केलेला चेक किंवा पासबुकचे पहिले पान."}, "photo": {"title": "फोटो", "hint": "तुमच्या चेहऱ्याचा स्पष्ट, अलीकडचा फोटो."}},
  "sheet": {"verifiedNote": "हे कागदपत्र पडताळलेले आहे. माहिती बदलली असेल तरच बदला — ते पुन्हा तपासणीला जाईल.", "pendingNote": "आमची टीम हे कागदपत्र तपासत आहे. काम पूर्ण झाल्यावर तुम्हाला सूचना मिळेल.", "replace": "बदला", "camera": "फोटो काढा", "cameraBody": "फोनचा कॅमेरा वापरा", "file": "फाइल निवडा", "fileBody": "JPG, PNG किंवा PDF", "tips": {"corners": "चारही कोपरे दिसावेत, काहीही कापलेले नसावे", "glare": "चमक किंवा अस्पष्टता नको — मजकूर वाचता यावा", "size": "जास्तीत जास्त 5 MB"}, "demoNote": "हा डेमो तुमचा कॅमेरा किंवा फाइल्स उघडत नाही — नमुना फाइल वापरली जाते. इथे खरे ID कधीही अपलोड करू नका.", "size": "{{size}} MB", "uploading": "सुरक्षितपणे अपलोड होत आहे…", "doneTitle": "तपासणीसाठी जमा झाले", "doneBody": "साधारण 2 कामकाजाच्या दिवसांत पडताळणी होते. तुम्हाला सूचना मिळेल."}
 },
 "bank": {"title": "बँक खाते", "cardLabel": "पेआउट बँक खाते", "savings": "बचत खाते", "verified": "पडताळलेले", "unverified": "पडताळलेले नाही", "account": "खाते क्रमांक", "accountEnding": "{{last4}} ने संपणारे खाते", "holder": "खातेधारक", "ifsc": "IFSC", "copyIfsc": "IFSC कॉपी करा", "ifscCopied": "IFSC कॉपी झाला", "payouts": "पेआउट", "schedule": "वेळापत्रक", "scheduleValue": "दर आठवड्याला, शुक्रवारी", "next": "पुढील पेआउट", "min": "किमान रक्कम काढणे", "max": "एका वेळी कमाल", "deductions": "कपात", "deductionsValue": "TDS {{tds}} + ॲडमिन {{admin}}", "credit": "बँकेत जमा", "creditValue": "1–2 कामकाजाच्या दिवसांत", "change": "बँक खाते बदला", "changeNote": "तुमच्या सुरक्षिततेसाठी, बँक बदल पुढील पेआउटपूर्वी आमची टीम पडताळते."},
 "nominee": {"title": "नॉमिनी", "subtitle": "तुम्हाला काही झाल्यास तुमची कमाई ज्यांना मिळेल ती व्यक्ती.", "age_one": "{{count}} वर्ष", "age_other": "{{count}} वर्षे", "name": "पूर्ण नाव", "namePlaceholder": "त्यांच्या ID वर आहे तसे", "relation": "नाते", "dob": "जन्मतारीख", "saved": "नॉमिनी अपडेट झाले", "why": "ही माहिती अद्ययावत ठेवा. तुमची वॉलेट शिल्लक आणि बाकी उत्पन्न तुमच्या नॉमिनीला मिळेल.", "errors": {"dob": "योग्य जन्मतारीख टाका.", "dobFuture": "जन्मतारीख भविष्यातील असू शकत नाही.", "nameLong": "नाव 60 अक्षरांपेक्षा लहान ठेवा.", "summary": "कृपया चिन्हांकित माहिती दुरुस्त करा."}},
 "language": {"title": "भाषा", "subtitle": "संपूर्ण ॲपमध्ये लगेच लागू होते.", "preview": "पूर्वावलोकन", "sample": "तुमचा पुढील {{amount}} चा पेआउट {{date}} रोजी येईल.", "choose": "भाषा निवडा", "digits": "रक्कम आणि आकडे प्रत्येक भाषेत 0–9 अंकांमध्येच दिसतात."},
 "appearance": {"title": "दिसणे", "theme": "थीम", "autoNote": "ऑटो तुमच्या फोनच्या लाइट किंवा डार्क सेटिंगनुसार बदलते.", "privacy": "गोपनीयता", "hideBalance": "शिल्लक लपवा", "hideBalanceBody": "होमवर रकमेऐवजी ₹ •••• दाखवा.", "motion": "हालचाल", "reducedOn": "कमी हालचाल सुरू आहे", "reducedOff": "पूर्ण हालचाल", "reducedBody": "ॲनिमेशन तुमच्या डिव्हाइसच्या 'कमी हालचाल' सेटिंगनुसार चालतात. स्क्रीन स्थिर ठेवायची असल्यास फोनच्या ॲक्सेसिबिलिटी सेटिंगमध्ये ते सुरू करा."},
 "support": {"title": "मदत आणि सपोर्ट", "heroTitle": "आम्ही कशी मदत करू?", "heroBody": "तिकीट तयार करा — बहुतेकांना 24 तासांत उत्तर मिळते.", "newTicket": "नवीन तिकीट", "yourTickets": "तुमची तिकिटे", "openCount_one": "{{count}} खुले", "openCount_other": "{{count}} खुली", "empty": "अजून एकही तिकीट नाही", "emptyBody": "तिकीट तयार केल्यावर त्याची उत्तरे इथे पाहू शकाल.", "faqTitle": "नेहमीचे प्रश्न", "contactTitle": "आमच्याशी संपर्काचे इतर मार्ग", "notInDemo": "डेमोमध्ये नाही", "contact": {"call": {"title": "हेल्पलाइनला कॉल करा", "body": "सोम–शनि · सकाळी 9 – संध्याकाळी 7"}, "whatsapp": {"title": "WhatsApp वर चॅट करा", "body": "ऑफिस वेळेत उत्तर"}, "email": {"title": "ईमेल सपोर्ट", "body": "2 कामकाजाच्या दिवसांत उत्तर"}}},
 "faq": {
  "payoutDay": {"q": "माझा पेआउट कधी येईल?", "a": "गुरुवारी मध्यरात्रीपूर्वी केलेल्या विनंतीचा पेआउट दर शुक्रवारी जारी होतो. पैसे साधारण 1–2 कामकाजाच्या दिवसांत बँकेत जमा होतात."},
  "deductions": {"q": "रक्कम माझ्या उत्पन्नापेक्षा कमी का आहे?", "a": "प्रत्येक पेआउटवर 2% TDS (तुमच्या PAN वर) आणि 5% ॲडमिन शुल्क कापले जाते. पूर्ण हिशोब वॉलेटमध्ये प्रत्येक व्यवहारावर दिसतो."},
  "kycWhy": {"q": "KYC का आवश्यक आहे?", "a": "पेआउट फक्त पडताळलेल्या मेंबर्सनाच पाठवता येतो. TDS साठी PAN लागतो, आणि बँक पुराव्यामुळे पैसे योग्य खात्यात पोहोचतात."},
  "orderTrack": {"q": "माझी ऑर्डर कशी ट्रॅक करू?", "a": "शॉप → ऑर्डर उघडा, तिथे प्रत्येक ऑर्डरची स्थिती दिसते. बहुतेक ऑर्डर 2 दिवसांत पाठवल्या जातात आणि 3–5 दिवसांत पोहोचतात."},
  "joinNew": {"q": "नवीन मेंबर कसा जोडू?", "a": "होमवर 'मेंबर जोडा' दाबा, त्यांची माहिती भरा आणि डावी किंवा उजवी लेग निवडा. साइन-अप पूर्ण करण्यासाठी त्यांना SMS येईल."},
  "pvBv": {"q": "PV आणि BV म्हणजे काय?", "a": "PV (पॉइंट व्हॅल्यू) तुमच्या रँक आणि मॅचिंगसाठी मोजले जाते. BV (बिझनेस व्हॉल्यूम) वरून उत्पन्न ठरते. प्रत्येक प्रॉडक्टवर दोन्ही दिलेले असतात."}
 },
 "category": {
  "payout": {"label": "पेआउट", "hint": "रक्कम काढणे, TDS, उत्पन्न", "prompt": "पेआउटची तारीख आणि रक्कम सांगा."},
  "kyc": {"label": "KYC", "hint": "कागदपत्रे, पडताळणी", "prompt": "कोणते कागदपत्र आणि काय चुकले ते सांगा."},
  "order": {"label": "ऑर्डर", "hint": "डिलिव्हरी, नुकसान, परतावा", "prompt": "तुमचा ऑर्डर नंबर लिहा, उदा. ORD-24291."},
  "account": {"label": "खाते", "hint": "प्रोफाइल, बँक, नॉमिनी", "prompt": "काय बदलायचे आणि का, ते सांगा."},
  "other": {"label": "इतर काही", "hint": "वर नसलेले काहीही", "prompt": "तुम्हाला काय हवे ते एक-दोन वाक्यांत सांगा."}
 },
 "ticketStatus": {"open": "खुले", "in_progress": "काम सुरू", "resolved": "सुटले"},
 "newTicket": {"title": "नवीन तिकीट", "subtitle": "आम्ही इथेच उत्तर देऊ, साधारण 24 तासांत.", "category": "कशाबद्दल आहे?", "subject": "विषय", "subjectPlaceholder": "थोडक्यात सारांश", "body": "समस्या सांगा", "bodyPlaceholder": "काय झाले आणि कधी?", "counter": "{{count}}/{{max}}", "privacy": "तिकिटात कधीही OTP, PIN किंवा पूर्ण कार्ड नंबर लिहू नका.", "submit": "तिकीट जमा करा", "created": "तिकीट {{id}} तयार झाले", "errors": {"category": "एक प्रकार निवडा."}},
 "ticket": {"title": "तिकीट", "opened": "{{date}} रोजी उघडले", "thread": "संवाद", "agent": "श्रीनिवास सपोर्ट", "today": "आज", "yesterday": "काल", "sending": "पाठवत आहे…", "reply": "उत्तर", "placeholder": "उत्तर लिहा…", "send": "उत्तर पाठवा", "failed": "पाठवता आले नाही. तुमचा संदेश बॉक्समध्ये परत आला आहे.", "resolvedNote": "सुटले म्हणून नोंदवले. तरीही तुम्ही संदेश पाठवू शकता.", "notFound": "तिकीट सापडले नाही", "notFoundBody": "ते बंद झाले असेल किंवा लिंक चुकीची असेल.", "backToSupport": "सपोर्टवर परत जा"},
 "news": {"title": "बातम्या आणि इव्हेंट", "filter": "दाखवा", "all": "सर्व", "events": "इव्हेंट", "news": "बातम्या", "upcoming": "आगामी इव्हेंट", "latest": "ताज्या बातम्या", "inDays_one": "{{count}} दिवसात", "inDays_other": "{{count}} दिवसांत", "empty": "इथे अजून काही नाही", "emptyBody": "नवीन घोषणा आणि इव्हेंट इथे दिसतील."}
}

TE = {
 "title": "ఖాతా",
 "copyFailed": "కాపీ కాలేదు. టెక్స్ట్‌ను నొక్కి పట్టి ఎంచుకోండి.",
 "card": {"label": "మెంబర్ కార్డ్", "member": "మెంబర్", "open": "{{name}} మెంబర్ పాస్ చూపండి", "copyId": "మెంబర్ ID కాపీ చేయండి", "idCopied": "మెంబర్ ID కాపీ అయింది", "since": "చేరిక", "sponsor": "స్పాన్సర్", "showPass": "పాస్ చూపండి"},
 "pass": {"title": "మెంబర్ పాస్", "subtitle": "ఈవెంట్‌లు, ఆఫీసుల్లో త్వరిత చెక్-ఇన్ కోసం దీన్ని చూపండి.", "scan": "సభ్యత్వం ధృవీకరించడానికి స్కాన్ చేయండి", "brightness": "త్వరగా స్కాన్ అవ్వడానికి స్క్రీన్ బ్రైట్‌నెస్ పెంచండి.", "demo": "డెమో పాస్ · నమూనా డేటా · ప్రవేశానికి చెల్లదు"},
 "kycStrip": {
  "verified": {"title": "KYC ధృవీకరించబడింది", "body": "పేఅవుట్‌లు అందుబాటులో ఉన్నాయి · {{total}} లో {{done}} పత్రాలు"},
  "pending": {"title": "KYC పరిశీలనలో ఉంది", "body": "ఆమోదం రాగానే పేఅవుట్‌లు మొదలవుతాయి"},
  "rejected": {"title": "KYC పై దృష్టి పెట్టండి", "body": "పేఅవుట్ కోసం తిరస్కరించిన పత్రాన్ని మళ్ళీ అప్‌లోడ్ చేయండి"},
  "not_submitted": {"title": "మీ KYC పూర్తి చేయండి", "body": "KYC ధృవీకరణ అయ్యే వరకు పేఅవుట్‌లు నిలిచిపోతాయి"},
  "action": "పూర్తి చేయండి"
 },
 "groups": {"membership": "సభ్యత్వం", "preferences": "ప్రాధాన్యతలు", "help": "సహాయం", "session": "సెషన్"},
 "rows": {"profile": "ప్రొఫైల్", "kyc": "KYC పత్రాలు", "bank": "బ్యాంక్ ఖాతా", "nominee": "నామినీ", "language": "భాష", "appearance": "రూపం", "support": "సహాయం & సపోర్ట్", "news": "వార్తలు & ఈవెంట్‌లు", "reset": "డెమో డేటా రీసెట్", "signOut": "సైన్ అవుట్"},
 "rowSub": {"kyc": "{{total}} లో {{done}} ధృవీకరించబడ్డాయి", "openTickets_one": "{{count}} తెరిచి ఉంది", "openTickets_other": "{{count}} తెరిచి ఉన్నాయి", "upcoming_one": "{{count}} రాబోతోంది", "upcoming_other": "{{count}} రాబోతున్నాయి", "reset": "అసలు నమూనా డేటాను తిరిగి తెస్తుంది", "signOut": "డెమో మెంబర్‌తో ఎప్పుడైనా మళ్ళీ సైన్ ఇన్ చేయవచ్చు"},
 "reset": {"title": "డెమో డేటా రీసెట్ చేయాలా?", "body": "వాలెట్, టీమ్, ఆర్డర్‌లు, టికెట్‌లు, నామినీ అసలు నమూనాకు తిరిగి వెళ్తాయి. మీ భాష, థీమ్ అలాగే ఉంటాయి.", "confirm": "రీసెట్ చేయండి"},
 "signOut": {"title": "సైన్ అవుట్ చేయాలా?", "body": "మళ్ళీ సైన్ ఇన్ చేయడానికి కొత్త వన్-టైమ్ కోడ్ కావాలి.", "confirm": "సైన్ అవుట్"},
 "footer": {"version": "వెర్షన్ {{version}}", "demo": "కాన్సెప్ట్ డెమో · నమూనా డేటా"},
 "relation": {"spouse": "భర్త/భార్య", "son": "కొడుకు", "daughter": "కూతురు", "father": "తండ్రి", "mother": "తల్లి", "brother": "సోదరుడు", "sister": "సోదరి"},
 "gender": {"male": "పురుషుడు", "female": "స్త్రీ", "other": "ఇతర"},
 "package": {"starter-kit": "స్టార్టర్ కిట్", "business-kit": "బిజినెస్ కిట్", "pro-kit": "ప్రో కిట్"},
 "profile": {"title": "ప్రొఫైల్", "personal": "వ్యక్తిగత వివరాలు", "name": "పూర్తి పేరు", "phone": "మొబైల్", "email": "ఈమెయిల్", "notAdded": "జోడించలేదు", "gender": "లింగం", "dob": "పుట్టిన తేదీ", "membership": "సభ్యత్వం", "memberId": "మెంబర్ ID", "joined": "చేరిన తేదీ", "activated": "యాక్టివ్ అయిన తేదీ", "package": "జాయినింగ్ ప్యాకేజ్", "sponsor": "స్పాన్సర్", "placement": "ప్లేస్‌మెంట్", "leg": {"left": "ఎడమ లెగ్", "right": "కుడి లెగ్"}, "address": "చిరునామా", "editNote": "ఈ వివరాలు మీ KYC కి సరిపోయేలా లాక్ చేయబడ్డాయి. ఏదైనా మార్చాలంటే టికెట్ పెట్టండి, మా టీమ్ అప్‌డేట్ చేస్తుంది.", "editViaSupport": "మార్పు కోసం అభ్యర్థించండి"},
 "kyc": {
  "title": "KYC", "overall": "ధృవీకరణ", "progress": "{{total}} లో {{done}} పత్రాలు ధృవీకరించబడ్డాయి",
  "state": {"complete": {"title": "KYC పూర్తైంది", "body": "మొత్తం {{total}} పత్రాలు ధృవీకరించబడ్డాయి"}, "review": {"title": "పరిశీలనలో ఉంది", "body": "{{total}} లో {{done}} ధృవీకరించబడ్డాయి · మీకు తెలియజేస్తాం"}, "action": {"title": "చర్య అవసరం", "body": "{{total}} లో {{done}} ధృవీకరించబడ్డాయి"}},
  "why": "ధృవీకరించిన మెంబర్‌లకే పేఅవుట్‌లు వస్తాయి — TDS సరిగ్గా కట్ చేయడానికి PAN అవసరం.",
  "documents": "పత్రాలు", "updated": "{{date}} న అప్‌డేట్", "notUploaded": "అప్‌లోడ్ చేయలేదు", "noNumber": "నంబర్ నమోదు కాలేదు", "empty": "పత్రాలు అవసరం లేదు",
  "privacy": "నంబర్లు దాచబడి ఉంటాయి. పూర్తి పత్రాలను ధృవీకరణ టీమ్ మాత్రమే చూస్తుంది.",
  "docs": {"pan": {"title": "PAN కార్డ్", "hint": "మీ ఆదాయంపై TDS కోసం అవసరం."}, "aadhaar": {"title": "Aadhaar", "hint": "మీ గుర్తింపు, చిరునామాను నిర్ధారిస్తుంది."}, "bank_proof": {"title": "బ్యాంక్ ప్రూఫ్", "hint": "క్యాన్సిల్ చేసిన చెక్ లేదా పాస్‌బుక్ మొదటి పేజీ."}, "photo": {"title": "ఫోటో", "hint": "మీ ముఖం స్పష్టంగా ఉన్న ఇటీవలి ఫోటో."}},
  "sheet": {"verifiedNote": "ఈ పత్రం ధృవీకరించబడింది. మీ వివరాలు మారితేనే మార్చండి — ఇది మళ్ళీ పరిశీలనకు వెళ్తుంది.", "pendingNote": "మా టీమ్ ఈ పత్రాన్ని పరిశీలిస్తోంది. పూర్తయ్యాక మీకు నోటిఫికేషన్ వస్తుంది.", "replace": "మార్చండి", "camera": "ఫోటో తీయండి", "cameraBody": "ఫోన్ కెమెరా వాడండి", "file": "ఫైల్ ఎంచుకోండి", "fileBody": "JPG, PNG లేదా PDF", "tips": {"corners": "నాలుగు మూలలూ కనిపించాలి, ఏదీ కట్ అవ్వకూడదు", "glare": "మెరుపు, మసక ఉండకూడదు — అక్షరాలు చదవగలిగేలా ఉండాలి", "size": "గరిష్టంగా 5 MB"}, "demoNote": "ఈ డెమో మీ కెమెరా లేదా ఫైళ్ళను తెరవదు — నమూనా ఫైల్ వాడుతుంది. ఇక్కడ అసలు ID ఎప్పుడూ అప్‌లోడ్ చేయకండి.", "size": "{{size}} MB", "uploading": "సురక్షితంగా అప్‌లోడ్ అవుతోంది…", "doneTitle": "పరిశీలనకు పంపబడింది", "doneBody": "సాధారణంగా 2 పని దినాల్లో ధృవీకరిస్తాం. మీకు నోటిఫికేషన్ వస్తుంది."}
 },
 "bank": {"title": "బ్యాంక్ ఖాతా", "cardLabel": "పేఅవుట్ బ్యాంక్ ఖాతా", "savings": "సేవింగ్స్ ఖాతా", "verified": "ధృవీకరించబడింది", "unverified": "ధృవీకరించలేదు", "account": "ఖాతా నంబర్", "accountEnding": "{{last4}} తో ముగిసే ఖాతా", "holder": "ఖాతాదారు", "ifsc": "IFSC", "copyIfsc": "IFSC కాపీ చేయండి", "ifscCopied": "IFSC కాపీ అయింది", "payouts": "పేఅవుట్‌లు", "schedule": "షెడ్యూల్", "scheduleValue": "ప్రతి వారం, శుక్రవారం", "next": "తదుపరి పేఅవుట్", "min": "కనీస విత్‌డ్రా", "max": "ఒక్కసారికి గరిష్టం", "deductions": "కోతలు", "deductionsValue": "TDS {{tds}} + అడ్మిన్ {{admin}}", "credit": "బ్యాంక్‌లో జమ", "creditValue": "1–2 పని దినాల్లో", "change": "బ్యాంక్ ఖాతా మార్చండి", "changeNote": "మీ భద్రత కోసం, బ్యాంక్ మార్పులను తదుపరి పేఅవుట్‌కు ముందు మా టీమ్ ధృవీకరిస్తుంది."},
 "nominee": {"title": "నామినీ", "subtitle": "మీకు ఏదైనా జరిగితే మీ సంపాదన అందుకునే వ్యక్తి.", "age_one": "{{count}} ఏడాది", "age_other": "{{count}} ఏళ్ళు", "name": "పూర్తి పేరు", "namePlaceholder": "వారి ID లో ఉన్నట్లు", "relation": "సంబంధం", "dob": "పుట్టిన తేదీ", "saved": "నామినీ అప్‌డేట్ అయింది", "why": "దీన్ని తాజాగా ఉంచండి. మీ వాలెట్ బ్యాలెన్స్, రావలసిన ఆదాయం మీ నామినీకి వెళ్తాయి.", "errors": {"dob": "సరైన పుట్టిన తేదీ ఇవ్వండి.", "dobFuture": "పుట్టిన తేదీ భవిష్యత్తులో ఉండకూడదు.", "nameLong": "పేరు 60 అక్షరాల లోపు ఉంచండి.", "summary": "గుర్తించిన వివరాలను సరిచేయండి."}},
 "language": {"title": "భాష", "subtitle": "యాప్ అంతటా వెంటనే అమలవుతుంది.", "preview": "ప్రివ్యూ", "sample": "మీ తదుపరి {{amount}} పేఅవుట్ {{date}} న వస్తుంది.", "choose": "భాష ఎంచుకోండి", "digits": "మొత్తాలు, సంఖ్యలు ప్రతి భాషలోనూ 0–9 అంకెల్లోనే కనిపిస్తాయి."},
 "appearance": {"title": "రూపం", "theme": "థీమ్", "autoNote": "ఆటో మీ ఫోన్ లైట్ లేదా డార్క్ సెట్టింగ్‌ను అనుసరిస్తుంది.", "privacy": "గోప్యత", "hideBalance": "బ్యాలెన్స్ దాచండి", "hideBalanceBody": "హోమ్‌లో మొత్తాలకు బదులు ₹ •••• చూపండి.", "motion": "కదలిక", "reducedOn": "తక్కువ కదలిక ఆన్‌లో ఉంది", "reducedOff": "పూర్తి కదలిక", "reducedBody": "యానిమేషన్‌లు మీ డివైస్ 'కదలిక తగ్గించు' సెట్టింగ్‌ను అనుసరిస్తాయి. స్క్రీన్ స్థిరంగా ఉండాలంటే ఫోన్ యాక్సెసిబిలిటీ సెట్టింగ్స్‌లో దాన్ని ఆన్ చేయండి."},
 "support": {"title": "సహాయం & సపోర్ట్", "heroTitle": "మేము ఎలా సహాయపడగలం?", "heroBody": "టికెట్ పెట్టండి — చాలావాటికి 24 గంటల్లో జవాబు వస్తుంది.", "newTicket": "కొత్త టికెట్", "yourTickets": "మీ టికెట్‌లు", "openCount_one": "{{count}} తెరిచి ఉంది", "openCount_other": "{{count}} తెరిచి ఉన్నాయి", "empty": "ఇంకా టికెట్‌లు లేవు", "emptyBody": "టికెట్ పెట్టాక దాని జవాబులు ఇక్కడ చూడవచ్చు.", "faqTitle": "తరచుగా అడిగే ప్రశ్నలు", "contactTitle": "మమ్మల్ని సంప్రదించే ఇతర మార్గాలు", "notInDemo": "డెమోలో లేదు", "contact": {"call": {"title": "హెల్ప్‌లైన్‌కు కాల్ చేయండి", "body": "సోమ–శని · ఉదయం 9 – సాయంత్రం 7"}, "whatsapp": {"title": "WhatsApp లో చాట్ చేయండి", "body": "ఆఫీసు సమయంలో జవాబు"}, "email": {"title": "ఈమెయిల్ సపోర్ట్", "body": "2 పని దినాల్లో జవాబు"}}},
 "faq": {
  "payoutDay": {"q": "నా పేఅవుట్ ఎప్పుడు వస్తుంది?", "a": "గురువారం అర్ధరాత్రిలోపు అడిగిన విత్‌డ్రాలకు ప్రతి శుక్రవారం పేఅవుట్ విడుదలవుతుంది. డబ్బు సాధారణంగా 1–2 పని దినాల్లో బ్యాంక్‌కు చేరుతుంది."},
  "deductions": {"q": "మొత్తం నా ఆదాయం కంటే ఎందుకు తక్కువ?", "a": "ప్రతి పేఅవుట్‌పై 2% TDS (మీ PAN పై) మరియు 5% అడ్మిన్ చార్జ్ కట్ అవుతాయి. పూర్తి వివరాలు వాలెట్‌లో ప్రతి లావాదేవీపై కనిపిస్తాయి."},
  "kycWhy": {"q": "KYC ఎందుకు అవసరం?", "a": "ధృవీకరించిన మెంబర్‌లకే పేఅవుట్ పంపగలం. TDS కోసం PAN కావాలి, బ్యాంక్ ప్రూఫ్ వల్ల డబ్బు సరైన ఖాతాకు చేరుతుంది."},
  "orderTrack": {"q": "నా ఆర్డర్‌ను ఎలా ట్రాక్ చేయాలి?", "a": "షాప్ → ఆర్డర్‌లు తెరవండి, ప్రతి ఆర్డర్ స్థితి అక్కడ కనిపిస్తుంది. చాలా ఆర్డర్‌లు 2 రోజుల్లో పంపబడి 3–5 రోజుల్లో చేరతాయి."},
  "joinNew": {"q": "కొత్త మెంబర్‌ను ఎలా చేర్చాలి?", "a": "హోమ్‌లో 'మెంబర్ చేర్చండి' నొక్కి, వారి వివరాలు నింపి, ఎడమ లేదా కుడి లెగ్ ఎంచుకోండి. సైన్-అప్ పూర్తి చేయడానికి వారికి SMS వస్తుంది."},
  "pvBv": {"q": "PV, BV అంటే ఏమిటి?", "a": "PV (పాయింట్ వాల్యూ) మీ ర్యాంక్, మ్యాచింగ్‌కు లెక్కించబడుతుంది. BV (బిజినెస్ వాల్యూమ్) ఆధారంగా ఆదాయం లెక్కిస్తారు. ప్రతి ప్రొడక్ట్‌పై రెండూ ఉంటాయి."}
 },
 "category": {
  "payout": {"label": "పేఅవుట్", "hint": "విత్‌డ్రా, TDS, ఆదాయం", "prompt": "పేఅవుట్ తేదీ, మొత్తం తెలపండి."},
  "kyc": {"label": "KYC", "hint": "పత్రాలు, ధృవీకరణ", "prompt": "ఏ పత్రం, ఏం తప్పు జరిగిందో తెలపండి."},
  "order": {"label": "ఆర్డర్", "hint": "డెలివరీ, డ్యామేజ్, రిటర్న్", "prompt": "మీ ఆర్డర్ నంబర్ రాయండి, ఉదా. ORD-24291."},
  "account": {"label": "ఖాతా", "hint": "ప్రొఫైల్, బ్యాంక్, నామినీ", "prompt": "ఏం మార్చాలి, ఎందుకో తెలపండి."},
  "other": {"label": "ఇంకేదైనా", "hint": "పైన లేనిది ఏదైనా", "prompt": "మీకు ఏం కావాలో ఒకటి రెండు వాక్యాల్లో చెప్పండి."}
 },
 "ticketStatus": {"open": "తెరిచి ఉంది", "in_progress": "పనిలో ఉంది", "resolved": "పరిష్కారమైంది"},
 "newTicket": {"title": "కొత్త టికెట్", "subtitle": "ఇక్కడే జవాబిస్తాం, సాధారణంగా 24 గంటల్లో.", "category": "దేని గురించి?", "subject": "విషయం", "subjectPlaceholder": "చిన్న సారాంశం", "body": "సమస్యను వివరించండి", "bodyPlaceholder": "ఏం జరిగింది, ఎప్పుడు?", "counter": "{{count}}/{{max}}", "privacy": "టికెట్‌లో ఎప్పుడూ OTP, PIN లేదా పూర్తి కార్డ్ నంబర్ రాయకండి.", "submit": "టికెట్ సమర్పించండి", "created": "టికెట్ {{id}} సృష్టించబడింది", "errors": {"category": "ఒక వర్గాన్ని ఎంచుకోండి."}},
 "ticket": {"title": "టికెట్", "opened": "{{date}} న తెరిచారు", "thread": "సంభాషణ", "agent": "శ్రీనివాస్ సపోర్ట్", "today": "ఈ రోజు", "yesterday": "నిన్న", "sending": "పంపుతోంది…", "reply": "జవాబు", "placeholder": "జవాబు రాయండి…", "send": "జవాబు పంపండి", "failed": "పంపలేకపోయాం. మీ సందేశం బాక్స్‌లో తిరిగి ఉంది.", "resolvedNote": "పరిష్కారమైనట్లు గుర్తించారు. అయినా మీరు సందేశం పంపవచ్చు.", "notFound": "టికెట్ కనబడలేదు", "notFoundBody": "ఇది మూసివేయబడి ఉండవచ్చు లేదా లింక్ తప్పు కావచ్చు.", "backToSupport": "సపోర్ట్‌కు తిరిగి వెళ్ళండి"},
 "news": {"title": "వార్తలు & ఈవెంట్‌లు", "filter": "చూపించు", "all": "అన్నీ", "events": "ఈవెంట్‌లు", "news": "వార్తలు", "upcoming": "రాబోయే ఈవెంట్‌లు", "latest": "తాజా వార్తలు", "inDays_one": "{{count}} రోజులో", "inDays_other": "{{count}} రోజుల్లో", "empty": "ఇక్కడ ఇంకా ఏమీ లేదు", "emptyBody": "కొత్త ప్రకటనలు, ఈవెంట్‌లు ఇక్కడ కనిపిస్తాయి."}
}

FR = {
 "title": "Compte",
 "copyFailed": "Copie impossible. Appuyez longuement sur le texte pour le sélectionner.",
 "card": {"label": "Carte membre", "member": "Membre", "open": "Afficher le pass membre de {{name}}", "copyId": "Copier l'identifiant", "idCopied": "Identifiant copié", "since": "Membre depuis", "sponsor": "Parrain", "showPass": "Afficher le pass"},
 "pass": {"title": "Pass membre", "subtitle": "Présentez-le aux événements et en agence pour un accueil rapide.", "scan": "Scanner pour vérifier l'adhésion", "brightness": "Augmentez la luminosité de l'écran pour un scan plus rapide.", "demo": "Pass démo · données d'exemple · non valable pour l'entrée"},
 "kycStrip": {
  "verified": {"title": "KYC vérifié", "body": "Paiements activés · {{done}} documents sur {{total}}"},
  "pending": {"title": "KYC en cours de vérification", "body": "Les paiements démarrent dès l'approbation"},
  "rejected": {"title": "KYC à revoir", "body": "Renvoyez le document refusé pour être payé"},
  "not_submitted": {"title": "Complétez votre KYC", "body": "Paiements suspendus jusqu'à la vérification du KYC"},
  "action": "Compléter"
 },
 "groups": {"membership": "Adhésion", "preferences": "Préférences", "help": "Aide", "session": "Session"},
 "rows": {"profile": "Profil", "kyc": "Documents KYC", "bank": "Compte bancaire", "nominee": "Bénéficiaire", "language": "Langue", "appearance": "Apparence", "support": "Aide et support", "news": "Actualités et événements", "reset": "Réinitialiser la démo", "signOut": "Se déconnecter"},
 "rowSub": {"kyc": "{{done}} sur {{total}} vérifiés", "openTickets_one": "{{count}} ouvert", "openTickets_other": "{{count}} ouverts", "upcoming_one": "{{count}} à venir", "upcoming_other": "{{count}} à venir", "reset": "Restaure les données d'exemple d'origine", "signOut": "Reconnectez-vous quand vous voulez avec le membre démo"},
 "reset": {"title": "Réinitialiser la démo ?", "body": "Portefeuille, équipe, commandes, tickets et bénéficiaire reviennent aux données d'origine. Votre langue et votre thème restent inchangés.", "confirm": "Réinitialiser"},
 "signOut": {"title": "Se déconnecter ?", "body": "Un nouveau code à usage unique sera nécessaire pour vous reconnecter.", "confirm": "Se déconnecter"},
 "footer": {"version": "Version {{version}}", "demo": "Démo concept · données d'exemple"},
 "relation": {"spouse": "Conjoint(e)", "son": "Fils", "daughter": "Fille", "father": "Père", "mother": "Mère", "brother": "Frère", "sister": "Sœur"},
 "gender": {"male": "Homme", "female": "Femme", "other": "Autre"},
 "package": {"starter-kit": "Kit Starter", "business-kit": "Kit Business", "pro-kit": "Kit Pro"},
 "profile": {"title": "Profil", "personal": "Informations personnelles", "name": "Nom complet", "phone": "Mobile", "email": "E-mail", "notAdded": "Non renseigné", "gender": "Genre", "dob": "Date de naissance", "membership": "Adhésion", "memberId": "Identifiant", "joined": "Inscription", "activated": "Activation", "package": "Pack d'adhésion", "sponsor": "Parrain", "placement": "Placement", "leg": {"left": "Jambe gauche", "right": "Jambe droite"}, "address": "Adresse", "editNote": "Ces informations sont verrouillées pour correspondre à votre KYC. Pour les modifier, ouvrez un ticket et notre équipe s'en charge.", "editViaSupport": "Demander une modification"},
 "kyc": {
  "title": "KYC", "overall": "Vérification", "progress": "{{done}} documents sur {{total}} vérifiés",
  "state": {"complete": {"title": "KYC complet", "body": "Les {{total}} documents sont vérifiés"}, "review": {"title": "En cours de vérification", "body": "{{done}} sur {{total}} vérifiés · nous vous préviendrons"}, "action": {"title": "Action requise", "body": "{{done}} sur {{total}} vérifiés"}},
  "why": "Les paiements ne sont versés qu'aux membres vérifiés — le PAN est requis pour appliquer correctement la TDS.",
  "documents": "Documents", "updated": "Mis à jour le {{date}}", "notUploaded": "Non envoyé", "noNumber": "Aucun numéro enregistré", "empty": "Aucun document requis",
  "privacy": "Les numéros sont masqués. Seule l'équipe de vérification voit les documents complets.",
  "docs": {"pan": {"title": "Carte PAN", "hint": "Requise pour la TDS sur vos revenus."}, "aadhaar": {"title": "Aadhaar", "hint": "Confirme votre identité et votre adresse."}, "bank_proof": {"title": "Justificatif bancaire", "hint": "Chèque annulé ou première page du livret."}, "photo": {"title": "Photo", "hint": "Une photo récente et nette de votre visage."}},
  "sheet": {"verifiedNote": "Ce document est vérifié. Remplacez-le uniquement si vos informations ont changé — il repassera en vérification.", "pendingNote": "Notre équipe examine ce document. Vous recevrez une notification une fois la vérification terminée.", "replace": "Remplacer", "camera": "Prendre une photo", "cameraBody": "Avec l'appareil photo du téléphone", "file": "Choisir un fichier", "fileBody": "JPG, PNG ou PDF", "tips": {"corners": "Les quatre coins visibles, rien de coupé", "glare": "Ni reflet ni flou — le texte doit être lisible", "size": "5 Mo maximum"}, "demoNote": "Cette démo n'ouvre jamais votre appareil photo ni vos fichiers — un exemple est utilisé. N'envoyez jamais de vraie pièce d'identité ici.", "size": "{{size}} Mo", "uploading": "Envoi sécurisé en cours…", "doneTitle": "Envoyé pour vérification", "doneBody": "La vérification prend généralement 2 jours ouvrés. Vous recevrez une notification."}
 },
 "bank": {"title": "Compte bancaire", "cardLabel": "Compte de versement", "savings": "Compte d'épargne", "verified": "Vérifié", "unverified": "Non vérifié", "account": "Numéro de compte", "accountEnding": "Compte se terminant par {{last4}}", "holder": "Titulaire", "ifsc": "IFSC", "copyIfsc": "Copier l'IFSC", "ifscCopied": "IFSC copié", "payouts": "Paiements", "schedule": "Calendrier", "scheduleValue": "Chaque vendredi", "next": "Prochain paiement", "min": "Retrait minimum", "max": "Maximum par demande", "deductions": "Retenues", "deductionsValue": "TDS {{tds}} + frais {{admin}}", "credit": "Crédit bancaire", "creditValue": "Sous 1 à 2 jours ouvrés", "change": "Changer de compte bancaire", "changeNote": "Pour votre sécurité, tout changement de compte est vérifié par notre équipe avant le prochain paiement."},
 "nominee": {"title": "Bénéficiaire", "subtitle": "La personne qui reçoit vos gains s'il vous arrive quelque chose.", "age_one": "{{count}} an", "age_other": "{{count}} ans", "name": "Nom complet", "namePlaceholder": "Tel qu'indiqué sur sa pièce d'identité", "relation": "Lien", "dob": "Date de naissance", "saved": "Bénéficiaire mis à jour", "why": "Tenez-le à jour. Le solde de votre portefeuille et vos revenus en attente reviennent à votre bénéficiaire.", "errors": {"dob": "Saisissez une date de naissance valide.", "dobFuture": "La date de naissance ne peut pas être dans le futur.", "nameLong": "Le nom doit faire moins de 60 caractères.", "summary": "Corrigez les champs signalés."}},
 "language": {"title": "Langue", "subtitle": "S'applique immédiatement dans toute l'application.", "preview": "Aperçu", "sample": "Votre prochain paiement de {{amount}} est prévu le {{date}}.", "choose": "Choisir la langue", "digits": "Montants et nombres s'affichent toujours en chiffres 0–9, quelle que soit la langue."},
 "appearance": {"title": "Apparence", "theme": "Thème", "autoNote": "Auto suit le réglage clair ou sombre de votre téléphone.", "privacy": "Confidentialité", "hideBalance": "Masquer le solde", "hideBalanceBody": "Affiche ₹ •••• au lieu des montants sur l'accueil.", "motion": "Animations", "reducedOn": "Animations réduites", "reducedOff": "Animations complètes", "reducedBody": "Les animations suivent le réglage « Réduire les animations » de votre appareil. Activez-le dans les réglages d'accessibilité pour un écran plus calme."},
 "support": {"title": "Aide et support", "heroTitle": "Comment pouvons-nous aider ?", "heroBody": "Ouvrez un ticket — la plupart reçoivent une réponse sous 24 heures.", "newTicket": "Nouveau ticket", "yourTickets": "Vos tickets", "openCount_one": "{{count}} ouvert", "openCount_other": "{{count}} ouverts", "empty": "Aucun ticket pour l'instant", "emptyBody": "Quand vous en ouvrirez un, vous suivrez les réponses ici.", "faqTitle": "Questions fréquentes", "contactTitle": "Autres moyens de nous joindre", "notInDemo": "Hors démo", "contact": {"call": {"title": "Appeler l'assistance", "body": "Lun–sam · 9 h – 19 h"}, "whatsapp": {"title": "Discuter sur WhatsApp", "body": "Réponse aux heures de bureau"}, "email": {"title": "Support par e-mail", "body": "Réponse sous 2 jours ouvrés"}}},
 "faq": {
  "payoutDay": {"q": "Quand vais-je recevoir mon paiement ?", "a": "Les paiements sont versés chaque vendredi pour les retraits demandés avant jeudi minuit. L'argent arrive généralement sur votre compte sous 1 à 2 jours ouvrés."},
  "deductions": {"q": "Pourquoi le montant est-il inférieur à mes revenus ?", "a": "Chaque paiement subit 2 % de TDS (retenue sur votre PAN) et 5 % de frais administratifs. Le détail complet figure sur chaque transaction du portefeuille."},
  "kycWhy": {"q": "Pourquoi le KYC est-il nécessaire ?", "a": "Les paiements ne peuvent être versés qu'aux membres vérifiés. Le PAN est requis pour la TDS et le justificatif bancaire garantit que l'argent arrive sur le bon compte."},
  "orderTrack": {"q": "Comment suivre ma commande ?", "a": "Ouvrez Boutique → Commandes pour voir le statut de chaque commande. La plupart sont expédiées sous 2 jours et livrées en 3 à 5 jours."},
  "joinNew": {"q": "Comment ajouter un nouveau membre ?", "a": "Touchez Ajouter sur l'accueil, saisissez ses informations et choisissez la jambe gauche ou droite. Il recevra un SMS pour finaliser son inscription."},
  "pvBv": {"q": "Que sont les PV et le BV ?", "a": "Les PV (points de valeur) comptent pour votre rang et l'appariement. Le BV (volume d'affaires) sert au calcul des revenus. Chaque produit affiche les deux."}
 },
 "category": {
  "payout": {"label": "Paiement", "hint": "Retraits, TDS, revenus", "prompt": "Indiquez la date et le montant du paiement."},
  "kyc": {"label": "KYC", "hint": "Documents, vérification", "prompt": "Précisez le document concerné et le problème rencontré."},
  "order": {"label": "Commande", "hint": "Livraison, casse, retours", "prompt": "Indiquez votre numéro de commande, par ex. ORD-24291."},
  "account": {"label": "Compte", "hint": "Profil, banque, bénéficiaire", "prompt": "Dites-nous ce qui doit changer et pourquoi."},
  "other": {"label": "Autre chose", "hint": "Tout ce qui n'est pas listé", "prompt": "Décrivez votre besoin en une ou deux phrases."}
 },
 "ticketStatus": {"open": "Ouvert", "in_progress": "En cours", "resolved": "Résolu"},
 "newTicket": {"title": "Nouveau ticket", "subtitle": "Nous répondrons ici, généralement sous 24 heures.", "category": "De quoi s'agit-il ?", "subject": "Objet", "subjectPlaceholder": "Un bref résumé", "body": "Décrivez le problème", "bodyPlaceholder": "Que s'est-il passé, et quand ?", "counter": "{{count}}/{{max}}", "privacy": "Ne partagez jamais votre OTP, votre code PIN ou un numéro de carte complet dans un ticket.", "submit": "Envoyer le ticket", "created": "Ticket {{id}} créé", "errors": {"category": "Choisissez une catégorie."}},
 "ticket": {"title": "Ticket", "opened": "Ouvert le {{date}}", "thread": "Conversation", "agent": "Support Shreeniwas", "today": "Aujourd'hui", "yesterday": "Hier", "sending": "Envoi…", "reply": "Réponse", "placeholder": "Écrire une réponse…", "send": "Envoyer la réponse", "failed": "Échec de l'envoi. Votre message est revenu dans la zone de saisie.", "resolvedNote": "Marqué comme résolu. Vous pouvez toujours ajouter un message.", "notFound": "Ticket introuvable", "notFoundBody": "Il a peut-être été fermé, ou le lien est incorrect.", "backToSupport": "Retour au support"},
 "news": {"title": "Actualités et événements", "filter": "Afficher", "all": "Tout", "events": "Événements", "news": "Actualités", "upcoming": "Événements à venir", "latest": "Dernières actualités", "inDays_one": "Dans {{count}} jour", "inDays_other": "Dans {{count}} jours", "empty": "Rien pour l'instant", "emptyBody": "Les nouvelles annonces et les événements apparaîtront ici."}
}

NBSP = " "
NNBSP = " "


def french_typography(value):
    """Narrow no-break space before ? ! ; and a no-break space before % and inside « » — as French UI copy expects."""
    if isinstance(value, dict):
        return {k: french_typography(v) for k, v in value.items()}
    text = re.sub(r" ([?!;])", NNBSP + r"\1", value)
    text = re.sub(r"(\d) %", r"\1" + NBSP + "%", text)
    return text.replace("« ", "«" + NBSP).replace(" »", NBSP + "»")


ACCOUNT = {"en": EN, "hi": HI, "mr": MR, "te": TE, "fr": french_typography(FR)}

ROOT = os.path.join(os.path.dirname(__file__), "..", "..", "src", "i18n", "locales")

if __name__ == "__main__":
    for lng, data in ACCOUNT.items():
        os.makedirs(os.path.join(ROOT, lng), exist_ok=True)
        with open(os.path.join(ROOT, lng, "account.json"), "w", encoding="utf-8") as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write("\n")
    print("wrote account for", ", ".join(ACCOUNT.keys()))

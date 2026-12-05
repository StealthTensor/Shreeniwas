"""Shop namespace (catalogue, product, cart, checkout, orders) in all five languages.

Run: python3 scripts/i18n/ns_shop.py  → writes src/i18n/locales/<lng>/shop.json
Product names are brand names and stay in Latin; descriptions live under products.<id>.
Copy stays on mileage, engine care and usage — no medical or environmental claims.
"""
import json, os

ROOT = os.path.join(os.path.dirname(__file__), '..', '..', 'src', 'i18n', 'locales')


def pl(key, one, other):
    return {f'{key}_one': one, f'{key}_other': other}


def product(tagline, description, benefits, how_to):
    a, b, c = benefits
    x, y, z = how_to
    return {'tagline': tagline, 'description': description, 'benefits': {'a': a, 'b': b, 'c': c}, 'howTo': {'a': x, 'b': y, 'c': z}}


EN = {
    'title': 'Shop',
    'eyebrow': 'Repurchase & earn PV',
    'footnote': 'Prices include GST. Free delivery across India. Demo store — no real orders are placed.',
    'categories': {'label': 'Product category', 'all': 'All', 'additive': 'Petrol', 'lubricant': 'Diesel', 'care': 'Combos'},
    'categoryLong': {'additive': 'Fuel additives', 'lubricant': 'Engine oils', 'care': 'Vehicle care'},
    'grid': {'all': 'All products', **pl('count', '{{count}} product', '{{count}} products'), 'empty': 'Nothing here yet', 'emptyBody': 'No products in this category right now.'},
    'featured': {'label': 'Featured product', 'badge': 'Bestseller'},
    'rating': {'label': 'Rated {{rating}} out of 5', **pl('reviews', '{{formatted}} review', '{{formatted}} reviews')},
    'price': {'mrp': 'MRP', 'off': '{{pct}}% off', 'inclTaxes': 'Inclusive of all taxes · Free delivery'},
    'stock': {'in': 'In stock', **pl('low', 'Only {{count}} left — order soon', 'Only {{count}} left — order soon'), **pl('lowShort', 'Only {{count}} left', 'Only {{count}} left'), 'out': 'Out of stock'},
    'control': {'add': 'Add', 'addNamed': 'Add {{name}} to cart', 'qtyOf': 'Quantity of {{name}}'},
    'stepper': {'decrease': 'Decrease quantity', 'increase': 'Increase quantity', 'remove': 'Remove from cart', **pl('max', 'Maximum {{count}} per order', 'Maximum {{count}} per order'), **pl('maxHint', 'You can order up to {{count}} at a time', 'You can order up to {{count}} at a time')},
    'cart': {
        'title': 'Cart', **pl('linkCount', 'Cart, {{count}} item', 'Cart, {{count}} items'), **pl('subtitle', '{{count}} item', '{{count}} items'),
        'empty': 'Your cart is empty', 'emptyBody': 'Products you add will show up here.', 'browse': 'Browse products',
        'removed': '{{name}} removed', 'undo': 'Undo', 'removeNamed': 'Remove {{name}}', 'each': '{{price}} each', 'checkout': 'Checkout',
        'swipeHint': 'Swipe left on an item to remove it', 'itemsLabel': 'Items in your cart',
    },
    'miniCart': {**pl('aria', 'View cart: {{count}} item, {{amount}}', 'View cart: {{count}} items, {{amount}}'), **pl('items', '{{count}} item', '{{count}} items'), 'view': 'View cart'},
    'orders': {
        'title': 'My orders', 'short': 'Orders', 'subtitle': 'Track deliveries and reorder in a tap.', 'aria': 'Order {{id}}, {{status}}',
        **pl('items', '{{count}} item', '{{count}} items'),
        'filter': {'label': 'Filter orders', 'all': 'All', 'active': 'Active', 'delivered': 'Delivered'},
        'empty': 'No orders yet', 'emptyBody': 'Your orders will show up here once you place one.',
        'emptyFiltered': {'all': 'No orders yet', 'active': 'Nothing on the way right now', 'delivered': 'No delivered orders yet'},
    },
    'product': {
        'title': 'Product', 'notFound': 'Product not found', 'notFoundBody': 'It may have been taken out of the range.', 'certified': 'Certified',
        'pvLabel': 'PV per unit', 'bvLabel': 'BV per unit',
        'pvHint': 'PV counts toward your rank and matching income. Commissions are calculated on BV.',
        'benefits': 'Why members pick it', 'howTo': 'How to use', 'more': 'You may also like', 'goToCart': 'Go to cart', 'addToCart': 'Add to cart',
        **pl('inCart', '{{count}} in your cart', '{{count}} in your cart'), 'freeDelivery': 'Free delivery · arrives in 3–5 days',
    },
    'summary': {
        'title': 'Price details', 'mrp': 'Price (MRP)', 'discount': 'Discount', 'delivery': 'Delivery', 'free': 'Free', 'total': 'Total', 'toPay': 'To pay',
        'paid': 'Total paid', 'savings': 'You save {{amount}}', 'pvEarn': "PV you'll earn on this order", 'pvEarned': 'PV earned on this order',
    },
    'checkout': {
        'title': 'Checkout', 'deliverTo': 'Deliver to', 'eta': 'Arrives in 3–5 days · free delivery', **pl('items', 'Items ({{count}})', 'Items ({{count}})'),
        'payment': 'Payment method', 'wallet': 'Wallet', 'walletBalance': 'Balance {{amount}}', 'walletShort': 'Short by {{amount}} — pay by UPI or add money',
        'upi': 'UPI', 'upiSub': 'Demo only — no money is charged', 'place': 'Place order · {{amount}}',
        'walletNote': 'The amount will be debited from your wallet.', 'upiNote': 'Demo: no UPI app opens and no payment is taken.',
        'emptyBody': 'Add products to your cart to check out.',
    },
    'success': {'title': 'Order placed', 'body': "We'll let you know as soon as it ships.", 'orderId': 'Order ID', 'paid': 'Amount', 'pvLabel': 'PV credited', 'track': 'Track order', 'continue': 'Continue shopping'},
    'status': {'placed': 'Placed', 'packed': 'Packed', 'shipped': 'Shipped', 'delivered': 'Delivered', 'return_requested': 'Return requested', 'returned': 'Returned'},
    'timeline': {'placed': 'Order placed', 'packed': 'Packed', 'shipped': 'Shipped', 'delivered': 'Delivered', 'return_requested': 'Return requested', 'returned': 'Return completed'},
    'order': {
        'title': 'Order', 'notFound': 'Order not found', 'notFoundBody': 'Check the order ID, or see all your orders.', 'viewAll': 'View all orders',
        'arriving': 'Arriving by {{date}}', 'deliveredOn': 'Delivered on {{date}}', 'expected': 'Expected {{date}}', 'pending': 'Pending', 'currentStep': 'current step',
        'note': {'return_requested': 'Your return is being arranged.', 'returned': 'This order was returned.'},
        'items': 'Items', 'payment': 'Payment', 'paidWallet': 'Paid from wallet', 'paidUpi': 'Paid by UPI (demo)', 'address': 'Delivery address',
        'reorder': 'Reorder', **pl('reordered', 'Added {{count}} item to your cart', 'Added {{count}} items to your cart'), 'needHelp': 'Need help?', 'lineQty': '{{qty}} × {{price}}',
    },
    'products': {
        'bm-e20': product(
            'Everyday petrol additive, tuned for E20 fuel.',
            "A herbal-based additive you pour into the tank at every fill. Formulated for today's E20 petrol so your engine runs clean and smooth, ride after ride.",
            ('Made for E20 petrol bikes, scooters and cars', 'Helps keep injectors and carburettors clean', 'Smoother idle and pickup with regular use'),
            ('Add it just before you fill up so it mixes well.', 'Use 10 ml for every 10 litres of petrol — the cap is your measure.', 'Use it at every fill for the best results.'),
        ),
        'bm-enhancer': product(
            'Concentrated booster for vehicles that run all day.',
            'A concentrated formula for autos, taxis and daily commuters who clock long hours. A small dose per fill keeps the fuel system clean and running steadily.',
            ('Concentrated — one bottle goes a long way', 'Helps keep combustion clean for steady mileage', 'Suits petrol two-wheelers, cars and autos'),
            ('Shake the bottle well before use.', 'Add 5 ml for every 10 litres of petrol.', 'For daily commuting, use it at every other fill.'),
        ),
        'bm-diesel': product(
            'For diesel cars, tractors and commercial vehicles.',
            'Made for diesel engines that work hard — from family SUVs to tractors and pickups. The bigger bottle suits vehicles with large tanks.',
            ('Suits older engines as well as BS-VI diesel models', 'Helps keep injectors clean for steady pulling power', 'Bigger 250 ml bottle for large tanks'),
            ('Add it before filling so it mixes evenly.', 'Use 25 ml for every 25 litres of diesel.', 'For tractors and gensets, add it at every fill.'),
        ),
        'lube-4t': product(
            'Engine oil for four-stroke bikes and scooters.',
            'A 20W-40 four-stroke engine oil for everyday Indian riding — stop-go city traffic, long highway runs and hot summers.',
            ('20W-40 grade suited to Indian riding conditions', 'Helps protect the engine in stop-go traffic', 'Smooth gear shifts on geared bikes'),
            ("Change the oil at the interval in your owner's manual.", 'Warm the engine, then drain the old oil fully.', 'Fill to the dipstick mark — most bikes take about 1 litre.'),
        ),
        'coolant-ll': product(
            'Ready-to-use radiator coolant for cars.',
            'A long-life coolant you pour straight in — no mixing with water. It helps your car keep its cool in summer traffic and looks after the radiator over time.',
            ('Ready to use — no mixing needed', 'Helps prevent overheating in summer traffic', 'Helps protect the radiator from rust and scale'),
            ('Open the radiator cap only when the engine is cold.', 'Top up to the MAX mark on the reservoir.', "Don't mix it with coolant of a different colour."),
        ),
        'fs-cleaner': product(
            'One-shot cleaner for injectors and carburettors.',
            'A single-dose cleaner for petrol and diesel vehicles. Use it before a service, or whenever pickup starts to feel sluggish.',
            ('One bottle is one complete treatment', 'Helps clear deposits from injectors and carburettors', 'For petrol and diesel vehicles'),
            ('Pour the full bottle into a near-empty tank.', 'Then fill up with 20–40 litres of fuel.', 'Drive normally until the tank runs low again.'),
        ),
    },
}

HI = {
    'title': 'शॉप',
    'eyebrow': 'दोबारा खरीदें, PV कमाएँ',
    'footnote': 'कीमतों में GST शामिल है। पूरे भारत में मुफ़्त डिलीवरी। यह डेमो स्टोर है — कोई असली ऑर्डर नहीं होता।',
    'categories': {'label': 'प्रोडक्ट की श्रेणी', 'all': 'सभी', 'additive': 'पेट्रोल', 'lubricant': 'डीज़ल', 'care': 'कॉम्बो'},
    'categoryLong': {'additive': 'फ़्यूल एडिटिव', 'lubricant': 'इंजन ऑयल', 'care': 'गाड़ी की देखभाल'},
    'grid': {'all': 'सभी प्रोडक्ट', **pl('count', '{{count}} प्रोडक्ट', '{{count}} प्रोडक्ट'), 'empty': 'यहाँ अभी कुछ नहीं है', 'emptyBody': 'इस श्रेणी में अभी कोई प्रोडक्ट नहीं है।'},
    'featured': {'label': 'ख़ास प्रोडक्ट', 'badge': 'बेस्टसेलर'},
    'rating': {'label': '5 में से {{rating}} रेटिंग', **pl('reviews', '{{formatted}} रिव्यू', '{{formatted}} रिव्यू')},
    'price': {'mrp': 'MRP', 'off': '{{pct}}% छूट', 'inclTaxes': 'सभी टैक्स शामिल · मुफ़्त डिलीवरी'},
    'stock': {'in': 'स्टॉक में है', **pl('low', 'सिर्फ़ {{count}} बचा है — जल्दी ऑर्डर करें', 'सिर्फ़ {{count}} बचे हैं — जल्दी ऑर्डर करें'), **pl('lowShort', 'सिर्फ़ {{count}} बचा', 'सिर्फ़ {{count}} बचे'), 'out': 'स्टॉक में नहीं'},
    'control': {'add': 'जोड़ें', 'addNamed': '{{name}} कार्ट में जोड़ें', 'qtyOf': '{{name}} की मात्रा'},
    'stepper': {'decrease': 'मात्रा घटाएँ', 'increase': 'मात्रा बढ़ाएँ', 'remove': 'कार्ट से हटाएँ', **pl('max', 'एक ऑर्डर में ज़्यादा से ज़्यादा {{count}}', 'एक ऑर्डर में ज़्यादा से ज़्यादा {{count}}'), **pl('maxHint', 'एक बार में {{count}} तक ऑर्डर कर सकते हैं', 'एक बार में {{count}} तक ऑर्डर कर सकते हैं')},
    'cart': {
        'title': 'कार्ट', **pl('linkCount', 'कार्ट, {{count}} आइटम', 'कार्ट, {{count}} आइटम'), **pl('subtitle', '{{count}} आइटम', '{{count}} आइटम'),
        'empty': 'आपका कार्ट खाली है', 'emptyBody': 'जो प्रोडक्ट आप जोड़ेंगे, वे यहाँ दिखेंगे।', 'browse': 'प्रोडक्ट देखें',
        'removed': '{{name}} हटा दिया', 'undo': 'वापस लाएँ', 'removeNamed': '{{name}} हटाएँ', 'each': '{{price}} प्रति नग', 'checkout': 'चेकआउट',
        'swipeHint': 'आइटम हटाने के लिए उसे बाईं ओर स्वाइप करें', 'itemsLabel': 'आपके कार्ट के आइटम',
    },
    'miniCart': {**pl('aria', 'कार्ट देखें: {{count}} आइटम, {{amount}}', 'कार्ट देखें: {{count}} आइटम, {{amount}}'), **pl('items', '{{count}} आइटम', '{{count}} आइटम'), 'view': 'कार्ट देखें'},
    'orders': {
        'title': 'मेरे ऑर्डर', 'short': 'ऑर्डर', 'subtitle': 'डिलीवरी ट्रैक करें और एक टैप में दोबारा ऑर्डर करें।', 'aria': 'ऑर्डर {{id}}, {{status}}',
        **pl('items', '{{count}} आइटम', '{{count}} आइटम'),
        'filter': {'label': 'ऑर्डर फ़िल्टर करें', 'all': 'सभी', 'active': 'चालू', 'delivered': 'डिलीवर हुए'},
        'empty': 'अभी कोई ऑर्डर नहीं', 'emptyBody': 'पहला ऑर्डर करते ही वह यहाँ दिखेगा।',
        'emptyFiltered': {'all': 'अभी कोई ऑर्डर नहीं', 'active': 'अभी कोई ऑर्डर रास्ते में नहीं है', 'delivered': 'अभी तक कोई ऑर्डर डिलीवर नहीं हुआ'},
    },
    'product': {
        'title': 'प्रोडक्ट', 'notFound': 'प्रोडक्ट नहीं मिला', 'notFoundBody': 'हो सकता है इसे रेंज से हटा दिया गया हो।', 'certified': 'प्रमाणित',
        'pvLabel': 'प्रति नग PV', 'bvLabel': 'प्रति नग BV',
        'pvHint': 'PV आपकी रैंक और मैचिंग इनकम में गिने जाते हैं। कमीशन BV पर बनता है।',
        'benefits': 'मेंबर इसे क्यों चुनते हैं', 'howTo': 'इस्तेमाल का तरीका', 'more': 'ये भी देखें', 'goToCart': 'कार्ट पर जाएँ', 'addToCart': 'कार्ट में जोड़ें',
        **pl('inCart', 'आपके कार्ट में {{count}}', 'आपके कार्ट में {{count}}'), 'freeDelivery': 'मुफ़्त डिलीवरी · 3–5 दिन में पहुँचेगा',
    },
    'summary': {
        'title': 'कीमत का ब्योरा', 'mrp': 'कीमत (MRP)', 'discount': 'छूट', 'delivery': 'डिलीवरी', 'free': 'मुफ़्त', 'total': 'कुल', 'toPay': 'देय राशि',
        'paid': 'कुल भुगतान', 'savings': 'आपकी बचत {{amount}}', 'pvEarn': 'इस ऑर्डर पर मिलने वाले PV', 'pvEarned': 'इस ऑर्डर पर मिले PV',
    },
    'checkout': {
        'title': 'चेकआउट', 'deliverTo': 'डिलीवरी का पता', 'eta': '3–5 दिन में पहुँचेगा · मुफ़्त डिलीवरी', **pl('items', 'आइटम ({{count}})', 'आइटम ({{count}})'),
        'payment': 'भुगतान का तरीका', 'wallet': 'वॉलेट', 'walletBalance': 'बैलेंस {{amount}}', 'walletShort': '{{amount}} कम हैं — UPI से भुगतान करें या पैसे जोड़ें',
        'upi': 'UPI', 'upiSub': 'सिर्फ़ डेमो — कोई पैसा नहीं कटेगा', 'place': 'ऑर्डर करें · {{amount}}',
        'walletNote': 'राशि आपके वॉलेट से कटेगी।', 'upiNote': 'डेमो: कोई UPI ऐप नहीं खुलेगा, कोई भुगतान नहीं होगा।',
        'emptyBody': 'चेकआउट के लिए पहले कार्ट में प्रोडक्ट जोड़ें।',
    },
    'success': {'title': 'ऑर्डर हो गया', 'body': 'शिप होते ही हम आपको बता देंगे।', 'orderId': 'ऑर्डर ID', 'paid': 'राशि', 'pvLabel': 'जमा हुए PV', 'track': 'ऑर्डर ट्रैक करें', 'continue': 'ख़रीदारी जारी रखें'},
    'status': {'placed': 'ऑर्डर हुआ', 'packed': 'पैक हुआ', 'shipped': 'भेज दिया', 'delivered': 'डिलीवर हुआ', 'return_requested': 'रिटर्न का अनुरोध', 'returned': 'रिटर्न हुआ'},
    'timeline': {'placed': 'ऑर्डर हुआ', 'packed': 'पैक हुआ', 'shipped': 'भेज दिया', 'delivered': 'डिलीवर हुआ', 'return_requested': 'रिटर्न का अनुरोध', 'returned': 'रिटर्न पूरा'},
    'order': {
        'title': 'ऑर्डर', 'notFound': 'ऑर्डर नहीं मिला', 'notFoundBody': 'ऑर्डर ID जाँचें या अपने सभी ऑर्डर देखें।', 'viewAll': 'सभी ऑर्डर देखें',
        'arriving': '{{date}} तक पहुँचेगा', 'deliveredOn': '{{date}} को डिलीवर हुआ', 'expected': 'अनुमानित {{date}}', 'pending': 'बाकी', 'currentStep': 'मौजूदा चरण',
        'note': {'return_requested': 'आपके रिटर्न की व्यवस्था की जा रही है।', 'returned': 'यह ऑर्डर लौटा दिया गया है।'},
        'items': 'आइटम', 'payment': 'भुगतान', 'paidWallet': 'वॉलेट से भुगतान', 'paidUpi': 'UPI से भुगतान (डेमो)', 'address': 'डिलीवरी का पता',
        'reorder': 'दोबारा ऑर्डर', **pl('reordered', '{{count}} आइटम कार्ट में जोड़ा गया', '{{count}} आइटम कार्ट में जोड़े गए'), 'needHelp': 'मदद चाहिए?', 'lineQty': '{{qty}} × {{price}}',
    },
    'products': {
        'bm-e20': product(
            'रोज़ के लिए पेट्रोल एडिटिव, E20 फ़्यूल के हिसाब से बना।',
            'हर्बल-आधारित एडिटिव, जिसे हर बार टंकी भरवाते समय डाला जाता है। आज के E20 पेट्रोल के लिए तैयार, ताकि इंजन हर सफ़र में साफ़ और स्मूथ चले।',
            ('E20 पेट्रोल वाली बाइक, स्कूटर और कार के लिए', 'इंजेक्टर और कार्बोरेटर साफ़ रखने में मदद करता है', 'नियमित इस्तेमाल से आइडलिंग और पिकअप ज़्यादा स्मूथ'),
            ('पेट्रोल भरवाने से ठीक पहले डालें, ताकि अच्छे से मिल जाए।', 'हर 10 लीटर पेट्रोल पर 10 ml डालें — ढक्कन से नाप लें।', 'सबसे अच्छे नतीजे के लिए हर बार टंकी भरवाते समय डालें।'),
        ),
        'bm-enhancer': product(
            'दिनभर चलने वाली गाड़ियों के लिए कंसन्ट्रेटेड बूस्टर।',
            'ऑटो, टैक्सी और रोज़ लंबा सफ़र करने वालों के लिए गाढ़ा फ़ॉर्मूला। हर बार थोड़ी-सी मात्रा फ़्यूल सिस्टम को साफ़ और गाड़ी को एकसार चलाए रखती है।',
            ('कंसन्ट्रेटेड — एक बोतल लंबी चलती है', 'साफ़ दहन में मदद, ताकि माइलेज एकसार रहे', 'पेट्रोल टू-व्हीलर, कार और ऑटो के लिए सही'),
            ('इस्तेमाल से पहले बोतल अच्छी तरह हिलाएँ।', 'हर 10 लीटर पेट्रोल पर 5 ml डालें।', 'रोज़ की आवाजाही में हर दूसरी बार टंकी भरवाते समय डालें।'),
        ),
        'bm-diesel': product(
            'डीज़ल कार, ट्रैक्टर और कमर्शियल गाड़ियों के लिए।',
            'मेहनत करने वाले डीज़ल इंजनों के लिए — फ़ैमिली SUV से लेकर ट्रैक्टर और पिकअप तक। बड़ी बोतल बड़ी टंकी वाली गाड़ियों के लिए सुविधाजनक है।',
            ('पुराने इंजन और BS-VI डीज़ल मॉडल, दोनों के लिए', 'इंजेक्टर साफ़ रखने में मदद, ताकि खिंचाव बना रहे', 'बड़ी टंकी के लिए 250 ml की बड़ी बोतल'),
            ('डीज़ल भरवाने से पहले डालें, ताकि बराबर मिल जाए।', 'हर 25 लीटर डीज़ल पर 25 ml डालें।', 'ट्रैक्टर और जनरेटर में हर बार भरवाते समय डालें।'),
        ),
        'lube-4t': product(
            'फ़ोर-स्ट्रोक बाइक और स्कूटर के लिए इंजन ऑयल।',
            'रोज़मर्रा की भारतीय राइडिंग के लिए 20W-40 फ़ोर-स्ट्रोक इंजन ऑयल — शहर का रुक-रुक कर चलने वाला ट्रैफ़िक, लंबे हाईवे सफ़र और तेज़ गर्मी।',
            ('भारतीय सड़कों और मौसम के लिए 20W-40 ग्रेड', 'रुक-रुक कर चलने वाले ट्रैफ़िक में इंजन की सुरक्षा में मदद', 'गियर वाली बाइक में स्मूथ गियर शिफ़्ट'),
            ('ओनर्स मैनुअल में बताए अंतराल पर ऑयल बदलें।', 'इंजन थोड़ा गर्म करें, फिर पुराना ऑयल पूरा निकाल दें।', 'डिपस्टिक के निशान तक भरें — ज़्यादातर बाइक में लगभग 1 लीटर लगता है।'),
        ),
        'coolant-ll': product(
            'कार के रेडिएटर के लिए रेडी-टू-यूज़ कूलेंट।',
            'लॉन्ग-लाइफ़ कूलेंट, जिसे सीधे डाला जाता है — पानी मिलाने की ज़रूरत नहीं। गर्मियों के ट्रैफ़िक में कार को ठंडा रखने और समय के साथ रेडिएटर की देखभाल में मदद करता है।',
            ('रेडी-टू-यूज़ — कुछ मिलाने की ज़रूरत नहीं', 'गर्मियों के ट्रैफ़िक में ओवरहीटिंग से बचाने में मदद', 'रेडिएटर को जंग और परत जमने से बचाने में मदद'),
            ('रेडिएटर का ढक्कन तभी खोलें जब इंजन ठंडा हो।', 'रिज़र्वॉयर पर MAX निशान तक भरें।', 'दूसरे रंग के कूलेंट के साथ न मिलाएँ।'),
        ),
        'fs-cleaner': product(
            'इंजेक्टर और कार्बोरेटर के लिए वन-शॉट क्लीनर।',
            'पेट्रोल और डीज़ल गाड़ियों के लिए एक खुराक वाला क्लीनर। सर्विस से पहले या जब पिकअप सुस्त लगे, तब इस्तेमाल करें।',
            ('एक बोतल में पूरा एक ट्रीटमेंट', 'इंजेक्टर और कार्बोरेटर में जमी परत हटाने में मदद', 'पेट्रोल और डीज़ल दोनों गाड़ियों के लिए'),
            ('लगभग ख़ाली टंकी में पूरी बोतल डालें।', 'फिर 20–40 लीटर फ़्यूल भरवाएँ।', 'टंकी फिर से कम होने तक सामान्य रूप से गाड़ी चलाएँ।'),
        ),
    },
}

MR = {
    'title': 'शॉप',
    'eyebrow': 'पुन्हा खरेदी करा, PV मिळवा',
    'footnote': 'किमतींमध्ये GST समाविष्ट. संपूर्ण भारतात मोफत डिलिव्हरी. हे डेमो स्टोअर आहे — कोणताही खरा ऑर्डर होत नाही.',
    'categories': {'label': 'उत्पादनाचा प्रकार', 'all': 'सर्व', 'additive': 'पेट्रोल', 'lubricant': 'डिझेल', 'care': 'कॉम्बो'},
    'categoryLong': {'additive': 'फ्युएल ॲडिटिव्ह', 'lubricant': 'इंजिन ऑइल', 'care': 'गाडीची निगा'},
    'grid': {'all': 'सर्व उत्पादने', **pl('count', '{{count}} उत्पादन', '{{count}} उत्पादने'), 'empty': 'इथे अजून काही नाही', 'emptyBody': 'या प्रकारात सध्या कोणतेही उत्पादन नाही.'},
    'featured': {'label': 'खास उत्पादन', 'badge': 'बेस्टसेलर'},
    'rating': {'label': '5 पैकी {{rating}} रेटिंग', **pl('reviews', '{{formatted}} रिव्ह्यू', '{{formatted}} रिव्ह्यू')},
    'price': {'mrp': 'MRP', 'off': '{{pct}}% सूट', 'inclTaxes': 'सर्व कर समाविष्ट · मोफत डिलिव्हरी'},
    'stock': {'in': 'स्टॉकमध्ये आहे', **pl('low', 'फक्त {{count}} शिल्लक — लवकर ऑर्डर करा', 'फक्त {{count}} शिल्लक — लवकर ऑर्डर करा'), **pl('lowShort', 'फक्त {{count}} शिल्लक', 'फक्त {{count}} शिल्लक'), 'out': 'स्टॉकमध्ये नाही'},
    'control': {'add': 'जोडा', 'addNamed': '{{name}} कार्टमध्ये जोडा', 'qtyOf': '{{name}} ची संख्या'},
    'stepper': {'decrease': 'संख्या कमी करा', 'increase': 'संख्या वाढवा', 'remove': 'कार्टमधून काढा', **pl('max', 'एका ऑर्डरमध्ये जास्तीत जास्त {{count}}', 'एका ऑर्डरमध्ये जास्तीत जास्त {{count}}'), **pl('maxHint', 'एका वेळी {{count}} पर्यंत ऑर्डर करता येते', 'एका वेळी {{count}} पर्यंत ऑर्डर करता येते')},
    'cart': {
        'title': 'कार्ट', **pl('linkCount', 'कार्ट, {{count}} वस्तू', 'कार्ट, {{count}} वस्तू'), **pl('subtitle', '{{count}} वस्तू', '{{count}} वस्तू'),
        'empty': 'तुमचे कार्ट रिकामे आहे', 'emptyBody': 'तुम्ही जोडलेली उत्पादने इथे दिसतील.', 'browse': 'उत्पादने पहा',
        'removed': '{{name}} काढले', 'undo': 'पूर्ववत करा', 'removeNamed': '{{name}} काढा', 'each': '{{price}} प्रति नग', 'checkout': 'चेकआउट',
        'swipeHint': 'वस्तू काढण्यासाठी ती डावीकडे स्वाइप करा', 'itemsLabel': 'तुमच्या कार्टमधील वस्तू',
    },
    'miniCart': {**pl('aria', 'कार्ट पहा: {{count}} वस्तू, {{amount}}', 'कार्ट पहा: {{count}} वस्तू, {{amount}}'), **pl('items', '{{count}} वस्तू', '{{count}} वस्तू'), 'view': 'कार्ट पहा'},
    'orders': {
        'title': 'माझे ऑर्डर', 'short': 'ऑर्डर', 'subtitle': 'डिलिव्हरी ट्रॅक करा, एका टॅपमध्ये पुन्हा ऑर्डर करा.', 'aria': 'ऑर्डर {{id}}, {{status}}',
        **pl('items', '{{count}} वस्तू', '{{count}} वस्तू'),
        'filter': {'label': 'ऑर्डर फिल्टर करा', 'all': 'सर्व', 'active': 'चालू', 'delivered': 'पोहोचलेले'},
        'empty': 'अजून एकही ऑर्डर नाही', 'emptyBody': 'पहिला ऑर्डर केल्यावर तो इथे दिसेल.',
        'emptyFiltered': {'all': 'अजून एकही ऑर्डर नाही', 'active': 'सध्या कोणताही ऑर्डर वाटेत नाही', 'delivered': 'अजून कोणताही ऑर्डर पोहोचलेला नाही'},
    },
    'product': {
        'title': 'उत्पादन', 'notFound': 'उत्पादन सापडले नाही', 'notFoundBody': 'ते कदाचित यादीतून काढले असेल.', 'certified': 'प्रमाणित',
        'pvLabel': 'प्रति नग PV', 'bvLabel': 'प्रति नग BV',
        'pvHint': 'PV तुमच्या रँक आणि मॅचिंग उत्पन्नात मोजले जातात. कमिशन BV वर ठरते.',
        'benefits': 'मेंबर हे का निवडतात', 'howTo': 'वापरण्याची पद्धत', 'more': 'हेही पाहा', 'goToCart': 'कार्टवर जा', 'addToCart': 'कार्टमध्ये जोडा',
        **pl('inCart', 'तुमच्या कार्टमध्ये {{count}}', 'तुमच्या कार्टमध्ये {{count}}'), 'freeDelivery': 'मोफत डिलिव्हरी · 3–5 दिवसांत पोहोचेल',
    },
    'summary': {
        'title': 'किमतीचा तपशील', 'mrp': 'किंमत (MRP)', 'discount': 'सूट', 'delivery': 'डिलिव्हरी', 'free': 'मोफत', 'total': 'एकूण', 'toPay': 'भरायची रक्कम',
        'paid': 'एकूण भरलेले', 'savings': 'तुमची बचत {{amount}}', 'pvEarn': 'या ऑर्डरवर मिळणारे PV', 'pvEarned': 'या ऑर्डरवर मिळालेले PV',
    },
    'checkout': {
        'title': 'चेकआउट', 'deliverTo': 'डिलिव्हरीचा पत्ता', 'eta': '3–5 दिवसांत पोहोचेल · मोफत डिलिव्हरी', **pl('items', 'वस्तू ({{count}})', 'वस्तू ({{count}})'),
        'payment': 'पेमेंटची पद्धत', 'wallet': 'वॉलेट', 'walletBalance': 'शिल्लक {{amount}}', 'walletShort': '{{amount}} कमी — UPI ने पेमेंट करा किंवा पैसे जोडा',
        'upi': 'UPI', 'upiSub': 'फक्त डेमो — कोणतेही पैसे कापले जाणार नाहीत', 'place': 'ऑर्डर करा · {{amount}}',
        'walletNote': 'रक्कम तुमच्या वॉलेटमधून वजा होईल.', 'upiNote': 'डेमो: कोणतेही UPI ॲप उघडणार नाही, पेमेंट होणार नाही.',
        'emptyBody': 'चेकआउटसाठी आधी कार्टमध्ये उत्पादने जोडा.',
    },
    'success': {'title': 'ऑर्डर झाला', 'body': 'पाठवल्याबरोबर आम्ही तुम्हाला कळवू.', 'orderId': 'ऑर्डर ID', 'paid': 'रक्कम', 'pvLabel': 'जमा झालेले PV', 'track': 'ऑर्डर ट्रॅक करा', 'continue': 'खरेदी सुरू ठेवा'},
    'status': {'placed': 'ऑर्डर झाला', 'packed': 'पॅक झाला', 'shipped': 'पाठवला', 'delivered': 'पोहोचला', 'return_requested': 'परतीची विनंती', 'returned': 'परत केला'},
    'timeline': {'placed': 'ऑर्डर झाला', 'packed': 'पॅक झाला', 'shipped': 'पाठवला', 'delivered': 'पोहोचला', 'return_requested': 'परतीची विनंती', 'returned': 'परतावा पूर्ण'},
    'order': {
        'title': 'ऑर्डर', 'notFound': 'ऑर्डर सापडला नाही', 'notFoundBody': 'ऑर्डर ID तपासा किंवा तुमचे सर्व ऑर्डर पाहा.', 'viewAll': 'सर्व ऑर्डर पाहा',
        'arriving': '{{date}} पर्यंत पोहोचेल', 'deliveredOn': '{{date}} रोजी पोहोचला', 'expected': 'अंदाजे {{date}}', 'pending': 'बाकी', 'currentStep': 'सध्याचा टप्पा',
        'note': {'return_requested': 'तुमच्या परतीची व्यवस्था केली जात आहे.', 'returned': 'हा ऑर्डर परत केला गेला आहे.'},
        'items': 'वस्तू', 'payment': 'पेमेंट', 'paidWallet': 'वॉलेटमधून भरले', 'paidUpi': 'UPI ने भरले (डेमो)', 'address': 'डिलिव्हरीचा पत्ता',
        'reorder': 'पुन्हा ऑर्डर', **pl('reordered', '{{count}} वस्तू कार्टमध्ये जोडली', '{{count}} वस्तू कार्टमध्ये जोडल्या'), 'needHelp': 'मदत हवी?', 'lineQty': '{{qty}} × {{price}}',
    },
    'products': {
        'bm-e20': product(
            'रोजच्या वापरासाठी पेट्रोल ॲडिटिव्ह, E20 इंधनासाठी खास.',
            'हर्बल-आधारित ॲडिटिव्ह, जे प्रत्येक वेळी टाकी भरताना टाकायचे. आजच्या E20 पेट्रोलसाठी तयार केलेले, म्हणजे इंजिन प्रत्येक प्रवासात स्वच्छ आणि स्मूथ चालते.',
            ('E20 पेट्रोलवरील बाइक, स्कूटर आणि कारसाठी', 'इंजेक्टर आणि कार्ब्युरेटर स्वच्छ ठेवण्यास मदत', 'नियमित वापराने आयडलिंग आणि पिकअप अधिक स्मूथ'),
            ('पेट्रोल भरण्याआधी लगेच टाका, म्हणजे नीट मिसळेल.', 'प्रत्येक 10 लिटर पेट्रोलसाठी 10 ml — झाकणाने मोजा.', 'चांगल्या परिणामासाठी प्रत्येक वेळी टाकी भरताना वापरा.'),
        ),
        'bm-enhancer': product(
            'दिवसभर धावणाऱ्या गाड्यांसाठी कॉन्सन्ट्रेटेड बूस्टर.',
            'रिक्षा, टॅक्सी आणि रोज लांबचा प्रवास करणाऱ्यांसाठी घट्ट फॉर्म्युला. प्रत्येक वेळी थोडे प्रमाण फ्युएल सिस्टम स्वच्छ आणि गाडी एकसारखी चालू ठेवते.',
            ('कॉन्सन्ट्रेटेड — एक बाटली खूप दिवस पुरते', 'स्वच्छ ज्वलनास मदत, त्यामुळे मायलेज स्थिर राहते', 'पेट्रोल दुचाकी, कार आणि रिक्षांसाठी योग्य'),
            ('वापरण्यापूर्वी बाटली नीट हलवा.', 'प्रत्येक 10 लिटर पेट्रोलसाठी 5 ml टाका.', 'रोजच्या प्रवासासाठी दर दुसऱ्या वेळी टाकी भरताना वापरा.'),
        ),
        'bm-diesel': product(
            'डिझेल कार, ट्रॅक्टर आणि व्यावसायिक वाहनांसाठी.',
            'कष्टाचे काम करणाऱ्या डिझेल इंजिनांसाठी — फॅमिली SUV पासून ट्रॅक्टर आणि पिकअपपर्यंत. मोठी बाटली मोठ्या टाकीच्या वाहनांसाठी सोयीची.',
            ('जुनी इंजिने आणि BS-VI डिझेल मॉडेल, दोन्हींसाठी', 'इंजेक्टर स्वच्छ ठेवण्यास मदत, त्यामुळे ओढ टिकून राहते', 'मोठ्या टाकीसाठी 250 ml ची मोठी बाटली'),
            ('डिझेल भरण्याआधी टाका, म्हणजे सगळीकडे मिसळेल.', 'प्रत्येक 25 लिटर डिझेलसाठी 25 ml टाका.', 'ट्रॅक्टर आणि जनरेटरसाठी प्रत्येक वेळी भरताना टाका.'),
        ),
        'lube-4t': product(
            'फोर-स्ट्रोक बाइक आणि स्कूटरसाठी इंजिन ऑइल.',
            'रोजच्या भारतीय राइडिंगसाठी 20W-40 फोर-स्ट्रोक इंजिन ऑइल — शहरातील थांबत-चालत ट्रॅफिक, लांब हायवे प्रवास आणि कडक उन्हाळा.',
            ('भारतीय रस्ते आणि हवामानासाठी 20W-40 ग्रेड', 'थांबत-चालत ट्रॅफिकमध्ये इंजिनच्या संरक्षणास मदत', 'गिअरच्या बाइकमध्ये स्मूथ गिअर बदल'),
            ('ओनर्स मॅन्युअलमध्ये सांगितलेल्या अंतराने ऑइल बदला.', 'इंजिन थोडे गरम करा, मग जुने ऑइल पूर्ण काढून टाका.', 'डिपस्टिकच्या खुणेपर्यंत भरा — बहुतेक बाइकना सुमारे 1 लिटर लागते.'),
        ),
        'coolant-ll': product(
            'कारच्या रेडिएटरसाठी थेट वापरता येणारे कूलंट.',
            'लाँग-लाइफ कूलंट, जे थेट ओतायचे — पाणी मिसळण्याची गरज नाही. उन्हाळ्यातील ट्रॅफिकमध्ये कार थंड ठेवण्यास आणि रेडिएटरची निगा राखण्यास मदत करते.',
            ('थेट वापरा — काहीही मिसळण्याची गरज नाही', 'उन्हाळ्यातील ट्रॅफिकमध्ये ओव्हरहीटिंग टाळण्यास मदत', 'रेडिएटरला गंज आणि थर साचण्यापासून वाचवण्यास मदत'),
            ('इंजिन थंड असतानाच रेडिएटरचे झाकण उघडा.', 'रिझर्व्हॉयरवरील MAX खुणेपर्यंत भरा.', 'दुसऱ्या रंगाच्या कूलंटमध्ये मिसळू नका.'),
        ),
        'fs-cleaner': product(
            'इंजेक्टर आणि कार्ब्युरेटरसाठी वन-शॉट क्लीनर.',
            'पेट्रोल आणि डिझेल गाड्यांसाठी एकाच डोसचा क्लीनर. सर्व्हिसिंगआधी किंवा पिकअप मंदावल्यासारखा वाटल्यावर वापरा.',
            ('एका बाटलीत एक संपूर्ण ट्रीटमेंट', 'इंजेक्टर आणि कार्ब्युरेटरमधील थर काढण्यास मदत', 'पेट्रोल आणि डिझेल दोन्ही गाड्यांसाठी'),
            ('जवळजवळ रिकाम्या टाकीत पूर्ण बाटली ओता.', 'मग 20–40 लिटर इंधन भरा.', 'टाकी पुन्हा कमी होईपर्यंत नेहमीसारखी गाडी चालवा.'),
        ),
    },
}

TE = {
    'title': 'షాప్',
    'eyebrow': 'మళ్ళీ కొనండి, PV సంపాదించండి',
    'footnote': 'ధరల్లో GST కలిసే ఉంది. భారతదేశమంతటా ఉచిత డెలివరీ. ఇది డెమో స్టోర్ — నిజమైన ఆర్డర్లు జరగవు.',
    'categories': {'label': 'ప్రొడక్ట్ రకం', 'all': 'అన్నీ', 'additive': 'పెట్రోల్', 'lubricant': 'డీజిల్', 'care': 'కాంబోలు'},
    'categoryLong': {'additive': 'ఫ్యూయల్ అడిటివ్స్', 'lubricant': 'ఇంజిన్ ఆయిల్స్', 'care': 'వాహన సంరక్షణ'},
    'grid': {'all': 'అన్ని ప్రొడక్ట్స్', **pl('count', '{{count}} ప్రొడక్ట్', '{{count}} ప్రొడక్ట్స్'), 'empty': 'ఇక్కడ ఇంకా ఏమీ లేవు', 'emptyBody': 'ఈ రకంలో ప్రస్తుతం ప్రొడక్ట్స్ ఏవీ లేవు.'},
    'featured': {'label': 'ప్రత్యేక ప్రొడక్ట్', 'badge': 'బెస్ట్‌సెల్లర్'},
    'rating': {'label': '5 కి {{rating}} రేటింగ్', **pl('reviews', '{{formatted}} రివ్యూ', '{{formatted}} రివ్యూలు')},
    'price': {'mrp': 'MRP', 'off': '{{pct}}% తగ్గింపు', 'inclTaxes': 'అన్ని పన్నులు కలిపి · ఉచిత డెలివరీ'},
    'stock': {'in': 'స్టాక్‌లో ఉంది', **pl('low', 'ఇంకా {{count}} మాత్రమే ఉంది — త్వరగా ఆర్డర్ చేయండి', 'ఇంకా {{count}} మాత్రమే ఉన్నాయి — త్వరగా ఆర్డర్ చేయండి'), **pl('lowShort', '{{count}} మాత్రమే ఉంది', '{{count}} మాత్రమే ఉన్నాయి'), 'out': 'స్టాక్ లేదు'},
    'control': {'add': 'జోడించు', 'addNamed': '{{name}} ను కార్ట్‌కు జోడించండి', 'qtyOf': '{{name}} సంఖ్య'},
    'stepper': {'decrease': 'సంఖ్య తగ్గించండి', 'increase': 'సంఖ్య పెంచండి', 'remove': 'కార్ట్ నుండి తీసేయండి', **pl('max', 'ఒక ఆర్డర్‌లో గరిష్ఠంగా {{count}}', 'ఒక ఆర్డర్‌లో గరిష్ఠంగా {{count}}'), **pl('maxHint', 'ఒకేసారి {{count}} వరకు ఆర్డర్ చేయవచ్చు', 'ఒకేసారి {{count}} వరకు ఆర్డర్ చేయవచ్చు')},
    'cart': {
        'title': 'కార్ట్', **pl('linkCount', 'కార్ట్, {{count}} వస్తువు', 'కార్ట్, {{count}} వస్తువులు'), **pl('subtitle', '{{count}} వస్తువు', '{{count}} వస్తువులు'),
        'empty': 'మీ కార్ట్ ఖాళీగా ఉంది', 'emptyBody': 'మీరు జోడించే ప్రొడక్ట్స్ ఇక్కడ కనిపిస్తాయి.', 'browse': 'ప్రొడక్ట్స్ చూడండి',
        'removed': '{{name}} తీసేశాం', 'undo': 'రద్దు చేయి', 'removeNamed': '{{name}} తీసేయండి', 'each': 'ఒక్కోటి {{price}}', 'checkout': 'చెక్అవుట్',
        'swipeHint': 'వస్తువును తీసేయడానికి ఎడమవైపుకు స్వైప్ చేయండి', 'itemsLabel': 'మీ కార్ట్‌లోని వస్తువులు',
    },
    'miniCart': {**pl('aria', 'కార్ట్ చూడండి: {{count}} వస్తువు, {{amount}}', 'కార్ట్ చూడండి: {{count}} వస్తువులు, {{amount}}'), **pl('items', '{{count}} వస్తువు', '{{count}} వస్తువులు'), 'view': 'కార్ట్ చూడండి'},
    'orders': {
        'title': 'నా ఆర్డర్లు', 'short': 'ఆర్డర్లు', 'subtitle': 'డెలివరీని ట్రాక్ చేయండి, ఒక్క ట్యాప్‌తో మళ్ళీ ఆర్డర్ చేయండి.', 'aria': 'ఆర్డర్ {{id}}, {{status}}',
        **pl('items', '{{count}} వస్తువు', '{{count}} వస్తువులు'),
        'filter': {'label': 'ఆర్డర్లను ఫిల్టర్ చేయండి', 'all': 'అన్నీ', 'active': 'జరుగుతున్నవి', 'delivered': 'డెలివర్ అయినవి'},
        'empty': 'ఇంకా ఆర్డర్లు లేవు', 'emptyBody': 'మొదటి ఆర్డర్ చేసిన వెంటనే అది ఇక్కడ కనిపిస్తుంది.',
        'emptyFiltered': {'all': 'ఇంకా ఆర్డర్లు లేవు', 'active': 'ప్రస్తుతం దారిలో ఉన్న ఆర్డర్లు లేవు', 'delivered': 'ఇంకా డెలివర్ అయిన ఆర్డర్లు లేవు'},
    },
    'product': {
        'title': 'ప్రొడక్ట్', 'notFound': 'ప్రొడక్ట్ కనబడలేదు', 'notFoundBody': 'దీన్ని జాబితా నుండి తీసేసి ఉండవచ్చు.', 'certified': 'సర్టిఫైడ్',
        'pvLabel': 'ఒక్కో దానికి PV', 'bvLabel': 'ఒక్కో దానికి BV',
        'pvHint': 'PV మీ ర్యాంక్‌కు, మ్యాచింగ్ ఆదాయానికి లెక్కలోకి వస్తాయి. కమిషన్ BV ఆధారంగా లెక్కిస్తారు.',
        'benefits': 'మెంబర్లు దీన్ని ఎందుకు ఎంచుకుంటారు', 'howTo': 'వాడే విధానం', 'more': 'ఇవి కూడా చూడండి', 'goToCart': 'కార్ట్‌కు వెళ్ళండి', 'addToCart': 'కార్ట్‌కు జోడించు',
        **pl('inCart', 'మీ కార్ట్‌లో {{count}}', 'మీ కార్ట్‌లో {{count}}'), 'freeDelivery': 'ఉచిత డెలివరీ · 3–5 రోజుల్లో వస్తుంది',
    },
    'summary': {
        'title': 'ధర వివరాలు', 'mrp': 'ధర (MRP)', 'discount': 'తగ్గింపు', 'delivery': 'డెలివరీ', 'free': 'ఉచితం', 'total': 'మొత్తం', 'toPay': 'చెల్లించాల్సింది',
        'paid': 'చెల్లించిన మొత్తం', 'savings': 'మీకు {{amount}} ఆదా', 'pvEarn': 'ఈ ఆర్డర్‌పై మీకు వచ్చే PV', 'pvEarned': 'ఈ ఆర్డర్‌పై వచ్చిన PV',
    },
    'checkout': {
        'title': 'చెక్అవుట్', 'deliverTo': 'డెలివరీ చిరునామా', 'eta': '3–5 రోజుల్లో వస్తుంది · ఉచిత డెలివరీ', **pl('items', 'వస్తువులు ({{count}})', 'వస్తువులు ({{count}})'),
        'payment': 'చెల్లింపు విధానం', 'wallet': 'వాలెట్', 'walletBalance': 'బ్యాలెన్స్ {{amount}}', 'walletShort': '{{amount}} తక్కువ — UPI తో చెల్లించండి లేదా డబ్బు జమ చేయండి',
        'upi': 'UPI', 'upiSub': 'డెమో మాత్రమే — డబ్బు కట్ అవ్వదు', 'place': 'ఆర్డర్ చేయండి · {{amount}}',
        'walletNote': 'ఈ మొత్తం మీ వాలెట్ నుండి కట్ అవుతుంది.', 'upiNote': 'డెమో: UPI యాప్ తెరుచుకోదు, చెల్లింపు జరగదు.',
        'emptyBody': 'చెక్అవుట్ కోసం ముందుగా కార్ట్‌లో ప్రొడక్ట్స్ జోడించండి.',
    },
    'success': {'title': 'ఆర్డర్ అయింది', 'body': 'పంపిన వెంటనే మీకు తెలియజేస్తాం.', 'orderId': 'ఆర్డర్ ID', 'paid': 'మొత్తం', 'pvLabel': 'జమ అయిన PV', 'track': 'ఆర్డర్ ట్రాక్ చేయండి', 'continue': 'షాపింగ్ కొనసాగించండి'},
    'status': {'placed': 'ఆర్డర్ అయింది', 'packed': 'ప్యాక్ అయింది', 'shipped': 'పంపాం', 'delivered': 'డెలివర్ అయింది', 'return_requested': 'రిటర్న్ అభ్యర్థన', 'returned': 'రిటర్న్ అయింది'},
    'timeline': {'placed': 'ఆర్డర్ అయింది', 'packed': 'ప్యాక్ అయింది', 'shipped': 'పంపాం', 'delivered': 'డెలివర్ అయింది', 'return_requested': 'రిటర్న్ అభ్యర్థన', 'returned': 'రిటర్న్ పూర్తయింది'},
    'order': {
        'title': 'ఆర్డర్', 'notFound': 'ఆర్డర్ కనబడలేదు', 'notFoundBody': 'ఆర్డర్ ID సరిచూడండి, లేదా మీ అన్ని ఆర్డర్లు చూడండి.', 'viewAll': 'అన్ని ఆర్డర్లు చూడండి',
        'arriving': '{{date}} లోపు వస్తుంది', 'deliveredOn': '{{date}} న డెలివర్ అయింది', 'expected': 'అంచనా {{date}}', 'pending': 'ఇంకా జరగాలి', 'currentStep': 'ప్రస్తుత దశ',
        'note': {'return_requested': 'మీ రిటర్న్ ఏర్పాటు చేస్తున్నాం.', 'returned': 'ఈ ఆర్డర్ రిటర్న్ అయింది.'},
        'items': 'వస్తువులు', 'payment': 'చెల్లింపు', 'paidWallet': 'వాలెట్ నుండి చెల్లించారు', 'paidUpi': 'UPI తో చెల్లించారు (డెమో)', 'address': 'డెలివరీ చిరునామా',
        'reorder': 'మళ్ళీ ఆర్డర్', **pl('reordered', '{{count}} వస్తువును కార్ట్‌కు జోడించాం', '{{count}} వస్తువులను కార్ట్‌కు జోడించాం'), 'needHelp': 'సహాయం కావాలా?', 'lineQty': '{{qty}} × {{price}}',
    },
    'products': {
        'bm-e20': product(
            'రోజువారీ పెట్రోల్ అడిటివ్, E20 ఇంధనానికి తగ్గట్టు తయారైంది.',
            'ప్రతిసారి ట్యాంక్ నింపేటప్పుడు కలిపే హెర్బల్ ఆధారిత అడిటివ్. నేటి E20 పెట్రోల్‌కు తగ్గట్టు రూపొందించారు, అందుకే ప్రతి ప్రయాణంలో ఇంజిన్ శుభ్రంగా, స్మూత్‌గా నడుస్తుంది.',
            ('E20 పెట్రోల్ బైక్‌లు, స్కూటర్లు, కార్ల కోసం', 'ఇంజెక్టర్లు, కార్బ్యురేటర్ శుభ్రంగా ఉండేందుకు సహాయపడుతుంది', 'క్రమం తప్పకుండా వాడితే ఐడ్లింగ్, పికప్ మరింత స్మూత్'),
            ('పెట్రోల్ నింపే ముందే కలపండి, బాగా కలిసిపోతుంది.', 'ప్రతి 10 లీటర్ల పెట్రోల్‌కు 10 ml — మూతతో కొలవండి.', 'మంచి ఫలితం కోసం ప్రతిసారి ట్యాంక్ నింపేటప్పుడు వాడండి.'),
        ),
        'bm-enhancer': product(
            'రోజంతా తిరిగే వాహనాల కోసం కాన్సెంట్రేటెడ్ బూస్టర్.',
            'ఆటోలు, ట్యాక్సీలు, రోజూ ఎక్కువ దూరం తిరిగేవారి కోసం చిక్కటి ఫార్ములా. ప్రతిసారి కొద్దిగా కలిపితే ఫ్యూయల్ సిస్టమ్ శుభ్రంగా, వాహనం నిలకడగా నడుస్తుంది.',
            ('కాన్సెంట్రేటెడ్ — ఒక సీసా ఎక్కువ రోజులు వస్తుంది', 'శుభ్రమైన దహనానికి సహాయం, మైలేజ్ నిలకడగా ఉంటుంది', 'పెట్రోల్ టూ-వీలర్లు, కార్లు, ఆటోలకు సరిపోతుంది'),
            ('వాడే ముందు సీసాను బాగా కుదపండి.', 'ప్రతి 10 లీటర్ల పెట్రోల్‌కు 5 ml కలపండి.', 'రోజువారీ ప్రయాణాలకు, ఒకసారి విడిచి ఒకసారి ట్యాంక్ నింపినప్పుడు వాడండి.'),
        ),
        'bm-diesel': product(
            'డీజిల్ కార్లు, ట్రాక్టర్లు, కమర్షియల్ వాహనాల కోసం.',
            'కష్టపడి పనిచేసే డీజిల్ ఇంజిన్ల కోసం — ఫ్యామిలీ SUV ల నుండి ట్రాక్టర్లు, పికప్‌ల వరకు. పెద్ద ట్యాంక్ ఉన్న వాహనాలకు పెద్ద సీసా సౌకర్యంగా ఉంటుంది.',
            ('పాత ఇంజిన్లకూ, BS-VI డీజిల్ మోడళ్లకూ సరిపోతుంది', 'ఇంజెక్టర్లు శుభ్రంగా ఉండేందుకు సహాయం, లాగే శక్తి నిలకడగా ఉంటుంది', 'పెద్ద ట్యాంక్‌ల కోసం 250 ml పెద్ద సీసా'),
            ('డీజిల్ నింపే ముందే కలపండి, సమానంగా కలుస్తుంది.', 'ప్రతి 25 లీటర్ల డీజిల్‌కు 25 ml కలపండి.', 'ట్రాక్టర్లు, జనరేటర్లకు ప్రతిసారి నింపేటప్పుడు కలపండి.'),
        ),
        'lube-4t': product(
            'ఫోర్-స్ట్రోక్ బైక్‌లు, స్కూటర్ల కోసం ఇంజిన్ ఆయిల్.',
            'రోజువారీ భారతీయ రైడింగ్ కోసం 20W-40 ఫోర్-స్ట్రోక్ ఇంజిన్ ఆయిల్ — ఆగుతూ సాగే సిటీ ట్రాఫిక్, దూరపు హైవే ప్రయాణాలు, మండే ఎండలు.',
            ('భారతీయ రోడ్లు, వాతావరణానికి తగిన 20W-40 గ్రేడ్', 'ఆగుతూ సాగే ట్రాఫిక్‌లో ఇంజిన్‌కు రక్షణగా సహాయపడుతుంది', 'గేర్ బైక్‌లలో స్మూత్‌గా గేర్ మారుతుంది'),
            ('ఓనర్స్ మాన్యువల్‌లో చెప్పిన వ్యవధిలో ఆయిల్ మార్చండి.', 'ఇంజిన్‌ను కొంచెం వేడి చేసి, పాత ఆయిల్‌ను పూర్తిగా తీసేయండి.', 'డిప్‌స్టిక్ గుర్తు వరకు నింపండి — చాలా బైక్‌లకు సుమారు 1 లీటర్ పడుతుంది.'),
        ),
        'coolant-ll': product(
            'కార్ల రేడియేటర్ కోసం నేరుగా వాడగలిగే కూలెంట్.',
            'నేరుగా పోసే లాంగ్-లైఫ్ కూలెంట్ — నీళ్ళు కలపాల్సిన అవసరం లేదు. వేసవి ట్రాఫిక్‌లో కారు వేడెక్కకుండా, కాలక్రమేణా రేడియేటర్‌ను జాగ్రత్తగా ఉంచడానికి సహాయపడుతుంది.',
            ('నేరుగా వాడొచ్చు — ఏమీ కలపనక్కర్లేదు', 'వేసవి ట్రాఫిక్‌లో ఓవర్‌హీటింగ్ రాకుండా సహాయపడుతుంది', 'రేడియేటర్‌కు తుప్పు, పొర పట్టకుండా సహాయపడుతుంది'),
            ('ఇంజిన్ చల్లగా ఉన్నప్పుడే రేడియేటర్ మూత తెరవండి.', 'రిజర్వాయర్‌పై ఉన్న MAX గుర్తు వరకు నింపండి.', 'వేరే రంగు కూలెంట్‌తో కలపకండి.'),
        ),
        'fs-cleaner': product(
            'ఇంజెక్టర్లు, కార్బ్యురేటర్ల కోసం వన్-షాట్ క్లీనర్.',
            'పెట్రోల్, డీజిల్ వాహనాల కోసం ఒకే డోసు క్లీనర్. సర్వీసింగ్‌కు ముందు, లేదా పికప్ మందగించినట్టు అనిపించినప్పుడు వాడండి.',
            ('ఒక సీసా అంటే ఒక పూర్తి ట్రీట్‌మెంట్', 'ఇంజెక్టర్లు, కార్బ్యురేటర్లలో పేరుకున్న పొరను తొలగించడానికి సహాయం', 'పెట్రోల్, డీజిల్ రెండు వాహనాలకూ'),
            ('దాదాపు ఖాళీగా ఉన్న ట్యాంక్‌లో పూర్తి సీసా పోయండి.', 'ఆ తర్వాత 20–40 లీటర్ల ఇంధనం నింపండి.', 'ట్యాంక్ మళ్ళీ తగ్గే వరకు మామూలుగా నడపండి.'),
        ),
    },
}

FR = {
    'title': 'Boutique',
    'eyebrow': 'Rachetez et gagnez des PV',
    'footnote': "Prix TTC (GST incluse). Livraison gratuite partout en Inde. Boutique démo — aucune vraie commande n'est passée.",
    'categories': {'label': 'Catégorie de produit', 'all': 'Tous', 'additive': 'Essence', 'lubricant': 'Diesel', 'care': 'Packs'},
    'categoryLong': {'additive': 'Additifs carburant', 'lubricant': 'Huiles moteur', 'care': 'Entretien du véhicule'},
    'grid': {'all': 'Tous les produits', **pl('count', '{{count}} produit', '{{count}} produits'), 'empty': "Rien ici pour l'instant", 'emptyBody': 'Aucun produit dans cette catégorie pour le moment.'},
    'featured': {'label': 'Produit à la une', 'badge': 'Meilleure vente'},
    'rating': {'label': 'Noté {{rating}} sur 5', **pl('reviews', '{{formatted}} avis', '{{formatted}} avis')},
    'price': {'mrp': 'Prix public', 'off': '-{{pct}} %', 'inclTaxes': 'Toutes taxes comprises · Livraison gratuite'},
    'stock': {'in': 'En stock', **pl('low', 'Plus que {{count}} en stock — commandez vite', 'Plus que {{count}} en stock — commandez vite'), **pl('lowShort', 'Plus que {{count}}', 'Plus que {{count}}'), 'out': 'Rupture de stock'},
    'control': {'add': 'Ajouter', 'addNamed': 'Ajouter {{name}} au panier', 'qtyOf': 'Quantité de {{name}}'},
    'stepper': {'decrease': 'Diminuer la quantité', 'increase': 'Augmenter la quantité', 'remove': 'Retirer du panier', **pl('max', '{{count}} maximum par commande', '{{count}} maximum par commande'), **pl('maxHint', "Jusqu'à {{count}} par commande", "Jusqu'à {{count}} par commande")},
    'cart': {
        'title': 'Panier', **pl('linkCount', 'Panier, {{count}} article', 'Panier, {{count}} articles'), **pl('subtitle', '{{count}} article', '{{count}} articles'),
        'empty': 'Votre panier est vide', 'emptyBody': 'Les produits ajoutés apparaîtront ici.', 'browse': 'Voir les produits',
        'removed': '{{name}} retiré', 'undo': 'Annuler', 'removeNamed': 'Retirer {{name}}', 'each': "{{price}} l'unité", 'checkout': 'Commander',
        'swipeHint': 'Balayez un article vers la gauche pour le retirer', 'itemsLabel': 'Articles du panier',
    },
    'miniCart': {**pl('aria', 'Voir le panier : {{count}} article, {{amount}}', 'Voir le panier : {{count}} articles, {{amount}}'), **pl('items', '{{count}} article', '{{count}} articles'), 'view': 'Voir le panier'},
    'orders': {
        'title': 'Mes commandes', 'short': 'Commandes', 'subtitle': 'Suivez vos livraisons et recommandez en un geste.', 'aria': 'Commande {{id}}, {{status}}',
        **pl('items', '{{count}} article', '{{count}} articles'),
        'filter': {'label': 'Filtrer les commandes', 'all': 'Toutes', 'active': 'En cours', 'delivered': 'Livrées'},
        'empty': 'Aucune commande', 'emptyBody': 'Vos commandes apparaîtront ici dès votre premier achat.',
        'emptyFiltered': {'all': 'Aucune commande', 'active': 'Aucune commande en route', 'delivered': 'Aucune commande livrée'},
    },
    'product': {
        'title': 'Produit', 'notFound': 'Produit introuvable', 'notFoundBody': 'Il a peut-être été retiré de la gamme.', 'certified': 'Certifié',
        'pvLabel': 'PV par unité', 'bvLabel': 'BV par unité',
        'pvHint': 'Les PV comptent pour votre rang et le bonus de matching. Les commissions sont calculées sur la BV.',
        'benefits': 'Pourquoi les membres le choisissent', 'howTo': "Mode d'emploi", 'more': 'Vous aimerez aussi', 'goToCart': 'Voir le panier', 'addToCart': 'Ajouter au panier',
        **pl('inCart', '{{count}} dans votre panier', '{{count}} dans votre panier'), 'freeDelivery': 'Livraison gratuite · sous 3 à 5 jours',
    },
    'summary': {
        'title': 'Détail du prix', 'mrp': 'Prix public', 'discount': 'Remise', 'delivery': 'Livraison', 'free': 'Gratuite', 'total': 'Total', 'toPay': 'À payer',
        'paid': 'Total payé', 'savings': 'Vous économisez {{amount}}', 'pvEarn': 'PV gagnés avec cette commande', 'pvEarned': 'PV gagnés sur cette commande',
    },
    'checkout': {
        'title': 'Paiement', 'deliverTo': 'Livrer à', 'eta': 'Livraison gratuite sous 3 à 5 jours', **pl('items', 'Article ({{count}})', 'Articles ({{count}})'),
        'payment': 'Moyen de paiement', 'wallet': 'Portefeuille', 'walletBalance': 'Solde {{amount}}', 'walletShort': 'Il manque {{amount}} — payez par UPI ou rechargez',
        'upi': 'UPI', 'upiSub': 'Démo uniquement — aucun débit', 'place': 'Commander · {{amount}}',
        'walletNote': 'Le montant sera débité de votre portefeuille.', 'upiNote': "Démo : aucune appli UPI ne s'ouvre, aucun paiement n'est pris.",
        'emptyBody': 'Ajoutez des produits à votre panier pour commander.',
    },
    'success': {'title': 'Commande passée', 'body': "Nous vous préviendrons dès l'expédition.", 'orderId': 'N° de commande', 'paid': 'Montant', 'pvLabel': 'PV crédités', 'track': 'Suivre la commande', 'continue': 'Continuer mes achats'},
    'status': {'placed': 'Passée', 'packed': 'Préparée', 'shipped': 'Expédiée', 'delivered': 'Livrée', 'return_requested': 'Retour demandé', 'returned': 'Retournée'},
    'timeline': {'placed': 'Commande passée', 'packed': 'Préparée', 'shipped': 'Expédiée', 'delivered': 'Livrée', 'return_requested': 'Retour demandé', 'returned': 'Retour effectué'},
    'order': {
        'title': 'Commande', 'notFound': 'Commande introuvable', 'notFoundBody': 'Vérifiez le numéro, ou consultez toutes vos commandes.', 'viewAll': 'Toutes mes commandes',
        'arriving': 'Arrivée prévue le {{date}}', 'deliveredOn': 'Livrée le {{date}}', 'expected': 'Prévue le {{date}}', 'pending': 'En attente', 'currentStep': 'étape actuelle',
        'note': {'return_requested': "Votre retour est en cours d'organisation.", 'returned': 'Cette commande a été retournée.'},
        'items': 'Articles', 'payment': 'Paiement', 'paidWallet': 'Payé avec le portefeuille', 'paidUpi': 'Payé par UPI (démo)', 'address': 'Adresse de livraison',
        'reorder': 'Recommander', **pl('reordered', '{{count}} article ajouté au panier', '{{count}} articles ajoutés au panier'), 'needHelp': "Besoin d'aide ?", 'lineQty': '{{qty}} × {{price}}',
    },
    'products': {
        'bm-e20': product(
            'Additif essence du quotidien, pensé pour le carburant E20.',
            "Un additif d'origine végétale à verser dans le réservoir à chaque plein. Formulé pour l'essence E20 actuelle, pour un moteur propre et souple, trajet après trajet.",
            ('Conçu pour les motos, scooters et voitures roulant à l\'E20', 'Aide à garder injecteurs et carburateurs propres', 'Ralenti et reprises plus souples avec un usage régulier'),
            ('Versez-le juste avant le plein pour un bon mélange.', '10 ml pour 10 litres d\'essence — le bouchon sert de doseur.', 'Utilisez-le à chaque plein pour de meilleurs résultats.'),
        ),
        'bm-enhancer': product(
            'Booster concentré pour les véhicules qui roulent toute la journée.',
            'Une formule concentrée pour les rickshaws, taxis et navetteurs qui font de longues heures. Une petite dose par plein garde le circuit de carburant propre et le moteur régulier.',
            ('Concentré — un flacon dure longtemps', 'Aide à une combustion propre pour une consommation régulière', 'Pour deux-roues, voitures et rickshaws essence'),
            ('Agitez bien le flacon avant usage.', 'Ajoutez 5 ml pour 10 litres d\'essence.', 'Pour les trajets quotidiens, un plein sur deux suffit.'),
        ),
        'bm-diesel': product(
            'Pour voitures diesel, tracteurs et véhicules utilitaires.',
            'Conçu pour les moteurs diesel qui travaillent dur — du SUV familial au tracteur et au pick-up. Le grand flacon convient aux véhicules à gros réservoir.',
            ('Convient aux moteurs anciens comme aux modèles diesel BS-VI', 'Aide à garder les injecteurs propres pour une traction régulière', 'Grand flacon de 250 ml pour les gros réservoirs'),
            ('Versez-le avant le plein pour un mélange homogène.', '25 ml pour 25 litres de gazole.', 'Pour les tracteurs et groupes électrogènes, à chaque plein.'),
        ),
        'lube-4t': product(
            'Huile moteur pour motos et scooters quatre temps.',
            'Une huile quatre temps 20W-40 pour la conduite de tous les jours en Inde — circulation urbaine en accordéon, longs trajets sur autoroute et étés très chauds.',
            ('Grade 20W-40 adapté aux conditions de conduite indiennes', 'Aide à protéger le moteur dans les bouchons', 'Passages de vitesses souples sur les motos à embrayage'),
            ("Faites la vidange à l'intervalle indiqué dans le manuel.", "Faites chauffer le moteur, puis videz entièrement l'ancienne huile.", 'Remplissez jusqu\'au repère de la jauge — environ 1 litre pour la plupart des motos.'),
        ),
        'coolant-ll': product(
            'Liquide de refroidissement prêt à l\'emploi pour voitures.',
            "Un liquide longue durée à verser tel quel — pas besoin d'ajouter d'eau. Il aide votre voiture à garder son sang-froid dans les bouchons d'été et préserve le radiateur dans le temps.",
            ("Prêt à l'emploi — aucun mélange", 'Aide à éviter la surchauffe dans les bouchons d\'été', 'Aide à protéger le radiateur de la rouille et du tartre'),
            ('Ouvrez le bouchon du radiateur uniquement moteur froid.', 'Complétez jusqu\'au repère MAX du vase d\'expansion.', "Ne mélangez pas avec un liquide d'une autre couleur."),
        ),
        'fs-cleaner': product(
            'Nettoyant en une dose pour injecteurs et carburateurs.',
            'Un nettoyant en dose unique pour véhicules essence et diesel. À utiliser avant une révision, ou dès que les reprises semblent molles.',
            ('Un flacon, un traitement complet', 'Aide à éliminer les dépôts des injecteurs et carburateurs', 'Pour véhicules essence et diesel'),
            ('Versez tout le flacon dans un réservoir presque vide.', 'Faites ensuite le plein avec 20 à 40 litres de carburant.', "Roulez normalement jusqu'à ce que le réservoir soit de nouveau bas."),
        ),
    },
}

SHOP = {'en': EN, 'hi': HI, 'mr': MR, 'te': TE, 'fr': FR}

if __name__ == '__main__':
    for lng, data in SHOP.items():
        os.makedirs(os.path.join(ROOT, lng), exist_ok=True)
        with open(os.path.join(ROOT, lng, 'shop.json'), 'w', encoding='utf-8') as f:
            json.dump(data, f, ensure_ascii=False, indent=2)
            f.write('\n')
    print('wrote shop for', ', '.join(SHOP.keys()))

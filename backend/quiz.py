"""Security awareness quiz. Answers are scored on the server."""

# (id, category, q_ar, q_en, [options_ar], [options_en], correct_index, expl_ar, expl_en)
Q = [
 ("p1", "phishing",
  "وصلتك رسالة من «البنك» تطلب تأكيد بياناتك عبر رابط خلال ساعة. ما التصرف الأصح؟",
  "A message from “your bank” asks you to confirm your data via a link within an hour. What is the best action?",
  ["أضغط الرابط وأؤكد بسرعة", "أفتح تطبيق البنك أو موقعه الرسمي بنفسي وأتحقق", "أرسل الرسالة لأصدقائي ليتحققوا"],
  ["Click the link and confirm quickly", "Open the bank's official app or site myself and check", "Forward it to friends to check"],
  1, "الاستعجال علامة تصيد. ادخل دائمًا من القناة الرسمية التي تعرفها لا من الرابط.",
  "Urgency is a phishing sign. Always go through the official channel you know, not the link."),
 ("p2", "phishing",
  "أي مما يلي أقوى مؤشر على أن الرابط مزيف؟",
  "Which is the strongest sign that a link is fake?",
  ["يبدأ بـ https", "paypal.com.account-verify.xyz", "يحتوي على أرقام"],
  ["It starts with https", "paypal.com.account-verify.xyz", "It contains numbers"],
  1, "النطاق الحقيقي هو آخر جزء قبل الامتداد (account-verify.xyz) وليس paypal.com. وhttps وحده لا يعني الأمان.",
  "The real domain is the last part before the extension (account-verify.xyz), not paypal.com. https alone does not mean safe."),
 ("p3", "phishing",
  "ما الذي تفعله الجهات الموثوقة عادة؟",
  "What do trustworthy organizations typically do?",
  ["تطلب كلمة المرور عبر رسالة للتحقق", "لا تطلب كلمة المرور أو رمز التحقق عبر الرسائل", "ترسل روابط تسجيل دخول لكل عميل يوميًا"],
  ["Ask for your password by message to verify you", "Never ask for your password or code by message", "Send login links to every customer daily"],
  1, "لا يطلب أي موظف شرعي كلمة مرورك أو رمز التحقق أبدًا.",
  "No legitimate employee will ever ask for your password or verification code."),
 ("s1", "social",
  "اتصل شخص يدّعي أنه من الدعم الفني ويطلب رمزًا وصلك للتو برسالة. ماذا تفعل؟",
  "Someone claiming to be tech support asks for a code you just received by SMS. What do you do?",
  ["أعطيه الرمز ليساعدني", "أنهي المكالمة ولا أشاركه أبدًا", "أعطيه نصف الرمز فقط"],
  ["Give it so they can help", "Hang up and never share it", "Give only half of the code"],
  1, "الرمز مفتاح حسابك. المهاجم يطلبه بعد أن يبدأ دخولًا فعليًا إلى حسابك.",
  "The code is the key to your account. The attacker asks for it while actually logging in to it."),
 ("s2", "social",
  "وجدت فلاشة USB في موقف سيارات الشركة. الأفضل:",
  "You find a USB drive in the company car park. Best action:",
  ["أوصلها بجهازي لمعرفة صاحبها", "أسلّمها لقسم الأمن دون توصيلها", "أستخدمها لأن مساحتها مفيدة"],
  ["Plug it in to find the owner", "Hand it to security without plugging it in", "Use it, the space is handy"],
  1, "الأجهزة المتروكة أسلوب هجوم شائع (USB drop) وقد تنفّذ برمجيات خبيثة تلقائيًا.",
  "Abandoned drives are a common attack (USB drop) and can run malware automatically."),
 ("w1", "passwords",
  "أي كلمة مرور هي الأقوى؟",
  "Which password is strongest?",
  ["P@ssw0rd2024", "قطار-نهر-سحاب-٤٧-جبل", "Mohammed1990"],
  ["P@ssw0rd2024", "train-river-cloud-47-mountain", "Mohammed1990"],
  1, "العبارة الطويلة العشوائية أقوى من كلمة قصيرة بتعديلات متوقعة مثل @ و0.",
  "A long random passphrase beats a short word with predictable tweaks like @ and 0."),
 ("w2", "passwords",
  "ما أفضل ممارسة لكلمات المرور؟",
  "What is the best password practice?",
  ["كلمة واحدة قوية لكل الحسابات", "كلمة مختلفة لكل حساب مع مدير كلمات مرور", "تغييرها كل يوم بتعديل رقم واحد"],
  ["One strong password for everything", "A different password per account plus a password manager", "Change it daily by one digit"],
  1, "إعادة استخدام كلمة المرور تجعل تسريب موقع واحد يكشف بقية حساباتك.",
  "Reusing passwords means one site's breach exposes your other accounts."),
 ("w3", "passwords",
  "ما فائدة المصادقة الثنائية (2FA)؟",
  "What is two-factor authentication (2FA) for?",
  ["تغني عن كلمة المرور", "تضيف حاجزًا ثانيًا حتى لو سُرقت كلمة المرور", "تسرّع تسجيل الدخول"],
  ["It replaces the password", "Adds a second barrier even if the password is stolen", "Makes login faster"],
  1, "تطبيقات المصادقة ومفاتيح الأمان أفضل من الرسائل النصية.",
  "Authenticator apps and security keys are better than SMS codes."),
 ("n1", "network",
  "أنت في مقهى بشبكة Wi-Fi مفتوحة. ما الأحوط؟",
  "You are in a café on open Wi-Fi. What is safest?",
  ["أدخل لحسابي البنكي مباشرة", "أتجنب العمليات الحساسة أو أستخدم VPN موثوقًا أو بيانات الجوال", "أعطل جدار الحماية ليعمل الإنترنت أسرع"],
  ["Log in to my bank directly", "Avoid sensitive actions or use a trusted VPN or mobile data", "Turn off the firewall for speed"],
  1, "الشبكات المفتوحة قد تُراقب أو تُنتحل (Evil Twin).",
  "Open networks can be monitored or spoofed (Evil Twin)."),
 ("n2", "network",
  "ماذا يعني القفل بجانب عنوان الموقع؟",
  "What does the padlock next to a site address mean?",
  ["الموقع آمن وصادق دائمًا", "الاتصال مشفّر، لكن الموقع قد يكون مزيفًا", "الموقع خالٍ من الفيروسات"],
  ["The site is always safe and honest", "The connection is encrypted, but the site may still be fake", "The site is virus-free"],
  1, "مواقع التصيد كثيرًا ما تستخدم HTTPS. القفل يثبت التشفير لا هوية صاحب الموقع.",
  "Phishing sites often use HTTPS. The padlock proves encryption, not who runs the site."),
 ("g1", "general",
  "ما أهم فائدة للتحديثات الأمنية؟",
  "What is the main value of security updates?",
  ["تغيير شكل النظام", "سد ثغرات معروفة يستغلها المهاجمون", "زيادة مساحة التخزين"],
  ["Changing how the system looks", "Closing known holes attackers exploit", "Freeing storage"],
  1, "معظم الاختراقات الناجحة تستغل ثغرات لها تصحيحات متاحة أصلًا.",
  "Most successful breaches exploit holes that already have patches."),
 ("g2", "general",
  "ما الذي يحميك من برامج الفدية بأكبر قدر؟",
  "What protects you most against ransomware damage?",
  ["دفع الفدية بسرعة", "نسخ احتياطية منتظمة مفصولة عن الجهاز", "إخفاء الملفات المهمة"],
  ["Paying the ransom quickly", "Regular backups kept separate from the device", "Hiding important files"],
  1, "النسخة الاحتياطية المنفصلة تتيح لك الاستعادة دون الدفع.",
  "A separate backup lets you recover without paying."),

 # ---------------- more phishing ----------------
 ("p4", "phishing",
  "وصلتك رسالة واتساب: «مبروك! ربحت رصيدًا مجانيًا، سجّل بياناتك عبر هذا الرابط». ما التصرف الأصح؟",
  "A WhatsApp message says: “Congratulations, you won free credit, register your data via this link”. What is the best action?",
  ["أسجّل بياناتي سريعًا قبل انتهاء العرض", "أتجاهلها وأحذفها ولا أضغط الرابط", "أرسلها لمجموعات العائلة ليربحوا أيضًا"],
  ["Register my data quickly before the offer ends", "Ignore and delete it without clicking the link", "Forward it to family groups so they win too"],
  1, "الجوائز المفاجئة التي تطلب بياناتك طُعم. الشركات الحقيقية لا تمنح جوائز عبر روابط مجهولة في واتساب.",
  "Surprise prizes that ask for your data are bait. Real companies do not hand out prizes through unknown WhatsApp links."),
 ("p5", "phishing",
  "وصلك رابط للتسجيل في «برنامج مساعدات» ويطلب صورة هويتك ورقم هاتفك ورمزًا يصلك برسالة. الأصح:",
  "You receive a link to register for an “aid programme” asking for your ID photo, phone number and a code sent by SMS. Best action:",
  ["أرسل الصورة والرمز بسرعة حتى لا يفوتني التسجيل", "أتحقق من الجهة عبر قنواتها الرسمية المعروفة قبل إرسال أي وثيقة", "أرسل صورة الهوية فقط ولا أرسل الرمز"],
  ["Send the photo and code fast so I do not miss out", "Check the organisation through its known official channels before sending any document", "Send only the ID photo, not the code"],
  1, "صورة الهوية مع الرمز تكفي لانتحال شخصيتك. الجهات الحقيقية تعلن التسجيل في قنواتها الرسمية.",
  "An ID photo plus a code is enough to impersonate you. Real organisations announce registration on their official channels."),
 ("p6", "phishing",
  "أي رابط من التالية يستحق الشك أكثر؟",
  "Which of these links deserves the most suspicion?",
  ["bit.ly/3xYz وصلك برسالة تدّعي أنها من البنك", "موقع البنك الذي كتبتَ عنوانه بنفسك في المتصفح", "رابط داخل تطبيق البنك الرسمي بعد تسجيل دخولك"],
  ["bit.ly/3xYz sent in a message claiming to be from the bank", "The bank site whose address you typed yourself", "A link inside the official bank app after you logged in"],
  0, "الروابط المختصرة تخفي الوجهة الحقيقية. لا تضغطها من رسالة غير موثوقة، وافتح الموقع الرسمي بنفسك.",
  "Shortened links hide the real destination. Do not click them from an untrusted message; open the official site yourself."),

 # ---------------- more passwords ----------------
 ("w4", "passwords",
  "قريب لك يطلب رمز التحقق الذي وصلك ليساعدك في «تفعيل حسابك». ماذا تفعل؟",
  "A relative asks for the verification code you just received to “help activate your account”. What do you do?",
  ["أعطيه الرمز لأنه قريبي", "لا أعطيه؛ الرمز شخصي ولا يُشارَك مع أحد", "أعطيه الرمز إذا قال إن الأمر عاجل"],
  ["Give it, he is my relative", "Do not; the code is personal and is never shared", "Give it if he says it is urgent"],
  1, "كثير من حسابات واتساب تُسرق بحجة المساعدة أو بانتحال قريب. الرمز يفتح حسابك لمن يملكه.",
  "Many WhatsApp accounts are stolen using a ‘helping’ excuse or a fake relative. Whoever holds the code can open your account."),
 ("w5", "passwords",
  "أين تحفظ الرقم السري لبطاقتك أو محفظتك الإلكترونية؟",
  "Where should you keep the PIN of your card or e-wallet?",
  ["مكتوبًا خلف البطاقة أو في ملاحظات الجوال", "في ذاكرتك فقط ولا تخبر به أحدًا", "عند صديق تثق به احتياطًا"],
  ["Written on the back of the card or in phone notes", "In your memory only, told to nobody", "With a trusted friend as a backup"],
  1, "الرقم السري المكتوب مع البطاقة أو الجوال يضيّع حمايتك عند السرقة أو الضياع.",
  "A PIN written with the card or phone gives no protection if either is stolen or lost."),
 ("w6", "passwords",
  "وصلك تنبيه «تسجيل دخول جديد إلى حسابك» من جهاز لا تعرفه. ما الأولى؟",
  "You get a “new sign-in to your account” alert from a device you do not know. What first?",
  ["أتجاهله لعله خطأ", "أغيّر كلمة المرور فورًا، وأفعّل التحقق بخطوتين، وأخرج من الأجهزة الأخرى", "أنتظر أسبوعًا لأرى إن تكرر"],
  ["Ignore it, it is probably a mistake", "Change the password now, turn on two-step verification and sign out other devices", "Wait a week to see if it repeats"],
  1, "التنبيه قد يعني أن كلمة مرورك سُرقت. كل دقيقة تأخير تعطي المهاجم وقتًا أطول.",
  "The alert may mean your password was stolen. Every minute of delay gives the attacker more time."),

 # ---------------- more social engineering ----------------
 ("s3", "social",
  "رسالة من رقم جديد: «أنا قريبك في الخارج، تعطّل هاتفي وهذا رقمي الجديد، حوّل لي مبلغًا عاجلًا». ماذا تفعل؟",
  "A message from a new number: “It is your relative abroad, my phone broke and this is my new number, send me money urgently”. What do you do?",
  ["أحوّل فورًا لأنه محتاج", "أتصل به على رقمه المعروف أو أتحقق بمكالمة صوتية قبل أي تحويل", "أطلب منه صورة هويته"],
  ["Transfer at once because he needs it", "Call his known number or verify by voice call before any transfer", "Ask him for a photo of his ID"],
  1, "انتحال قريب في الخارج حيلة شائعة. الصورة يمكن تزويرها؛ المكالمة على رقمه المعروف هي التحقق الحقيقي.",
  "Pretending to be a relative abroad is a common trick. A photo can be faked; calling his known number is real verification."),
 ("s4", "social",
  "اشتريت جوالًا من إعلان على فيسبوك والبائع يطلب عربونًا قبل المعاينة. الأفضل:",
  "You are buying a phone from a Facebook ad and the seller asks for a deposit before you inspect it. Best:",
  ["أدفع العربون لأحجز", "لا أدفع قبل المعاينة، وأتم التسليم والاستلام وجهًا لوجه", "أدفع نصفه فقط"],
  ["Pay the deposit to reserve it", "Pay nothing before inspection and do the exchange face to face", "Pay only half"],
  1, "طلب الدفع قبل المعاينة أشهر حيل البيع الوهمي. المبلغ الصغير يُدفع ثم يختفي البائع.",
  "Asking for payment before inspection is the classic fake-sale trick. The small deposit is paid and the seller disappears."),
 ("s5", "social",
  "عرض وظيفة براتب مغرٍ في الخارج، ويطلبون رسوم تسجيل أو تأشيرة مقدمًا عبر رسالة. الأصح:",
  "A job offer abroad with a very high salary asks for registration or visa fees up front by message. Best:",
  ["أدفع لأن الفرصة نادرة", "أتحقق من الشركة من مصادر رسمية ولا أدفع لجهة مجهولة", "أدفع على دفعتين لأقلل المخاطرة"],
  ["Pay because the chance is rare", "Verify the company from official sources and pay no unknown party", "Pay in two instalments to reduce risk"],
  1, "الوظائف الحقيقية لا تُباع. الرسوم المقدمة عبر قناة مجهولة علامة احتيال.",
  "Real jobs are not sold. Up-front fees through an unknown channel are a scam sign."),
 ("s6", "social",
  "تعرّفت عبر الإنترنت على شخص يعرض عليك استثمارًا «مضمونًا» بأرباح عالية خلال أيام. ماذا تفعل؟",
  "You met someone online who offers a “guaranteed” investment with high profits within days. What do you do?",
  ["أستثمر مبلغًا صغيرًا للتجربة", "أرفض؛ الأرباح المضمونة العالية وحدها علامة احتيال", "أطلب منه إثباتًا بصور أرباح آخرين"],
  ["Invest a small amount to try", "Decline; guaranteed high profit alone is a scam sign", "Ask for screenshots of others’ profits"],
  1, "لا يوجد استثمار مضمون بأرباح عالية. صور الأرباح تُصنع بسهولة وتُستخدم لكسب الثقة.",
  "No investment is guaranteed with high returns. Profit screenshots are easy to fake and used to build trust."),

 # ---------------- more network ----------------
 ("n3", "network",
  "ظهر لك تحذير في المتصفح: «اتصالك ليس خاصًا» عند فتح موقع تريد الدخول إليه. ماذا تفعل؟",
  "Your browser shows “Your connection is not private” when opening a site. What do you do?",
  ["أضغط «متابعة» وأدخل بياناتي", "أغادر الموقع ولا أدخل أي بيانات", "أجرّب متصفحًا آخر وأدخل بياناتي"],
  ["Click “Continue” and enter my data", "Leave the site and enter no data", "Try another browser and enter my data"],
  1, "التحذير يعني أن شهادة الموقع غير موثوقة، وقد يكون هناك من يتجسس على الاتصال.",
  "The warning means the site certificate is not trusted, and someone may be eavesdropping on the connection."),
 ("n4", "network",
  "ما أول إعداد يجب أن تغيّره في راوتر الإنترنت المنزلي؟",
  "What is the first setting you should change on your home internet router?",
  ["لون الأضواء", "كلمة مرور لوحة الإدارة الافتراضية وكلمة مرور الواي فاي", "لا شيء؛ الإعدادات الافتراضية آمنة"],
  ["The light colour", "The default admin password and the Wi-Fi password", "Nothing; defaults are safe"],
  1, "كلمات مرور الراوتر الافتراضية معروفة للمهاجمين، ومن يعرفها يتحكم بشبكتك كلها.",
  "Default router passwords are known to attackers, and whoever has them controls your whole network."),
 ("n5", "network",
  "لاحظت جهازًا غريبًا في قائمة الأجهزة المتصلة بشبكة منزلك. ما الأنسب؟",
  "You notice an unknown device in your home network’s connected-devices list. What fits best?",
  ["أتجاهله", "أغيّر كلمة مرور الواي فاي فورًا وأتأكد من التشفير", "أطفئ الراوتر ساعة وأعيد تشغيله فقط"],
  ["Ignore it", "Change the Wi-Fi password at once and check the encryption", "Just switch the router off for an hour"],
  1, "الجهاز الغريب يعني أن أحدًا يعرف كلمة مرورك. تغييرها يقطع وصوله.",
  "An unknown device means someone knows your password. Changing it cuts them off."),
 ("n6", "network",
  "أي إعداد تشفير للواي فاي هو الأفضل؟",
  "Which Wi-Fi encryption setting is best?",
  ["شبكة مفتوحة بلا كلمة مرور", "WEP", "WPA2 أو WPA3 مع كلمة مرور قوية"],
  ["An open network with no password", "WEP", "WPA2 or WPA3 with a strong password"],
  2, "WEP قديم وسهل الكسر، والشبكة المفتوحة بلا حماية. استخدم WPA2 أو WPA3.",
  "WEP is old and easy to break, and an open network has no protection. Use WPA2 or WPA3."),

 # ---------------- more general ----------------
 ("g3", "general",
  "وصلك في مجموعة واتساب تطبيق (APK) «مدفوع ومجاني بالكامل» برابط خارجي. ماذا تفعل؟",
  "A WhatsApp group shares an APK app that is “paid but free” via an outside link. What do you do?",
  ["أثبّته فورًا؛ ميزات مجانية", "لا أثبّته؛ أنزّل التطبيقات من المتجر الرسمي فقط", "أثبّته على جوال قديم فقط"],
  ["Install it at once, free features", "Do not; install apps from the official store only", "Install it on an old phone only"],
  1, "التطبيقات المعدّلة من مصادر مجهولة تحمل برمجيات تسرق الرسائل وبيانات المحافظ.",
  "Modified apps from unknown sources carry malware that steals messages and wallet data."),
 ("g4", "general",
  "تطبيق بسيط للإضاءة يطلب صلاحيات الرسائل وجهات الاتصال والكاميرا. الأصح:",
  "A simple torch app asks for permission to messages, contacts and camera. Best:",
  ["أسمح لكل شيء حتى يعمل", "أرفض وأحذفه؛ لا يحتاج هذه الصلاحيات لعمله", "أسمح مرة واحدة فقط ثم أنساه"],
  ["Allow everything so it works", "Refuse and delete it; it does not need those permissions", "Allow once and forget"],
  1, "امنح التطبيق ما يلزم لعمله فقط. الطلب الزائد علامة على تجسس أو جمع بيانات.",
  "Give an app only what it needs. Excess requests signal spying or data harvesting."),
 ("g5", "general",
  "فقدت جوالك وفيه محفظتك الإلكترونية وحساباتك. ما أول إجراء؟",
  "You lost your phone, which holds your e-wallet and accounts. What first?",
  ["أنتظر أن يعيده من وجده", "أُبلغ الشركة لإيقاف الشريحة والمحفظة، وأغيّر كلمات المرور، وأقفل الجهاز عن بُعد", "أشتري جوالًا جديدًا فقط"],
  ["Wait for the finder to return it", "Tell the provider to block the SIM and wallet, change passwords and lock the device remotely", "Just buy a new phone"],
  1, "السرعة تحميك: إيقاف الشريحة والمحفظة يمنع سحب الأموال واستلام رموز التحقق.",
  "Speed protects you: blocking the SIM and wallet stops withdrawals and verification codes being received."),
 ("g6", "general",
  "ما الذي تتجنب نشره في قصص وسائل التواصل؟",
  "What should you avoid posting in social media stories?",
  ["صور بطاقتك أو تذكرة سفرك وفيها الباركود أو رقم الحجز", "صورة غروب الشمس", "رأيك في مباراة"],
  ["Photos of your card or travel ticket showing the barcode or booking number", "A photo of a sunset", "Your opinion about a match"],
  0, "الباركود ورقم الحجز يكشفان بياناتك ويسمحان بالتلاعب بالحجز أو انتحال هويتك.",
  "Barcodes and booking numbers reveal your data and allow tampering with the booking or impersonation."),

]

ROUND_SIZE = 12
CATS = ("phishing", "social", "passwords", "network", "general")
_BY_ID = {q[0]: q for q in Q}


def new_round(rng=None, size=ROUND_SIZE):
    """A fresh game: 2 questions from every topic, the rest random, in random order with shuffled options.
    Returns [[question_id, perm], ...] where perm[i] is the original option index shown at position i."""
    import random
    rng = rng or random.SystemRandom()
    picked = []
    for c in CATS:
        picked += rng.sample([q for q in Q if q[1] == c], 2)
    rest = [q for q in Q if q not in picked]
    picked += rng.sample(rest, size - len(picked))
    rng.shuffle(picked)
    return [[q[0], rng.sample(range(len(q[4])), len(q[4]))] for q in picked]


def _identity():
    return [[q[0], list(range(len(q[4])))] for q in Q]


def public(rnd=None):
    out = []
    for qid, perm in (rnd or _identity()):
        q = _BY_ID[qid]
        out.append({"id": qid, "cat": q[1], "q": {"ar": q[2], "en": q[3]},
                    "options": {"ar": [q[4][j] for j in perm], "en": [q[5][j] for j in perm]}})
    return out


def _valid_pick(pick, n):
    return isinstance(pick, int) and not isinstance(pick, bool) and 0 <= pick < n


def check(qid, pick, rnd=None):
    """Instant feedback for one question (picks and results use the positions the player saw)."""
    perm = dict((i, p) for i, p in (rnd or _identity())).get(qid)
    if perm is None:
        return None
    if pick is not None and not _valid_pick(pick, len(perm)):
        return None
    q = _BY_ID[qid]
    shown_correct = perm.index(q[6])
    return {"id": qid, "picked": pick, "correct": shown_correct, "ok": pick == shown_correct,
            "explain": {"ar": q[7], "en": q[8]}}


def level(pct):
    return "excellent" if pct >= 85 else "good" if pct >= 60 else "fair" if pct >= 40 else "low"


def score(answers, rnd=None):
    """answers: {question_id: position the player chose}. Returns result dict or None if invalid."""
    if not isinstance(answers, dict):
        return None
    rnd = rnd or _identity()[:ROUND_SIZE]
    review, right = [], 0
    for qid, perm in rnd:
        q = _BY_ID[qid]
        pick = answers.get(qid)
        if not _valid_pick(pick, len(perm)):
            pick = None
        shown_correct = perm.index(q[6])
        ok = pick == shown_correct
        right += ok
        review.append({"id": qid, "picked": pick, "correct": shown_correct, "ok": ok,
                       "explain": {"ar": q[7], "en": q[8]}})
    pct = round(100 * right / len(rnd))
    return {"score": right, "total": len(rnd), "percent": pct, "level": level(pct), "review": review}

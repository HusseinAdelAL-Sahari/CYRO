# CYRO — Intelligent Cybersecurity Platform

**CYRO** is a locally runnable cybersecurity platform prototype that brings together security monitoring concepts, rule-based threat analysis, incident management, security tools, and controlled attack simulations in one interface.

**Important scope note:** CYRO demonstrates detection and response workflows. Blocking and isolation actions in the simulation environment are performed by an application-level simulated firewall stored in the local database; they do **not** modify the host operating system or a real network firewall.

**CYRO** منصة تجريبية للأمن السيبراني تعمل محليًا، وتجمع مفاهيم المراقبة الأمنية وتحليل التهديدات القائم على القواعد وإدارة الحوادث وأدوات الفحص ومحاكاة سيناريوهات الهجمات ضمن واجهة واحدة.

**توضيح مهم حول النطاق:** تعرض المنصة آليات الكشف والاستجابة الأمنية. أما إجراءات الحظر والعزل في بيئة المحاكاة فتُنفّذ عبر جدار حماية محاكى على مستوى التطبيق وتُسجّل في قاعدة البيانات المحلية؛ ولا تغيّر إعدادات نظام التشغيل أو جدار حماية الشبكة الحقيقي.

---

## Core capabilities | الوظائف الرئيسية

- **SOC dashboard:** security events, alerts, incidents, severity distribution, and activity timelines.
- **Security operations:** review and resolve alerts, track incidents, inspect logs, and generate PDF reports.
- **Rule-based detection:** documented detection rules and automated application-level responses.
- **Simulation lab:** controlled scenarios covering Brute Force, Port Scan, DDoS, Phishing, and Malware.
- **URL and phishing analysis:** rule-based indicators with explanations.
- **File integrity utility:** SHA-256 hashing and file comparison; file names, hashes, and scan history are not retained.
- **Password analysis:** runs in the browser; entered passwords are not sent to or stored by the application.
- **Security awareness quiz:** questions and a result shown in the current session; scores are not stored.
- **Attack visualization:** illustrative map paths for simulated events; reserved test IP addresses are not real geographic origins.
- **Secure communication lab:** browser-based cryptographic demonstrations and simulated interception/tampering scenarios.

## الوظائف الرئيسية

- **لوحة SOC:** عرض الأحداث والتنبيهات والحوادث ومستويات الخطورة والتسلسل الزمني للنشاط.
- **عمليات الأمن:** مراجعة التنبيهات ومعالجتها وتتبع الحوادث واستعراض السجلات وإنشاء تقارير PDF.
- **الكشف القائم على القواعد:** قواعد كشف موثقة واستجابات آلية على مستوى التطبيق.
- **مختبر المحاكاة:** سيناريوهات Brute Force وPort Scan وDDoS وPhishing وMalware.
- **تحليل الروابط والتصيد:** تحليل مؤشرات وفق قواعد واضحة مع تفسير النتائج.
- **سلامة الملفات:** حساب بصمة SHA-256 وتتبع تغييرات الملفات.
- **تحليل كلمات المرور:** تتم المعالجة داخل المتصفح دون إرسال كلمات المرور أو تخزينها بواسطة التطبيق.
- **اختبار التوعية الأمنية:** أسئلة ونتائج وتقارير PDF.
- **تصور الهجمات:** مسارات توضيحية للأحداث المحاكية؛ عناوين الاختبار المحجوزة لا تمثل مواقع جغرافية حقيقية.
- **مختبر الاتصال الآمن:** عروض تشفير داخل المتصفح وسيناريوهات محاكاة للتنصت والتعديل.

## Technology | التقنيات

- Python and Flask
- SQLite
- HTML, CSS, and JavaScript
- Server-Sent Events (SSE)
- Web Crypto API
- SHA-256 and PDF report generation

## Run locally | التشغيل محليًا

### Windows

1. Install Python 3.10 or later.
2. Run `run.bat` and allow the first-time dependency installation to complete.
3. Open [http://127.0.0.1:5000](http://127.0.0.1:5000).

Or run manually:

```bash
pip install -r requirements.txt
python app.py
```

### ويندوز

1. ثبّت Python إصدار 3.10 أو أحدث.
2. شغّل الملف `run.bat` وانتظر تثبيت المتطلبات في أول تشغيل.
3. افتح [http://127.0.0.1:5000](http://127.0.0.1:5000).

أو شغّل المشروع يدويًا:

```bash
pip install -r requirements.txt
python app.py
```

> The first run requires an internet connection to install dependencies. Once installed, the application is designed to run locally.  
> يحتاج التشغيل الأول إلى اتصال بالإنترنت لتثبيت المكتبات، وبعد ذلك صُمم التطبيق للعمل محليًا.

## Security and limitations | الأمان والقيود

- Detection is rule-based; it is not an AI/ machine-learning detection model.
- Simulated blocking and isolation do not enforce controls on real devices or network infrastructure.
- A clean result from an individual analysis tool does not guarantee that an item is safe.
- The platform is a prototype and should not be treated as a production-grade enterprise security control without independent testing, hardening, and integration with real infrastructure.
- Do not enter real users' passwords or sensitive production data during demonstrations.
- Visitor URL, phishing, file-scan, and quiz results are processed for the current response only; they are not stored in visitor history or forwarded to SOC event storage. SOC simulation telemetry uses temporary runtime storage and is pruned after one day.

- يعتمد الكشف على قواعد محددة، وليس على نموذج ذكاء اصطناعي أو تعلم آلي.
- الحظر والعزل المحاكيان لا يطبّقان ضوابط على الأجهزة الحقيقية أو البنية التحتية للشبكة.
- النتيجة السليمة من أداة تحليل واحدة لا تضمن خلو العنصر من المخاطر.
- المنصة نموذج أولي، ولا ينبغي اعتبارها حلًا أمنيًا مؤسسيًا جاهزًا للإنتاج قبل الاختبار المستقل والتقوية والربط بالبنية التحتية الحقيقية.
- يُنصح بعدم إدخال كلمات مرور حقيقية أو بيانات إنتاج حساسة أثناء العروض.

## Tests | الاختبارات

Run the Python test suite:

```bash
python -m unittest discover tests -v
```

Optional JavaScript cryptography tests (Node.js 18+):

```bash
node tests/comm_core.test.js
```

## Project structure | هيكل المشروع

```text
app.py
config.py
backend/
frontend/
tests/
data/
requirements.txt
run.bat
```

## Project | المشروع

Developed as a cybersecurity learning and demonstration project.

**Developer:** Hussein Adel  
**Team identity:** HEXORA Technology

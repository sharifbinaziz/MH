// Bangla / English switch. English is what's written in the HTML; Bangla comes from this list.
// To add or change a translation: 'exact English text': 'বাংলা',
(function () {
  var BN = {
    // Header, footer, shared
    'Home': 'হোম', 'Courses': 'কোর্সসমূহ', 'About Us': 'আমাদের সম্পর্কে', 'About': 'আমাদের সম্পর্কে',
    'Memories': 'স্মৃতি', 'Contact': 'যোগাযোগ', 'Login': 'লগইন', 'Logout': 'লগআউট',
    'Open menu': 'মেনু খুলুন', 'Close menu': 'মেনু বন্ধ করুন',
    'Quick Links': 'দ্রুত লিংক', 'Email:': 'ইমেইল:', 'Phone:': 'ফোন:', 'Location: Bangladesh': 'ঠিকানা: বাংলাদেশ',
    'Come to Learn. Complete Guidance for your academic success.': 'শিখতে আসুন। পড়াশোনায় সাফল্যের জন্য পূর্ণ দিকনির্দেশনা।',
    'Copyright© 2026 Mentors Hub. All rights reserved.': 'কপিরাইট© ২০২৬ মেন্টরস হাব। সর্বস্বত্ব সংরক্ষিত।',
    'Install app': 'অ্যাপ ইনস্টল করুন', 'Dismiss': 'বন্ধ করুন',

    // Home
    'HSC Coaching Programme': 'এইচএসসি কোচিং প্রোগ্রাম', 'Come to': 'শিখতে', 'Learn': 'আসুন',
    'LEARN • GROW • EXCEL': 'শেখো • বেড়ে ওঠো • সেরা হও',
    'Your trusted coaching partner for HSC success. Expert mentors, smart classrooms, and complete guidance to achieve A+ results.': 'এইচএসসিতে সাফল্যের জন্য আপনার বিশ্বস্ত কোচিং সঙ্গী। অভিজ্ঞ মেন্টর, স্মার্ট ক্লাসরুম এবং এ+ পাওয়ার পূর্ণ দিকনির্দেশনা।',
    'Explore Courses': 'কোর্স দেখুন', 'Apply Now': 'আবেদন করুন', 'Expert mentors': 'অভিজ্ঞ মেন্টর',
    'Smart classrooms': 'স্মার্ট ক্লাসরুম', 'A+ guidance': 'এ+ গাইডলাইন', 'Students guided': 'শিক্ষার্থী পেয়েছে দিকনির্দেশনা',
    'Student Carnival 2026': 'স্টুডেন্ট কার্নিভাল ২০২৬', 'Students Guided': 'শিক্ষার্থী', 'A+ Success Rate': 'এ+ সাফল্যের হার',
    'Expert Mentors': 'অভিজ্ঞ মেন্টর', 'Smart': 'স্মার্ট', 'Classrooms': 'ক্লাসরুম',
    'About Mentors Hub': 'মেন্টরস হাব সম্পর্কে',
    'Mentors Hub is a premier coaching center dedicated to providing complete guidance for HSC students. With experienced mentors like Irfan Sir, Nahian, Imrul, and Bandhon, we focus on conceptual understanding, exam preparation, and personal growth.': 'মেন্টরস হাব একটি অগ্রণী কোচিং সেন্টার, যা এইচএসসি শিক্ষার্থীদের পূর্ণ দিকনির্দেশনা দেয়। ইরফান স্যার, নাহিয়ান, ইমরুল ও বন্ধনের মতো অভিজ্ঞ মেন্টরদের নিয়ে আমরা বিষয় বুঝে শেখা, পরীক্ষার প্রস্তুতি এবং ব্যক্তিগত বিকাশে গুরুত্ব দিই।',
    'Our smart classrooms, interactive sessions, and student-centered approach have helped many achieve outstanding results, as shared on our Memories Wall.': 'আমাদের স্মার্ট ক্লাসরুম, অংশগ্রহণমূলক ক্লাস এবং শিক্ষার্থীকেন্দ্রিক পদ্ধতি অনেককে চমৎকার ফলাফল পেতে সাহায্য করেছে, যার কথা আমাদের মেমোরিজ ওয়ালে লেখা আছে।',
    'Learn More': 'আরও জানুন', 'Your Learning Journey': 'আপনার শেখার যাত্রা',
    'Like an adventure camp, Mentors Hub guides you step by step from foundation to excellence.': 'একটি অ্যাডভেঞ্চার ক্যাম্পের মতো, মেন্টরস হাব আপনাকে ভিত্তি থেকে সেরা হওয়া পর্যন্ত ধাপে ধাপে এগিয়ে নেয়।',
    '1. Discover': '১. পরিচিতি', '2. Learn': '২. শেখা', '3. Grow': '৩. বিকাশ', '4. Excel': '৪. সাফল্য',
    'Join our community. Assess your goals with free counseling.': 'আমাদের পরিবারে যোগ দিন। ফ্রি কাউন্সেলিংয়ে আপনার লক্ষ্য ঠিক করুন।',
    'Smart classrooms, expert mentors, interactive sessions.': 'স্মার্ট ক্লাসরুম, অভিজ্ঞ মেন্টর, অংশগ্রহণমূলক ক্লাস।',
    'Practice, feedback, and personal mentorship to build confidence.': 'অনুশীলন, মতামত ও ব্যক্তিগত পরামর্শে আত্মবিশ্বাস গড়ে তোলা।',
    'Achieve A+ results and celebrate at events like Student Carnival.': 'এ+ অর্জন করুন এবং স্টুডেন্ট কার্নিভালের মতো আয়োজনে উদযাপন করুন।',
    'Our Courses': 'আমাদের কোর্স', 'HSC Course': 'এইচএসসি কোর্স',
    'EBI, Business Studies and Arts groups with complete subject coverage.': 'ইবিআই, ব্যবসায় শিক্ষা ও মানবিক বিভাগের সব বিষয় পড়ানো হয়।',
    'EBI from ৳1,600': 'ইবিআই ৳১,৬০০ থেকে', 'View Fees': 'ফি দেখুন', 'SSC Special (2027 / 2028)': 'এসএসসি স্পেশাল (২০২৭ / ২০২৮)',
    'Science, Business Studies and Arts for Class 9–10, plus Class 4 to 8.': 'নবম–দশম শ্রেণির বিজ্ঞান, ব্যবসায় শিক্ষা ও মানবিক, সাথে চতুর্থ থেকে অষ্টম শ্রেণি।',
    'From ৳1,500': '৳১,৫০০ থেকে', 'From ৳800': '৳৮০০ থেকে', 'Single Subject': 'একক বিষয়',
    'Need help in just one or two subjects? Join only what you need.': 'শুধু এক বা দুটি বিষয়ে সাহায্য দরকার? যেটুকু দরকার সেটুকুতেই ভর্তি হন।',
    'Exam Batches': 'পরীক্ষা ব্যাচ', 'Focused exam preparation for HSC and SSC students.': 'এইচএসসি ও এসএসসি শিক্ষার্থীদের জন্য পরীক্ষাকেন্দ্রিক প্রস্তুতি।',
    'Our Mentors': 'আমাদের মেন্টর', 'Irfan Sir': 'ইরফান স্যার', 'Nahian': 'নাহিয়ান', 'Imrul': 'ইমরুল', 'Bandhon': 'বন্ধন', 'Irfan': 'ইরফান',
    'Senior Mentor': 'সিনিয়র মেন্টর', 'Mentor': 'মেন্টর', 'Our Moments': 'আমাদের মুহূর্ত', 'View All Memories': 'সব স্মৃতি দেখুন',
    'Student Voices': 'শিক্ষার্থীদের কথা',
    '"Onk onk beshi happy hoisi. Onk fun korsi. Thank you so much mentors hub k. Eto sundor ekta program korar jonno"': '"অনেক অনেক বেশি হ্যাপি হইছি। অনেক ফান করছি। থ্যাংক ইউ সো মাচ মেন্টরস হাবকে। এত সুন্দর একটা প্রোগ্রাম করার জন্য"',
    '— Tahsin': '— তাহসিন', '"Irfan sir er class e onek shikhchi. Best mentors!"': '"ইরফান স্যারের ক্লাসে অনেক শিখছি। সেরা মেন্টর!"',
    '— HSC-26 Student': '— এইচএসসি-২৬ শিক্ষার্থী',

    // Courses
    'Our Courses & Fees': 'আমাদের কোর্স ও ফি',
    'Clear fees for HSC, SSC and single-subject classes. Fees are in Bangladeshi Taka (৳).': 'এইচএসসি, এসএসসি ও একক বিষয়ের ক্লাসের স্পষ্ট ফি। সব ফি বাংলাদেশি টাকায় (৳)।',
    'Choose your group': 'আপনার বিভাগ বেছে নিন', 'EBI': 'ইবিআই', 'Business Studies': 'ব্যবসায় শিক্ষা', 'All subjects': 'সব বিষয়',
    'Arts': 'মানবিক', 'Enroll Now': 'ভর্তি হন', 'Class 9–10': 'নবম–দশম শ্রেণি', 'Science Group': 'বিজ্ঞান বিভাগ',
    'Junior classes': 'জুনিয়র শ্রেণি', 'Class 8': 'অষ্টম শ্রেণি', 'Class 7': 'সপ্তম শ্রেণি', 'Class 5–6': 'পঞ্চম–ষষ্ঠ শ্রেণি', 'Class 4': 'চতুর্থ শ্রেণি',
    'Take only what you need': 'যেটুকু দরকার সেটুকুই নিন', '1 Subject': '১টি বিষয়', '2 Subjects': '২টি বিষয়',
    'Exam Batch': 'পরীক্ষা ব্যাচ', 'Focused exam preparation': 'পরীক্ষাকেন্দ্রিক প্রস্তুতি',
    'HSC Exam Batch': 'এইচএসসি পরীক্ষা ব্যাচ', 'SSC Exam Batch': 'এসএসসি পরীক্ষা ব্যাচ',
    'Not sure which course fits?': 'কোন কোর্স আপনার জন্য, বুঝতে পারছেন না?', 'Send us a message': 'আমাদের বার্তা পাঠান', 'or call': 'অথবা কল করুন', '.': '।',

    // About, gallery
    'Mentors Hub is a student-focused coaching center providing complete guidance for HSC aspirants. We believe in quality education through experienced mentors, modern smart classrooms, and a supportive learning environment.': 'মেন্টরস হাব একটি শিক্ষার্থীকেন্দ্রিক কোচিং সেন্টার, যা এইচএসসি পরীক্ষার্থীদের পূর্ণ দিকনির্দেশনা দেয়। আমরা অভিজ্ঞ মেন্টর, আধুনিক স্মার্ট ক্লাসরুম ও সহায়ক পরিবেশের মাধ্যমে মানসম্মত শিক্ষায় বিশ্বাস করি।',
    'Our tagline "Come to Learn" and event theme "Learn • Grow • Excel" reflect our commitment to not just academic success but also personal development of every student.': 'আমাদের স্লোগান "শিখতে আসুন" এবং আয়োজনের মূলভাব "শেখো • বেড়ে ওঠো • সেরা হও" প্রকাশ করে যে আমরা শুধু পড়াশোনার সাফল্য নয়, প্রতিটি শিক্ষার্থীর ব্যক্তিগত বিকাশেও যত্নশীল।',
    'From the Memories Wall filled with thank-you notes to the vibrant Student Carnival, our campus is full of energy and achievement.': 'ধন্যবাদের চিরকুটে ভরা মেমোরিজ ওয়াল থেকে প্রাণবন্ত স্টুডেন্ট কার্নিভাল পর্যন্ত, আমাদের ক্যাম্পাস উদ্দীপনা ও অর্জনে ভরপুর।',
    'Senior Mentor – Expert in guiding students to A+ results': 'সিনিয়র মেন্টর – শিক্ষার্থীদের এ+ অর্জনে পথ দেখাতে দক্ষ', 'Dedicated Mentor': 'নিবেদিত মেন্টর',
    'Our Moments & Memories': 'আমাদের মুহূর্ত ও স্মৃতি',
    'Student Carnival 2026, smart classrooms, and the famous Memories Wall.': 'স্টুডেন্ট কার্নিভাল ২০২৬, স্মার্ট ক্লাসরুম এবং বিখ্যাত মেমোরিজ ওয়াল।',

    // Contact
    'Contact & Admission': 'যোগাযোগ ও ভর্তি', 'আবেদন পাঠান – Send your application or inquiry.': 'আপনার আবেদন বা প্রশ্ন পাঠান।',
    'Your Name': 'আপনার নাম', 'Email': 'ইমেইল', 'Phone Number': 'ফোন নম্বর', 'Select Course Interest': 'কোর্স বেছে নিন', 'Message': 'বার্তা',
    'HSC': 'এইচএসসি', 'HSC - EBI': 'এইচএসসি - ইবিআই', 'HSC - Business Studies': 'এইচএসসি - ব্যবসায় শিক্ষা', 'HSC - Arts': 'এইচএসসি - মানবিক',
    'SSC Class 9-10 - Science': 'এসএসসি নবম-দশম - বিজ্ঞান', 'SSC Class 9-10 - Business Studies': 'এসএসসি নবম-দশম - ব্যবসায় শিক্ষা',
    'SSC Class 9-10 - Arts': 'এসএসসি নবম-দশম - মানবিক', 'Class 5-6': 'পঞ্চম-ষষ্ঠ শ্রেণি',
    'Send Application': 'আবেদন পাঠান', 'Visit our campus for a free counseling session.': 'ফ্রি কাউন্সেলিংয়ের জন্য আমাদের ক্যাম্পাসে আসুন।',
    'Sending...': 'পাঠানো হচ্ছে...',
    'Thank you! We have received your message and will contact you soon.': 'ধন্যবাদ! আপনার বার্তা পেয়েছি, শিগগিরই যোগাযোগ করব।',
    'Could not send. Please try again.': 'পাঠানো যায়নি। আবার চেষ্টা করুন।', 'Network error. Please try again.': 'নেটওয়ার্ক সমস্যা। আবার চেষ্টা করুন।',
    'Please enter your name.': 'আপনার নাম লিখুন।', 'Please enter a phone number or email.': 'ফোন নম্বর বা ইমেইল দিন।',
    'Please enter a valid email.': 'সঠিক ইমেইল দিন।', 'Please write a message.': 'একটি বার্তা লিখুন।',
    'Too many messages. Please try again later.': 'অনেক বেশি বার্তা পাঠানো হয়েছে। পরে আবার চেষ্টা করুন।',
    'Messaging is not set up yet. Please call us instead.': 'বার্তা পাঠানো এখনো চালু হয়নি। অনুগ্রহ করে কল করুন।',

    'Send your application or inquiry.': 'আপনার আবেদন বা প্রশ্ন পাঠান।', 'Talk to us': 'আমাদের সাথে কথা বলুন', 'Call': 'কল করুন', 'WhatsApp': 'হোয়াটসঅ্যাপ', 'Send us a chat message': 'আমাদের চ্যাটে বার্তা দিন', 'Course': 'কোর্স',

    'Address': 'ঠিকানা', 'Mentors Hub, Chattogram': 'মেন্টরস হাব, চট্টগ্রাম', 'Get directions on Google Maps': 'গুগল ম্যাপে পথ দেখুন', 'Find us on Google Maps': 'গুগল ম্যাপে আমাদের খুঁজুন',

    // Login and dashboards
    'Student': 'শিক্ষার্থী', 'Teacher': 'শিক্ষক', 'Admin': 'অ্যাডমিন', 'Student Email': 'শিক্ষার্থীর ইমেইল', 'Teacher Email': 'শিক্ষকের ইমেইল',
    'Admin Email': 'অ্যাডমিন ইমেইল', 'Password': 'পাসওয়ার্ড', 'Login as Student': 'শিক্ষার্থী হিসেবে লগইন',
    'Login as Teacher': 'শিক্ষক হিসেবে লগইন', 'Login as Admin': 'অ্যাডমিন হিসেবে লগইন', 'Login failed.': 'লগইন হয়নি।',
    'Too many wrong attempts. Try again in 15 minutes.': 'অনেকবার ভুল হয়েছে। ১৫ মিনিট পরে আবার চেষ্টা করুন।',
    'Please enter email and password.': 'ইমেইল ও পাসওয়ার্ড দিন।', 'Incorrect email or password.': 'ইমেইল বা পাসওয়ার্ড ভুল।',
    'Student Dashboard': 'শিক্ষার্থী ড্যাশবোর্ড', 'Welcome, Student! Here you can view your courses, assignments, and progress.': 'স্বাগতম! এখানে আপনার কোর্স, অ্যাসাইনমেন্ট ও অগ্রগতি দেখতে পারবেন।',
    'My Courses': 'আমার কোর্স', 'Class Schedule': 'ক্লাস রুটিন', 'Study Materials': 'পড়ার উপকরণ', 'Exam Results': 'পরীক্ষার ফলাফল', 'Mentorship Sessions': 'মেন্টরশিপ সেশন',
    'Teacher Dashboard': 'শিক্ষক ড্যাশবোর্ড', 'Welcome, Mentor! Manage classes, students, and materials.': 'স্বাগতম, মেন্টর! ক্লাস, শিক্ষার্থী ও উপকরণ পরিচালনা করুন।',
    'My Classes': 'আমার ক্লাস', 'Student List': 'শিক্ষার্থী তালিকা', 'Upload Materials': 'উপকরণ আপলোড', 'Attendance': 'হাজিরা', 'Schedule': 'রুটিন',

    'Loading...': 'লোড হচ্ছে...', 'My Attendance': 'আমার হাজিরা', 'My Results': 'আমার ফলাফল', 'Present:': 'উপস্থিত:', 'Present': 'উপস্থিত', 'Absent': 'অনুপস্থিত',
    'Date': 'তারিখ', 'Status': 'অবস্থা', 'Exam': 'পরীক্ষা', 'Subject': 'বিষয়', 'Marks': 'নম্বর',
    'No attendance yet.': 'এখনো কোনো হাজিরা নেই।', 'No results yet.': 'এখনো কোনো ফলাফল নেই।',
    'Could not load your records. Please try again.': 'তথ্য আনা যায়নি। আবার চেষ্টা করুন।',

    'Notices from Mentors Hub': 'মেন্টরস হাবের নোটিশ', 'Subscribe to get class, exam and admission notices on this device.': 'ক্লাস, পরীক্ষা ও ভর্তির নোটিশ এই ডিভাইসে পেতে সাবস্ক্রাইব করুন।',
    'Subscribe': 'সাবস্ক্রাইব', 'Unsubscribe': 'আনসাবস্ক্রাইব', 'Subscribed. You will get our notices here.': 'সাবস্ক্রাইব হয়েছে। এখানে আমাদের নোটিশ পাবেন।',
    'You will not get notices on this device.': 'এই ডিভাইসে আর নোটিশ যাবে না।', 'Notifications were not allowed.': 'নোটিফিকেশনের অনুমতি দেওয়া হয়নি।',
    'Could not subscribe. Please try again.': 'সাবস্ক্রাইব করা যায়নি। আবার চেষ্টা করুন।',
    'On iPhone, add this site to your Home Screen first, then subscribe.': 'আইফোনে আগে সাইটটি হোম স্ক্রিনে যোগ করুন, তারপর সাবস্ক্রাইব করুন।',

    // Browser tab titles
    'Mentors Hub | HSC & SSC Coaching Center – Come to Learn': 'মেন্টরস হাব | এইচএসসি ও এসএসসি কোচিং সেন্টার',
    'Courses & Fees | HSC, SSC & Single Subject – Mentors Hub': 'কোর্স ও ফি – মেন্টরস হাব',
    'About Us | Mentors Hub – Expert Mentors & Smart Classrooms': 'আমাদের সম্পর্কে – মেন্টরস হাব',
    'Memories | Student Carnival 2026 & Events – Mentors Hub': 'স্মৃতি – মেন্টরস হাব',
    'Contact & Admission | Mentors Hub Coaching Center': 'যোগাযোগ ও ভর্তি – মেন্টরস হাব',
    'Login | Mentors Hub – Student, Teacher & Admin': 'লগইন – মেন্টরস হাব',
    'Student Dashboard | Mentors Hub': 'শিক্ষার্থী ড্যাশবোর্ড – মেন্টরস হাব',
    'Teacher Dashboard | Mentors Hub': 'শিক্ষক ড্যাশবোর্ড – মেন্টরস হাব'
  };

  var ATTRS = ['placeholder', 'aria-label', 'alt', 'label'];
  var lang = 'en';
  try { if (localStorage.getItem('mh_lang') === 'bn') lang = 'bn'; } catch (e) {}
  var texts = new Map(), attrs = new Map(), title = document.title, button = null;

  function t(s) {
    if (lang !== 'bn') return s;
    var key = s.replace(/\s+/g, ' ').trim();
    // Prices and counts (৳1,600, 500+, 95%) just get Bangla digits. Phone numbers are left alone.
    var out = BN[key] || (/^[৳\d,+%]+$/.test(key) ? key.replace(/\d/g, function (d) { return '০১২৩৪৫৬৭৮৯'[d]; }) : null);
    return out ? s.match(/^\s*/)[0] + out + s.match(/\s*$/)[0] : s;
  }

  function textNode(node) {
    if (!node.nodeValue.trim() || node.parentNode.closest('script, style, .lang-btn')) return;
    if (!texts.has(node)) texts.set(node, node.nodeValue);
    node.nodeValue = t(texts.get(node));
  }

  function element(el) {
    // Without this, the form would send the Bangla option text to the admin inbox
    if (el.tagName === 'OPTION' && !el.hasAttribute('value')) el.value = el.textContent;
    if (el.classList.contains('lang-btn')) return;
    ATTRS.forEach(function (name) {
      if (!el.hasAttribute(name)) return;
      var saved = attrs.get(el) || {}, now = el.getAttribute(name);
      // keep the English original; refresh it if other code has changed the attribute
      if (!saved[name] || now !== saved[name].shown) saved[name] = { en: now };
      saved[name].shown = t(saved[name].en);
      if (saved[name].shown !== now) el.setAttribute(name, saved[name].shown);
      attrs.set(el, saved);
    });
  }

  function walk(root) {
    if (root.nodeType === 3) return textNode(root);
    if (root.nodeType !== 1) return;
    element(root);
    root.querySelectorAll('*').forEach(element);
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT), n;
    while ((n = w.nextNode())) textNode(n);
  }

  function apply() {
    document.documentElement.lang = lang;
    document.title = t(title);
    walk(document.body);
    if (button) {
      button.textContent = lang === 'bn' ? 'বাং' : 'EN';
      button.setAttribute('aria-label', lang === 'bn' ? 'Switch to English' : 'বাংলায় দেখুন');
    }
  }

  var header = document.querySelector('header .container');
  if (header) {
    button = document.createElement('button');
    button.type = 'button';
    button.className = 'lang-btn';
    button.onclick = function () {
      lang = lang === 'bn' ? 'en' : 'bn';
      try { localStorage.setItem('mh_lang', lang); } catch (e) {}
      apply();
    };
    // sits after the menu, and before the mobile menu button or Logout
    header.insertBefore(button, header.querySelector(':scope > .mobile-menu, :scope > button'));
  }

  window.mhT = t; // for alert() messages
  apply();

  // Translate anything added later (form status, install button)
  new MutationObserver(function (list) {
    list.forEach(function (m) {
      if (m.type === 'attributes') element(m.target);
      else m.addedNodes.forEach(walk);
    });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['aria-label'] });
})();

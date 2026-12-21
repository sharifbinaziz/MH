// =====================================================================
//  ALL TEXT OF THE PUBLIC WEBSITE IS HERE.
//  To change a course, price, phone number, teacher or branch, edit this file only.
// =====================================================================

const bn = "০১২৩৪৫৬৭৮৯";
export const toBn = (s) => String(s).replace(/\d/g, (d) => bn[d]); // 0123 -> ০১২৩
export const telHref = (p) => `tel:${String(p).replace(/[^0-9+]/g, "")}`;

export const site = {
  name: "Mentors Hub",
  tagline: "COME TO LEARN",
  // Optional hero photo: put the file in frontend/public (for example hero.jpg) and write "/hero.jpg" here.
  // Leave "" to keep the black design.
  heroImage: "",
  heroTitleBn: "আপনার উজ্জ্বল ভবিষ্যতের নির্ভরযোগ্য সঙ্গী",
  heroTextBn:
    "আমরা প্রদান করি সেরা শিক্ষা এবং সঠিক নির্দেশনা, যা আপনাকে আপনার লক্ষ্যে পৌঁছাতে সাহায্য করবে। আজই আমাদের সাথে যুক্ত হোন।",
  aboutTextBn:
    "শিক্ষা ও প্রযুক্তির সমন্বয়ে আমরা গড়ছি আগামীর ভবিষ্যৎ। আমাদের লক্ষ্য প্রতিটি ছাত্রছাত্রীর মেধা বিকাশে সহায়তা করা।",
  portalTextBn: "স্টুডেন্ট পোর্টালে উপস্থিতি, ফলাফল, নোটিশ ও পেমেন্টের হিসাব দেখুন — যেকোনো সময়, যেকোনো জায়গা থেকে।",
  area: "বালুচড়া ও অক্সিজেন মোড়, চট্টগ্রাম",
  copyright: "২০২৬ Mentors Hub। সর্বস্বত্ব সংরক্ষিত।",
};

export const nav = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Courses", href: "#courses" },
  { label: "Gallery", href: "#gallery" },
  { label: "Branches", href: "#branches" },
  { label: "Team", href: "#team" },
  { label: "Contact", href: "#contact" },
];

export const features = [
  { title: "অভিজ্ঞ মেন্টর" },
  { title: "নিয়মিত পরীক্ষা" },
  { title: "আধুনিক ক্লাসরুম" },
  { title: "সার্বক্ষণিক গাইডলাইন" },
];

export const courses = [
  { label: "Class 6 – 8", title: "ষষ্ঠ – অষ্টম শ্রেণি", features: ["নিয়মিত কোচিং", "অভিজ্ঞ শিক্ষক দ্বারা পাঠদান", "সকল বিভাগ (বিজ্ঞান / বাণিজ্য / মানবিক)"], price: "৳ ১,৫০০ / মাস" },
  { label: "Class 9 – 10", title: "নবম – দশম শ্রেণি", features: ["বোর্ড ফোকাসড নিয়মিত কোচিং", "মডেল টেস্ট ও রিভিশন", "বিজ্ঞান / বাণিজ্য / মানবিক"], price: "৳ ২,০০০ / মাস" },
  { label: "Special Batch", title: "দশম শ্রেণি স্পেশাল ব্যাচ", features: ["বিশেষ প্রস্তুতি প্রোগ্রাম", "পরীক্ষা ভিত্তিক গাইডলাইন", "অতিরিক্ত কেয়ার ও সাপোর্ট"], price: "৳ ২,৫০০", special: true },
  { label: "HSC · Science", title: "একাদশ – দ্বাদশ (বিজ্ঞান বিভাগ)", features: ["নিয়মিত ক্লাস", "কনসেপ্ট ক্লিয়ারিং", "পরীক্ষা ও মূল্যায়ন"], price: "৳ ৩,০০০ / মাস" },
  { label: "HSC · Commerce / Arts", title: "একাদশ – দ্বাদশ (বাণিজ্য / মানবিক)", features: ["নিয়মিত কোচিং", "সহজ ও গুছানো পড়াশোনা", "বিশেষ গাইডলাইন"], price: "৳ ২,৫০০ / মাস" },
  { label: "Academy", title: "Mentors Art Academy", features: ["চিত্রাঙ্কন ও সৃজনশীল প্রশিক্ষণ", "শিশু ও কিশোরদের জন্য উপযোগী", "সৃজনশীলতা বিকাশ"], price: "৳ ১,৫০০ / মাস" },
  { label: "Academy", title: "Mentors English Academy", features: ["ইংরেজি ভাষা দক্ষতা উন্নয়ন", "গ্রামার ও স্পোকেন প্র্যাকটিস", "বিশেষ ট্রেইনার দ্বারা ক্লাস"], price: "৳ ১,৫০০ / মাস" },
];

// phone: write normal digits (the page shows them in Bengali digits automatically)
export const branches = [
  { label: "Campus 01", title: "ক্যাম্পাস–১", address: "বালুচড়া মোড়,\nক্যান্টনমেন্ট সুপার মার্কেট\n(উত্তর ভবন) ৩য় তলা।", phone: "01886295988" },
  { label: "Campus 02", title: "ক্যাম্পাস–২", address: "অক্সিজেন মোড়,\nবাগদাদ বেকারির বিপরীতে\n(তারেক ভবন) ৩য় তলা।", phone: "01620509752" },
];

// photo: file in frontend/public/images/team (square picture). Remove the photo line to show initials instead.
export const management = [
  { name: "Bandhon Mallik", photo: "/images/team/bandhon.jpg", role: "Director, Oxygen Branch", exp: "15 Years Experience", phone: "01638278284" },
  { name: "Shamsul Huda Md Nahian", photo: "/images/team/nahian.jpg", role: "Director, Baluchora Branch", exp: "5 Years Experience", phone: "01608-930284" },
  { name: "Irfan Bin Younus", photo: "/images/team/irfan.jpg", role: "Director", exp: "7 Years Experience", phone: "01859295988" },
  { name: "Imrul Ahsan", photo: "/images/team/imrul.jpg", role: "Assistant Director", exp: "3 Years Experience", phone: "016767732" },
];

export const teachers = [
  { name: "Rakib", subject: "Physics", exp: "5 Years Experience" },
  { name: "Rakib Hasan", subject: "Higher Math", exp: "7 Years Experience" },
  { name: "Ibrahim", subject: "English", exp: "7 Years Experience" },
  { name: "Shadat Hossain", subject: "IIUC – Pharmacy" },
  { name: "Saimon", subject: "CU – Chemistry" },
  { name: "Saiful", subject: "CU – Bangla" },
  { name: "Arfat", subject: "NU – English" },
  { name: "Salehin", subject: "CU – Physics" },
  { name: "Durjoy", subject: "CU – Biology" },
  { name: "Fahim", subject: "NU – English" },
];

// Photos for the gallery. Put the image files in frontend/public/images and list them here.
// w / h = real width and height of the file in pixels (keeps the page from jumping while photos load).
export const gallery = [
  { src: "/images/student-carnival-2026.jpg", w: 1600, h: 1200, caption: "Student Carnival 2026", alt: "Student Carnival 2026 at Mentors Hub: students sitting together, one playing guitar" },
  { src: "/images/smart-classroom-1.jpg", w: 590, h: 443, caption: "স্মার্ট ক্লাসরুম", alt: "Students studying in a classroom with a smart display board" },
  { src: "/images/memories-wall-1.jpg", w: 1200, h: 1600, caption: "শিক্ষার্থীদের ভালোবাসার বার্তা", alt: "Handwritten thank-you note from a student on the Mentors Hub memories wall" },
  { src: "/images/students-group.jpg", w: 590, h: 443, caption: "আমাদের শিক্ষার্থীরা", alt: "Group photo of Mentors Hub students at a photo frame" },
  { src: "/images/smart-classroom-2.jpg", w: 590, h: 443, caption: "স্মার্ট বোর্ডে পাঠদান", alt: "Class in progress with lessons shown on a smart display board" },
  { src: "/images/memories-wall-2.jpg", w: 1200, h: 1600, caption: "স্মৃতির দেয়াল", alt: "The Mentors Hub memories wall covered with students' sticky notes" },
];

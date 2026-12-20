import { useNavigate } from "react-router-dom";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";

export default function Home() {
  const navigate = useNavigate();

  const courses = [
    {
      title: "ষষ্ঠ – অষ্টম শ্রেণি (Class 6 – 8)",
      features: [
        "নিয়মিত কোচিং",
        "অভিজ্ঞ শিক্ষক দ্বারা পাঠদান",
        "সকল বিভাগ (বিজ্ঞান / বাণিজ্য / মানবিক)",
      ],
      price: "৳ ১,৫০০ / মাস",
    },
    {
      title: "নবম – দশম শ্রেণি (Class 9 – 10)",
      features: [
        "বোর্ড ফোকাসড নিয়মিত কোচিং",
        "মডেল টেস্ট ও রিভিশন",
        "বিজ্ঞান / বাণিজ্য / মানবিক",
      ],
      price: "৳ ২,০০০ / মাস",
    },
    {
      title: "দশম শ্রেণি স্পেশাল ব্যাচ",
      features: [
        "বিশেষ প্রস্তুতি প্রোগ্রাম",
        "পরীক্ষা ভিত্তিক গাইডলাইন",
        "অতিরিক্ত কেয়ার ও সাপোর্ট",
      ],
      price: "৳ ২,৫০০",
      special: true,
    },
    {
      title: "একাদশ – দ্বাদশ (বিজ্ঞান বিভাগ)",
      features: [
        "নিয়মিত ক্লাস",
        "কনসেপ্ট ক্লিয়ারিং",
        "পরীক্ষা ও মূল্যায়ন",
      ],
      price: "৳ ৩,০০০ / মাস",
    },
    {
      title: "একাদশ – দ্বাদশ (বাণিজ্য / মানবিক)",
      features: [
        "নিয়মিত কোচিং",
        "সহজ ও গুছানো পড়াশোনা",
        "বিশেষ গাইডলাইন",
      ],
      price: "৳ ২,৫০০ / মাস",
    },
    {
      title: "Mentors Art Academy",
      features: [
        "চিত্রাঙ্কন ও সৃজনশীল প্রশিক্ষণ",
        "শিশু ও কিশোরদের জন্য উপযোগী",
        "সৃজনশীলতা বিকাশ",
      ],
      price: "৳ ১,৫০০ / মাস",
    },
    {
      title: "Mentors English Academy",
      features: [
        "ইংরেজি ভাষা দক্ষতা উন্নয়ন",
        "গ্রামার ও স্পোকেন প্র্যাকটিস",
        "বিশেষ ট্রেইনার দ্বারা ক্লাস",
      ],
      price: "৳ ১,৫০০ / মাস",
    },
  ];

  const branches = [
    {
      title: "অক্সিজেন মোড় ক্যাম্পাস",
      address: "অক্সিজেন মোড়, চট্টগ্রাম",
      phone: "০১৮৮৬২৯৫৯৮৮",
    },
    {
      title: "বালুচড়া ক্যাম্পাস",
      address: "বালুচড়া, চট্টগ্রাম",
      phone: "০১৬২০৫০৯৭৫২",
    },
  ];

  const management = [
    { name: "Bandhon Mallik", role: "Director, Oxygen Branch", exp: "15 Years Experience", phone: "01638278284" },
    { name: "Shamsul Huda Md Nahian", role: "Director, Baluchora Branch", exp: "5 Years Experience", phone: "01608-930284" },
    { name: "Irfan Bin Younus", role: "Director", exp: "7 Years Experience", phone: "01859295988" },
    { name: "Imrul Ahsan", role: "Director", exp: "Experience", phone: "" },
  ];

  return (
    <div className="min-h-screen bg-black text-white font-sans selection:bg-teal-500 selection:text-white">
      {/* Navigation - sticky, modern, dark */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-black/80 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          <motion.h1
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="text-2xl md:text-3xl font-black tracking-tight"
          >
            MENTORS<span className="text-teal-400">HUB</span>
          </motion.h1>
          <Link
            to="/login"
            className="px-6 py-2.5 bg-teal-500 hover:bg-teal-400 text-black font-bold rounded-full transition-all duration-300 hover:scale-105"
          >
            লগইন করুন
          </Link>
        </div>
      </nav>

      {/* Hero - Full viewport, cinematic like Nadir / Foy's */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        <img
          src="/hero-bg.jpg"
          alt="Mentors Hub Campus"
          className="absolute inset-0 w-full h-full object-cover opacity-40"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-black"></div>
        <div className="relative z-10 text-center px-6 max-w-5xl mx-auto pt-20">
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-teal-400 font-semibold tracking-widest uppercase text-sm md:text-base mb-4"
          >
            UNLEASH YOUR POTENTIAL
          </motion.p>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="text-5xl md:text-7xl lg:text-8xl font-black leading-tight mb-6"
          >
            আপনার উজ্জ্বল<br />ভবিষ্যতের সঙ্গী
          </motion.h1>
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.6 }}
            className="text-lg md:text-2xl text-gray-300 max-w-2xl mx-auto mb-10 leading-relaxed"
          >
            সেরা শিক্ষা, অভিজ্ঞ শিক্ষক এবং সঠিক নির্দেশনা দিয়ে আপনার স্বপ্নকে বাস্তবে পরিণত করুন।
          </motion.p>
          <motion.button
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
            onClick={() => navigate("/login")}
            className="px-10 py-4 bg-teal-500 hover:bg-teal-400 text-black text-lg font-black rounded-full shadow-2xl shadow-teal-500/30 transition-all duration-300 hover:scale-105"
          >
            যাত্রা শুরু করুন →
          </motion.button>
        </div>
      </section>

      {/* Courses Section */}
      <section className="py-24 px-6 bg-zinc-950">
        <div className="max-w-7xl mx-auto">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-black text-center mb-4"
          >
            আমাদের কোর্সসমূহ
          </motion.h2>
          <p className="text-center text-gray-400 mb-16 text-lg">আপনার শ্রেণি অনুযায়ী সঠিক পথ বেছে নিন</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {courses.map((course, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                viewport={{ once: true }}
                className={`relative group bg-zinc-900 border border-white/10 rounded-3xl p-8 hover:border-teal-500/50 transition-all duration-500 hover:shadow-2xl hover:shadow-teal-500/10 ${course.special ? "ring-2 ring-teal-500" : ""}`}
              >
                {course.special && (
                  <span className="absolute -top-3 right-6 bg-teal-500 text-black text-xs font-black px-4 py-1 rounded-full">
                    SPECIAL
                  </span>
                )}
                <div className="w-14 h-14 bg-teal-500/10 rounded-2xl flex items-center justify-center mb-6 text-2xl">
                  📚
                </div>
                <h3 className="text-xl font-bold mb-4 leading-snug">{course.title}</h3>
                <ul className="space-y-2 mb-8 text-gray-400">
                  {course.features.map((f, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-teal-400 mt-1">✓</span>
                      <span>{f}</span>
                    </li>
                  ))}
                </ul>
                <p className="text-2xl font-black text-teal-400">{course.price}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Branches */}
      <section className="py-24 px-6 bg-black">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-black text-center mb-16">আমাদের ক্যাম্পাস</h2>
          <div className="grid md:grid-cols-2 gap-10">
            {branches.map((branch, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                className="bg-zinc-900/50 border border-white/10 rounded-3xl p-10 hover:border-teal-500/40 transition"
              >
                <div className="text-5xl mb-6">📍</div>
                <h3 className="text-2xl font-bold mb-3">{branch.title}</h3>
                <p className="text-gray-400 text-lg mb-4">{branch.address}</p>
                <p className="text-teal-400 font-bold text-xl">📞 {branch.phone}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Team */}
      <section className="py-24 px-6 bg-zinc-950">
        <div className="max-w-7xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-black mb-4">আমাদের টিম</h2>
          <p className="text-gray-400 mb-16 text-lg">অভিজ্ঞ নেতৃত্ব ও দক্ষ শিক্ষকবৃন্দ</p>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {management.map((person, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, scale: 0.95 }}
                whileInView={{ opacity: 1, scale: 1 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="bg-black border border-white/10 rounded-3xl p-8 hover:border-teal-500/50 transition"
              >
                <div className="w-20 h-20 mx-auto bg-teal-500/20 rounded-full mb-6 flex items-center justify-center text-3xl">
                  👤
                </div>
                <h3 className="font-bold text-lg">{person.name}</h3>
                <p className="text-teal-400 text-sm mt-1">{person.role}</p>
                <p className="text-gray-500 text-sm mt-2">{person.exp}</p>
                {person.phone && <p className="text-gray-400 text-sm mt-1">{person.phone}</p>}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black border-t border-white/10 py-16 px-6">
        <div className="max-w-7xl mx-auto grid md:grid-cols-3 gap-12">
          <div>
            <h3 className="text-2xl font-black mb-4">MENTORS<span className="text-teal-400">HUB</span></h3>
            <p className="text-gray-400 leading-relaxed">
              শিক্ষা ও প্রযুক্তির সমন্বয়ে আমরা গড়ছি আগামীর ভবিষ্যৎ। প্রতিটি ছাত্রছাত্রীর মেধা বিকাশে সহায়তা করাই আমাদের লক্ষ্য।
            </p>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-4">দ্রুত লিংক</h4>
            <ul className="space-y-2 text-gray-400">
              <li><Link to="/login" className="hover:text-teal-400 transition">লগইন</Link></li>
              <li><a href="#" className="hover:text-teal-400 transition">ভর্তি তথ্য</a></li>
              <li><a href="#" className="hover:text-teal-400 transition">নোটিশ বোর্ড</a></li>
            </ul>
          </div>
          <div>
            <h4 className="font-bold text-lg mb-4">যোগাযোগ</h4>
            <p className="text-gray-300">ক্যাম্পাস-১: ০১৮৮৬২৯৫৯৮৮</p>
            <p className="text-gray-300">ক্যাম্পাস-২: ০১৬২০৫০৯৭৫২</p>
            <p className="text-gray-500 mt-4">বালুচড়া ও অক্সিজেন মোড়, চট্টগ্রাম</p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-white/10 mt-12 pt-8 text-center text-gray-500 text-sm">
          © ২০২৬ Mentors Hub। সর্বস্বত্ব সংরক্ষিত।
        </div>
      </footer>
    </div>
  );
}

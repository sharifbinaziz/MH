import { site, features, courses, gallery, branches, management, teachers, telHref, toBn } from "/content.js";
const $ = (id) => document.getElementById(id);
const fill = (id, list, fn) => $(id) && ($(id).innerHTML = list.map(fn).join(""));
const set = (id, text) => $(id) && ($(id).textContent = text);
const phone = branches[0].phone;
["help", "popCall"].forEach((id) => $(id) && Object.assign($(id), { href: telHref(phone), textContent: "📞 " + toBn(phone) }));
set("title", site.heroTitleBn);
set("intro", site.heroTextBn);
set("aboutText", site.aboutTextBn);
set("about", site.aboutTextBn);
fill("stats", [[courses.length, "টি কোর্স"], [management.length + teachers.length, "জন শিক্ষক"], [branches.length, "টি ক্যাম্পাস"]], ([n, t]) => `<li><b>${toBn(n)}</b>${t}</li>`);
const photos = ["smart-classroom-1", "smart-classroom-2", "students-group", "student-carnival-2026"];
const show = (pattern) => fill("courseList", courses.filter((c) => new RegExp(pattern).test(c.label)), (c, i) => `<article class="card"><img src="/images/${photos[i % 4]}.jpg" alt="" loading="lazy"><div><h3>${c.title}</h3><ul class="ticks">${c.features.slice(0, 2).map((f) => `<li>${f}</li>`).join("")}</ul><b>${c.price}</b><details><summary>বিস্তারিত তথ্য</summary><ul>${c.features.map((f) => `<li>${f}</li>`).join("")}</ul><a class="btn" href="${telHref(phone)}">ভর্তির জন্য কল</a></details></div></article>`);
show(".");
if ($("tabs")) $("tabs").onclick = (e) => {
  if (!e.target.dataset.f) return;
  $("tabs").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === e.target));
  show(e.target.dataset.f);
};
fill("facts", features, (f) => `<li>${f.title}</li>`);
fill("people", [...management, ...teachers], (p) => `<article class="person">${p.photo ? `<img src="${p.photo}" alt="">` : `<i>${p.name[0]}</i>`}<h3>${p.name}</h3><p>${p.role || p.subject}</p><small>${p.exp || ""}</small></article>`);
fill("shots", gallery, (g) => `<img src="${g.src}" alt="${g.alt}" loading="lazy">`);
fill("campusList", branches, (b) => `<p class="addr"><b>${b.title}</b>
${b.address}
<a href="${telHref(b.phone)}">${toBn(b.phone)}</a></p>`);
fill("popular", courses.slice(0, 5), (c) => `<a href="#courses">${c.title}</a>`);
fill("branchCards", branches, (b) => `<article class="card"><div><h3>${b.title}</h3><p class="addr">${b.address}</p><a href="${telHref(b.phone)}"><b>${toBn(b.phone)}</b></a><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Mentors Hub " + b.address)}">ম্যাপে দেখুন</a></div></article>`);
const cats = [["৬ষ্ঠ – ১০ম শ্রেণি", "smart-classroom-1", "নিয়মিত কোচিং ও বিশেষ ব্যাচ"], ["HSC", "smart-classroom-2", "বিজ্ঞান, বাণিজ্য ও মানবিক"], ["Art Academy", "students-group", "চিত্রাঙ্কন ও সৃজনশীল প্রশিক্ষণ"], ["English Academy", "student-carnival-2026", "গ্রামার ও স্পোকেন প্র্যাকটিস"]];
fill("cats", cats, ([t], i) => `<button data-i="${i}">${t}</button>`);
const pick = (i) => {
  $("catImg").src = `/images/${cats[i][1]}.jpg`;
  $("catImg").alt = cats[i][0];
  $("catText").textContent = cats[i][2];
  [...$("cats").children].forEach((b, k) => b.classList.toggle("on", k === i));
};
if ($("cats")) pick(0);
if ($("cats")) $("cats").onclick = (e) => e.target.dataset.i && pick(Number(e.target.dataset.i));
set("foot", "© " + site.copyright);
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let n = 0;
  const banners = ["student-carnival-2026", "students-group", "smart-classroom-1"];
  if ($("slide")) setInterval(() => { n = (n + 1) % banners.length; $("slide").src = `/images/${banners[n]}.jpg`; }, 4000);
}

// ---- Add your own events and real student reviews here ----
const events = [{ title: "Student Carnival 2026", image: "/images/student-carnival-2026.jpg", text: "Learn · Grow · Excel" }];
const reviews = []; // { name: "নাম", course: "কোর্স", text: "মতামত" }  (the section shows once you add one)
fill("eventList", events, (e) => `<article class="card"><img src="${e.image}" alt="" loading="lazy"><div><h3>${e.title}</h3><p>${e.text}</p></div></article>`);
fill("reviewList", reviews, (r) => `<blockquote class="card"><div><p>${r.text}</p><b>${r.name}</b><small>${r.course}</small></div></blockquote>`);
if ($("reviews")) $("reviews").hidden = !reviews.length;

const search = () => {
  const q = $("search").value.trim().toLowerCase();
  document.querySelectorAll("#courseList .card").forEach((c) => (c.hidden = !c.textContent.toLowerCase().includes(q)));
};
$("search").oninput = search;
$("search").onkeydown = (e) => e.key === "Enter" && !$("courseList") && (location.href = "/courses?q=" + encodeURIComponent($("search").value));
$("search").value = new URLSearchParams(location.search).get("q") || "";
search();

if ($("popup")) {
  let seen = false;
  try { seen = sessionStorage.getItem("popup"); sessionStorage.setItem("popup", "1"); } catch {}
  if (!seen) $("popup").showModal();
}

// ---- Login (student, teacher, admin) ----
if ($("login")) {
  let role = "student";
  $("roles").onclick = (e) => {
    if (!e.target.dataset.r) return;
    role = e.target.dataset.r;
    $("roles").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === e.target));
    set("idLabel", { student: "Student ID", teacher: "Teacher ID", admin: "Admin username" }[role]);
    set("msg", "");
  };
  $("login").onsubmit = async (e) => {
    e.preventDefault();
    const id = e.target.elements.id.value.trim();
    const password = e.target.elements.password.value;
    const key = { student: "studentId", teacher: "teacherId", admin: "username" }[role];
    set("msg", "অপেক্ষা করুন...");
    try {
      const res = await fetch(`/api/${role === "admin" ? "admin" : role + "s"}/login`, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ [key]: id, password }) });
      const data = await res.json();
      if (!res.ok) return set("msg", data.message);
      localStorage.clear();
      localStorage.setItem("accessToken", data.accessToken);
      localStorage.setItem("refreshToken", data.refreshToken);
      localStorage.setItem("role", data.role);
      if (role !== "admin") localStorage.setItem("userIdentifier", id.toUpperCase());
      if (data.name) localStorage.setItem("userName", data.name);
      if (data.institution) localStorage.setItem("userInstitution", data.institution);
      location.href = `/${role}/dashboard`;
    } catch {
      set("msg", "সংযোগ হয়নি। আবার চেষ্টা করুন।");
    }
  };
}

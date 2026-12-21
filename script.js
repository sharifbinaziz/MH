import { site, features, courses, gallery, branches, management, teachers, telHref, toBn } from "/content.js";
const $ = (id) => document.getElementById(id);
const fill = (id, list, fn) => ($(id).innerHTML = list.map(fn).join(""));
const phone = branches[0].phone;
$("area").textContent = site.area;
$("help").innerHTML = `হেল্পলাইন: <a href="${telHref(phone)}">${toBn(phone)}</a>`;
$("title").textContent = site.heroTitleBn;
$("intro").textContent = site.heroTextBn;
$("aboutText").textContent = site.aboutTextBn;
fill("stats", [[courses.length, "টি কোর্স"], [management.length + teachers.length, "জন শিক্ষক"], [branches.length, "টি ক্যাম্পাস"]], ([n, t]) => `<li><b>${toBn(n)}</b>${t}</li>`);
const photos = ["smart-classroom-1", "smart-classroom-2", "students-group", "student-carnival-2026"];
const show = (pattern) => fill("courseList", courses.filter((c) => new RegExp(pattern).test(c.label)), (c, i) => `<article class="card"><img src="/images/${photos[i % 4]}.jpg" alt="" loading="lazy"><div><h3>${c.title}</h3><ul class="ticks">${c.features.slice(0, 2).map((f) => `<li>${f}</li>`).join("")}</ul><b>${c.price}</b><details><summary>বিস্তারিত তথ্য</summary><ul>${c.features.map((f) => `<li>${f}</li>`).join("")}</ul><a class="btn" href="${telHref(phone)}">ভর্তির জন্য কল</a></details></div></article>`);
show(".");
$("tabs").onclick = (e) => {
  if (!e.target.dataset.f) return;
  $("tabs").querySelectorAll("button").forEach((b) => b.classList.toggle("on", b === e.target));
  show(e.target.dataset.f);
};
fill("facts", features, (f) => `<li>${f.title}</li>`);
fill("people", [...management, ...teachers], (p) => `<article class="person">${p.photo ? `<img src="${p.photo}" alt="">` : `<i>${p.name[0]}</i>`}<h3>${p.name}</h3><p>${p.role || p.subject}</p><small>${p.exp || ""}</small></article>`);
fill("shots", gallery, (g) => `<img src="${g.src}" alt="${g.alt}" loading="lazy">`);
fill("campusList", branches, (b) => `<div><h3>${b.title}</h3>${b.address}\n<a href="${telHref(b.phone)}">${toBn(b.phone)}</a></div>`);
fill("branchCards", branches, (b) => `<article class="card"><div><h3>${b.title}</h3><p class="addr">${b.address}</p><a href="${telHref(b.phone)}"><b>${toBn(b.phone)}</b></a><a class="btn" target="_blank" rel="noopener" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent("Mentors Hub " + b.address)}">ম্যাপে দেখুন</a></div></article>`);
const cats = [["৬ষ্ঠ – ১০ম শ্রেণি", "smart-classroom-1", "নিয়মিত কোচিং ও বিশেষ ব্যাচ"], ["HSC", "smart-classroom-2", "বিজ্ঞান, বাণিজ্য ও মানবিক"], ["Art Academy", "students-group", "চিত্রাঙ্কন ও সৃজনশীল প্রশিক্ষণ"], ["English Academy", "student-carnival-2026", "গ্রামার ও স্পোকেন প্র্যাকটিস"]];
fill("cats", cats, ([t], i) => `<button data-i="${i}">${t}</button>`);
const pick = (i) => {
  $("catImg").src = `/images/${cats[i][1]}.jpg`;
  $("catImg").alt = cats[i][0];
  $("catText").textContent = cats[i][2];
  [...$("cats").children].forEach((b, k) => b.classList.toggle("on", k === i));
};
pick(0);
$("cats").onclick = (e) => e.target.dataset.i && pick(Number(e.target.dataset.i));
$("foot").textContent = "© " + site.copyright;
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  let n = 0;
  const banners = ["student-carnival-2026", "students-group", "smart-classroom-1"];
  setInterval(() => { n = (n + 1) % banners.length; $("slide").src = `/images/${banners[n]}.jpg`; }, 4000);
}

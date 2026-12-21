import { site, features, courses, gallery, branches, management, teachers, telHref, toBn } from "/content.js";
const $ = (id) => document.getElementById(id);
const fill = (id, list, fn) => ($(id).innerHTML = list.map(fn).join(""));
$("title").textContent = site.heroTitleBn;
$("aboutText").textContent = site.aboutTextBn;
fill("facts", features, (f) => `<li>${f.title}</li>`);
fill("course", courses, (c) => `<option>${c.title}</option>`);
fill("campus", branches, (b) => `<option value="${b.phone}">${b.title}</option>`);
const setCall = () => ($("call").href = telHref($("campus").value));
$("campus").onchange = setCall; setCall();
const photos = ["smart-classroom-1", "smart-classroom-2", "students-group", "student-carnival-2026"];
fill("courseList", courses, (c, i) => `<article class="tile" style="background-image:linear-gradient(#0000 20%,#000d),url(/images/${photos[i % 4]}.jpg)"><h3>${c.title}</h3><p>${c.features.join("<br>")}</p><b>${c.price}</b></article>`);
fill("shots", gallery, (g) => `<figure><img src="${g.src}" alt="${g.alt}" loading="lazy"><figcaption>${g.caption}</figcaption></figure>`);
fill("people", [...management, ...teachers], (p) => `<ul><li>${p.photo ? `<img src="${p.photo}" alt="">` : `<i>${p.name[0]}</i>`}<h3>${p.name}</h3><p>${[p.role || p.subject, p.exp].filter(Boolean).join("\n")}</p></li></ul>`);
fill("campusList", branches, (b) => `<div><h3>${b.title}</h3>${b.address}\n<a href="${telHref(b.phone)}">${toBn(b.phone)}</a></div>`);
$("foot").textContent = "© " + site.copyright;
addEventListener("scroll", () => $("top").classList.toggle("solid", scrollY > 60));
if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const slides = document.querySelectorAll(".slide");
  let n = 0;
  setInterval(() => { slides[n].classList.remove("on"); n = (n + 1) % slides.length; slides[n].classList.add("on"); }, 5000);
}

# Mentors Hub Website

Modern coaching website for Mentors Hub – Come to Learn.

## Features
- Responsive design inspired by modern educational platforms
- Homepage with hero, courses, team, memories, testimonials
- Dedicated pages: Courses, About, Gallery, Contact
- 3-role Login system (Student, Teacher, Admin) with mock dashboards
- Uses provided real photos of classrooms, mentors, students, and events
- Family-friendly, educational content

## Tech Stack
- HTML5, CSS3, JavaScript
- PHP contact handler (for traditional hosting)
- Python example script
- Ready for Cloudflare Pages / Workers

## Deployment on Cloudflare
1. Upload the entire `mentors-hub-website` folder to Cloudflare Pages
2. Or use Wrangler: `npx wrangler pages deploy . --project-name=mentors-hub`
3. For backend logic, extend with Cloudflare Workers (JS)

## Login & Accounts
- **Admin**: password is a Cloudflare secret (`ADMIN_PASSWORD`).
- **Students / Teachers**: created by the admin in Admin Dashboard → "Add a Student or Teacher". Passwords are stored hashed in Cloudflare KV.

## Required Cloudflare setup
In Workers & Pages → mentors-hub → Settings → Variables and Secrets, add (type **Secret**):
- `ADMIN_PASSWORD` – admin password
- `SESSION_SECRET` – long random string (e.g. 40+ random characters)
- `ADMIN_EMAIL` – optional; restricts admin login to this email

## Images
All images from the Mentors Hub campus are included in the `/images` folder.

## Website messages
The Contact page form sends messages to the Admin Dashboard > Messages (stored in the USERS KV namespace).

## Push notifications
Secrets needed: VAPID_PUBLIC_KEY, VAPID_PRIVATE_KEY, VAPID_SUBJECT (e.g. mailto:you@example.com). Then open Admin > Notifications on each device and turn it on.

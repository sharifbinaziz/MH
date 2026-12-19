# MentorsHub (local)

Folder layout:
  dist/      built website (like your other projects)
  backend/   server + database code
  frontend/  React source (only needed if you want to edit the design)

Run:  double-click `Start MentorsHub.bat`  (Mac/Linux: ./start.sh)
Open: http://localhost:5000  (or double-click dist/index.html while the backend is running)

Admin login: http://localhost:5000/#/login/admin
  mentorsHub@gmail.com / test@123mh

Edited the frontend? Rebuild dist with:  npm run setup  then  npm run build
Own database? Put your connection string in backend/.env as MONGO_URI.
First start downloads the embedded database once (needs internet).

Note: dist/index.html also opens straight from the folder (double-click), but the
backend (Start MentorsHub.bat) must be running or login/data will not work.
Page addresses use #, e.g. http://localhost:5000/#/login/admin

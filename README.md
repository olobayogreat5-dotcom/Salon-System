# 💇 Salon Product Management System (Python Arranger)

A local salon stock management system that runs entirely on your Windows computer — no internet required, no monthly fees. Just double-click and it opens in your browser.

---

## 📋 Overview

Python Arranger is a lightweight, offline-first product management tool built specifically for hair salons. It allows staff to organise, search, and manage salon products through a clean browser interface, with optional Google Drive sync for multi-computer use.

---

## ✨ Features

- Organise products into folders (e.g. Hair, Nails, Skin)
- Add product name, price, description, and image
- Add custom fields like Size, Stock, or Colour
- Instant search across products and folders
- Password-protected login
- Automatic backups before every change (last 10 kept)
- Google Drive sync for use across multiple computers
- Runs entirely on localhost — no external access possible

---

## 🛠️ Built With

- **Python** — backend server (no extra packages needed)
- **HTML, CSS, JavaScript** — vanilla frontend
- **JSON** — data storage (`data/products.json`)
- **Google Drive** — optional multi-computer sync

---

## 🚀 How to Run

**Requirements:**
- Windows PC
- Python installed from [python.org](https://python.org/downloads)  
  *(tick "Add python.exe to PATH" during install)*

**Steps:**
1. Copy the Python Arranger folder to:
   ```
   C:\Salon Apps\Python Arranger
   ```
2. Double-click `launch-python-arranger.vbs`
3. Your browser will open at:
   ```
   http://localhost:3001
   ```
4. Default password: `salon123`  
   To change it, run: `change-password.bat`

---

## 🔁 Google Drive Sync (Multi-Computer Setup)

1. Install Google Drive on each computer
2. Sign in with the same Google account on all computers
3. Double-click `set-google-drive-data-location.bat`
4. Enter the shared path, e.g.:
   ```
   G:\My Drive\Python Arranger Data\products.json
   ```
5. Use the exact same path on every computer

> ⚠️ Do not edit on two computers at the same time.

---

## 🖥️ Desktop Shortcut (Optional)

1. Right-click Desktop → New → Shortcut
2. Set target to:
   ```
   C:\Salon Apps\Python Arranger\launch-python-arranger.vbs
   ```
3. Name it: `Python Arranger`
4. Optional icon: `salon-icon.ico` (included in folder)

**To launch automatically on boot:**
- Press `Win+R`, type `shell:startup`, press Enter
- Create a shortcut there with the same target

---

## 📁 Data & Backups

| Path                  | Description                        |
|-----------------------|------------------------------------|
| `data/products.json`  | Main data file                     |
| `data/backups/`       | Automatic backups (last 10 kept)   |
| `auth.json`           | Hashed password file (not plain text) |

---

## 🔒 Security

- Password is stored as a hash — never in plain text
- The app only runs on `localhost` — no one outside your computer can access it

---

## 👨‍💻 Author

**Adielgreat Olobayo**  
BSc Software Engineering for Business — UWE Bristol  
[LinkedIn](https://www.linkedin.com/in/adielgreat-olobayo-913219359) | [GitHub](https://github.com/olobayogreat5-dotcom)

PYTHON ARRANGER SECURE TRANSFER PACKAGE

This folder contains the salon product system with:
- A Python backend
- Password login
- Google Drive data-location support
- Backups before each save

WHAT TO COPY
Copy the whole "Python Arranger" folder to the other computer.

Recommended place on the other computer:
C:\Salon Apps\Python Arranger

WHAT THE OTHER COMPUTER NEEDS
Install Python from:
https://www.python.org/downloads/

During installation, tick:
Add python.exe to PATH

HOW TO RUN IT
Option 1:
Double-click:
Python Arranger\launch-python-arranger.vbs

Option 2:
Open PowerShell and run:
cd "C:\Salon Apps\Python Arranger"
python server.py

Then open:
http://localhost:3001

LOGIN
Default password:
salon123

Change it before real use by double-clicking:
Python Arranger\change-password.bat

GOOGLE DRIVE SYNC
Install Google Drive for desktop on each computer.
Then double-click:
Python Arranger\set-google-drive-data-location.bat

Paste the full Google Drive path for products.json.
Example:
G:\My Drive\Python Arranger Data\products.json

WHERE DATA IS SAVED
The app reads the save location from:
Python Arranger\data-location.txt

If that file says:
data\products.json

then products save locally inside:
Python Arranger\data\products.json

PRECAUTIONS
- Do not edit products on two computers at exactly the same time.
- Let Google Drive finish syncing before opening the app on another computer.
- Backups are kept in a "backups" folder beside products.json.
- Keep a separate backup of products.json for important business data.

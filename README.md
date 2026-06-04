# Python Arranger

A local salon product arranger that uses a Python backend.

## What it does

- Create folders for product types, such as hair products or nail products
- Add products inside the active folder
- Edit product name, price, description, and picture
- Add or remove custom detail fields for each product
- Search folders and products
- Save everything to a local file, or to a Google Drive synced `products.json` file

## Install It

1. Install Python from https://www.python.org/downloads/ if it is not already installed.
2. Open PowerShell.
3. Go to this folder:

```powershell
cd "C:\Coding_stuff\Python Arranger"
```

4. Start the app:

```powershell
python server.py
```

5. Open this address in your browser:

```text
http://localhost:3001
```

## Quick Start On Windows

Double-click `start-python-arranger.bat`, then open `http://localhost:3001`.

Default password:

```text
salon123
```

Change it before using the app for real:

```text
change-password.bat
```

The password is stored as a salted hash in:

```text
auth.json
```

## Use Google Drive Across Multiple Computers

Install Google Drive for desktop on each computer, then choose one shared file for the product data.

Example Google Drive data path:

```text
G:\My Drive\Python Arranger Data\products.json
```

On each computer:

1. Make sure Google Drive for desktop is installed and signed in.
2. Double-click:

```text
set-google-drive-data-location.bat
```

3. Paste the full Google Drive path for `products.json`.
4. Start the app with:

```text
launch-python-arranger.vbs
```

The app reads the data path from:

```text
data-location.txt
```

If `data-location.txt` points to a Google Drive path, your product list will sync through Google Drive and can be used on another computer with the same setup.

Important: avoid editing products on two computers at exactly the same time. Let Google Drive finish syncing before opening the app on another computer.

The app also creates backup copies before each save. Backups are kept beside `products.json` in a `backups` folder.

Security notes:

- The app only listens on `localhost`, so it is meant for the person using that computer.
- Product data is protected by the local app password.
- Google Drive syncing is controlled by the Google account signed in on that computer.
- Do not share the app folder with `auth.json` unless you are comfortable sharing that app password setup.

## Desktop Shortcut

There is also a click-to-run launcher:

```text
C:\Coding_stuff\Python Arranger\launch-python-arranger.vbs
```

The Desktop shortcut points to that launcher:

```text
C:\Users\User\OneDrive\Desktop\Python Arranger.lnk
```

When you double-click it, it starts the Python backend in the background and opens:

```text
http://localhost:3001
```

To recreate the shortcut manually, make a shortcut on the Desktop and set its target to:

```text
C:\Coding_stuff\Python Arranger\launch-python-arranger.vbs
```

## Where Your Data Is Stored

Your product data is stored in:

```text
C:\Coding_stuff\Python Arranger\data\products.json
```

Unless you change `data-location.txt` to point to Google Drive.

Keep a backup of that file if you want to protect your product list.

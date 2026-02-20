# Cheque Printing - Project 10

A professional and user-friendly web application for printing cheques with customizable layouts and bank templates. Built by Bhor.

## Features
- **Multiple Bank Templates**: Pre-configured layouts for major banks (PDCC, Lala, Sharad, Rajgurunagar, etc.).
- **Dynamic Design Mode**: Reposition fields (Payee, Date, Amount) using drag-and-drop or arrow keys.
- **Persistent Settings**: Your layouts, dimensions, and entry history are saved locally in your browser.
- **Reporting**: Filter entries by date range or bank and export them to CSV.
- **Backup & Restore**: Easily export your data to a JSON file and restore it later.

## How to Use
1.  **Select Bank**: Choose your bank from the dropdown to load its specific layout.
2.  **Enter Details**: Fill in the Payee, Amount, Date, and Cheque Number.
3.  **Preview**: Check the "Cheque Preview" tab to see how it will look.
4.  **Print**: Click "Print Cheque" to send it to your printer.
5.  **Design Mode**: Enable "Design Mode" in the Layout tab to customize where fields appear.
6.  **Reports**: View and filter your history in the "Saved Reports" tab.

## GitHub Pages Deployment
1.  **Upload to GitHub**: Create a repository and upload all files (`index.html`, `style.css`, `script.js`, `README.md`).
2.  **Enable Pages**: Go to **Settings > Pages**. Under "Build and deployment", set the source to "Deploy from a branch" and select `main` (or your branch).
3.  **Access Site**: Your site will be live at `https://yourusername.github.io/your-repo-name/`.

## ⚠️ Migrating Local Settings to GitHub
When you move from your local PC to a GitHub URL, your `localStorage` (saved dimensions and measurements) will **not** move automatically because browsers keep data separate for each website address.

**To move your settings to the GitHub site:**
1.  On your **local PC**, go to the **Backup** tab and click **📤 Export Backup (JSON)**.
2.  Open your **GitHub site** URL in your browser.
3.  Go to the **Backup** tab, select the JSON file you just downloaded, and click **📥 Restore from File**.
4.  The page will reload, and all your PDCC/Lala/etc. measurements will now be on the live site!

## Technologies Used
- HTML5 / CSS3 (Vanilla)
- JavaScript (ES6+)
- LocalStorage for persistence

## Installation & Local Use
No installation required! Just open `index.html` in any modern web browser (Google Chrome recommended).

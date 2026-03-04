# Equation to Word Copy Extension

**Equation to Word Copy** is a Chrome extension that allows you to copy mathematical equations from any website (supporting MathML, KaTeX, and MathJax) and paste them directly into Microsoft Word as native, editable Word equations.

## ✨ Features

- **One-Click Copy:** Right-click any equation and select "Copy as Word Equation".
- **Keyboard Shortcut:** Use `Alt + Q` to quickly copy the equation under your cursor.
- **Word Optimized:** Automatically cleans and transforms MathML for the best compatibility with Microsoft Word's native equation editor (using `<mfenced>` for better stretching braces).
- **Broad Support:** Works with Wikipedia, Khan Academy, arXiv, and most scientific websites using KaTeX or MathJax.
- **Visual Feedback:** Shows a small notification on the page when an equation is successfully copied.

## 🚀 Installation

Since this extension is in development, you can install it manually in "Developer Mode":

1.  **Download the Extension:**
    *   Click the **Code** button at the top of this repository and select **Download ZIP**.
    *   Extract the ZIP file to a folder on your computer.
2.  **Open Chrome Extensions:**
    *   Open Google Chrome and navigate to `chrome://extensions/`.
3.  **Enable Developer Mode:**
    *   In the top-right corner, toggle the **Developer mode** switch to **ON**.
4.  **Load the Extension:**
    *   Click the **Load unpacked** button in the top-left.
    *   Select the folder where you extracted the extension (the folder containing `manifest.json`).

## 🛠 How to Use

1.  Go to any website containing mathematical equations (e.g., [Wikipedia](https://en.wikipedia.org/wiki/Quadratic_formula)).
2.  **Option A (Context Menu):** Right-click on an equation and select **"Copy as Word Equation"**.
3.  **Option B (Shortcut):** Hover your mouse over an equation and press `Alt + Q`.
4.  Open **Microsoft Word**.
5.  **Paste (`Ctrl + V`)** directly into your document. Word will automatically recognize the MathML and convert it into its native equation format.

## 📄 Troubleshooting

*   **No Equation Found:** If the notification says "No equation found", the website might be using images instead of MathML/KaTeX/MathJax.
*   **Permissions:** Ensure the extension has access to "All Sites" if you want it to work everywhere.
*   **Refreshing:** If you just installed the extension, you may need to refresh any open tabs before it starts working on those pages.

## 🛡️ Privacy & Logs

The extension maintains a local log of copied equations in your browser's `IndexedDB` for debugging purposes. No data is sent to any external server.

---

*Made for researchers, students, and educators who need to move math from the web to Word efficiently.*

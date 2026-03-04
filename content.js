let lastElement = null;

// IndexedDB configuration
const DB_NAME = "EquationLogsDB";
const STORE_NAME = "logs";
const DB_VERSION = 1;

document.addEventListener("contextmenu", (e) => {
  lastElement = e.target;
}, true);

document.addEventListener("mousemove", (e) => {
  lastElement = e.target;
}, true);

function initDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id", autoIncrement: true });
      }
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => reject(e.target.error);
  });
}

async function logToDB(originalHtml, formattedMathML, url, status) {
  try {
    const db = await initDB();
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    store.add({
      timestamp: new Date().toISOString(),
      url: url,
      status: status,
      originalHtml: originalHtml,
      formattedMathML: formattedMathML || "N/A"
    });
  } catch (err) {
    console.error("Failed to log to IndexedDB:", err);
  }
}

chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === "ping") {
    sendResponse({ status: "ok" });
    return;
  }

  if (request.action === "copy_equation" && lastElement) {
    const equationData = findEquationAggressively(lastElement);

    if (equationData) {
      let { mathML, originalContainerHtml } = equationData;
      let cleanedMathML = cleanMathMLForWord(mathML);
      logToDB(originalContainerHtml, cleanedMathML, window.location.href, "success");
      copyToClipboard(cleanedMathML);
    } else {
      logToDB(lastElement.outerHTML, null, window.location.href, "failed");
      showNotification("No equation found.", true);
    }
  }
});

/**
 * Advanced MathML cleaning specifically for Microsoft Word.
 * Word prefers <mfenced> over <mo> for stretching braces.
 */
function cleanMathMLForWord(mathMLString) {
  const parser = new DOMParser();
  const doc = parser.parseFromString(mathMLString, "application/xml");
  const math = doc.querySelector("math");

  if (!math) return mathMLString;

  // 1. Remove Semantics/Annotation
  const semantics = math.querySelector("semantics");
  if (semantics) {
    const actualContent = semantics.querySelector("mrow") || semantics.querySelector("mtable") || semantics.firstElementChild;
    if (actualContent) {
      while (math.firstChild) math.removeChild(math.firstChild);
      math.appendChild(actualContent);
    }
  }

  // 2. Transform { Table } into <mfenced open="{" close="">
  // This is the "Magic Fix" for Word cases/systems
  const mrows = math.querySelectorAll("mrow");
  mrows.forEach(row => {
    const firstChild = row.firstElementChild;
    const lastChild = row.lastElementChild;
    
    if (firstChild && firstChild.tagName === "mo" && firstChild.textContent.trim() === "{") {
      const mfenced = doc.createElementNS("http://www.w3.org/1998/Math/MathML", "mfenced");
      mfenced.setAttribute("open", "{");
      mfenced.setAttribute("close", "");
      
      // Move everything except the opening brace into mfenced
      let next = firstChild.nextElementSibling;
      while (next) {
        let current = next;
        next = next.nextElementSibling;
        mfenced.appendChild(current);
      }
      
      // Replace the row's children
      while (row.firstChild) row.removeChild(row.firstChild);
      row.appendChild(mfenced);
    }
  });

  // 3. Final touch for any remaining <mo> fences
  const operators = math.querySelectorAll("mo");
  operators.forEach(op => {
    const text = op.textContent.trim();
    if (['{', '}', '(', ')', '[', ']', '|'].includes(text)) {
      op.setAttribute("stretchy", "true");
      op.setAttribute("fence", "true");
      op.setAttribute("symmetric", "false");
    }
  });

  // 4. Clean up styling
  const allElements = math.querySelectorAll("*");
  allElements.forEach(el => {
    el.removeAttribute("class");
    el.removeAttribute("style");
    el.removeAttribute("aria-hidden");
  });

  return new XMLSerializer().serializeToString(math);
}

function findEquationAggressively(el) {
  const targets = [
    el, 
    el.closest('math'),
    el.closest('.katex'),
    el.closest('.MathJax'),
    el.closest('.mjx-container'),
    el.closest('.mwe-math-element'),
    el.closest('.math-inline'),
    el.closest('.math-display')
  ].filter(Boolean);

  for (const target of targets) {
    const found = extractMathML(target);
    if (found) return { mathML: found, originalContainerHtml: target.outerHTML };
  }

  const parent = el.parentElement;
  if (parent) {
    const mathInParent = parent.querySelector('math, .katex math, .mjx-container math');
    if (mathInParent) return { mathML: mathInParent.outerHTML, originalContainerHtml: parent.outerHTML };
  }

  return null;
}

function extractMathML(el) {
  if (el.tagName.toLowerCase() === 'math') return el.outerHTML;
  const internalMath = el.querySelector('math');
  if (internalMath) return internalMath.outerHTML;
  const scriptMath = el.querySelector('script[type="math/mml"]');
  if (scriptMath) return scriptMath.innerHTML;
  return null;
}

function copyToClipboard(text) {
  navigator.clipboard.writeText(text).then(() => {
    showNotification("Copied! (Word Optimized)");
  }).catch(err => {
    showNotification("Failed to copy.", true);
  });
}

function showNotification(message, isError = false) {
  const div = document.createElement('div');
  div.style.position = 'fixed';
  div.style.bottom = '20px';
  div.style.right = '20px';
  div.style.backgroundColor = isError ? '#f44336' : '#2196F3';
  div.style.color = 'white';
  div.style.padding = '10px 20px';
  div.style.borderRadius = '8px';
  div.style.zIndex = '100000';
  div.style.fontWeight = 'bold';
  div.style.boxShadow = '0 4px 12px rgba(0,0,0,0.15)';
  div.style.transition = 'all 0.3s ease';
  div.textContent = message;
  document.body.appendChild(div);
  
  setTimeout(() => {
    div.style.opacity = '0';
    setTimeout(() => div.remove(), 300);
  }, 2500);
}

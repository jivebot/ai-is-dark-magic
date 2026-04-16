(function () {
  const Replacer = globalThis.AIDarkMagicReplacer;
  if (!Replacer) return;

  const SKIP_TAGS = new Set(['SCRIPT', 'STYLE', 'NOSCRIPT', 'TEXTAREA', 'INPUT']);
  const BLOCK_TAGS = new Set([
    'BODY', 'MAIN', 'ARTICLE', 'SECTION', 'ASIDE', 'NAV', 'HEADER', 'FOOTER',
    'DIV', 'P', 'LI', 'OL', 'UL', 'DL', 'DT', 'DD',
    'TD', 'TH', 'TR', 'TABLE', 'CAPTION',
    'H1', 'H2', 'H3', 'H4', 'H5', 'H6',
    'BLOCKQUOTE', 'PRE', 'FIGCAPTION', 'FIGURE',
    'DETAILS', 'SUMMARY', 'FORM', 'FIELDSET', 'LEGEND',
    'HTML', 'ADDRESS',
  ]);

  const processed = new WeakSet();
  const observed = new WeakSet();
  const pending = new Set();
  let scheduled = false;

  function isSkipped(node) {
    let el = node.parentNode;
    while (el && el.nodeType === Node.ELEMENT_NODE) {
      if (SKIP_TAGS.has(el.tagName)) return true;
      if (el.isContentEditable) return true;
      el = el.parentNode;
    }
    return false;
  }

  function nearestBlockAncestor(node) {
    let el = node.parentNode;
    while (el && el.nodeType === Node.ELEMENT_NODE) {
      if (BLOCK_TAGS.has(el.tagName)) return el;
      el = el.parentNode;
    }
    return null;
  }

  function isLeadingTextNode(node) {
    const block = nearestBlockAncestor(node);
    const root = block || node.getRootNode();
    if (!root || !root.nodeType) return true;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let cur;
    while ((cur = walker.nextNode())) {
      if (cur === node) return true;
      if (/\S/.test(cur.nodeValue)) return false;
    }
    return true;
  }

  function processTextNode(node) {
    if (!node.parentNode) return;
    if (isSkipped(node)) return;
    if (processed.has(node)) return;
    const original = node.nodeValue;
    if (!original || original.length < 2) {
      processed.add(node);
      return;
    }
    const result = Replacer.replaceInText(original, {
      isLeadingNode: isLeadingTextNode(node),
    });
    if (result.replacedCount > 0 && result.text !== original) {
      node.nodeValue = result.text;
    }
    processed.add(node);
  }

  function walkTree(root) {
    if (!root) return;
    const doc = root.ownerDocument || document;
    const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    let n;
    while ((n = walker.nextNode())) nodes.push(n);
    for (const node of nodes) processTextNode(node);
    const elements = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (const el of elements) {
      if (el.shadowRoot) {
        walkTree(el.shadowRoot);
        observeRoot(el.shadowRoot);
      }
    }
  }

  function flush() {
    scheduled = false;
    const batch = Array.from(pending);
    pending.clear();
    for (const node of batch) {
      if (!node || !node.nodeType) continue;
      if (node.nodeType === Node.TEXT_NODE) {
        processed.delete(node);
        processTextNode(node);
      } else if (node.nodeType === Node.ELEMENT_NODE) {
        walkTree(node);
      }
    }
  }

  function scheduleFlush() {
    if (scheduled) return;
    scheduled = true;
    const run = () => flush();
    if (typeof queueMicrotask === 'function') queueMicrotask(run);
    else Promise.resolve().then(run);
  }

  function handleMutations(records) {
    for (const record of records) {
      if (record.type === 'characterData') {
        pending.add(record.target);
      } else if (record.type === 'childList') {
        for (const added of record.addedNodes) pending.add(added);
      }
    }
    if (pending.size > 0) scheduleFlush();
  }

  function observeRoot(root) {
    if (!root || observed.has(root)) return;
    observed.add(root);
    const observer = new MutationObserver(handleMutations);
    observer.observe(root, {
      subtree: true,
      childList: true,
      characterData: true,
    });
  }

  function start() {
    if (!document.body) {
      document.addEventListener('DOMContentLoaded', start, { once: true });
      return;
    }
    walkTree(document.body);
    observeRoot(document.body);
  }

  start();
})();

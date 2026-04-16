(function (root) {
  const config =
    typeof module !== 'undefined' && typeof require === 'function'
      ? require('./substitutions.js')
      : root.AIDarkMagicConfig;
  const SUBSTITUTIONS = config.SUBSTITUTIONS;

  const AI_REGEX = /(?<!\p{L})(?:an\s+)?(?:ai|artificial\s+intelligence)(?!\p{L})/giu;

  const SENTENCE_END = /[.!?]/;
  const CLOSERS = new Set(["'", '"', ')', ']', '\u201D', '\u2019', '\u00BB', '\u203A']);

  function pickSubstitution(randFn) {
    const r = typeof randFn === 'function' ? randFn : Math.random;
    const idx = Math.floor(r() * SUBSTITUTIONS.length);
    return SUBSTITUTIONS[idx];
  }

  function capitalizeFirst(str) {
    if (!str) return str;
    const chars = Array.from(str);
    chars[0] = chars[0].toUpperCase();
    return chars.join('');
  }

  function shouldCapitalize(before, isLeadingNode) {
    if (before.length === 0) return !!isLeadingNode;
    const trimmed = before.replace(/\s+$/u, '');
    if (trimmed.length === 0) return !!isLeadingNode;
    const last = trimmed[trimmed.length - 1];
    if (SENTENCE_END.test(last)) return true;
    if (CLOSERS.has(last) && trimmed.length >= 2) {
      const prev = trimmed[trimmed.length - 2];
      if (SENTENCE_END.test(prev)) return true;
    }
    return false;
  }

  function replaceInText(text, options) {
    const opts = options || {};
    const pick = typeof opts.pickSubstitution === 'function' ? opts.pickSubstitution : pickSubstitution;
    const isLeadingNode = !!opts.isLeadingNode;
    let replacedCount = 0;
    const result = text.replace(AI_REGEX, function (match, offset, whole) {
      replacedCount++;
      const sub = pick();
      const cap = shouldCapitalize(whole.slice(0, offset), isLeadingNode);
      return cap ? capitalizeFirst(sub) : sub;
    });
    return { text: result, replacedCount };
  }

  const api = {
    AI_REGEX,
    SUBSTITUTIONS,
    pickSubstitution,
    capitalizeFirst,
    shouldCapitalize,
    replaceInText,
  };

  root.AIDarkMagicReplacer = api;

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);

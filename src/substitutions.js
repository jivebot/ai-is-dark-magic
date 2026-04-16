// The pool of substitutions. Edit, add, or remove entries here — this is the
// single source of truth for what "AI" becomes.
(function (root) {
  const SUBSTITUTIONS = [
    "dark magic",
    "deep magic",
    "wizardry",
    "summoning of spirits",
    "spellcraft",
    "necromancy",
    "sorcery",
    "witchcraft",
    "enchantment",
    "alchemy",
  ];

  const api = { SUBSTITUTIONS };
  root.AIDarkMagicConfig = api;

  if (typeof module !== "undefined" && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);

// GRACE highlighter: colors the rule blocks (untagged fences, which kramdown marks
// language-plaintext, or ```grace). Words and classes come from grace-words.js, generated from
// GRACE-lang.md: each fixed word takes its group's color, an action name its own, and on a
// rule line the other words are gray and the label light gray. Light-mode classes only; INKs
// makes dark. Without JS the rules read as plain text, which is fine. A site that colours a
// block at its build (grace-commons' _plugins/fixed_words.rb) takes these same steps and
// classes, and renames the block's class so this script passes it by.
;(function () {
  const W = window.GRACE_WORDS
  if (!W) return
  const C = W.classes
  const esc = (s) =>
    s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
  const span = (cls, s) => (cls && s ? `<span class="${cls}">${s}</span>` : s)
  const reEsc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")

  const group = {} // a fixed word to its group's class (null: no color of its own)
  W.groups.forEach((g) => g.words.forEach((w) => (group[w] = g.class)))
  // the longest first, so MUST NOT is read before MUST and ONLY IF before IF; a word stands alone
  const alts = Object.keys(group)
    .sort((a, b) => b.length - a.length)
    .map(reEsc)
    .join("|")
  const tokRe = new RegExp(
    "(\\[[^\\]\\n]+\\])|(?<![A-Za-z0-9_])(" + alts + ")(?![A-Za-z0-9_])",
    "g"
  )
  const surfaceRe = new RegExp("^(\\s*)((?:" + W.surface.join("|") + "):)(.*)$")
  // a rule line: its label (a family and a number: `Operation 35`, `Non-goal 4`, `open invocations 3`), a colon, the rule
  const ruleRe =
    /^(\s*)([A-Za-z][A-Za-z' -]*? \d+[a-z]?(?:\.\d+[a-z]?)*:)(?= \S)/

  function line(text) {
    const s = text.match(surfaceRe)
    if (s) return esc(s[1]) + span(C.surface, esc(s[2] + s[3]))
    const r = text.match(ruleRe)
    const plain = r ? C.plain : null // gray only on a rule line
    let lead = "",
      body = text
    if (r) {
      lead = esc(r[1]) + span(C.label, esc(r[2]))
      body = text.slice(r[0].length)
    }
    // one pass over tokens, so a later step never re-colors inside an earlier span
    let out = "",
      at = 0,
      m
    tokRe.lastIndex = 0
    while ((m = tokRe.exec(body))) {
      out += span(plain, esc(body.slice(at, m.index)))
      if (m[1]) out += span(C.action, esc(m[1]))
      else out += span(group[m[2]] || plain, m[2])
      at = m.index + m[0].length
    }
    return lead + out + span(plain, esc(body.slice(at)))
  }

  function run() {
    document
      .querySelectorAll(
        ".language-plaintext pre code, .language-grace pre code"
      )
      .forEach((code) => {
        code.innerHTML = code.textContent.split("\n").map(line).join("\n")
      })
  }
  if (document.readyState !== "loading") run()
  else document.addEventListener("DOMContentLoaded", run)
})()

// Keyboard bindings: one key (a physical `KeyboardEvent.code`) per action.
export const ACTIONS = [
  ['left', 'Move left'],
  ['right', 'Move right'],
  ['up', 'Aim tongue up'],
  ['down', 'Aim tongue down'],
  ['jump', 'Jump'],
  ['eat', 'Tongue'],
]

export const DEFAULT_KEYS = {
  left: 'ArrowLeft',
  right: 'ArrowRight',
  up: 'ArrowUp',
  down: 'ArrowDown',
  jump: 'KeyF',
  eat: 'Space',
}

// Keys the menu and the page itself use; they can't be bound to an action.
export const RESERVED = ['Escape', 'KeyP', 'KeyM', 'Tab', 'Enter', 'F5', 'F11', 'F12']

const NAMES = {
  ArrowLeft: '←', ArrowRight: '→', ArrowUp: '↑', ArrowDown: '↓', Space: 'Space',
  ShiftLeft: 'Left Shift', ShiftRight: 'Right Shift', ControlLeft: 'Left Ctrl', ControlRight: 'Right Ctrl',
  AltLeft: 'Left Alt', AltRight: 'Right Alt', Backspace: 'Backspace', Semicolon: ';', Quote: "'", Comma: ',',
  Period: '.', Slash: '/', Backslash: '\\', BracketLeft: '[', BracketRight: ']', Minus: '-', Equal: '=', Backquote: '`',
}

// A short, readable name for a key code, e.g. 'KeyF' -> 'F'.
export function keyLabel(code) {
  if (NAMES[code]) return NAMES[code]
  if (/^Key[A-Z]$/.test(code)) return code.slice(3)
  if (/^Digit\d$/.test(code)) return code.slice(5)
  if (/^Numpad/.test(code)) return 'Num ' + code.slice(6)
  return String(code).replace(/([a-z])([A-Z0-9])/g, '$1 $2')
}

// Accepts whatever was stored and returns a complete, valid, duplicate-free map.
export function normalizeKeys(raw) {
  const out = { ...DEFAULT_KEYS }
  if (!raw || typeof raw !== 'object') return out
  const seen = new Set()
  const ok = {}
  for (const [a] of ACTIONS) {
    const c = raw[a]
    if (typeof c === 'string' && c && !RESERVED.includes(c) && !seen.has(c)) { ok[a] = c; seen.add(c) }
  }
  // Only trust the stored map if every action has its own key.
  return Object.keys(ok).length === ACTIONS.length ? ok : out
}

// Bind `code` to `action`. If another action already uses it, the two swap keys.
// Returns { keys, swapped } (swapped = the other action's name) or { error }.
export function rebind(keys, action, code) {
  if (!ACTIONS.some(([a]) => a === action)) return { error: 'unknown action' }
  if (!code || RESERVED.includes(code)) return { error: `${keyLabel(code || '?')} is reserved` }
  const next = { ...keys }
  const other = ACTIONS.map(([a]) => a).find((a) => a !== action && next[a] === code)
  if (other) next[other] = next[action]
  next[action] = code
  return { keys: next, swapped: other ?? null }
}

export const actionForCode = (keys, code) => ACTIONS.map(([a]) => a).find((a) => keys[a] === code) ?? null

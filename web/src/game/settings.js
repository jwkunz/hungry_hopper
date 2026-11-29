import { DEFAULT_KEYS, normalizeKeys, rebind } from './keybindings.js'

// Player settings, persisted to localStorage (never throws).
const KEY = 'hungry_hopper.settings'
const DEFAULTS = { music: 0.35, sfx: 1, touch: true, lowfx: false, keys: DEFAULT_KEYS }

const clamp01 = (v) => Math.min(1, Math.max(0, Number.isFinite(+v) ? +v : 0))

function load() {
  try {
    const raw = JSON.parse(globalThis.localStorage?.getItem(KEY) ?? '{}')
    return {
      music: raw.music === undefined ? DEFAULTS.music : clamp01(raw.music),
      sfx: raw.sfx === undefined ? DEFAULTS.sfx : clamp01(raw.sfx),
      touch: raw.touch === undefined ? DEFAULTS.touch : !!raw.touch,
      lowfx: raw.lowfx === undefined ? DEFAULTS.lowfx : !!raw.lowfx,
      keys: normalizeKeys(raw.keys),
    }
  } catch {
    return { ...DEFAULTS, keys: { ...DEFAULT_KEYS } }
  }
}

class Settings {
  constructor() {
    this.values = load()
    this.listeners = new Set()
  }
  get(k) { return this.values[k] }
  set(k, v) {
    this._commit({ ...this.values, [k]: (k === 'touch' || k === 'lowfx') ? !!v : clamp01(v) })
  }
  // Bind a key code to an action (swapping if another action had it). Returns { swapped } or { error }.
  setKey(action, code) {
    const r = rebind(this.values.keys, action, code)
    if (r.error) return r
    this._commit({ ...this.values, keys: r.keys })
    return { swapped: r.swapped }
  }
  resetKeys() { this._commit({ ...this.values, keys: { ...DEFAULT_KEYS } }) }
  _commit(values) {
    this.values = values
    try { globalThis.localStorage?.setItem(KEY, JSON.stringify(this.values)) } catch { /* ignore */ }
    this.listeners.forEach((fn) => fn(this.values))
  }
  subscribe(fn) { this.listeners.add(fn); return () => this.listeners.delete(fn) }
}

export const settings = new Settings()
export { DEFAULTS as SETTING_DEFAULTS }

// Maps keyboard events to the abstract input the game consumes.
// Bindings come from the player's settings (see keybindings.js) and can change at any time.
import { settings } from './settings.js'
import { actionForCode } from './keybindings.js'

export function createInput() {
  return { left: false, right: false, up: false, down: false, jump: false, eat: false }
}

// Attach listeners; returns a cleanup function. Mutates `input` in place.
export function attachKeyboard(input, target = window, getKeys = () => settings.values.keys) {
  const actionFor = (e) => actionForCode(getKeys(), e.code)
  const down = (e) => {
    const a = actionFor(e)
    if (!a) return
    e.preventDefault() // stop arrows / space from scrolling the page
    input[a] = true
  }
  const up = (e) => {
    const a = actionFor(e)
    if (a) input[a] = false
  }
  const clear = () => Object.keys(input).forEach((k) => (input[k] = false))
  target.addEventListener('keydown', down)
  target.addEventListener('keyup', up)
  window.addEventListener('blur', clear)
  return () => {
    target.removeEventListener('keydown', down)
    target.removeEventListener('keyup', up)
    window.removeEventListener('blur', clear)
  }
}

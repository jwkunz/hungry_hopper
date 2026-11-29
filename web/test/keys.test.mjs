import test from 'node:test'
import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { DEFAULT_KEYS, rebind, normalizeKeys, keyLabel, actionForCode, RESERVED } from '../src/game/keybindings.js'
import { createInput, attachKeyboard } from '../src/game/input.js'

test('defaults map to the original controls', () => {
  assert.equal(actionForCode(DEFAULT_KEYS, 'KeyF'), 'jump')
  assert.equal(actionForCode(DEFAULT_KEYS, 'Space'), 'eat')
  assert.equal(actionForCode(DEFAULT_KEYS, 'ArrowLeft'), 'left')
  assert.equal(actionForCode(DEFAULT_KEYS, 'KeyQ'), null)
})

test('rebinding sets the key; an in-use key swaps with its owner', () => {
  const a = rebind(DEFAULT_KEYS, 'jump', 'KeyW')
  assert.equal(a.keys.jump, 'KeyW'); assert.equal(a.swapped, null)
  const b = rebind(DEFAULT_KEYS, 'jump', 'Space')
  assert.equal(b.keys.jump, 'Space'); assert.equal(b.keys.eat, 'KeyF'); assert.equal(b.swapped, 'eat')
  assert.equal(new Set(Object.values(b.keys)).size, 6) // still one key per action
})

test('reserved keys cannot be bound', () => {
  for (const k of RESERVED) assert.ok(rebind(DEFAULT_KEYS, 'jump', k).error)
})

test('bad stored bindings fall back to the defaults', () => {
  assert.deepEqual(normalizeKeys(null), DEFAULT_KEYS)
  assert.deepEqual(normalizeKeys({ ...DEFAULT_KEYS, jump: 'Escape' }), DEFAULT_KEYS)
  assert.deepEqual(normalizeKeys({ ...DEFAULT_KEYS, jump: 'Space' }), DEFAULT_KEYS) // duplicate
  const good = { ...DEFAULT_KEYS, jump: 'KeyW' }
  assert.deepEqual(normalizeKeys(good), good)
})

test('labels are readable', () => {
  assert.equal(keyLabel('KeyF'), 'F'); assert.equal(keyLabel('ArrowLeft'), '←')
  assert.equal(keyLabel('Digit3'), '3'); assert.equal(keyLabel('Space'), 'Space')
})

test('keyboard input follows the current bindings, live', () => {
  globalThis.window ??= new EventEmitter()
  window.addEventListener ??= (n, f) => window.on(n, f)
  window.removeEventListener ??= (n, f) => window.off(n, f)
  const target = new EventEmitter()
  target.addEventListener = (n, f) => target.on(n, f)
  target.removeEventListener = (n, f) => target.off(n, f)
  let keys = { ...DEFAULT_KEYS }
  const input = createInput()
  const off = attachKeyboard(input, target, () => keys)
  const press = (code, type = 'keydown') => target.emit(type, { code, preventDefault() {} })
  press('KeyF'); assert.equal(input.jump, true); press('KeyF', 'keyup'); assert.equal(input.jump, false)
  keys = rebind(keys, 'jump', 'KeyW').keys
  press('KeyF'); assert.equal(input.jump, false, 'old key no longer jumps')
  press('KeyW'); assert.equal(input.jump, true)
  off()
})

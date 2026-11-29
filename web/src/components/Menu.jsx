import { useEffect, useState } from 'react'
import { audio } from '../game/audio.js'
import { settings } from '../game/settings.js'
import { ACTIONS, keyLabel } from '../game/keybindings.js'

function useSettings() {
  const [v, setV] = useState(settings.values)
  useEffect(() => settings.subscribe(setV), [])
  return v
}

function useMuted() {
  const [m, setM] = useState(audio.muted)
  useEffect(() => audio.onMuteChange(setM), [])
  return m
}

// Corner button that opens the pause / settings menu (Esc or P also work).
export function MenuButton({ playing, onOpen }) {
  return (
    <button
      type="button"
      className="menu-btn"
      aria-label={playing ? 'Pause' : 'Settings'}
      onPointerDown={(e) => {
        e.preventDefault()
        audio.unlock()
        onOpen()
      }}
    >
      {playing ? '⏸' : '⚙'}
    </button>
  )
}

// "Controls": click a key, then press the new one (Esc cancels). Swaps if it was already used.
function KeyBindings() {
  const v = useSettings()
  const [listening, setListening] = useState(null) // action being rebound
  const [note, setNote] = useState('')

  useEffect(() => {
    if (!listening) return undefined
    const onKey = (e) => {
      // Take over the keyboard while waiting, so the game and menu shortcuts don't also react.
      e.preventDefault()
      e.stopImmediatePropagation()
      if (e.code === 'Escape') { setListening(null); setNote(''); return }
      const r = settings.setKey(listening, e.code)
      if (r.error) { setNote(r.error); return }
      const other = r.swapped && ACTIONS.find(([a]) => a === r.swapped)[1]
      setNote(other ? `${keyLabel(e.code)} was used for "${other}"; the two swapped.` : '')
      setListening(null)
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [listening])

  return (
    <div className="keys">
      <h3>Keyboard controls</h3>
      {ACTIONS.map(([action, label]) => (
        <div className="row" key={action}>
          <span>{label}</span>
          <button type="button" className={`keycap${listening === action ? ' listening' : ''}`}
            onClick={() => { setNote(''); setListening(listening === action ? null : action) }}>
            {listening === action ? 'Press a key…' : keyLabel(v.keys[action])}
          </button>
        </div>
      ))}
      <div className="keys-foot">
        <button type="button" onClick={() => { setListening(null); setNote(''); settings.resetKeys() }}>Reset keys</button>
        <span className="note">{note || (listening ? 'Esc to cancel' : 'Click a key to change it')}</span>
      </div>
    </div>
  )
}

// The pause / settings panel. `inRun` = a run is in progress (shows Restart / Quit).
export function MenuPanel({ inRun, onResume, onRestart, onQuit, onLevels }) {
  const v = useSettings()
  const muted = useMuted()
  return (
    <div className="menu-backdrop" role="dialog" aria-modal="true" aria-label={inRun ? 'Paused' : 'Settings'}>
      <div className="menu">
        <h2>{inRun ? 'Paused' : 'Settings'}</h2>

        <label className="row">
          <span>Music</span>
          <input type="range" min="0" max="1" step="0.05" value={v.music}
            onChange={(e) => settings.set('music', e.target.value)} />
        </label>
        <label className="row">
          <span>Effects</span>
          <input type="range" min="0" max="1" step="0.05" value={v.sfx}
            onChange={(e) => settings.set('sfx', e.target.value)} />
        </label>
        <label className="row check">
          <span>Mute all sound</span>
          <input type="checkbox" checked={muted} onChange={(e) => audio.setMuted(e.target.checked)} />
        </label>
        <label className="row check">
          <span>On-screen buttons</span>
          <input type="checkbox" checked={v.touch} onChange={(e) => settings.set('touch', e.target.checked)} />
        </label>

        <label className="row check">
          <span>Low-power graphics</span>
          <input type="checkbox" checked={v.lowfx} onChange={(e) => settings.set('lowfx', e.target.checked)} />
        </label>

        <KeyBindings />

        <div className="menu-actions">
          <button type="button" className="primary" onClick={onResume}>{inRun ? 'Resume' : 'Close'}</button>
          {inRun && <button type="button" onClick={onRestart}>Restart run</button>}
          {onLevels && <button type="button" onClick={onLevels}>Level select</button>}
          {inRun && <button type="button" onClick={onQuit}>Quit to title</button>}
        </div>
        <p className="hint">Esc / P: pause · M: mute</p>
      </div>
    </div>
  )
}

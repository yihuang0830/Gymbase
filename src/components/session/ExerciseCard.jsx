import { useState } from 'react'
import ExerciseSelect from './ExerciseSelect'

const BAR_KG = 20

const PLATE_CALC_EXERCISES = new Set([
  'Bench Press',
  'Incline Bench Press',
  'Decline Bench Press',
  'Close-Grip Bench Press',
  'Overhead Press',
  'Behind-the-Neck Press',
  'Upright Row',
  'Smith Machine Press',
  'Smith Machine Incline Press',
  'Smith Machine Shoulder Press',
])

export default function ExerciseCard({ exercise, muscleGroup, onChange, onRemove, position }) {
  const feeling = exercise.feeling ?? null
  const [plateInput, setPlateInput] = useState('')
  const [calcOpen, setCalcOpen] = useState(false)

  const showCalc = PLATE_CALC_EXERCISES.has(exercise.name)
  const platePerSide = parseFloat(plateInput) || 0
  const totalKg = Math.round((BAR_KG + platePerSide * 2 * 0.453592) * 100) / 100

  function setFeeling(val) {
    onChange({ ...exercise, feeling: feeling === val ? null : val })
  }

  function applyCalc() {
    onChange({ ...exercise, weight: totalKg, unit: 'kg' })
    setCalcOpen(false)
  }

  return (
    <div className="exercise-card">
      <div className="exercise-card-header">
        <span className="exercise-position">#{position}</span>
        <ExerciseSelect
          muscleGroup={muscleGroup}
          value={exercise.name}
          onChange={(name) => onChange({ ...exercise, name })}
        />
        <button type="button" className="btn-remove-exercise" onClick={onRemove} title="Remove">
          ✕
        </button>
      </div>

      <div className="weight-row">
        <input
          type="number"
          className="set-input weight-input"
          placeholder="Weight"
          step="0.5"
          value={exercise.weight === 0 ? '' : exercise.weight}
          onChange={(e) => onChange({ ...exercise, weight: parseFloat(e.target.value) || 0 })}
        />
        <div className="unit-toggle">
          <button
            type="button"
            className={`unit-btn${exercise.unit === 'kg' ? ' active' : ''}`}
            onClick={() => onChange({ ...exercise, unit: 'kg' })}
          >
            kg
          </button>
          <button
            type="button"
            className={`unit-btn${exercise.unit === 'lb' ? ' active' : ''}`}
            onClick={() => onChange({ ...exercise, unit: 'lb' })}
          >
            lb
          </button>
        </div>
        <div className="feeling-toggle">
          <button
            type="button"
            className={`feeling-btn feeling-btn--minus${feeling === '-' ? ' active' : ''}`}
            onClick={() => setFeeling('-')}
            title="Heavy / struggled"
          >
            ▼
          </button>
          <button
            type="button"
            className={`feeling-btn feeling-btn--plus${feeling === '+' ? ' active' : ''}`}
            onClick={() => setFeeling('+')}
            title="Light / had more in the tank"
          >
            ▲
          </button>
        </div>
        {showCalc && (
          <button
            type="button"
            className={`calc-toggle-btn${calcOpen ? ' active' : ''}`}
            onClick={() => setCalcOpen((o) => !o)}
            title="Plate calculator"
          >
            ≡
          </button>
        )}
      </div>

      {showCalc && calcOpen && (
        <div className="plate-calc">
          <span className="plate-calc-bar">杆 20kg +</span>
          <input
            type="number"
            className="set-input plate-calc-input"
            placeholder="lb/侧"
            min="0"
            step="2.5"
            value={plateInput}
            onChange={(e) => setPlateInput(e.target.value)}
          />
          <span className="plate-calc-unit">lb × 2</span>
          <span className="plate-calc-result">= {totalKg} kg</span>
          <button
            type="button"
            className="plate-calc-apply"
            onClick={applyCalc}
            disabled={platePerSide === 0}
          >
            填入
          </button>
        </div>
      )}
    </div>
  )
}

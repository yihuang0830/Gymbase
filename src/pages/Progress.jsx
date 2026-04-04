import { useState, useMemo } from 'react'
import { useSessions } from '../hooks/useSessions'
import { getProgressData, toKg } from '../store/localStorage'
import { MUSCLE_GROUPS, MUSCLE_GROUP_COLORS } from '../data/exerciseLibrary'
import WeightChart from '../components/progress/WeightChart'
import { useSettings } from '../contexts/SettingsContext'

const RANGES = [
  { label: '1M', days: 30 },
  { label: '3M', days: 90 },
  { label: '1Y', days: 365 },
  { label: 'All', days: null },
]

// Positions as % of the body-map container (matches 220×460 SVG viewBox)
const MG_POSITIONS = {
  '胸':  { top: '30%', left: '50%' },
  '肩':  { top: '16%', left: '50%' },
  '背':  { top: '29%', left: '76%' },
  '腿':  { top: '77%', left: '50%' },
  '手臂': { top: '40%', left: '13%' },
  '腹':  { top: '45%', left: '50%' },
}

export default function Progress() {
  const { sessions } = useSessions()
  const { t, mgLabel, exLabel } = useSettings()
  const [muscleGroup, setMuscleGroup] = useState(null)
  const [exercise, setExercise] = useState('')
  const [range, setRange] = useState(null)

  const loggedExercises = useMemo(() => {
    if (!muscleGroup) return []
    return [...new Set(
      sessions
        .filter((s) => s.muscleGroup === muscleGroup)
        .flatMap((s) => s.exercises.map((e) => e.name))
    )]
  }, [muscleGroup, sessions])

  const progressData = useMemo(() => {
    if (!exercise) return []
    return getProgressData(sessions, exercise, range)
  }, [sessions, exercise, range])

  const pr = useMemo(() => {
    if (!exercise) return null
    let maxKg = null
    let maxEntry = null
    sessions.forEach((s) => {
      const ex = s.exercises.find((e) => e.name === exercise)
      if (!ex || ex.weight === 0) return
      const kg = toKg(ex.weight, ex.unit)
      if (maxKg === null || kg > maxKg) {
        maxKg = kg
        maxEntry = { weight: ex.weight, unit: ex.unit, date: s.date }
      }
    })
    return maxEntry
  }, [sessions, exercise])

  const color = muscleGroup ? MUSCLE_GROUP_COLORS[muscleGroup] : null
  const view = !muscleGroup ? 'groups' : !exercise ? 'exercises' : 'chart'

  return (
    <div className="page">
      <div className="page-header">
        <h1>{t.progress.title}</h1>
      </div>

      {view === 'groups' && (
        <div className="body-map-container">
          <svg
            className="body-map-svg"
            viewBox="0 0 220 460"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            {/* Head */}
            <circle cx="110" cy="36" r="26" stroke="var(--line)" strokeWidth="1.5" fill="var(--surface)" />
            {/* Neck */}
            <path d="M 102,60 L 118,60 L 116,73 L 104,73 Z" fill="var(--surface)" stroke="none" />
            {/* Torso */}
            <path
              d="M 42,73 L 178,73 Q 184,78 182,122 L 154,218 L 168,256 L 52,256 L 66,218 L 38,122 Q 36,78 42,73 Z"
              fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" strokeLinejoin="round"
            />
            {/* Left arm */}
            <path
              d="M 14,78 Q 4,90 4,118 L 6,244 Q 5,256 22,257 L 44,257 Q 57,256 58,244 L 60,118 Q 58,90 50,78 Z"
              fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" strokeLinejoin="round"
            />
            {/* Right arm */}
            <path
              d="M 206,78 Q 216,90 216,118 L 214,244 Q 215,256 198,257 L 176,257 Q 163,256 162,244 L 160,118 Q 162,90 170,78 Z"
              fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" strokeLinejoin="round"
            />
            {/* Left leg */}
            <path
              d="M 54,254 L 48,450 Q 47,459 63,460 L 92,460 Q 105,459 104,450 L 100,254 Z"
              fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" strokeLinejoin="round"
            />
            {/* Right leg */}
            <path
              d="M 166,254 L 172,450 Q 173,459 157,460 L 128,460 Q 115,459 116,450 L 120,254 Z"
              fill="var(--surface)" stroke="var(--line)" strokeWidth="1.5" strokeLinejoin="round"
            />
          </svg>

          {MUSCLE_GROUPS.map((group) => {
            const pos = MG_POSITIONS[group]
            return (
              <button
                key={group}
                className="mg-bubble mg-bubble--placed"
                style={{
                  '--mg-color': MUSCLE_GROUP_COLORS[group],
                  top: pos.top,
                  left: pos.left,
                }}
                onClick={() => { setMuscleGroup(group); setExercise(''); setRange(null) }}
              >
                {mgLabel(group)}
              </button>
            )
          })}
        </div>
      )}

      {view === 'exercises' && (
        <>
          <div className="bubble-nav-header">
            <button className="bubble-back" onClick={() => setMuscleGroup(null)}>←</button>
            <span className="bubble-nav-label" style={{ color }}>{mgLabel(muscleGroup)}</span>
          </div>
          {loggedExercises.length === 0 ? (
            <p className="bubble-empty">{t.progress.noData}</p>
          ) : (
            <div className="bubble-grid">
              {loggedExercises.map((ex) => (
                <button
                  key={ex}
                  className="ex-bubble"
                  style={{ '--mg-color': color }}
                  onClick={() => setExercise(ex)}
                >
                  {exLabel(ex)}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {view === 'chart' && (
        <>
          <div className="bubble-nav-header">
            <button className="bubble-back" onClick={() => setExercise('')}>←</button>
            <span className="bubble-nav-label" style={{ color }}>{exLabel(exercise)}</span>
          </div>
          {pr && (
            <div className="pr-badge" style={{ '--mg-color': color }}>
              <span className="pr-label">PR</span>
              <span className="pr-weight">{pr.weight} {pr.unit}</span>
              <span className="pr-date">{pr.date}</span>
            </div>
          )}
          <div className="range-tabs">
            {RANGES.map((r) => (
              <button
                key={r.label}
                className={`range-tab${range === r.days ? ' active' : ''}`}
                onClick={() => setRange(r.days)}
              >
                {r.label}
              </button>
            ))}
          </div>
          <WeightChart data={progressData} color={color} noDataText={t.progress.noData} />
        </>
      )}
    </div>
  )
}

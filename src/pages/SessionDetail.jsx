import { useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { getSessionById } from '../store/localStorage'
import { useSessions } from '../hooks/useSessions'
import { MUSCLE_GROUP_COLORS } from '../data/exerciseLibrary'
import { useSettings } from '../contexts/SettingsContext'

export default function SessionDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { saveSession } = useSessions()
  const { t, mgLabel, exLabel } = useSettings()
  const [session, setSession] = useState(() => getSessionById(id))
  const [editingId, setEditingId] = useState(null)
  const [editWeight, setEditWeight] = useState('')

  if (!session) {
    return <div className="page"><p>Session not found.</p></div>
  }

  const color = MUSCLE_GROUP_COLORS[session.muscleGroup]

  function startEdit(ex) {
    setEditingId(ex.id)
    setEditWeight(String(ex.weight))
  }

  function commitEdit(exId) {
    const parsed = parseFloat(editWeight)
    if (isNaN(parsed) || parsed === 0) { setEditingId(null); return }
    saveExerciseField(exId, { weight: parsed })
    setEditingId(null)
  }

  function toggleFeeling(exId, val) {
    const ex = session.exercises.find((e) => e.id === exId)
    saveExerciseField(exId, { feeling: ex.feeling === val ? null : val })
  }

  function saveExerciseField(exId, fields) {
    const updated = {
      ...session,
      exercises: session.exercises.map((ex) =>
        ex.id === exId ? { ...ex, ...fields } : ex
      ),
    }
    setSession(updated)
    saveSession(updated)
  }

  return (
    <div className="page">
      <div className="page-header">
        <Link to="/history" className="btn-back">{t.detail.back}</Link>
        <span className="mg-badge" style={{ '--mg-color': color }}>{mgLabel(session.muscleGroup)}</span>
        <span className="session-date">{session.date}</span>
      </div>

      <div className="exercises-list">
        {session.exercises.map((ex) => (
          <div key={ex.id} className="exercise-card exercise-card--readonly">
            <div className="exercise-card-header">
              <span className="exercise-position">#{ex.position}</span>
              <span className="exercise-name-static">{exLabel(ex.name)}</span>
              <div className="feeling-toggle">
                <button
                  type="button"
                  className={`feeling-btn feeling-btn--minus${ex.feeling === '-' ? ' active' : ''}`}
                  onClick={() => toggleFeeling(ex.id, '-')}
                >▼</button>
                <button
                  type="button"
                  className={`feeling-btn feeling-btn--plus${ex.feeling === '+' ? ' active' : ''}`}
                  onClick={() => toggleFeeling(ex.id, '+')}
                >▲</button>
              </div>
              {editingId === ex.id ? (
                <span className="exercise-weight-edit">
                  <input
                    className="set-input weight-input weight-input--inline"
                    type="number"
                    step="0.5"
                    autoFocus
                    value={editWeight}
                    onChange={(e) => setEditWeight(e.target.value)}
                    onBlur={() => commitEdit(ex.id)}
                    onKeyDown={(e) => { if (e.key === 'Enter') commitEdit(ex.id); if (e.key === 'Escape') setEditingId(null) }}
                  />
                  <span className="weight-unit-static">{ex.unit}</span>
                </span>
              ) : (
                <button
                  className="exercise-weight-btn"
                  style={{ '--mg-color': color }}
                  onClick={() => startEdit(ex)}
                  title="Edit weight"
                >
                  {ex.weight} {ex.unit}
                </button>
              )}
            </div>
          </div>
        ))}
      </div>

      <button type="button" className="btn-template" onClick={() => navigate(`/session/new?group=${session.muscleGroup}&template=${id}`)}>
        {t.detail.useTemplate}
      </button>
    </div>
  )
}

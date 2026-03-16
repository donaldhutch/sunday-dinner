import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { ChevronLeft, ChevronRight, UtensilsCrossed } from 'lucide-react'

// Helper to get the Sunday of a given week
function getWeekStart(date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day
  return new Date(d.getFullYear(), d.getMonth(), diff)
}

// Format date as "Mar 15"
function formatDateShort(date) {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// Day names matching DB columns
const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const DB_COLUMNS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

export default function WeeklyPlanner() {
  const navigate = useNavigate()
  const [currentWeekStart, setCurrentWeekStart] = useState(() => getWeekStart(new Date()))
  const [weekPlan, setWeekPlan] = useState(null)
  const [dishes, setDishes] = useState([])
  const [eatingOut, setEatingOut] = useState({})
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch dishes on mount
  useEffect(() => {
    async function loadDishes() {
      try {
        const { data, error } = await supabase
          .from('dishes')
          .select('id, name')
          .order('name', { ascending: true })

        if (error) throw error
        setDishes(data || [])
      } catch (err) {
        console.error('Error fetching dishes:', err)
        setError('Failed to load dishes')
      }
    }

    loadDishes()
  }, [])

  // Fetch or create weekly plan when week changes
  useEffect(() => {
    async function loadOrCreateWeekPlan() {
      setLoading(true)
      setError(null)
      try {
        const weekStartStr = currentWeekStart.toISOString().split('T')[0]

        // Try to fetch existing plan
        let { data, error } = await supabase
          .from('weekly_plan')
          .select('*')
          .eq('week_start_date', weekStartStr)
          .single()

        if (error && error.code === 'PGRST116') {
          // No row found, create one
          const { data: newPlan, error: insertError } = await supabase
            .from('weekly_plan')
            .insert([{ week_start_date: weekStartStr }])
            .select()
            .single()

          if (insertError) throw insertError
          data = newPlan
        } else if (error) {
          throw error
        }

        setWeekPlan(data)

        // Initialize eatingOut state based on loaded plan
        const newEatingOut = {}
        DB_COLUMNS.forEach((col) => {
          // If column is null in DB, we'll treat it as "No meal planned" unless explicitly marked eating out
          // For now, we'll initialize as false (not eating out)
          newEatingOut[col] = false
        })
        setEatingOut(newEatingOut)
      } catch (err) {
        console.error('Error loading week plan:', err)
        setError('Failed to load weekly plan')
      } finally {
        setLoading(false)
      }
    }

    loadOrCreateWeekPlan()
  }, [currentWeekStart])

  // Handle dish selection for a day
  async function handleDayChange(dbColumn, dishId) {
    if (!weekPlan) return

    try {
      // If "Eating out" was selected, store null but mark in eatingOut state
      const valueToStore = dishId === 'eating-out' ? null : dishId || null
      const isEatingOut = dishId === 'eating-out'

      // Update local state
      setWeekPlan((prev) => ({
        ...prev,
        [dbColumn]: dishId === 'eating-out' ? null : dishId || null,
      }))

      setEatingOut((prev) => ({
        ...prev,
        [dbColumn]: isEatingOut,
      }))

      // Upsert to DB
      const weekStartStr = currentWeekStart.toISOString().split('T')[0]
      const { error } = await supabase
        .from('weekly_plan')
        .upsert(
          {
            week_start_date: weekStartStr,
            [dbColumn]: valueToStore,
          },
          { onConflict: 'week_start_date' }
        )

      if (error) throw error
    } catch (err) {
      console.error('Error updating week plan:', err)
      setError('Failed to save changes')
    }
  }

  // Get current selection for a day
  function getDayValue(dbColumn) {
    if (!weekPlan) return ''
    if (eatingOut[dbColumn]) return 'eating-out'
    return weekPlan[dbColumn] || ''
  }

  // Navigate to previous week
  function goToPreviousWeek() {
    setCurrentWeekStart((prev) => {
      const newDate = new Date(prev)
      newDate.setDate(newDate.getDate() - 7)
      return newDate
    })
  }

  // Navigate to next week
  function goToNextWeek() {
    setCurrentWeekStart((prev) => {
      const newDate = new Date(prev)
      newDate.setDate(newDate.getDate() + 7)
      return newDate
    })
  }

  // Calculate end date (Saturday of the week)
  function getWeekEnd() {
    const endDate = new Date(currentWeekStart)
    endDate.setDate(endDate.getDate() + 6)
    return endDate
  }

  if (loading) return <div className="planner-page"><p>Loading...</p></div>

  const weekEnd = getWeekEnd()
  const weekRangeText = `${formatDateShort(currentWeekStart)} – ${formatDateShort(weekEnd)}`

  return (
    <div className="planner-page">
      <h1>Weekly Meal Plan</h1>

      {error && <div className="error-message">{error}</div>}

      {/* Week navigation */}
      <div className="week-nav">
        <button className="btn btn-small" onClick={goToPreviousWeek}>
          <ChevronLeft size={18} />
        </button>
        <span className="week-range">{weekRangeText}</span>
        <button className="btn btn-small" onClick={goToNextWeek}>
          <ChevronRight size={18} />
        </button>
      </div>

      {/* Days grid */}
      <div className="week-grid">
        {DAY_NAMES.map((dayName, index) => {
          const dbColumn = DB_COLUMNS[index]
          const dishId = weekPlan?.[dbColumn]
          const isEatingOut = eatingOut[dbColumn]
          const selectedDish = dishes.find((d) => d.id === dishId)

          return (
            <div key={dbColumn} className="day-card">
              <label className="day-label">{dayName}</label>

              <select
                className="day-select"
                value={getDayValue(dbColumn)}
                onChange={(e) => handleDayChange(dbColumn, e.target.value)}
              >
                <option value="">
                  {isEatingOut ? 'Eating Out' : 'No meal planned'}
                </option>
                <option value="eating-out">Eating Out</option>
                <optgroup label="Dishes">
                  {dishes.map((dish) => (
                    <option key={dish.id} value={dish.id}>
                      {dish.name}
                    </option>
                  ))}
                </optgroup>
              </select>

              {dishId && !isEatingOut && selectedDish && (
                <button
                  className="btn btn-small cooking-link"
                  onClick={() => navigate(`/cook/${dishId}`)}
                >
                  <UtensilsCrossed size={16} />
                  Start Cooking
                </button>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}

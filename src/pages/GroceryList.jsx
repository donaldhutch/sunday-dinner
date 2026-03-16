import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { ClipboardCopy, Trash2, ShoppingCart } from 'lucide-react'

// Helper to get the Sunday of a given week
function getWeekStart(date) {
  const d = new Date(date)
  const day = d.getDay()
  const diff = d.getDate() - day
  return new Date(d.getFullYear(), d.getMonth(), diff)
}

// Day columns in DB
const DB_COLUMNS = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday']

// Categorization keywords for ingredients
const INGREDIENT_CATEGORIES = {
  Produce: [
    'garlic',
    'onion',
    'tomato',
    'lettuce',
    'avocado',
    'cilantro',
    'lemon',
    'lime',
    'zucchini',
    'broccoli',
    'pepper',
    'cabbage',
    'potato',
    'carrot',
    'snap peas',
    'cherry tomatoes',
    'green onions',
    'rosemary',
    'parsley',
    'ginger',
  ],
  Proteins: ['chicken', 'beef', 'pork', 'fish', 'shrimp', 'tofu', 'ground beef'],
  Dairy: ['cheese', 'cream', 'butter', 'milk', 'sour cream', 'yogurt'],
}

// Categorize an ingredient
function categorizeIngredient(name) {
  const lowerName = name.toLowerCase()

  for (const [category, keywords] of Object.entries(INGREDIENT_CATEGORIES)) {
    for (const keyword of keywords) {
      if (lowerName.includes(keyword)) {
        return category
      }
    }
  }

  return 'Pantry'
}

// Normalize ingredient name for grouping
function normalizeIngredient(name) {
  return name.toLowerCase().trim()
}

export default function GroceryList() {
  const [weekPlan, setWeekPlan] = useState(null)
  const [ingredients, setIngredients] = useState({}) // { category: [items] }
  const [checkedItems, setCheckedItems] = useState(new Set())
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Fetch week plan and aggregate ingredients
  useEffect(() => {
    async function loadGroceryItems() {
      setLoading(true)
      setError(null)
      try {
        const weekStart = getWeekStart(new Date())
        const weekStartStr = weekStart.toISOString().split('T')[0]

        // Fetch weekly plan
        const { data: plan, error: planError } = await supabase
          .from('weekly_plan')
          .select('*')
          .eq('week_start_date', weekStartStr)
          .single()

        if (planError && planError.code !== 'PGRST116') {
          throw planError
        }

        setWeekPlan(plan)

        if (!plan) {
          setIngredients({})
          return
        }

        // Collect all dish IDs from the plan
        const dishIds = []
        DB_COLUMNS.forEach((col) => {
          if (plan[col]) {
            dishIds.push(plan[col])
          }
        })

        if (dishIds.length === 0) {
          setIngredients({})
          return
        }

        // Fetch all dishes
        const { data: dishes, error: dishError } = await supabase
          .from('dishes')
          .select('id, name, ingredients')
          .in('id', dishIds)

        if (dishError) throw dishError

        // Aggregate ingredients
        const ingredientMap = {} // { normalizedName: { name, category, quantity, unit } }

        dishes.forEach((dish) => {
          if (dish.ingredients && Array.isArray(dish.ingredients)) {
            dish.ingredients.forEach((ing) => {
              const normalized = normalizeIngredient(ing.name)
              const category = categorizeIngredient(ing.name)

              if (!ingredientMap[normalized]) {
                ingredientMap[normalized] = {
                  name: ing.name,
                  category,
                  quantity: ing.quantity || 0,
                  unit: ing.unit || '',
                }
              } else {
                // If units match, sum quantities
                if (ingredientMap[normalized].unit === (ing.unit || '')) {
                  ingredientMap[normalized].quantity += ing.quantity || 0
                } else {
                  // Different units: create a separate entry with different unit identifier
                  const key = `${normalized}__${ing.unit || 'no-unit'}`
                  if (!ingredientMap[key]) {
                    ingredientMap[key] = {
                      name: `${ing.name}${ing.unit ? ` (${ing.unit})` : ''}`,
                      category,
                      quantity: ing.quantity || 0,
                      unit: ing.unit || '',
                    }
                  } else {
                    ingredientMap[key].quantity += ing.quantity || 0
                  }
                }
              }
            })
          }
        })

        // Group by category
        const categorized = {}
        Object.values(ingredientMap).forEach((ing) => {
          if (!categorized[ing.category]) {
            categorized[ing.category] = []
          }
          categorized[ing.category].push(ing)
        })

        // Sort categories: Produce, Proteins, Dairy, Pantry
        const sortedCategories = {}
        const categoryOrder = ['Produce', 'Proteins', 'Dairy', 'Pantry']
        categoryOrder.forEach((cat) => {
          if (categorized[cat]) {
            sortedCategories[cat] = categorized[cat].sort((a, b) =>
              a.name.localeCompare(b.name)
            )
          }
        })

        setIngredients(sortedCategories)
      } catch (err) {
        console.error('Error loading grocery items:', err)
        setError('Failed to load grocery list')
      } finally {
        setLoading(false)
      }
    }

    loadGroceryItems()
  }, [])

  // Toggle item checked state
  function toggleChecked(itemKey) {
    setCheckedItems((prev) => {
      const newSet = new Set(prev)
      if (newSet.has(itemKey)) {
        newSet.delete(itemKey)
      } else {
        newSet.add(itemKey)
      }
      return newSet
    })
  }

  // Clear checked items
  function clearChecked() {
    setCheckedItems(new Set())
  }

  // Copy unchecked items to clipboard
  function copyToClipboard() {
    let text = ''

    Object.entries(ingredients).forEach(([category, items]) => {
      const uncheckedItems = items.filter(
        (item) => !checkedItems.has(`${category}-${item.name}`)
      )

      if (uncheckedItems.length > 0) {
        text += `${category}:\n`
        uncheckedItems.forEach((item) => {
          if (item.quantity && item.unit) {
            text += `  - ${item.quantity} ${item.unit} ${item.name}\n`
          } else if (item.quantity) {
            text += `  - ${item.quantity} ${item.name}\n`
          } else {
            text += `  - ${item.name}\n`
          }
        })
        text += '\n'
      }
    })

    if (text.trim()) {
      navigator.clipboard.writeText(text.trim()).catch((err) => {
        console.error('Failed to copy:', err)
        alert('Failed to copy to clipboard')
      })
    }
  }

  if (loading) return <div className="grocery-page"><p>Loading...</p></div>

  const hasItems = Object.values(ingredients).some((items) => items.length > 0)

  if (!hasItems) {
    return (
      <div className="grocery-page">
        <h1>Grocery List</h1>
        <div className="empty-state">
          <ShoppingCart size={48} />
          <p>No meals planned for this week.</p>
          <p>Visit the <a href="/plan">weekly planner</a> to get started!</p>
        </div>
      </div>
    )
  }

  return (
    <div className="grocery-page">
      <h1>Grocery List</h1>

      {error && <div className="error-message">{error}</div>}

      {/* Controls */}
      <div className="grocery-controls">
        <button className="btn btn-secondary" onClick={copyToClipboard}>
          <ClipboardCopy size={18} />
          Copy to Clipboard
        </button>
        <button className="btn btn-secondary" onClick={clearChecked}>
          <Trash2 size={18} />
          Clear Checked
        </button>
      </div>

      {/* Categories */}
      {Object.entries(ingredients).map(([category, items]) => (
        <div key={category} className="grocery-category">
          <h2>{category}</h2>
          <ul>
            {items.map((item) => {
              const itemKey = `${category}-${item.name}`
              const isChecked = checkedItems.has(itemKey)

              return (
                <li
                  key={itemKey}
                  className={`grocery-item ${isChecked ? 'checked' : ''}`}
                >
                  <input
                    type="checkbox"
                    id={itemKey}
                    checked={isChecked}
                    onChange={() => toggleChecked(itemKey)}
                  />
                  <label htmlFor={itemKey}>
                    {item.quantity && item.unit
                      ? `${item.quantity} ${item.unit} ${item.name}`
                      : item.quantity
                      ? `${item.quantity} ${item.name}`
                      : item.name}
                  </label>
                </li>
              )
            })}
          </ul>
        </div>
      ))}
    </div>
  )
}

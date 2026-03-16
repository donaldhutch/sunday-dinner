import { useState, useEffect } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { Plus, Pencil, Trash2, Search } from 'lucide-react'

export default function Recipes() {
  const [dishes, setDishes] = useState([])
  const [filteredDishes, setFilteredDishes] = useState([])
  const [searchTerm, setSearchTerm] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)
  const navigate = useNavigate()

  useEffect(() => {
    fetchDishes()
  }, [])

  const fetchDishes = async () => {
    try {
      setLoading(true)
      setError('')
      const { data, error: fetchError } = await supabase
        .from('dishes')
        .select('*')
        .order('name', { ascending: true })

      if (fetchError) throw fetchError
      setDishes(data || [])
      setFilteredDishes(data || [])
    } catch (err) {
      setError(err.message || 'Failed to fetch dishes')
      console.error('Error fetching dishes:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = (value) => {
    setSearchTerm(value)
    const term = value.toLowerCase()

    const filtered = dishes.filter((dish) => {
      const nameMatch = dish.name.toLowerCase().includes(term)
      const tagsMatch =
        dish.tags &&
        Array.isArray(dish.tags) &&
        dish.tags.some((tag) => tag.toLowerCase().includes(term))
      return nameMatch || tagsMatch
    })

    setFilteredDishes(filtered)
  }

  const handleDelete = async (id) => {
    try {
      const { error: deleteError } = await supabase
        .from('dishes')
        .delete()
        .eq('id', id)

      if (deleteError) throw deleteError

      setDishes(dishes.filter((dish) => dish.id !== id))
      setFilteredDishes(filteredDishes.filter((dish) => dish.id !== id))
      setDeleteConfirm(null)
    } catch (err) {
      setError(err.message || 'Failed to delete dish')
      console.error('Error deleting dish:', err)
    }
  }

  const truncateDescription = (text, maxLength = 100) => {
    if (!text) return ''
    return text.length > maxLength ? text.substring(0, maxLength) + '...' : text
  }

  return (
    <div className="recipes-page">
      <div className="recipes-header">
        <h1>Recipe Book</h1>
        <Link to="/recipes/new" className="btn btn-primary">
          <Plus size={20} />
          Add New Dish
        </Link>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="search-container">
        <Search size={20} className="search-icon" />
        <input
          type="text"
          placeholder="Search by name or tag..."
          value={searchTerm}
          onChange={(e) => handleSearch(e.target.value)}
          className="search-input"
        />
      </div>

      {loading ? (
        <div className="loading">Loading recipes...</div>
      ) : filteredDishes.length === 0 ? (
        <div className="empty-state">
          {dishes.length === 0 ? (
            <>
              <p>No recipes yet. Create your first dish!</p>
              <Link to="/recipes/new" className="btn btn-primary">
                <Plus size={20} />
                Add New Dish
              </Link>
            </>
          ) : (
            <p>No recipes match your search.</p>
          )}
        </div>
      ) : (
        <div className="recipe-grid">
          {filteredDishes.map((dish) => (
            <div key={dish.id} className="dish-card">
              <div className="dish-card-header">
                <h3 className="dish-name">{dish.name}</h3>
                <div className="dish-actions">
                  <Link
                    to={`/recipes/${dish.id}/edit`}
                    className="btn btn-icon"
                    title="Edit"
                  >
                    <Pencil size={18} />
                  </Link>
                  <button
                    onClick={() => setDeleteConfirm(dish.id)}
                    className="btn btn-icon btn-danger"
                    title="Delete"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              {dish.tags && dish.tags.length > 0 && (
                <div className="dish-tags">
                  {dish.tags.map((tag, idx) => (
                    <span key={idx} className="tag-chip">
                      {tag}
                    </span>
                  ))}
                </div>
              )}

              {dish.description && (
                <p className="dish-description">
                  {truncateDescription(dish.description)}
                </p>
              )}

              {deleteConfirm === dish.id && (
                <div className="delete-confirm">
                  <p>Delete "{dish.name}"?</p>
                  <div className="confirm-actions">
                    <button
                      onClick={() => handleDelete(dish.id)}
                      className="btn btn-danger btn-small"
                    >
                      Delete
                    </button>
                    <button
                      onClick={() => setDeleteConfirm(null)}
                      className="btn btn-secondary btn-small"
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

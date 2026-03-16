import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  arrayMove,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { Plus, X, GripVertical, Trash2 } from 'lucide-react'

function SortableStep({ step, index, onRemove, onTextChange }) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: step.id })

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
  }

  return (
    <div ref={setNodeRef} style={style} className="instruction-step">
      <div className="drag-handle" {...attributes} {...listeners}>
        <GripVertical size={18} />
      </div>
      <span className="step-number">{index + 1}</span>
      <textarea
        value={step.text}
        onChange={(e) => onTextChange(index, e.target.value)}
        placeholder={`Step ${index + 1}...`}
        rows="2"
      />
      <button
        type="button"
        onClick={() => onRemove(index)}
        className="btn-icon"
        title="Remove step"
      >
        <X size={18} />
      </button>
    </div>
  )
}

export default function DishForm() {
  const { id } = useParams()
  const navigate = useNavigate()
  const [isEditMode, setIsEditMode] = useState(!!id)
  const [loading, setLoading] = useState(isEditMode)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [formData, setFormData] = useState({
    name: '',
    description: '',
    servings: 2,
    tags: [],
    ingredients: [],
    instructions: [],
  })

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor)
  )

  useEffect(() => {
    if (isEditMode) {
      fetchDish()
    }
  }, [id, isEditMode])

  const fetchDish = async () => {
    try {
      const { data, error: fetchError } = await supabase
        .from('dishes')
        .select('*')
        .eq('id', id)
        .single()

      if (fetchError) throw fetchError

      const dishData = data
      setFormData({
        name: dishData.name || '',
        description: dishData.description || '',
        servings: dishData.servings || 2,
        tags: Array.isArray(dishData.tags)
          ? dishData.tags
          : dishData.tags
            ? dishData.tags.split(',').map((t) => t.trim())
            : [],
        ingredients: Array.isArray(dishData.ingredients)
          ? dishData.ingredients
          : dishData.ingredients || [],
        instructions: Array.isArray(dishData.instructions)
          ? dishData.instructions.map((step, idx) => ({
              id: `step-${idx}`,
              text: typeof step === 'string' ? step : step.text || '',
            }))
          : dishData.instructions || [],
      })
    } catch (err) {
      setError(err.message || 'Failed to load dish')
      console.error('Error fetching dish:', err)
    } finally {
      setLoading(false)
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData((prev) => ({
      ...prev,
      [name]: name === 'servings' ? parseInt(value) || 0 : value,
    }))
  }

  const handleTagsChange = (e) => {
    const value = e.target.value
    const tags = value
      .split(',')
      .map((tag) => tag.trim())
      .filter((tag) => tag !== '')
    setFormData((prev) => ({
      ...prev,
      tags,
    }))
  }

  const handleIngredientChange = (index, field, value) => {
    const newIngredients = [...formData.ingredients]
    if (!newIngredients[index]) {
      newIngredients[index] = { quantity: '', unit: '', name: '' }
    }
    newIngredients[index][field] = value
    setFormData((prev) => ({
      ...prev,
      ingredients: newIngredients,
    }))
  }

  const addIngredient = () => {
    setFormData((prev) => ({
      ...prev,
      ingredients: [
        ...prev.ingredients,
        { quantity: '', unit: '', name: '' },
      ],
    }))
  }

  const removeIngredient = (index) => {
    setFormData((prev) => ({
      ...prev,
      ingredients: prev.ingredients.filter((_, i) => i !== index),
    }))
  }

  const addInstruction = () => {
    const newId = `step-${Date.now()}`
    setFormData((prev) => ({
      ...prev,
      instructions: [...prev.instructions, { id: newId, text: '' }],
    }))
  }

  const removeInstruction = (index) => {
    setFormData((prev) => ({
      ...prev,
      instructions: prev.instructions.filter((_, i) => i !== index),
    }))
  }

  const handleDragEnd = (event) => {
    const { active, over } = event

    if (over && active.id !== over.id) {
      const activeIndex = formData.instructions.findIndex(
        (instr) => (instr.id || instr) === active.id
      )
      const overIndex = formData.instructions.findIndex(
        (instr) => (instr.id || instr) === over.id
      )

      if (activeIndex !== -1 && overIndex !== -1) {
        setFormData((prev) => ({
          ...prev,
          instructions: arrayMove(
            prev.instructions,
            activeIndex,
            overIndex
          ),
        }))
      }
    }
  }

  const updateInstructionText = (index, text) => {
    const newInstructions = [...formData.instructions]
    newInstructions[index].text = text
    setFormData((prev) => ({
      ...prev,
      instructions: newInstructions,
    }))
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')

    if (!formData.name.trim()) {
      setError('Dish name is required')
      return
    }

    setSaving(true)

    try {
      const dataToSave = {
        name: formData.name,
        description: formData.description,
        servings: formData.servings,
        tags: formData.tags,
        ingredients: formData.ingredients.filter(
          (ing) => ing.name.trim() !== ''
        ),
        instructions: formData.instructions.map((instr) =>
          typeof instr === 'string' ? instr : instr.text
        ),
      }

      let result
      if (isEditMode) {
        result = await supabase
          .from('dishes')
          .update(dataToSave)
          .eq('id', id)
      } else {
        result = await supabase.from('dishes').insert(dataToSave)
      }

      if (result.error) throw result.error

      navigate('/recipes')
    } catch (err) {
      setError(err.message || 'Failed to save dish')
      console.error('Error saving dish:', err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return <div className="loading">Loading dish...</div>
  }

  return (
    <div className="dish-form-page">
      <h1>{isEditMode ? 'Edit Dish' : 'Add New Dish'}</h1>

      {error && <div className="error-message">{error}</div>}

      <form onSubmit={handleSave} className="dish-form">
        <div className="form-group">
          <label htmlFor="name">Dish Name *</label>
          <input
            id="name"
            type="text"
            name="name"
            value={formData.name}
            onChange={handleInputChange}
            placeholder="e.g., Classic Lasagna"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            value={formData.description}
            onChange={handleInputChange}
            placeholder="Describe your dish..."
            rows="4"
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="servings">Servings</label>
            <input
              id="servings"
              type="number"
              name="servings"
              value={formData.servings}
              onChange={handleInputChange}
              min="1"
            />
          </div>

          <div className="form-group">
            <label htmlFor="tags">Tags (comma-separated)</label>
            <input
              id="tags"
              type="text"
              value={formData.tags.join(', ')}
              onChange={handleTagsChange}
              placeholder="e.g., Italian, Vegetarian, Easy"
            />
          </div>
        </div>

        <div className="ingredients-section">
          <h2>Ingredients</h2>
          <div className="ingredients-list">
            {formData.ingredients.map((ingredient, index) => (
              <div key={index} className="ingredient-row">
                <input
                  type="number"
                  value={ingredient.quantity}
                  onChange={(e) =>
                    handleIngredientChange(index, 'quantity', e.target.value)
                  }
                  placeholder="Qty"
                  step="0.01"
                  className="ingredient-quantity"
                />
                <input
                  type="text"
                  value={ingredient.unit}
                  onChange={(e) =>
                    handleIngredientChange(index, 'unit', e.target.value)
                  }
                  placeholder="Unit (cup, tsp, etc.)"
                  className="ingredient-unit"
                />
                <input
                  type="text"
                  value={ingredient.name}
                  onChange={(e) =>
                    handleIngredientChange(index, 'name', e.target.value)
                  }
                  placeholder="Ingredient name"
                  className="ingredient-name"
                />
                <button
                  type="button"
                  onClick={() => removeIngredient(index)}
                  className="btn btn-icon btn-danger"
                  title="Remove ingredient"
                >
                  <X size={18} />
                </button>
              </div>
            ))}
          </div>
          <button
            type="button"
            onClick={addIngredient}
            className="btn btn-secondary"
          >
            <Plus size={18} />
            Add Ingredient
          </button>
        </div>

        <div className="instructions-section">
          <h2>Instructions</h2>
          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={formData.instructions.map((i) => i.id || i)}
              strategy={verticalListSortingStrategy}
            >
              <div className="instructions-list">
                {formData.instructions.map((instruction, index) => (
                  <SortableStep
                    key={instruction.id}
                    step={instruction}
                    index={index}
                    onRemove={removeInstruction}
                    onTextChange={updateInstructionText}
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
          <button
            type="button"
            onClick={addInstruction}
            className="btn btn-secondary"
          >
            <Plus size={18} />
            Add Step
          </button>
        </div>

        <div className="form-actions">
          <button type="submit" className="btn btn-primary" disabled={saving}>
            {saving
              ? 'Saving...'
              : isEditMode
                ? 'Update Dish'
                : 'Create Dish'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/recipes')}
            className="btn btn-secondary"
            disabled={saving}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  )
}

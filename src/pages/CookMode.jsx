import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Minus, Plus } from 'lucide-react';
import { supabase } from '../lib/supabase';

export default function CookMode() {
  const { dishId } = useParams();
  const navigate = useNavigate();
  const [dish, setDish] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentServings, setCurrentServings] = useState(null);
  const [completedSteps, setCompletedSteps] = useState(new Set());

  useEffect(() => {
    const fetchDish = async () => {
      try {
        setLoading(true);
        setError(null);

        const { data, error: queryError } = await supabase
          .from('dishes')
          .select('*')
          .eq('id', dishId)
          .single();

        if (queryError) throw queryError;
        if (!data) throw new Error('Dish not found');

        setDish(data);
        setCurrentServings(data.servings || 2);
      } catch (err) {
        setError(err.message || 'Failed to load dish');
      } finally {
        setLoading(false);
      }
    };

    fetchDish();
  }, [dishId]);

  const handleMinus = () => {
    setCurrentServings((prev) => Math.max(1, prev - 1));
  };

  const handlePlus = () => {
    setCurrentServings((prev) => Math.min(20, prev + 1));
  };

  const toggleStepCompletion = (stepIndex) => {
    setCompletedSteps((prev) => {
      const updated = new Set(prev);
      if (updated.has(stepIndex)) {
        updated.delete(stepIndex);
      } else {
        updated.add(stepIndex);
      }
      return updated;
    });
  };

  const scaleQuantity = (quantity) => {
    if (!dish || currentServings === null) return quantity;
    const scaled = (quantity * currentServings) / dish.servings;
    // Round to 2 decimal places and strip trailing zeros
    const rounded = Math.round(scaled * 100) / 100;
    return rounded.toString().replace(/\.?0+$/, '');
  };

  if (loading) {
    return (
      <div className="cook-page">
        <div className="loading-state">
          <p>Loading recipe...</p>
        </div>
      </div>
    );
  }

  if (error || !dish) {
    return (
      <div className="cook-page">
        <div className="error-state">
          <p>{error || 'Recipe not found'}</p>
          <button className="btn" onClick={() => navigate('/plan')}>
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="cook-page">
      <div className="cook-header">
        <button
          className="btn btn-icon"
          onClick={() => navigate('/plan')}
          aria-label="Go back"
        >
          <ArrowLeft size={28} />
        </button>
        <h1 className="cook-title">{dish.name}</h1>
        <div className="header-spacer"></div>
      </div>

      <div className="serving-control">
        <span className="serving-label">Servings</span>
        <div className="serving-buttons">
          <button
            className="btn btn-icon"
            onClick={handleMinus}
            disabled={currentServings <= 1}
            aria-label="Decrease servings"
          >
            <Minus size={24} />
          </button>
          <span className="serving-count">{currentServings}</span>
          <button
            className="btn btn-icon"
            onClick={handlePlus}
            disabled={currentServings >= 20}
            aria-label="Increase servings"
          >
            <Plus size={24} />
          </button>
        </div>
      </div>

      {dish.ingredients && dish.ingredients.length > 0 && (
        <div className="cook-ingredients">
          <h2 className="section-title">Ingredients</h2>
          <ul className="ingredient-list">
            {dish.ingredients.map((ingredient, index) => (
              <li key={index} className="cook-ingredient-item">
                <span className="ingredient-quantity">
                  {scaleQuantity(ingredient.quantity)}
                </span>
                <span className="ingredient-unit">{ingredient.unit}</span>
                <span className="ingredient-name">{ingredient.name}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {dish.instructions && dish.instructions.length > 0 && (
        <div className="cook-steps">
          <h2 className="section-title">Instructions</h2>
          <ol className="steps-list">
            {dish.instructions.map((step, index) => (
              <li
                key={index}
                className={`cook-step ${completedSteps.has(index) ? 'completed' : ''}`}
                onClick={() => toggleStepCompletion(index)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    toggleStepCompletion(index);
                  }
                }}
              >
                <span className="step-number">{index + 1}</span>
                <span className="step-text">{step}</span>
              </li>
            ))}
          </ol>
        </div>
      )}
    </div>
  );
}

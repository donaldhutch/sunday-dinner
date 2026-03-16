import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Recipes from './pages/Recipes'
import DishForm from './pages/DishForm'
import WeeklyPlanner from './pages/WeeklyPlanner'
import GroceryList from './pages/GroceryList'
import CookMode from './pages/CookMode'
import './styles/app.css'

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route
            element={
              <ProtectedRoute>
                <Layout />
              </ProtectedRoute>
            }
          >
            <Route path="/recipes" element={<Recipes />} />
            <Route path="/recipes/new" element={<DishForm />} />
            <Route path="/recipes/:id/edit" element={<DishForm />} />
            <Route path="/plan" element={<WeeklyPlanner />} />
            <Route path="/groceries" element={<GroceryList />} />
            <Route path="/cook/:dishId" element={<CookMode />} />
          </Route>
          <Route path="*" element={<Navigate to="/plan" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

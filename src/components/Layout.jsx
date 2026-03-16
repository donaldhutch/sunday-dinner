import { Outlet, NavLink, useLocation } from 'react-router-dom'
import { BookOpen, CalendarDays, ShoppingCart, LogOut } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'

const navItems = [
  { to: '/recipes', label: 'Recipes', icon: BookOpen },
  { to: '/plan', label: 'Plan', icon: CalendarDays },
  { to: '/groceries', label: 'Groceries', icon: ShoppingCart },
]

export default function Layout() {
  const { signOut } = useAuth()
  const location = useLocation()
  const isCookMode = location.pathname.startsWith('/cook/')

  if (isCookMode) {
    return <Outlet />
  }

  return (
    <div className="app-layout">
      <header className="top-nav">
        <NavLink to="/plan" className="logo">Sunday Dinner</NavLink>
        <nav className="desktop-nav">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
            >
              <Icon size={18} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
        <button className="btn-icon sign-out-btn" onClick={signOut} title="Sign out">
          <LogOut size={18} />
        </button>
      </header>

      <main className="main-content">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) => `bottom-nav-item ${isActive ? 'active' : ''}`}
          >
            <Icon size={22} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}

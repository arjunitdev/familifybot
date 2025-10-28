import { useAuth } from '../context/AuthContext'
import { LogOut, User, Home } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'

export default function Header() {
  const { user, signOut, isGuest } = useAuth()
  const location = useLocation()
  
  // Get first letter of email or name for avatar
  const getInitial = () => {
    if (isGuest) return 'G'
    if (!user?.email) return '?'
    return user.email[0].toUpperCase()
  }

  return (
    <header className="bg-white shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          {/* Avatar */}
          <div className="w-8 h-8 rounded-full bg-indigo-600 flex items-center justify-center">
            <span className="text-white font-medium">{getInitial()}</span>
          </div>
          
          {/* User Info */}
          <div>
            <p className="text-sm font-medium text-gray-900">
              {isGuest ? 'Guest User' : user?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-4">
          {/* Home Button - only show if not on the age-group page */}
          {location.pathname !== '/age-group' && (
            <Link
              to="/age-group"
              className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-white bg-[#4285F4] hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
            >
              <Home className="h-4 w-4 mr-2" />
              Home
            </Link>
          )}

          {/* Logout Button */}
          <button
            onClick={signOut}
            className="inline-flex items-center px-3 py-1.5 border border-transparent text-sm font-medium rounded-md text-gray-700 bg-gray-100 hover:bg-gray-200 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500"
          >
            <LogOut className="h-4 w-4 mr-2" />
            {isGuest ? 'Exit Guest Mode' : 'Sign Out'}
          </button>
        </div>
      </div>
    </header>
  )
} 
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import Header from './Header'

interface ProtectedRouteProps {
  children: React.ReactNode;
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
  const { user, loading, isGuest } = useAuth()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-indigo-500" />
      </div>
    )
  }

  if (!user && !isGuest) {
    return <Navigate to="/signin" />
  }

  return (
    <div>
      <Header />
      {children}
    </div>
  )
}

export default ProtectedRoute 
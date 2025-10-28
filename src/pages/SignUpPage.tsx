import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'

export default function SignUpPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const { signUpWithEmail, signInWithGoogle } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    try {
      setError(null)
      setSuccess(null)
      setLoading(true)
      await signUpWithEmail(email, password)
      setSuccess('Please check your email for verification link')
    } catch (error) {
      if (error instanceof Error) {
        if (error.message.includes('verification')) {
          setSuccess(error.message)
        } else {
          setError(error.message)
        }
      } else {
        setError('An unexpected error occurred')
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSignIn = async () => {
    try {
      setError(null)
      setSuccess(null)
      setLoading(true)
      await signInWithGoogle()
    } catch (error) {
      setError(error instanceof Error ? error.message : 'An error occurred')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div
      className="
        min-h-screen flex items-center justify-center
        bg-gradient-to-br from-red-500 via-purple-600 to-red-400
        bg-[url('/cartoon-space.png')] bg-cover bg-center
        p-4
      "
    >
      <div className="max-w-md w-full space-y-8 bg-white/80 rounded-3xl p-8 shadow-2xl">
        <h2 className="text-center text-4xl text-purple-700">🌟 Join the Flock!</h2>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {error && <div className="text-sm text-red-600">{error}</div>}
          {success && <div className="text-sm text-green-600">{success}</div>}

          <input
            type="email"
            placeholder="✉️ Email"
            value={email}
            onChange={e => setEmail(e.target.value)}
            className="
              w-full px-4 py-3 rounded-full border-2 border-red-300
              focus:outline-none focus:border-red-500 placeholder-red-300
            "
          />

          <input
            type="password"
            placeholder="🔑 Password"
            value={password}
            onChange={e => setPassword(e.target.value)}
            className="
              w-full px-4 py-3 rounded-full border-2 border-purple-300
              focus:outline-none focus:border-purple-500 placeholder-purple-300
            "
          />

          <button
            type="submit"
            disabled={loading}
            className="
              w-full py-3 rounded-full bg-purple-600 text-white
              hover:bg-purple-700 transition
            "
          >
            {loading ? 'Creating…' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center text-sm">
          Already have an account?{' '}
          <Link to="/signin" className="text-red-700 underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  )
} 
'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { supabase } from '@/lib/supabase'

type Mode = 'login' | 'signup'

export default function LoginPage() {
  const [mode,     setMode]     = useState<Mode>('login')
  const [email,    setEmail]    = useState('')
  const [password, setPassword] = useState('')
  const [loading,  setLoading]  = useState(false)
  const [message,  setMessage]  = useState('')
  const [isError,  setIsError]  = useState(false)
  const router = useRouter()

  // If already logged in, go straight to dashboard
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) router.push('/dashboard')
    })
  }, [router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setMessage('')
    setIsError(false)

    if (mode === 'login') {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      })
      if (error) {
        setMessage(error.message)
        setIsError(true)
      } else {
        router.push('/dashboard')
      }
    } else {
      const { error } = await supabase.auth.signUp({
        email,
        password,
      })
      if (error) {
        setMessage(error.message)
        setIsError(true)
      } else {
        setMessage(
          '✅ Account created! Check your email for a confirmation link, then come back and log in.'
        )
        setIsError(false)
      }
    }

    setLoading(false)
  }

  const switchMode = () => {
    setMode(mode === 'login' ? 'signup' : 'login')
    setMessage('')
    setIsError(false)
  }

  return (
    <div className="min-h-screen bg-gray-900 flex items-center
      justify-center p-4">

      <div className="w-full max-w-md">

        {/* Card */}
        <div className="bg-white rounded-2xl shadow-2xl p-8">

          {/* Logo */}
          <div className="flex items-center gap-3 mb-8">
            <div className="w-10 h-10 bg-red-500 rounded-xl flex items-center
              justify-center font-bold text-white text-sm flex-shrink-0">
              RF
            </div>
            <div>
              <p className="font-bold text-gray-900 leading-tight">
                ResponseFirst Live Desk
              </p>
              <p className="text-xs text-gray-400">Know who to call first.</p>
            </div>
          </div>

          {/* Title */}
          <h1 className="text-2xl font-bold text-gray-900 mb-6">
            {mode === 'login' ? 'Sign in to your desk' : 'Create your account'}
          </h1>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Email address
              </label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="you@roofingcompany.com"
                className="w-full px-4 py-3 border border-gray-200 rounded-xl
                  text-sm focus:outline-none focus:ring-2 focus:ring-gray-300
                  transition"
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">
                Password
              </label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                placeholder={mode === 'signup' ? 'Minimum 6 characters' : 'Your password'}
                minLength={6}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl
                  text-sm focus:outline-none focus:ring-2 focus:ring-gray-300
                  transition"
              />
            </div>

            {/* Message */}
            {message && (
              <div className={`text-sm px-4 py-3 rounded-xl border ${
                isError
                  ? 'bg-red-50 text-red-700 border-red-200'
                  : 'bg-green-50 text-green-700 border-green-200'
              }`}>
                {message}
              </div>
            )}

            {/* Submit */}
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3 bg-gray-900 hover:bg-gray-700 text-white
                rounded-xl font-semibold text-sm transition disabled:opacity-50
                disabled:cursor-not-allowed"
            >
              {loading
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In →'
                  : 'Create Account →'
              }
            </button>
          </form>

          {/* Switch mode */}
          <p className="text-center text-sm text-gray-500 mt-6">
            {mode === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}
            <button
              onClick={switchMode}
              className="text-gray-900 font-semibold underline
                hover:no-underline transition"
            >
              {mode === 'login' ? 'Create one' : 'Sign in'}
            </button>
          </p>

        </div>

        {/* Footer */}
        <p className="text-center text-xs text-gray-500 mt-6">
          ResponseFirst Live Desk · Secure login powered by Supabase
        </p>

      </div>
    </div>
  )
}
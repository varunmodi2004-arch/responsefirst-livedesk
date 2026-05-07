'use client'

import { useAuth } from './AuthProvider'

export default function Header() {
  const { user, signOut } = useAuth()

  const handleSignOut = async () => {
    await signOut()
    window.location.href = '/login'
  }

  // Get a short display name from email
  const displayName = user?.email
    ? user.email.split('@')[0]
    : 'Contractor'

  return (
    <header className="bg-gray-900 text-white px-6 py-4 flex items-center
      justify-between shadow-lg">

      {/* Left — Logo */}
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-red-500 rounded-lg flex items-center
          justify-center font-bold text-sm flex-shrink-0">
          RF
        </div>
        <div>
          <h1 className="text-base font-bold leading-tight tracking-tight">
            ResponseFirst Live Desk
          </h1>
          <p className="text-xs text-gray-400">Know who to call first.</p>
        </div>
      </div>

      {/* Right — User + Live + Logout */}
      <div className="flex items-center gap-4">

        {/* Live indicator */}
        <div className="flex items-center gap-2">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-xs text-gray-400 hidden sm:inline">Live</span>
        </div>

        {/* User info */}
        {user && (
          <div className="hidden sm:flex items-center gap-2 px-3 py-1.5
            bg-gray-800 rounded-lg border border-gray-700">
            <div className="w-6 h-6 bg-red-500 rounded-full flex items-center
              justify-center text-xs font-bold text-white">
              {displayName.charAt(0).toUpperCase()}
            </div>
            <span className="text-sm text-gray-300 max-w-[140px] truncate">
              {user.email}
            </span>
          </div>
        )}

        {/* Sign out */}
        <button
          onClick={handleSignOut}
          className="text-xs text-gray-400 hover:text-white px-3 py-1.5
            rounded-lg border border-gray-700 hover:border-gray-500
            transition flex items-center gap-1.5"
        >
          <span>Sign out</span>
          <span>→</span>
        </button>

      </div>
    </header>
  )
}
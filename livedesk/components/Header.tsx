export default function Header() {
  return (
    <header className="bg-gray-900 text-white px-6 py-4 flex items-center justify-between shadow-lg">
      <div className="flex items-center gap-3">
        <div className="w-9 h-9 bg-red-500 rounded-lg flex items-center justify-center font-bold text-sm flex-shrink-0">
          RF
        </div>
        <div>
          <h1 className="text-base font-bold leading-tight tracking-tight">
            ResponseFirst Live Desk
          </h1>
          <p className="text-xs text-gray-400">Know who to call first.</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
        <span className="text-xs text-gray-400">Live</span>
      </div>
    </header>
  )
}
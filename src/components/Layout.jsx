const TABS = [
  { id: 'carga', label: 'Carga Diaria', icon: '📝' },
  { id: 'listado', label: 'Listado', icon: '📋' },
  { id: 'metricas', label: 'Métricas', icon: '📊' },
]

export default function Layout({ activeTab, onTabChange, children }) {
  return (
    <div className="min-h-screen bg-gray-950 text-gray-100">
      <header className="border-b border-gray-800 bg-gray-900/80 backdrop-blur sticky top-0 z-10">
        <div className="max-w-3xl mx-auto px-4">
          <div className="flex items-center justify-between h-14">
            <h1 className="text-lg font-semibold text-white">💰 Propinas</h1>
            <nav className="flex gap-1">
              {TABS.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => onTabChange(tab.id)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    activeTab === tab.id
                      ? 'bg-violet-600 text-white'
                      : 'text-gray-400 hover:text-white hover:bg-gray-800'
                  }`}
                >
                  <span className="hidden sm:inline">{tab.icon} </span>
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>
        </div>
      </header>
      <main className="max-w-3xl mx-auto px-4 py-6">{children}</main>
    </div>
  )
}

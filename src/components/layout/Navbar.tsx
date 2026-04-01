interface NavbarProps {
  activeView: string
  onNavigate: (view: string) => void
}

const TABS = [
  { key: 'overview', label: '总览' },
  { key: 'people', label: '人员' },
  { key: 'articles', label: '稿件' },
  { key: 'tasks', label: '任务' },
]

export default function Navbar({ activeView, onNavigate }: NavbarProps) {
  function isActive(key: string) {
    return activeView === key || (key === 'articles' && activeView === 'api')
  }

  return (
    <div className="bg-white border-b border-neutral-200 px-4 sm:px-6 py-3 flex items-center justify-between">
      <div className="flex items-center gap-4 sm:gap-8 overflow-x-auto min-w-0">
        <span className="text-lg font-medium shrink-0">编辑部</span>
        <div className="flex gap-1">
          {TABS.map(tab => (
            <button
              key={tab.key}
              onClick={() => onNavigate(tab.key)}
              className={`px-3 sm:px-4 py-1.5 rounded text-sm transition-colors whitespace-nowrap ${
                isActive(tab.key)
                  ? 'bg-neutral-100 text-neutral-900'
                  : 'text-neutral-500 hover:text-neutral-700'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>
      <button
        onClick={() => onNavigate('admin')}
        className="flex items-center gap-2 sm:gap-3 shrink-0 ml-2 hover:opacity-80 transition-opacity"
      >
        <span className="text-sm text-neutral-500 hidden sm:inline">管理员</span>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm ${
          activeView === 'admin' ? 'bg-neutral-800 text-white' : 'bg-neutral-200 text-neutral-600'
        }`}>
          陈
        </div>
      </button>
    </div>
  )
}

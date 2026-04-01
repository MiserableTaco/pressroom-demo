import { useState } from 'react'
import Navbar from './components/layout/Navbar'
import Overview from './pages/Overview'
import People from './pages/People'
import Articles from './pages/Articles'
import Tasks from './pages/Tasks'
import ApiDocs from './pages/ApiDocs'
import Admin from './pages/Admin'
import { useStore } from './hooks/useStore'

type View = 'overview' | 'people' | 'articles' | 'tasks' | 'api' | 'admin'

export default function App() {
  const [activeView, setActiveView] = useState<View>('overview')
  const store = useStore()

  const navigate = (view: string) => setActiveView(view as View)

  const pages: Record<View, React.ReactNode> = {
    overview: <Overview store={store} onNavigate={navigate} />,
    people:   <People store={store} onNavigate={navigate} />,
    articles: <Articles store={store} onNavigate={navigate} />,
    tasks:    <Tasks store={store} />,
    api:      <ApiDocs onNavigate={navigate} />,
    admin:    <Admin />,
  }

  return (
    <div className="min-h-screen bg-[#f5f5f5]">
      <Navbar activeView={activeView} onNavigate={navigate} />
      <div className="max-w-7xl mx-auto p-4 sm:p-6">
        {pages[activeView]}
      </div>
    </div>
  )
}

import { Navigate, Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import Dashboard from '@/pages/Dashboard'
import Planner from '@/pages/Planner'
import French from '@/pages/French'
import Fitness from '@/pages/Fitness'
import Assistant from '@/pages/Assistant'
import Progress from '@/pages/Progress'

export default function App() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="planner" element={<Planner />} />
        <Route path="french" element={<French />} />
        <Route path="fitness" element={<Fitness />} />
        <Route path="assistant" element={<Assistant />} />
        <Route path="progress" element={<Progress />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}

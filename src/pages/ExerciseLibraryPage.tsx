import { useNavigate } from 'react-router-dom'
import { PageHeader } from '../components/ui/PageHeader'
import { ExercisePickerList } from '../components/exercise/ExercisePickerList'

export default function ExerciseLibraryPage() {
  const navigate = useNavigate()

  return (
    <div className="animate-[fade-in_0.2s_ease-out]">
      <PageHeader title="Exercises" subtitle="Browse the full exercise library" />
      <ExercisePickerList onSelect={(ex) => navigate(`/exercises/${ex.id}`)} />
    </div>
  )
}

import { Link, useNavigate } from 'react-router-dom'
import { Layers, Plus, Trash2 } from 'lucide-react'
import { useAppData } from '../hooks/useAppData'
import { PageHeader } from '../components/ui/PageHeader'
import { Card } from '../components/ui/Card'
import { Button } from '../components/ui/Button'
import { EmptyState } from '../components/ui/EmptyState'

export default function TemplatesPage() {
  const { data, deleteTemplate } = useAppData()
  const navigate = useNavigate()

  return (
    <div className="animate-[fade-in_0.2s_ease-out]">
      <PageHeader
        title="Templates"
        subtitle="Save routines for quick starts"
        back
        action={
          <Button size="sm" onClick={() => navigate('/templates/new')}>
            <Plus size={16} /> New
          </Button>
        }
      />

      {data.templates.length === 0 ? (
        <EmptyState
          icon={<Layers size={40} strokeWidth={1.5} />}
          title="No templates yet."
          description="Save a routine like Push Day or Leg Day to start workouts in one tap."
          action={
            <Button onClick={() => navigate('/templates/new')}>
              <Plus size={16} /> Create Template
            </Button>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {data.templates.map((t) => (
            <Card key={t.id} className="p-4 flex items-center justify-between">
              <Link to={`/templates/${t.id}`} className="min-w-0 flex-1">
                <p className="font-semibold text-sm">{t.name}</p>
                <p className="text-xs text-(--color-text-faint) mt-0.5">
                  {t.exerciseIds.length} exercises · {t.muscleGroups.join(', ')}
                </p>
              </Link>
              <button
                onClick={() => {
                  if (confirm(`Delete template "${t.name}"?`)) deleteTemplate(t.id)
                }}
                aria-label="Delete template"
                className="h-9 w-9 flex items-center justify-center text-(--color-text-faint) hover:text-(--color-danger) shrink-0"
              >
                <Trash2 size={16} />
              </button>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

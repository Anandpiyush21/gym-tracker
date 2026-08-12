import { useEffect } from 'react'
import { useAppData } from '../hooks/useAppData'

export function ThemeEffect() {
  const { data } = useAppData()

  useEffect(() => {
    document.documentElement.dataset.theme = data.settings.theme
  }, [data.settings.theme])

  return null
}

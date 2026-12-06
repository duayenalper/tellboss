import { useEffect } from 'react'

export function Seo({ title }: { title: string }) {
  useEffect(() => {
    document.title = title ? `${title} · TellBoss` : 'TellBoss'
  }, [title])
  return null
}

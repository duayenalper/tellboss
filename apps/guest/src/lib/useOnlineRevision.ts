import { useEffect, useState } from 'react'

// Re-run failed initial reads when the browser regains connectivity.
// Never replay user submissions automatically.
export function useOnlineRevision() {
  const [revision, setRevision] = useState(0)
  useEffect(() => {
    const online = () => setRevision(current => current + 1)
    window.addEventListener('online', online)
    return () => window.removeEventListener('online', online)
  }, [])
  return revision
}

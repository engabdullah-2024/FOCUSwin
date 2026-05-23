import { useEffect } from 'react'
import { useUIStore } from '../store/useStore'

export function useKeyboardShortcuts() {
  const { setActivePage, toggleTheme } = useUIStore()

  useEffect(() => {
    const handler = (e) => {
      // Only fire when not typing in an input
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) return

      // Alt + key shortcuts
      if (e.altKey) {
        switch (e.key) {
          case 'd': e.preventDefault(); setActivePage('dashboard'); break
          case 't': e.preventDefault(); setActivePage('tasks'); break
          case 'p': e.preventDefault(); setActivePage('progress'); break
          case 'f': e.preventDefault(); setActivePage('friends'); break
          case 'r': e.preventDefault(); setActivePage('reports'); break
          case 'm': e.preventDefault(); toggleTheme(); break
        }
      }
    }
    window.addEventListener('keydown', handler)
    return () => window.removeEventListener('keydown', handler)
  }, [])
}

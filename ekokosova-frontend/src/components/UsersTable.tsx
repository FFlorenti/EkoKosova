import { useCallback, useEffect, useState } from 'react'
import { useSession } from '../hooks/useSession'
import { errorMessage, request } from '../services/api'

interface UserRow {
  id: string
  name: string
  email: string
  role: 'User' | 'Admin'
}

export function UsersTable() {
  const me = useSession()
  const [users, setUsers] = useState<UserRow[]>([])
  const [edited, setEdited] = useState<UserRow | null>(null)
  const [error, setError] = useState('')

  const load = useCallback(
    () => request<UserRow[]>('/users').then(setUsers).catch((e) => setError(errorMessage(e))),
    [],
  )

  useEffect(() => {
    void load()
  }, [load])

  async function send(id: string, options: RequestInit) {
    setError('')
    try {
      await request<void>(`/users/${id}`, options)
      setEdited(null)
      await load()
    } catch (e) {
      setError(errorMessage(e))
    }
  }

  const save = (u: UserRow) =>
    send(u.id, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: u.name, email: u.email, role: u.role }),
    })

  return (
    <div className="card p-6">
      <h1 className="text-2xl font-semibold">Përdoruesit ({users.length})</h1>
      {error && <p className="mt-3 text-sm text-red-700">{error}</p>}
      <ul className="mt-4 divide-y divide-line">
        {users.map((u) => (
          <li key={u.id} className="flex flex-wrap items-center gap-3 py-4">
            {edited?.id === u.id ? (
              <>
                <input className="rounded-lg border border-line px-3 py-2" aria-label="Emri" value={edited.name}
                  onChange={(e) => setEdited({ ...edited, name: e.target.value })} />
                <input className="rounded-lg border border-line px-3 py-2" aria-label="Email" value={edited.email}
                  onChange={(e) => setEdited({ ...edited, email: e.target.value })} />
                <button type="button" className="btn-primary" onClick={() => save(edited)}>Ruaj</button>
                <button type="button" className="btn-secondary" onClick={() => setEdited(null)}>Anulo</button>
              </>
            ) : (
              <>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold text-ink">{u.name}</p>
                  <p className="truncate text-sm text-muted">
                    {u.email} · {u.role === 'Admin' ? 'Administrator' : 'Qytetar'}
                  </p>
                </div>
                <button type="button" className="btn-secondary" onClick={() => setEdited(u)}>Edito</button>
                {u.id !== me?.id && (
                  <>
                    <button type="button" className="btn-secondary"
                      onClick={() => {
                        if (window.confirm(`Ta ndryshoj rolin e ${u.name}?`))
                          void save({ ...u, role: u.role === 'Admin' ? 'User' : 'Admin' })
                      }}>
                      {u.role === 'Admin' ? 'Hiq admin' : 'Bëje admin'}
                    </button>
                    <button type="button" className="btn border border-red-200 text-red-700 hover:bg-red-50"
                      onClick={() => {
                        if (window.confirm(`Ta fshij ${u.name}?`)) void send(u.id, { method: 'DELETE' })
                      }}>
                      Fshij
                    </button>
                  </>
                )}
              </>
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
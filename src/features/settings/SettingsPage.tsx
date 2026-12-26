import { useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { toast } from 'sonner'
import { PageHeader } from '../../components/layout/AppLayout'
import { Button, Dialog } from '../../components/ui'
import { isMock } from '../../services'
import { resetDb } from '../../services/mock/db'
import { mockControls } from '../../services/mock/service'
import { useAuth } from '../auth/AuthProvider'

export function SettingsPage() {
  const { user, endSession, logout } = useAuth()
  const client = useQueryClient()
  const [confirm, setConfirm] = useState(false)

  const reset = async () => {
    resetDb()
    await logout()
    endSession()
    toast.success('Demo data reset. Log in again.')
  }

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <PageHeader title="Settings" text="Your account details." />
      <section className="card">
        <h2 className="text-lg font-bold">Profile</h2>
        <dl className="mt-3 divide-y divide-line text-sm">
          <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Name</dt><dd className="font-medium">{user!.fullName}</dd></div>
          <div className="flex justify-between gap-4 py-3"><dt className="text-muted">Email</dt><dd className="font-medium break-all">{user!.email}</dd></div>
        </dl>
      </section>
      <section className="card card-mint">
        <h2 className="text-lg font-bold">Not supported yet</h2>
        <p className="mt-2 text-sm">Profile editing, password change or reset, email verification and notification preferences have no backend endpoint, so there are no controls for them.</p>
      </section>
      {isMock && (
        <section className="card card-lavender space-y-3">
          <h2 className="text-lg font-bold">Demo controls</h2>
          <p className="text-sm">Try the error and retry screens, or restore the starting data.</p>
          <div className="flex flex-wrap gap-3">
            <Button onClick={() => { mockControls.failNext = true; client.removeQueries(); toast.info('The next data request will fail once.') }}>Simulate a network error</Button>
            <Button variant="secondary" onClick={() => { mockControls.loseNextPayment = true; toast.info('The next payment will succeed, but its response will be lost. Then press Retry.') }}>Lose the next payment response</Button>
            <Button variant="outline" onClick={() => setConfirm(true)}>Reset demo data</Button>
          </div>
        </section>
      )}
      <Dialog open={confirm} onClose={() => setConfirm(false)} title="Reset demo data?">
        <p className="text-sm">This deletes every demo account, wallet and transaction saved in this browser.</p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setConfirm(false)}>Cancel</Button>
          <Button variant="destructive" onClick={() => void reset()}>Reset</Button>
        </div>
      </Dialog>
    </div>
  )
}

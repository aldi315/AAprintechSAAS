import { getAllUsers, getResellerTenantOptions } from '@/application/queries/admin.queries'
import { requireSuperAdmin } from '@/lib/session'
import { UsersView } from './_components/UsersView'

export default async function AdminUsersPage() {
  const session = await requireSuperAdmin()
  const [users, resellerTenants] = await Promise.all([getAllUsers(), getResellerTenantOptions()])

  return <UsersView currentUserId={session.user.id} users={users} resellerTenants={resellerTenants} />
}

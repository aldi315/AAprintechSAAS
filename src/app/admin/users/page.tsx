import { getAllUsers, getResellerTenantOptions } from '@/application/queries/admin.queries'
import { UsersView } from './_components/UsersView'

export default async function AdminUsersPage() {
  const [users, resellerTenants] = await Promise.all([getAllUsers(), getResellerTenantOptions()])

  return <UsersView users={users} resellerTenants={resellerTenants} />
}

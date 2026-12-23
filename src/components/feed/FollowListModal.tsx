import { t } from '@/i18n'
import { Link } from 'react-router-dom'
import { Avatar } from '@/components/ui/Avatar'
import { Modal } from '@/components/ui/Modal'
import { useDataStore } from '@/stores/dataStore'
import type { User } from '@/types'
import { FollowButton } from './FollowButton'

export function FollowListModal({ userId, mode, open, onClose }: { userId: string; mode: 'followers' | 'following'; open: boolean; onClose: () => void }) {
  const data = useDataStore((s) => s.data)
  const ids = data.follows.filter((f) => (mode === 'followers' ? f.followeeId === userId : f.followerId === userId)).map((f) => (mode === 'followers' ? f.followerId : f.followeeId))
  const users = ids.map((id) => data.users.find((u) => u.id === id)).filter((u): u is User => !!u)
  return (
    <Modal open={open} onClose={onClose} title={mode === 'followers' ? t('follow.followers') : t('follow.following')}>
      {users.length === 0 ? <p className="py-8 text-center text-sm text-slate">{mode === 'followers' ? t('follow.noFollowers') : t('follow.noFollowing')}</p> : (
        <ul className="divide-y divide-asphalt/10">
          {users.map((u) => (
            <li key={u.id} className="flex items-center gap-3 py-3">
              <Link to={`/profile/${u.username}`} onClick={onClose} className="flex min-w-0 flex-1 items-center gap-3">
                <Avatar src={u.avatar} name={u.name} />
                <span className="min-w-0"><span className="block truncate font-semibold">{u.name}</span><span className="block truncate text-sm text-slate">@{u.username}</span></span>
              </Link>
              <FollowButton userId={u.id} />
            </li>
          ))}
        </ul>
      )}
    </Modal>
  )
}

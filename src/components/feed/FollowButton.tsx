import { t } from '@/i18n'
import { Check, UserPlus } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useMe } from '@/hooks/useDb'
import { isFollowing } from '@/services/queries'
import { useDataStore } from '@/stores/dataStore'
import { toast } from '@/stores/uiStore'

/** Follow / unfollow toggle. Renders nothing for the current user's own id. */
export function FollowButton({ userId, size = 'sm' }: { userId: string; size?: 'sm' | 'md' }) {
  const me = useMe()
  const data = useDataStore((s) => s.data)
  const toggle = useDataStore((s) => s.toggleFollow)
  if (!me || me.id === userId) return null
  const following = isFollowing(data, me.id, userId)
  const name = data.users.find((u) => u.id === userId)?.name.split(' ')[0] ?? ''
  return (
    <Button
      size={size} variant={following ? 'outline' : 'dark'} aria-pressed={following}
      icon={following ? <Check size={16} /> : <UserPlus size={16} />}
      onClick={() => { toggle(me.id, userId); toast(following ? t('follow.unfollowed', { name }) : t('follow.followed', { name }), 'info') }}
    >
      {following ? t('follow.following') : t('follow.follow')}
    </Button>
  )
}

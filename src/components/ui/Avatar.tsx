import * as RadixAvatar from '@radix-ui/react-avatar'
import { cn, getInitials, getAvatarColor } from '@/lib/utils'

interface AvatarProps {
  src?: string
  name: string
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl'
  className?: string
}

export function Avatar({ src, name, size = 'md', className }: AvatarProps) {
  const sizes = {
    xs: 'h-6 w-6 text-2xs',
    sm: 'h-8 w-8 text-xs',
    md: 'h-10 w-10 text-sm',
    lg: 'h-12 w-12 text-base',
    xl: 'h-16 w-16 text-lg',
  }

  const initials = getInitials(name)
  const bgColor = getAvatarColor(name)

  return (
    <RadixAvatar.Root
      className={cn(
        'relative inline-flex items-center justify-center rounded-full overflow-hidden',
        sizes[size],
        className
      )}
    >
      <RadixAvatar.Image
        src={src}
        alt={name}
        className="h-full w-full object-cover"
      />
      <RadixAvatar.Fallback
        className={cn(
          'flex h-full w-full items-center justify-center font-medium text-white',
          bgColor
        )}
        delayMs={100}
      >
        {initials}
      </RadixAvatar.Fallback>
    </RadixAvatar.Root>
  )
}

interface AvatarGroupProps {
  users: Array<{ name: string; avatar?: string }>
  max?: number
  size?: AvatarProps['size']
}

export function AvatarGroup({ users, max = 4, size = 'sm' }: AvatarGroupProps) {
  const visible = users.slice(0, max)
  const remaining = users.length - max

  return (
    <div className="flex -space-x-2">
      {visible.map((user, index) => (
        <Avatar
          key={index}
          src={user.avatar}
          name={user.name}
          size={size}
          className="ring-2 ring-white"
        />
      ))}
      {remaining > 0 && (
        <div
          className={cn(
            'flex items-center justify-center rounded-full bg-neutral-200 text-neutral-600 ring-2 ring-white font-medium',
            size === 'sm' ? 'h-8 w-8 text-xs' : 'h-10 w-10 text-sm'
          )}
        >
          +{remaining}
        </div>
      )}
    </div>
  )
}

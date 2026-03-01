import { useEffect, useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Command } from 'cmdk'
import { useUIStore } from '@/stores/uiStore'
import { useAuthStore } from '@/stores/authStore'
import { cn } from '@/lib/utils'
import {
  LayoutDashboard,
  Ticket,
  FolderOpen,
  FolderKanban,
  Search,
  Plus,
  Upload,
  UserPlus,
  FileText,
  Users,
  Settings,
  Keyboard,
} from 'lucide-react'

interface CommandItem {
  id: string
  label: string
  icon: React.ElementType
  shortcut?: string
  action: () => void
  keywords?: string[]
  group: 'navigation' | 'actions' | 'recent'
  roles?: string[]
}

export function CommandPalette() {
  const navigate = useNavigate()
  const { commandPaletteOpen, setCommandPaletteOpen } = useUIStore()
  const { user } = useAuthStore()
  const [search, setSearch] = useState('')

  // Handle keyboard shortcut
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setCommandPaletteOpen(!commandPaletteOpen)
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [commandPaletteOpen, setCommandPaletteOpen])

  const commands: CommandItem[] = useMemo(
    () => [
      // Navigation
      {
        id: 'go-dashboard',
        label: 'Go to Dashboard',
        icon: LayoutDashboard,
        shortcut: 'G D',
        action: () => navigate('/dashboard'),
        group: 'navigation',
      },
      {
        id: 'go-tickets',
        label: 'Go to Tickets',
        icon: Ticket,
        shortcut: 'G T',
        action: () => navigate('/tickets'),
        group: 'navigation',
      },
      {
        id: 'go-documents',
        label: 'Go to Documents',
        icon: FolderOpen,
        shortcut: 'G O',
        action: () => navigate('/documents'),
        group: 'navigation',
      },
      {
        id: 'go-projects',
        label: 'Go to Projects',
        icon: FolderKanban,
        shortcut: 'G P',
        action: () => navigate('/projects'),
        group: 'navigation',
      },
      {
        id: 'go-clients',
        label: 'Go to Clients',
        icon: Users,
        action: () => navigate('/clients'),
        group: 'navigation',
        roles: ['manager', 'admin'],
      },
      {
        id: 'go-settings',
        label: 'Go to Settings',
        icon: Settings,
        action: () => navigate('/settings'),
        group: 'navigation',
      },

      // Actions
      {
        id: 'new-ticket',
        label: 'New Ticket',
        icon: Plus,
        shortcut: 'G N',
        action: () => navigate('/tickets/new'),
        group: 'actions',
        keywords: ['create', 'support', 'help'],
      },
      {
        id: 'upload-document',
        label: 'Upload Document',
        icon: Upload,
        action: () => navigate('/documents/upload'),
        group: 'actions',
        roles: ['manager', 'admin'],
        keywords: ['file', 'share'],
      },
      {
        id: 'invite-client',
        label: 'Invite Client',
        icon: UserPlus,
        action: () => navigate('/clients/invite'),
        group: 'actions',
        roles: ['manager', 'admin'],
        keywords: ['new', 'add', 'user'],
      },
      {
        id: 'keyboard-shortcuts',
        label: 'Keyboard shortcuts',
        icon: Keyboard,
        shortcut: '?',
        action: () => {
          // Open keyboard shortcuts modal
          setCommandPaletteOpen(false)
        },
        group: 'actions',
      },
    ],
    [navigate, setCommandPaletteOpen]
  )

  const filteredCommands = commands.filter((cmd) => {
    if (cmd.roles && user && !cmd.roles.includes(user.role)) {
      return false
    }
    return true
  })

  const handleSelect = (command: CommandItem) => {
    setCommandPaletteOpen(false)
    setSearch('')
    command.action()
  }

  if (!commandPaletteOpen) return null

  return (
    <div className="fixed inset-0 z-[100]">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/50 backdrop-blur-sm animate-fade-in"
        onClick={() => setCommandPaletteOpen(false)}
      />

      {/* Command palette */}
      <div className="absolute left-1/2 top-[20%] -translate-x-1/2 w-full max-w-xl animate-slide-down">
        <Command
          className="bg-white rounded-xl shadow-2xl border border-neutral-200 overflow-hidden"
          shouldFilter={true}
        >
          <div className="flex items-center gap-2 px-4 border-b border-neutral-200">
            <Search className="h-5 w-5 text-neutral-400" />
            <Command.Input
              value={search}
              onValueChange={setSearch}
              placeholder="Search or jump to..."
              className="flex-1 h-14 text-base text-neutral-900 placeholder:text-neutral-400 outline-none bg-transparent"
              autoFocus
            />
            <kbd className="hidden sm:inline-flex px-2 py-1 text-xs text-neutral-400 bg-neutral-100 rounded">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-96 overflow-y-auto p-2 scrollbar-thin">
            <Command.Empty className="py-8 text-center text-sm text-neutral-500">
              No results found.
            </Command.Empty>

            {/* Navigation group */}
            <Command.Group heading="Navigation" className="mb-2">
              <div className="px-2 py-1.5 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Navigation
              </div>
              {filteredCommands
                .filter((cmd) => cmd.group === 'navigation')
                .map((cmd) => (
                  <CommandItem
                    key={cmd.id}
                    command={cmd}
                    onSelect={() => handleSelect(cmd)}
                  />
                ))}
            </Command.Group>

            {/* Actions group */}
            <Command.Group heading="Actions" className="mb-2">
              <div className="px-2 py-1.5 text-xs font-medium text-neutral-500 uppercase tracking-wider">
                Actions
              </div>
              {filteredCommands
                .filter((cmd) => cmd.group === 'actions')
                .map((cmd) => (
                  <CommandItem
                    key={cmd.id}
                    command={cmd}
                    onSelect={() => handleSelect(cmd)}
                  />
                ))}
            </Command.Group>
          </Command.List>

          <div className="flex items-center justify-between px-4 py-2 border-t border-neutral-200 text-xs text-neutral-400">
            <span>
              <kbd className="px-1.5 py-0.5 bg-neutral-100 rounded mr-1">↑↓</kbd>
              to navigate
            </span>
            <span>
              <kbd className="px-1.5 py-0.5 bg-neutral-100 rounded mr-1">↵</kbd>
              to select
            </span>
          </div>
        </Command>
      </div>
    </div>
  )
}

interface CommandItemProps {
  command: CommandItem
  onSelect: () => void
}

function CommandItem({ command, onSelect }: CommandItemProps) {
  const Icon = command.icon

  return (
    <Command.Item
      value={`${command.label} ${command.keywords?.join(' ') || ''}`}
      onSelect={onSelect}
      className={cn(
        'flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer',
        'text-sm text-neutral-700',
        'data-[selected=true]:bg-neutral-100'
      )}
    >
      <Icon className="h-4 w-4 text-neutral-400" />
      <span className="flex-1">{command.label}</span>
      {command.shortcut && (
        <kbd className="text-xs text-neutral-400 bg-neutral-100 px-1.5 py-0.5 rounded">
          {command.shortcut}
        </kbd>
      )}
    </Command.Item>
  )
}

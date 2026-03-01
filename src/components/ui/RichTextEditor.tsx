import { useEffect } from 'react'
import { useEditor, EditorContent } from '@tiptap/react'
import StarterKit from '@tiptap/starter-kit'
import Link from '@tiptap/extension-link'
import Placeholder from '@tiptap/extension-placeholder'
import { cn } from '@/lib/utils'
import { Bold, Italic, List, Link as LinkIcon, Code } from 'lucide-react'

interface RichTextEditorProps {
  content?: string
  onChange?: (html: string) => void
  placeholder?: string
  minHeight?: string
  editable?: boolean
  minimal?: boolean
}

export function RichTextEditor({
  content = '',
  onChange,
  placeholder = 'Write something...',
  minHeight = '120px',
  editable = true,
  minimal = false,
}: RichTextEditorProps) {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: false,
        blockquote: false,
        codeBlock: false,
        horizontalRule: false,
        // Disable link from StarterKit, use custom Link extension
      }),
      Link.configure({
        openOnClick: false,
        HTMLAttributes: {
          class: 'text-brand-600 underline',
        },
      }),
      Placeholder.configure({
        placeholder,
      }),
    ],
    content,
    editable,
    onUpdate: ({ editor }) => {
      onChange?.(editor.getHTML())
    },
    editorProps: {
      attributes: {
        class: cn(
          'prose prose-sm max-w-none focus:outline-none',
          'prose-p:my-2 prose-ul:my-2 prose-li:my-0',
          editable && 'min-h-[80px]'
        ),
        style: `min-height: ${minHeight}`,
      },
    },
  })

  // Sync external content changes (e.g., clearing the editor)
  useEffect(() => {
    if (editor && content !== editor.getHTML()) {
      editor.commands.setContent(content)
    }
  }, [content, editor])

  if (!editor) {
    return null
  }

  const setLink = () => {
    const url = window.prompt('Enter URL')
    if (url) {
      editor.chain().focus().setLink({ href: url }).run()
    }
  }

  return (
    <div
      className={cn(
        'border rounded-lg overflow-hidden transition-colors',
        editable
          ? 'border-neutral-300 focus-within:border-brand-500 focus-within:ring-2 focus-within:ring-brand-500/20'
          : 'border-transparent'
      )}
    >
      {editable && !minimal && (
        <div className="flex items-center gap-1 px-3 py-2 border-b border-neutral-200 bg-neutral-50">
          <ToolbarButton
            active={editor.isActive('bold')}
            onClick={() => editor.chain().focus().toggleBold().run()}
            title="Bold"
          >
            <Bold className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive('italic')}
            onClick={() => editor.chain().focus().toggleItalic().run()}
            title="Italic"
          >
            <Italic className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive('bulletList')}
            onClick={() => editor.chain().focus().toggleBulletList().run()}
            title="Bullet list"
          >
            <List className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive('link')}
            onClick={setLink}
            title="Add link"
          >
            <LinkIcon className="h-4 w-4" />
          </ToolbarButton>
          <ToolbarButton
            active={editor.isActive('code')}
            onClick={() => editor.chain().focus().toggleCode().run()}
            title="Inline code"
          >
            <Code className="h-4 w-4" />
          </ToolbarButton>
        </div>
      )}
      <EditorContent
        editor={editor}
        className={cn('px-3 py-2', editable && 'bg-white')}
      />
    </div>
  )
}

interface ToolbarButtonProps {
  active?: boolean
  onClick: () => void
  title: string
  children: React.ReactNode
}

function ToolbarButton({ active, onClick, title, children }: ToolbarButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={cn(
        'p-1.5 rounded transition-colors',
        active
          ? 'bg-neutral-200 text-neutral-900'
          : 'text-neutral-500 hover:bg-neutral-100 hover:text-neutral-700'
      )}
    >
      {children}
    </button>
  )
}

// Read-only renderer for displaying HTML content
export function RichTextContent({ content }: { content: string }) {
  return (
    <div
      className="prose prose-sm max-w-none prose-p:my-2 prose-ul:my-2 prose-li:my-0"
      dangerouslySetInnerHTML={{ __html: content }}
    />
  )
}

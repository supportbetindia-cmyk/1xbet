'use client';

import { useRef, useCallback } from 'react';
import { useEditor, EditorContent, type Editor } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Table } from '@tiptap/extension-table';
import TableRow from '@tiptap/extension-table-row';
import TableCell from '@tiptap/extension-table-cell';
import TableHeader from '@tiptap/extension-table-header';
import TiptapLink from '@tiptap/extension-link';
import TiptapImage from '@tiptap/extension-image';
import Underline from '@tiptap/extension-underline';
import { uploadBlogImage } from '@/lib/supabase/upload';
import TextAlign from '@tiptap/extension-text-align';
import Placeholder from '@tiptap/extension-placeholder';

function Btn({onClick,active,title,children,}: {onClick: () => void;active?: boolean;title: string;children: React.ReactNode;}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`px-2 py-1.5 text-xs rounded transition-colors cursor-pointer ${
        active
          ? 'bg-[#0068b0] text-white'
          : 'text-[#8ba4c0] hover:bg-[#1a3a5c] hover:text-white'
      }`}
    >
      {children}
    </button>
  );
}

function Sep() {
  return <span className="w-px h-5 bg-[#1a3a5c] mx-1" />;
}

function Toolbar({ editor }: { editor: Editor | null }) {
  const fileRef = useRef<HTMLInputElement>(null);
  if (!editor) return null;

  const addLink = () => {
    if (editor.isActive('link')) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    const url = window.prompt('Link URL:');
    if (url) editor.chain().focus().setLink({ href: url, target: '_blank' }).run();
  };

  const addTable = () => {
    editor.chain().focus().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run();
  };

  const onFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      editor.chain().focus().setImage({ src: await uploadBlogImage(file) }).run();
    } catch (err) {
      alert('Upload failed: ' + (err as Error).message);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-0.5 px-3 py-2 border-b border-[#1a3a5c] bg-[#071826] sticky top-0 z-10">
      <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()} active={editor.isActive('heading', { level: 1 })} title="Heading 1">H1</Btn>
      <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()} active={editor.isActive('heading', { level: 2 })} title="Heading 2">H2</Btn>
      <Btn onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()} active={editor.isActive('heading', { level: 3 })} title="Heading 3">H3</Btn>

      <Sep />

      <Btn onClick={() => editor.chain().focus().toggleBold().run()} active={editor.isActive('bold')} title="Bold"><strong>B</strong></Btn>
      <Btn onClick={() => editor.chain().focus().toggleItalic().run()} active={editor.isActive('italic')} title="Italic"><em>I</em></Btn>
      <Btn onClick={() => editor.chain().focus().toggleUnderline().run()} active={editor.isActive('underline')} title="Underline"><u>U</u></Btn>
      <Btn onClick={() => editor.chain().focus().toggleStrike().run()} active={editor.isActive('strike')} title="Strikethrough"><s>S</s></Btn>

      <Sep />

      <Btn onClick={() => editor.chain().focus().toggleBulletList().run()} active={editor.isActive('bulletList')} title="Bullet List">• List</Btn>
      <Btn onClick={() => editor.chain().focus().toggleOrderedList().run()} active={editor.isActive('orderedList')} title="Numbered List">1. List</Btn>
      <Btn onClick={() => editor.chain().focus().toggleBlockquote().run()} active={editor.isActive('blockquote')} title="Blockquote">" Quote</Btn>

      <Sep />

      <Btn onClick={() => editor.chain().focus().setTextAlign('left').run()} active={editor.isActive({ textAlign: 'left' })} title="Align Left">≡L</Btn>
      <Btn onClick={() => editor.chain().focus().setTextAlign('center').run()} active={editor.isActive({ textAlign: 'center' })} title="Align Center">≡C</Btn>
      <Btn onClick={() => editor.chain().focus().setTextAlign('right').run()} active={editor.isActive({ textAlign: 'right' })} title="Align Right">≡R</Btn>

      <Sep />

      <Btn onClick={addLink} active={editor.isActive('link')} title="Link">🔗 Link</Btn>
      <Btn onClick={() => fileRef.current?.click()} title="Image">🖼 Image</Btn>
      <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={onFileChange} />
      <Btn onClick={addTable} title="Table">▦ Table</Btn>

      {editor.isActive('table') && (
        <>
          <Sep />
          <Btn onClick={() => editor.chain().focus().addColumnAfter().run()} title="Add Column">+Col</Btn>
          <Btn onClick={() => editor.chain().focus().addRowAfter().run()} title="Add Row">+Row</Btn>
          <Btn onClick={() => editor.chain().focus().deleteColumn().run()} title="Delete Column">-Col</Btn>
          <Btn onClick={() => editor.chain().focus().deleteRow().run()} title="Delete Row">-Row</Btn>
          <Btn onClick={() => editor.chain().focus().deleteTable().run()} title="Delete Table">✕Table</Btn>
        </>
      )}

      <Sep />

      <Btn onClick={() => editor.chain().focus().toggleCodeBlock().run()} active={editor.isActive('codeBlock')} title="Code Block">{'</>'}</Btn>
      <Btn onClick={() => editor.chain().focus().setHorizontalRule().run()} title="Horizontal Rule">― HR</Btn>
      <Btn onClick={() => editor.chain().focus().undo().run()} title="Undo">↩</Btn>
      <Btn onClick={() => editor.chain().focus().redo().run()} title="Redo">↪</Btn>
    </div>
  );
}

export function RichEditor({
  defaultValue,
  name,
}: {
  defaultValue?: string;
  name: string;
}) {
  const hiddenRef = useRef<HTMLInputElement>(null);

  const onUpdate = useCallback(
    ({ editor: e }: { editor: { getHTML: () => string } }) => {
      if (hiddenRef.current) hiddenRef.current.value = e.getHTML();
    },
    [],
  );

  const editor = useEditor({
    extensions: [
      StarterKit.configure({ heading: { levels: [1, 2, 3, 4] } }),
      Underline,
      TextAlign.configure({ types: ['heading', 'paragraph'] }),
      TiptapLink.configure({ openOnClick: false, HTMLAttributes: { target: '_blank', rel: 'noopener noreferrer' } }),
      TiptapImage,
      Table.configure({ resizable: true }),
      TableRow,
      TableCell,
      TableHeader,
      Placeholder.configure({ placeholder: 'Start writing your blog post…' }),
    ],
    content: defaultValue || '',
    immediatelyRender: false,
    onUpdate,
    editorProps: {
      attributes: {
        class:
          'prose prose-invert prose-sm max-w-none min-h-[400px] px-4 py-3 focus:outline-none ' +
          'prose-headings:text-white prose-p:text-[#c0d0e0] prose-a:text-[#7cc4f0] ' +
          'prose-strong:text-white prose-blockquote:border-[#1a3a5c] prose-blockquote:text-[#8ba4c0] ' +
          'prose-code:text-[#7cc4f0] prose-code:bg-[#1a3a5c] prose-code:px-1 prose-code:rounded ' +
          'prose-th:border prose-th:border-[#1a3a5c] prose-th:bg-[#0a1e33] prose-th:px-3 prose-th:py-2 prose-th:text-[#8ba4c0] ' +
          'prose-td:border prose-td:border-[#1a3a5c] prose-td:px-3 prose-td:py-2',
      },
    },
  });

  return (
    <div className="border border-[#1a3a5c] rounded-lg overflow-hidden bg-[#0a1e33]">
      <Toolbar editor={editor} />
      <EditorContent editor={editor} />
      <input ref={hiddenRef} type="hidden" name={name} defaultValue={defaultValue ?? ''} />
    </div>
  );
}

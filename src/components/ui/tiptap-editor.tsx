"use client";

import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Link from '@tiptap/extension-link';
import Image from '@tiptap/extension-image';
import TextAlign from '@tiptap/extension-text-align';
import Underline from '@tiptap/extension-underline';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import Highlight from '@tiptap/extension-highlight';
import { Button } from './button';
import { cn } from '@/lib/utils';

import {
    Bold,
    Italic,
    Underline as UnderlineIcon,
    Strikethrough,
    Code,
    Heading1,
    Heading2,
    Heading3,
    List,
    ListOrdered,
    Quote,
    Undo,
    Redo,

    AlignLeft,
    AlignCenter,
    AlignRight,
    AlignJustify,

} from 'lucide-react';
import { useState, useEffect } from 'react';

interface TipTapEditorProps {
    content?: string;
    onChange: (content: string) => void;
    placeholder?: string;
    className?: string;
    editable?: boolean;
}

export function TipTapEditor({
    content = '',
    onChange,
    placeholder = 'Bắt đầu viết...',
    className,
    editable = true,
}: TipTapEditorProps) {

    const [isMounted, setIsMounted] = useState(false);
    const [showEmojiPicker, setShowEmojiPicker] = useState(false);

    useEffect(() => {
        setIsMounted(true);
    }, []);

    // Close emoji picker when clicking outside
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (showEmojiPicker) {
                const target = event.target as Element;
                if (!target.closest('[data-emoji-picker]')) {
                    setShowEmojiPicker(false);
                }
            }
        };

        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, [showEmojiPicker]);

    const editor = useEditor({
        extensions: [
            StarterKit,
            Underline,
            TextStyle,
            Color,
            Highlight.configure({
                multicolor: true,
            }),
            TextAlign.configure({
                types: ['heading', 'paragraph'],
            }),
            Link.configure({
                openOnClick: false,
                HTMLAttributes: {
                    class: 'text-blue-500 underline',
                },
            }),
            Image.configure({
                HTMLAttributes: {
                    class: 'max-w-full h-auto rounded-lg',
                },
            }),
        ],
        content,
        editable,
        immediatelyRender: false,
        onUpdate: ({ editor }) => {
            onChange(editor.getHTML());
        },
        editorProps: {
            attributes: {
                class: cn(
                    'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl mx-auto focus:outline-none',
                    'min-h-[200px] p-4 border-0',
                    'text-black dark:text-white', // Base text color: black in light mode, white in dark mode
                    'prose-headings:text-black dark:prose-headings:text-white',
                    'prose-p:text-black dark:prose-p:text-white',
                    'prose-strong:text-black dark:prose-strong:text-white',
                    'prose-code:text-purple-600 dark:prose-code:text-purple-400',
                    'prose-blockquote:text-slate-600 dark:prose-blockquote:text-slate-400',
                    'prose-li:text-black dark:prose-li:text-white',
                    'prose-a:text-blue-600 dark:prose-a:text-blue-400',
                    '[&>*]:text-black [&>*]:dark:text-white', // Force all child elements
                    '[&_span]:text-black [&_span]:dark:text-white', // Force spans
                    '[&_div]:text-black [&_div]:dark:text-white' // Force divs
                ),
                placeholder,
            },
        },
    });



    if (!isMounted || !editor) {
        return (
            <div className={cn('border border-slate-300/50 dark:border-slate-600/50 rounded-xl overflow-hidden bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm', className)}>
                <div className="min-h-[200px] p-4 flex items-center justify-center text-slate-600 dark:text-slate-400">
                    Đang tải editor...
                </div>
            </div>
        );
    }

    return (
        <div className={cn('border border-slate-300/50 dark:border-slate-600/50 rounded-xl overflow-hidden bg-white/70 dark:bg-slate-900/70 backdrop-blur-sm', className)}>
            {/* Toolbar */}
            <div className="border-b border-slate-200/50 dark:border-slate-700/50 p-2 flex flex-wrap gap-1 bg-slate-50/70 dark:bg-slate-800/70 backdrop-blur-sm">
                {/* Text Formatting */}
                <div className="flex items-center gap-1 border-r border-slate-200/50 dark:border-slate-700/50 pr-2 mr-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleBold().run()}
                        disabled={!editor.can().chain().focus().toggleBold().run()}
                        data-active={editor.isActive('bold')}
                        aria-label="Bold"
                    >
                        <Bold className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleItalic().run()}
                        disabled={!editor.can().chain().focus().toggleItalic().run()}
                        data-active={editor.isActive('italic')}
                        aria-label="Italic"
                    >
                        <Italic className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleUnderline().run()}
                        disabled={!editor.can().chain().focus().toggleUnderline().run()}
                        data-active={editor.isActive('underline')}
                        aria-label="Underline"
                    >
                        <UnderlineIcon className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleStrike().run()}
                        disabled={!editor.can().chain().focus().toggleStrike().run()}
                        data-active={editor.isActive('strike')}
                        aria-label="Strikethrough"
                    >
                        <Strikethrough className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleCode().run()}
                        disabled={!editor.can().chain().focus().toggleCode().run()}
                        data-active={editor.isActive('code')}
                        aria-label="Code"
                    >
                        <Code className="h-4 w-4" />
                    </Button>
                </div>

                {/* Headings */}
                <div className="flex items-center gap-1 border-r border-slate-200/50 dark:border-slate-700/50 pr-2 mr-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                        data-active={editor.isActive('heading', { level: 1 })}
                        aria-label="Heading 1"
                    >
                        <Heading1 className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                        data-active={editor.isActive('heading', { level: 2 })}
                        aria-label="Heading 2"
                    >
                        <Heading2 className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
                        data-active={editor.isActive('heading', { level: 3 })}
                        aria-label="Heading 3"
                    >
                        <Heading3 className="h-4 w-4" />
                    </Button>
                </div>

                {/* Lists */}
                <div className="flex items-center gap-1 border-r border-slate-200/50 dark:border-slate-700/50 pr-2 mr-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleBulletList().run()}
                        data-active={editor.isActive('bulletList')}
                        aria-label="Bullet List"
                    >
                        <List className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleOrderedList().run()}
                        data-active={editor.isActive('orderedList')}
                        aria-label="Ordered List"
                    >
                        <ListOrdered className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().toggleBlockquote().run()}
                        data-active={editor.isActive('blockquote')}
                        aria-label="Quote"
                    >
                        <Quote className="h-4 w-4" />
                    </Button>
                </div>

                {/* Alignment */}
                <div className="flex items-center gap-1 border-r border-slate-200/50 dark:border-slate-700/50 pr-2 mr-2">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().setTextAlign('left').run()}
                        data-active={editor.isActive({ textAlign: 'left' })}
                        aria-label="Align Left"
                    >
                        <AlignLeft className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().setTextAlign('center').run()}
                        data-active={editor.isActive({ textAlign: 'center' })}
                        aria-label="Align Center"
                    >
                        <AlignCenter className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().setTextAlign('right').run()}
                        data-active={editor.isActive({ textAlign: 'right' })}
                        aria-label="Align Right"
                    >
                        <AlignRight className="h-4 w-4" />
                    </Button>
                </div>

                {/* Emoji Picker */}
                <div className="flex items-center gap-1 border-r border-slate-200/50 dark:border-slate-700/50 pr-2 mr-2 relative" data-emoji-picker>
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                        data-active={showEmojiPicker}
                        aria-label="Chọn emoji"
                    >
                        😀
                    </Button>

                    {/* Emoji Dropdown */}
                    {showEmojiPicker && (
                        <div className="absolute top-10 left-0 z-50 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-lg p-3">
                            <div className="grid grid-cols-6 gap-1 w-48">
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('😀').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Grinning Face"
                                >
                                    😀
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('😂').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Face with Tears of Joy"
                                >
                                    😂
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('🥰').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Smiling Face with Hearts"
                                >
                                    🥰
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('😍').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Heart Eyes"
                                >
                                    😍
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('🤔').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Thinking Face"
                                >
                                    🤔
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('👍').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Thumbs Up"
                                >
                                    👍
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('❤️').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Red Heart"
                                >
                                    ❤️
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('🔥').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Fire"
                                >
                                    🔥
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('💯').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Hundred Points"
                                >
                                    💯
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('🎉').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Party Popper"
                                >
                                    🎉
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('😢').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Crying Face"
                                >
                                    😢
                                </button>
                                <button
                                    className="h-8 w-8 rounded hover:bg-gray-100 dark:hover:bg-gray-700 flex items-center justify-center text-lg transition-colors"
                                    onClick={() => {
                                        editor.chain().focus().insertContent('😠').run();
                                        setShowEmojiPicker(false);
                                    }}
                                    title="Angry Face"
                                >
                                    😠
                                </button>
                            </div>
                        </div>
                    )}
                </div>



                {/* Undo/Redo */}
                <div className="flex items-center gap-1">
                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().undo().run()}
                        disabled={!editor.can().chain().focus().undo().run()}
                        aria-label="Undo"
                    >
                        <Undo className="h-4 w-4" />
                    </Button>

                    <Button
                        variant="ghost"
                        size="sm"
                        className="h-8 w-8 p-0"
                        onClick={() => editor.chain().focus().redo().run()}
                        disabled={!editor.can().chain().focus().redo().run()}
                        aria-label="Redo"
                    >
                        <Redo className="h-4 w-4" />
                    </Button>
                </div>
            </div>



            {/* Editor Content */}
            <div className="text-black dark:text-white [&_*]:text-black [&_*]:dark:text-white [&_p]:text-black [&_p]:dark:text-white [&_span]:text-black [&_span]:dark:text-white [&_div]:text-black [&_div]:dark:text-white">
                <EditorContent editor={editor} />
            </div>


        </div>
    );
}



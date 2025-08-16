"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface RichTextEditorProps {
    value?: string;
    content?: string; // Alternative prop name for compatibility
    onChange: (value: string) => void;
    placeholder?: string;
    className?: string;
    disabled?: boolean;
    minHeight?: string;
    compact?: boolean; // Additional prop for compact mode
}

export function RichTextEditor({
    value,
    content,
    onChange,
    placeholder = "Viết gì đó...",
    className,
    disabled = false,
    minHeight = "120px",
    compact = false,
}: RichTextEditorProps) {
    // Use content prop as fallback for value
    const actualValue = value ?? content ?? "";
    const textareaRef = React.useRef<HTMLTextAreaElement>(null);

    // Auto-resize textarea
    React.useEffect(() => {
        const textarea = textareaRef.current;
        if (textarea) {
            textarea.style.height = 'auto';
            textarea.style.height = Math.max(textarea.scrollHeight, parseInt(minHeight)) + 'px';
        }
    }, [actualValue, minHeight]);

    const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        onChange(e.target.value);
    };

    return (
        <div className={cn("relative", className)}>
            <textarea
                ref={textareaRef}
                value={actualValue}
                onChange={handleChange}
                placeholder={placeholder}
                disabled={disabled}
                className={cn(
                    "w-full px-3 py-3 border border-gray-300 dark:border-gray-600 rounded-xl",
                    "bg-white dark:bg-gray-800 text-gray-900 dark:text-white",
                    "placeholder:text-gray-500 dark:placeholder:text-gray-400",
                    "focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent",
                    "disabled:opacity-50 disabled:cursor-not-allowed",
                    "resize-none transition-all duration-200",
                    "text-sm leading-relaxed"
                )}
                style={{ minHeight }}
            />

            {/* Character count indicator */}
            <div className="absolute bottom-2 right-3 text-xs text-gray-400 dark:text-gray-500">
                {actualValue.length} ký tự
            </div>
        </div>
    );
}



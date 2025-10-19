import { useRef, useState, useLayoutEffect } from 'react';
import CaretOptionMenu from '../UIComponents/caretOptionMenu';

export default function TextareaWithChips({ value, onChange, items = [], onSelect, minHeight = 48, maxHeight = 250 }) {
    const textAreaRef = useRef(null);
    const sizerRef = useRef(null);
    const [isFocused, setIsFocused] = useState(false);
    const [textAreaHeight, setTextAreaHeight] = useState(minHeight);

    const measureHeight = (text) => {
        const sizer = sizerRef.current;
        if (!sizer) return;
        sizer.textContent = String(text ?? '') + '\n';
        const next = Math.max(minHeight, Math.min(sizer.scrollHeight, maxHeight));
        setTextAreaHeight(next);
    };

    useLayoutEffect(() => {
        measureHeight(value);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [value, isFocused]);

    const findTokenEndingAt = (text, index) => {
        const regex = /\{\{\s*([^}]+?)\s*\}\}/g;
        let match;
        while ((match = regex.exec(text)) !== null) {
            const end = regex.lastIndex;
            if (end === index) {
                return { start: match.index, end };
            }
        }
        return null;
    };

    const removeTokenRange = (start, end) => {
        const current = String(value ?? '');
        const next = current.slice(0, start) + current.slice(end);
        onChange(next);
        requestAnimationFrame(() => {
            const el = textAreaRef.current;
            if (!el) return;
            try {
                el.focus();
                el.setSelectionRange(start, start);
            } catch {}
        });
    };

    const renderWithChips = (text) => {
        const idToLabel = new Map((items || []).map((it) => [String((typeof it === 'string' ? it : it.value)), (typeof it === 'string' ? it : it.label)]));
        const parts = [];
        const regex = /\{\{\s*([^}]+?)\s*\}\}/g;
        let lastIndex = 0;
        let match;
        while ((match = regex.exec(text)) !== null) {
            const start = match.index;
            const end = regex.lastIndex;
            if (start > lastIndex) parts.push(text.slice(lastIndex, start));
            const tokenId = String(match[1] || '').trim();
            const label = idToLabel.get(tokenId) || tokenId;
            parts.push(
                <span key={`${tokenId}-${start}`} className="inline-flex items-center max-w-full align-baseline">
                    <span className="px-1.5 py-0.5 rounded-md bg-indigo-100 text-indigo-700 text-[11px] leading-none border border-indigo-200 inline-flex items-center gap-1">
                        {label}
                        <button
                            type="button"
                            onClick={(e) => { e.preventDefault(); e.stopPropagation(); removeTokenRange(start, end); }}
                            className="pointer-events-auto text-indigo-600 hover:text-indigo-800"
                            aria-label="Remove token"
                        >
                            ×
                        </button>
                    </span>
                </span>
            );
            lastIndex = end;
        }
        if (lastIndex < text.length) parts.push(text.slice(lastIndex));
        return parts;
    };

    const handleMenuSelect = (selected) => {
        const el = textAreaRef.current;
        if (!el) return;
        const tokenValue = typeof selected === 'object' ? selected.value : String(selected);
        const cursor = el.selectionEnd ?? 0;
        const current = String(value ?? '');
        const beforeCursor = current.slice(0, cursor);
        const match = beforeCursor.match(/\{\{\s*$/);
        const start = match ? cursor - match[0].length : cursor;
        const token = `{{ ${tokenValue} }}`;
        const next = current.slice(0, start) + token + current.slice(cursor);
        onChange(next);
        requestAnimationFrame(() => {
            try {
                el.focus();
                const pos = start + token.length;
                el.setSelectionRange(pos, pos);
            } catch {}
        });
        if (typeof onSelect === 'function') onSelect(selected);
    };

    return (
        <div>
            <div
                ref={sizerRef}
                aria-hidden
                className="absolute left-[-9999px] top-[-9999px] whitespace-pre-wrap break-words text-sm px-3 py-2"
                style={{ width: '224px' }}
            />
            {isFocused ? (
                <>
                    <textarea
                        ref={textAreaRef}
                        value={value}
                        placeholder="Write here"
                        onFocus={() => setIsFocused(true)}
                        onBlur={() => setIsFocused(false)}
                        onChange={(e) => onChange(e.target.value)}
                        onKeyDown={(e) => {
                            if (e.key === 'Backspace') {
                                const el = textAreaRef.current;
                                if (!el) return;
                                const selStart = el.selectionStart;
                                const selEnd = el.selectionEnd;
                                if (selStart === selEnd) {
                                    const text = String(value ?? '');
                                    const token = findTokenEndingAt(text, selStart);
                                    if (token) {
                                        e.preventDefault();
                                        e.stopPropagation();
                                        removeTokenRange(token.start, token.end);
                                        return;
                                    }
                                }
                            }
                        }}
                        className="mt-0.5 block w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm placeholder-slate-400 shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 resize-none"
                        style={{ height: `${textAreaHeight}px`, maxHeight: `${maxHeight}px` }}
                    />
                    <CaretOptionMenu
                        onSelect={handleMenuSelect}
                        textAreaRef={textAreaRef}
                        items={items}
                    />
                </>
            ) : (
                <div
                    className="mt-0.5 w-full rounded-md border border-slate-300 bg-white px-3 py-2 text-sm whitespace-pre-wrap break-words text-slate-900"
                    style={{ minHeight: `${textAreaHeight}px` }}
                    onClick={() => {
                        setIsFocused(true);
                        requestAnimationFrame(() => {
                            try {
                                if (textAreaRef.current) {
                                    const el = textAreaRef.current;
                                    el.focus();
                                    const len = String(value ?? '').length;
                                    el.setSelectionRange(len, len);
                                }
                            } catch {}
                        });
                    }}
                >
                    {renderWithChips(String(value ?? ''))}
                </div>
            )}
        </div>
    );
}



import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import getCaretCoordinates from 'textarea-caret';

// CaretOptionMenu
// Lightweight suggestion menu that appears at the caret position
// when the user types "{{" inside the attached textarea/input.
//
// Props
// - textAreaRef: React ref to the target <textarea> or <input>
// - items: array of strings or { label, value }
// - onSelect?: optional callback; if omitted, we insert `{{ value }}`

const OFFSET_Y = 18; // drop the menu a bit below the caret for readability

export default function CaretOptionMenu({ textAreaRef, items = [], onSelect, value, onChange, open: controlledOpen, pos: controlledPos }) {
  const [open, setOpen] = useState(false); // uncontrolled visibility
  const [pos, setPos] = useState({ left: 0, top: 0 }); // uncontrolled position
  const isControlled = typeof controlledOpen === 'boolean' || !!controlledPos;

  useEffect(() => {
    if (isControlled) return;
    const el = textAreaRef?.current;
    if (!el) return;
    const isTextInput = el && (el.tagName === 'TEXTAREA' || el.tagName === 'INPUT');
    if (!isTextInput) return;

    // Compute caret-anchored menu position and whether it should be open
    const update = () => {
      // caret coordinates inside the element
      const caret = getCaretCoordinates(el, el.selectionEnd);
      // account for padding, borders and scroll to get absolute coords
      const cs = getComputedStyle(el);
      const paddingLeft = parseFloat(cs.paddingLeft || '0');
      const borderLeft = parseFloat(cs.borderLeftWidth || '0');
      const paddingTop = parseFloat(cs.paddingTop || '0');
      const borderTop = parseFloat(cs.borderTopWidth || '0');
      // Use viewport-based coordinates so we can portal the menu to body
      const rect = el.getBoundingClientRect();
      const left = rect.left + window.scrollX + caret.left - el.scrollLeft + paddingLeft + borderLeft;
      const top = rect.top + window.scrollY + caret.top - el.scrollTop + paddingTop + borderTop + OFFSET_Y;
      setPos({ left, top });

      // Open only when the last two characters before the caret are exactly "{{"
      // If user types spaces after "{{", this will evaluate to false and hide the menu
      const before = String(el.value).slice(0, el.selectionEnd);
      setOpen(/\{\{$/.test(before));
    };

    const closeIfDone = (e) => {
      if (e.key === '}') {
        const before = String(el.value).slice(0, el.selectionEnd);
        if (/\}\}$/.test(before)) setOpen(false);
      }
    };

    const onInput = () => update();
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setOpen(false);
      update();
      closeIfDone(e);
    };
    const onClick = () => update();
    const onBlur = () => setTimeout(() => setOpen(false), 80);

    el.addEventListener('input', onInput);
    el.addEventListener('keydown', onKeyDown);
    el.addEventListener('click', onClick);
    el.addEventListener('blur', onBlur);
    return () => {
      el.removeEventListener('input', onInput);
      el.removeEventListener('keydown', onKeyDown);
      el.removeEventListener('click', onClick);
      el.removeEventListener('blur', onBlur);
    };
  }, [textAreaRef, isControlled]);

  const isOpen = typeof controlledOpen === 'boolean' ? controlledOpen : open;
  const menuPos = controlledPos ?? pos;
  if (!isOpen) return null;

  // Normalize item to a { label, value } pair
  const toPair = (item) => (typeof item === 'string' ? { label: item, value: item } : item);

  // Insert token at caret if no onSelect is provided; else delegate
  const handleSelect = (item) => {
    const { value } = toPair(item);
    // console.log(value, item, "value in menu");
    if (onSelect) {
      onSelect(item);
      // ensure menu closes in uncontrolled mode
      try { setOpen(false); } catch {}
      return;
    }
    const el = textAreaRef.current;
    if (!el || !(el.tagName === 'TEXTAREA' || el.tagName === 'INPUT')) return;
    const cursor = el.selectionEnd;
    const text = String(value ?? '');
    const match = text.slice(0, cursor).match(/\{\{\s*$/);
    const start = match ? cursor - match[0].length : cursor;
    const token = `{{ ${value} }}`;
    const next = text.slice(0, start) + token + text.slice(cursor);
    if (typeof onChange === 'function') onChange(next);
    // move caret after React applies value
    requestAnimationFrame(() => {
      try {
        el.setSelectionRange(start + token.length, start + token.length);
      } catch {}
    });
  };

  // Render menu anchored at computed position using a portal to escape React Flow clipping/capture
  return createPortal(
    (
      <ul
        style={{ position: 'absolute', top: menuPos.top, left: menuPos.left, pointerEvents: 'auto' }}
        className="z-[99999] bg-white text-xs border rounded-md shadow-sm"
        onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); }}
        onClick={(e) => { e.preventDefault(); e.stopPropagation(); }}
      > 
      <div className="px-2 py-1 text-xs font-medium text-slate-800  border-b border-indigo-100">Nodes</div>
        {items.length === 0 && <div className="px-2 py-1 flex items-center justify-center  text-xs font-medium text-slate-400 h-[70px]">No nodes found</div>}
        {items.length > 0 && items.map((item) => {
          const { label, value } = toPair(item);
          return (

            <li
              key={value}
              className="px-2 py-1 hover:bg-slate-100 cursor-pointer"
              // onMouseDown={(e) => { e.preventDefault(); e.stopPropagation(); console.log('mousedown', item); handleSelect(item); }}
              onClick={(e) => { e.preventDefault(); e.stopPropagation(); handleSelect(item); }}
            >
              {label}
            </li>
          );
        })}
      </ul>
    ),
    document.body
  );
}
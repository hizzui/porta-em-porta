import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { HelpCircle } from 'lucide-react';

interface TooltipHelpProps {
  text: string;
  label?: string;
}

interface PopoverCoords {
  top: number;
  left: number;
  arrowLeft: number;
  placement: 'top' | 'bottom';
}

export function TooltipHelp({ text, label = 'Ajuda sobre este campo' }: TooltipHelpProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<PopoverCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const containerRef = useRef<HTMLSpanElement>(null);

  const computePosition = useCallback(() => {
    const btn = triggerRef.current;
    if (!btn) return;
    const rect = btn.getBoundingClientRect();
    const width = 256;
    const margin = 12;
    const centerX = rect.left + rect.width / 2;
    const clampedLeft = Math.max(
      margin,
      Math.min(window.innerWidth - width - margin, centerX - width / 2)
    );
    const arrowLeft = Math.max(14, Math.min(width - 14, centerX - clampedLeft));

    const showBelow = rect.top < 120;
    const top = showBelow ? rect.bottom + 8 : rect.top - 8;

    setCoords({
      top,
      left: clampedLeft,
      arrowLeft,
      placement: showBelow ? 'bottom' : 'top',
    });
  }, []);

  useLayoutEffect(() => {
    if (!open) return;
    computePosition();
  }, [open, computePosition]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleReposition = () => computePosition();
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('scroll', handleReposition, true);
    window.addEventListener('resize', handleReposition);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('scroll', handleReposition, true);
      window.removeEventListener('resize', handleReposition);
    };
  }, [open, computePosition]);

  return (
    <span
      ref={containerRef}
      className="relative ml-1.5 inline-flex items-center align-middle"
      onMouseEnter={() => setOpen(true)}
      onMouseLeave={() => setOpen(false)}
    >
      <button
        ref={triggerRef}
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        aria-label={label}
        aria-expanded={open}
        className="inline-flex h-4 w-4 items-center justify-center rounded-full text-neutral-400 transition-colors hover:text-amber-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
      >
        <HelpCircle className="h-3.5 w-3.5" />
      </button>

      {open && coords && (
        <span
          role="tooltip"
          style={{
            position: 'fixed',
            top: coords.top,
            left: coords.left,
            width: 256,
            transform: coords.placement === 'top' ? 'translateY(-100%)' : 'none',
          }}
          className="pointer-events-none z-[70] rounded-lg border border-amber-500/40 bg-[#111111] px-3 py-2 text-left text-[11px] font-normal normal-case tracking-normal leading-relaxed text-neutral-100 shadow-2xl"
        >
          {text}
          {coords.placement === 'top' ? (
            <span
              aria-hidden="true"
              style={{ left: coords.arrowLeft }}
              className="absolute top-full -translate-x-1/2 border-[6px] border-transparent border-t-[#111111]"
            />
          ) : (
            <span
              aria-hidden="true"
              style={{ left: coords.arrowLeft }}
              className="absolute bottom-full -translate-x-1/2 border-[6px] border-transparent border-b-[#111111]"
            />
          )}
        </span>
      )}
    </span>
  );
}

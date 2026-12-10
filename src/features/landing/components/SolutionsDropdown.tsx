import { useEffect, useRef, useState } from 'react';
import { ChevronDown, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { solutionMenuCategories, type SolutionCategoryId } from '@/features/landing/solutionsMenuData';

export function SolutionsDropdown() {
  const [activeCategory, setActiveCategory] = useState<SolutionCategoryId>('industry');
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const closeTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const category = solutionMenuCategories.find((item) => item.id === activeCategory);

  const openMenu = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
      closeTimeoutRef.current = null;
    }
    setOpen(true);
  };
  const scheduleClose = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = setTimeout(() => {
      setOpen(false);
      closeTimeoutRef.current = null;
    }, 250);
  };
  const closeMenu = () => {
    if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    closeTimeoutRef.current = null;
    setOpen(false);
  };

  useEffect(
    () => () => {
      if (closeTimeoutRef.current) clearTimeout(closeTimeoutRef.current);
    },
    [],
  );

  return (
    <div
      onMouseEnter={openMenu}
      onMouseLeave={scheduleClose}
      onFocus={openMenu}
      onBlur={(event) => {
        if (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget)) {
          scheduleClose();
        }
      }}
      onKeyDown={(event) => {
        if (event.key === 'Escape') {
          closeMenu();
          triggerRef.current?.focus();
        }
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        aria-expanded={open}
        aria-controls="solutions-mega-menu"
        onClick={openMenu}
        className="group flex items-center gap-1.5 text-sm font-medium text-slate-700 outline-none transition hover:text-slate-950 focus-visible:text-slate-950 xl:text-[15px]"
      >
        <span
          className={cn(
            'relative after:absolute after:inset-x-0 after:-bottom-1 after:h-0.5 after:origin-left after:scale-x-0 after:rounded-full after:bg-primary after:transition-transform group-hover:after:scale-x-100',
            open && 'after:scale-x-100',
          )}
        >
          Solutions
        </span>
        <ChevronDown className={cn('size-3.5 text-slate-500 transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open && category ? (
        <div
          id="solutions-mega-menu"
          className="absolute left-0 right-0 top-full z-50 w-full border-y border-slate-200 bg-white shadow-xl"
        >
          <div className="mx-auto grid max-h-[calc(100vh-10rem)] max-w-7xl overflow-y-auto lg:grid-cols-[260px_minmax(0,1fr)]">
            <aside
              role="group"
              aria-label="Solution categories"
              className="border-b border-slate-200 bg-slate-50/70 p-3 lg:border-b-0 lg:border-r lg:p-5"
            >
              <p className="mb-2 px-3 text-[11px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                Solutions
              </p>
              <div className="space-y-1">
                {solutionMenuCategories.map((item) => {
                  const Icon = item.icon;
                  const isActive = item.id === activeCategory;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      aria-pressed={isActive}
                      onMouseEnter={() => setActiveCategory(item.id)}
                      onFocus={() => setActiveCategory(item.id)}
                      onClick={() => setActiveCategory(item.id)}
                      className={cn(
                        'flex h-auto w-full items-center justify-between rounded-lg px-3 py-3 text-left text-sm transition-colors',
                        isActive
                          ? 'bg-indigo-50 font-semibold text-indigo-900'
                          : 'text-slate-700 hover:bg-white hover:text-slate-950',
                      )}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className={cn('size-4', isActive ? 'text-indigo-600' : 'text-slate-500')} />
                        {item.title}
                      </span>
                      <ChevronRight className="size-4 text-indigo-600" />
                    </button>
                  );
                })}
              </div>
            </aside>

            <div className="min-w-0 p-4 sm:p-6">
              <div
                role="group"
                aria-label={category.title}
                className="grid gap-1 sm:grid-cols-2 xl:grid-cols-3"
              >
                {category.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.title}
                      to={item.href}
                      onClick={closeMenu}
                      className="flex items-start gap-3 rounded-xl px-3 py-3 text-slate-700 transition-colors hover:bg-indigo-50 hover:text-slate-950"
                    >
                      <Icon className="mt-0.5 size-4 shrink-0 text-slate-800" />
                      <span className="min-w-0 flex-1">
                        <span className="block font-medium">{item.title}</span>
                        <span className="mt-1 block whitespace-normal text-xs leading-relaxed text-slate-500">
                          {item.description}
                        </span>
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

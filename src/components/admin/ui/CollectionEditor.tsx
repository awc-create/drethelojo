// src/components/admin/ui/CollectionEditor.tsx
'use client';

import { useMemo, useState, type ReactNode } from 'react';
import {
  FiArrowDown,
  FiArrowLeft,
  FiArrowUp,
  FiCopy,
  FiPlus,
  FiSearch,
  FiTrash2,
} from 'react-icons/fi';
import ui from './ui.module.scss';
import s from './CollectionEditor.module.scss';
import { cx, move } from './fields';
import { useConfirm } from './confirm';

export type Badge = { label: string; on?: boolean };

/**
 * Master/detail editor for a list of items (publications, projects…).
 * Left: searchable, ordered list. Right: the selected item's form.
 */
export function CollectionEditor<T>({
  items,
  onChange,
  noun,
  getTitle,
  getSubtitle,
  getBadges,
  getSearchText,
  create,
  duplicate,
  renderForm,
}: {
  items: T[];
  onChange: (items: T[]) => void;
  noun: string;
  getTitle: (item: T) => string;
  getSubtitle?: (item: T) => string | undefined;
  getBadges?: (item: T) => Badge[];
  getSearchText?: (item: T) => string;
  create: () => T;
  duplicate?: (item: T) => T;
  renderForm: (item: T, update: (patch: Partial<T>) => void) => ReactNode;
}) {
  const confirm = useConfirm();
  const [selected, setSelected] = useState<number | null>(items.length ? 0 : null);
  const [mobileEditing, setMobileEditing] = useState(false);
  const [query, setQuery] = useState('');

  const index = selected !== null && selected < items.length ? selected : items.length ? 0 : null;
  const current = index !== null ? items[index] : null;

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items
      .map((item, i) => ({ item, i }))
      .filter(({ item }) =>
        q ? (getSearchText?.(item) ?? getTitle(item)).toLowerCase().includes(q) : true
      );
  }, [items, query, getSearchText, getTitle]);

  const update = (patch: Partial<T>) => {
    if (index === null) return;
    onChange(items.map((x, i) => (i === index ? { ...x, ...patch } : x)));
  };

  const add = () => {
    onChange([create(), ...items]);
    setSelected(0);
    setQuery('');
    setMobileEditing(true);
  };

  const reorder = (to: number) => {
    if (index === null || to < 0 || to >= items.length) return;
    onChange(move(items, index, to));
    setSelected(to);
  };

  const dup = () => {
    if (index === null || !current) return;
    const copy = duplicate ? duplicate(current) : (JSON.parse(JSON.stringify(current)) as T);
    const next = items.slice();
    next.splice(index + 1, 0, copy);
    onChange(next);
    setSelected(index + 1);
  };

  const remove = async () => {
    if (index === null || !current) return;
    const ok = await confirm({
      title: `Delete this ${noun}?`,
      message: `“${getTitle(current) || `Untitled ${noun}`}” will be removed when you save.`,
      confirmLabel: 'Delete',
      tone: 'danger',
    });
    if (!ok) return;
    onChange(items.filter((_, i) => i !== index));
    setSelected(Math.max(0, index - 1));
    setMobileEditing(false);
  };

  return (
    <div className={cx(s.wrap, mobileEditing && s.editing)}>
      <aside className={s.listPanel}>
        <div className={s.listHead}>
          <div className={s.listTop}>
            <span>
              {items.length} {items.length === 1 ? noun : `${noun}s`}
            </span>
            <button type="button" className={cx(ui.btn, ui.olive, ui.small)} onClick={add}>
              <FiPlus /> New {noun}
            </button>
          </div>
          {items.length > 5 ? (
            <label className={s.search}>
              <FiSearch />
              <input
                value={query}
                placeholder={`Search ${noun}s…`}
                aria-label={`Search ${noun}s`}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          ) : null}
        </div>

        <ul className={s.items}>
          {visible.map(({ item, i }) => {
            const badges = getBadges?.(item) ?? [];
            return (
              <li key={i}>
                <button
                  type="button"
                  className={cx(s.item, i === index && s.active)}
                  onClick={() => {
                    setSelected(i);
                    setMobileEditing(true);
                  }}
                >
                  <span className={s.itemNum}>{String(i + 1).padStart(2, '0')}</span>
                  <span className={s.itemText}>
                    <strong>{getTitle(item) || `Untitled ${noun}`}</strong>
                    {getSubtitle?.(item) ? <small>{getSubtitle(item)}</small> : null}
                    {badges.length ? (
                      <span className={s.badges}>
                        {badges.map((b) => (
                          <span key={b.label} className={cx(s.badge, b.on && s.on)}>
                            {b.label}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
          {!items.length ? (
            <li className={s.noMatch}>No {noun}s yet — add your first one.</li>
          ) : !visible.length ? (
            <li className={s.noMatch}>Nothing matches “{query}”.</li>
          ) : null}
        </ul>
      </aside>

      <section className={s.editor}>
        <button
          type="button"
          className={cx(ui.btn, ui.ghost, ui.small, s.back)}
          onClick={() => setMobileEditing(false)}
        >
          <FiArrowLeft /> All {noun}s
        </button>

        {current && index !== null ? (
          <div className={ui.card} key={index}>
            <div className={s.editorHead}>
              <h2>
                <span className={s.position}>
                  {noun} {index + 1} of {items.length}
                </span>
                {getTitle(current) || `Untitled ${noun}`}
              </h2>
              <div className={s.editorActions}>
                <button
                  type="button"
                  className={cx(ui.btn, ui.icon)}
                  onClick={() => reorder(index - 1)}
                  disabled={index === 0}
                  aria-label="Move up"
                  title="Move up"
                >
                  <FiArrowUp />
                </button>
                <button
                  type="button"
                  className={cx(ui.btn, ui.icon)}
                  onClick={() => reorder(index + 1)}
                  disabled={index === items.length - 1}
                  aria-label="Move down"
                  title="Move down"
                >
                  <FiArrowDown />
                </button>
                <button
                  type="button"
                  className={cx(ui.btn, ui.icon)}
                  onClick={dup}
                  aria-label="Duplicate"
                  title="Duplicate"
                >
                  <FiCopy />
                </button>
                <button
                  type="button"
                  className={cx(ui.btn, ui.icon)}
                  onClick={remove}
                  aria-label="Delete"
                  title="Delete"
                >
                  <FiTrash2 />
                </button>
              </div>
            </div>
            {renderForm(current, update)}
          </div>
        ) : (
          <div className={ui.card}>
            <div className={ui.empty}>
              <strong>Nothing selected</strong>
              Pick a {noun} on the left, or create a new one.
            </div>
          </div>
        )}
      </section>
    </div>
  );
}

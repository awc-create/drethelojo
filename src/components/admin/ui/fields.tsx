// src/components/admin/ui/fields.tsx
'use client';

import { useId, useRef, useState, type ReactNode } from 'react';
import { FiArrowDown, FiArrowUp, FiPlus, FiX } from 'react-icons/fi';
import s from './ui.module.scss';

export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/* ─────────────── Wrapper ─────────────── */
type FieldShell = { label: string; hint?: ReactNode; full?: boolean; counter?: string };

export function Field({
  label,
  hint,
  full,
  counter,
  children,
  htmlFor,
}: FieldShell & { children: ReactNode; htmlFor?: string }) {
  return (
    <div className={cx(s.field, full && s.full)}>
      <label className={s.label} htmlFor={htmlFor}>
        <span>{label}</span>
        {counter ? <span className={s.counter}>{counter}</span> : null}
      </label>
      {children}
      {hint ? <span className={s.hint}>{hint}</span> : null}
    </div>
  );
}

/* ─────────────── Text ─────────────── */
export function TextField({
  value,
  onChange,
  placeholder,
  type = 'text',
  maxLength,
  ...shell
}: FieldShell & {
  value: string | undefined;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: 'text' | 'email' | 'url' | 'date';
  maxLength?: number;
}) {
  const id = useId();
  const v = value ?? '';
  return (
    <Field {...shell} htmlFor={id} counter={maxLength ? `${v.length}/${maxLength}` : undefined}>
      <input
        id={id}
        className={s.input}
        type={type}
        value={v}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function TextArea({
  value,
  onChange,
  placeholder,
  rows = 4,
  maxLength,
  ...shell
}: FieldShell & {
  value: string | undefined;
  onChange: (v: string) => void;
  placeholder?: string;
  rows?: number;
  maxLength?: number;
}) {
  const id = useId();
  const v = value ?? '';
  return (
    <Field {...shell} htmlFor={id} counter={maxLength ? `${v.length}/${maxLength}` : undefined}>
      <textarea
        id={id}
        className={s.textarea}
        rows={rows}
        value={v}
        placeholder={placeholder}
        maxLength={maxLength}
        onChange={(e) => onChange(e.target.value)}
      />
    </Field>
  );
}

export function NumberField({
  value,
  onChange,
  placeholder,
  min,
  max,
  ...shell
}: FieldShell & {
  value: number | undefined;
  onChange: (v: number | undefined) => void;
  placeholder?: string;
  min?: number;
  max?: number;
}) {
  const id = useId();
  return (
    <Field {...shell} htmlFor={id}>
      <input
        id={id}
        className={s.input}
        type="number"
        inputMode="decimal"
        min={min}
        max={max}
        value={value ?? ''}
        placeholder={placeholder}
        onChange={(e) => {
          const raw = e.target.value;
          onChange(raw === '' ? undefined : Number(raw));
        }}
      />
    </Field>
  );
}

/* ─────────────── Select ─────────────── */
export function SelectField<T extends string>({
  value,
  onChange,
  options,
  allowEmpty,
  ...shell
}: FieldShell & {
  value: T | undefined;
  onChange: (v: T | undefined) => void;
  options: readonly (T | { value: T; label: string })[];
  allowEmpty?: string;
}) {
  const id = useId();
  return (
    <Field {...shell} htmlFor={id}>
      <select
        id={id}
        className={s.select}
        value={value ?? ''}
        onChange={(e) => onChange((e.target.value || undefined) as T | undefined)}
      >
        {allowEmpty !== undefined ? <option value="">{allowEmpty}</option> : null}
        {options.map((o) => {
          const opt = typeof o === 'string' ? { value: o, label: o } : o;
          return (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          );
        })}
      </select>
    </Field>
  );
}

/* ─────────────── Toggle ─────────────── */
export function Toggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean | undefined;
  onChange: (v: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <label className={s.toggle}>
      <input type="checkbox" checked={!!checked} onChange={(e) => onChange(e.target.checked)} />
      <span className={s.switch} aria-hidden="true" />
      <span className={s.toggleText}>
        {label}
        {description ? <small>{description}</small> : null}
      </span>
    </label>
  );
}

/* ─────────────── Tags (chips) ─────────────── */
export function TagsField({
  value,
  onChange,
  placeholder = 'Type and press Enter',
  ...shell
}: FieldShell & {
  value: string[] | undefined;
  onChange: (v: string[]) => void;
  placeholder?: string;
}) {
  const id = useId();
  const [draft, setDraft] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const tags = value ?? [];

  const commit = (raw: string) => {
    const parts = raw
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean)
      .filter((t) => !tags.some((x) => x.toLowerCase() === t.toLowerCase()));
    if (parts.length) onChange([...tags, ...parts]);
    setDraft('');
  };

  return (
    <Field {...shell} htmlFor={id} hint={shell.hint ?? 'Press Enter or comma to add.'}>
      <div className={s.tags} onClick={() => inputRef.current?.focus()}>
        {tags.map((t, i) => (
          <span key={`${t}-${i}`} className={s.tag}>
            {t}
            <button
              type="button"
              aria-label={`Remove ${t}`}
              onClick={(e) => {
                e.stopPropagation();
                onChange(tags.filter((_, j) => j !== i));
              }}
            >
              <FiX />
            </button>
          </span>
        ))}
        <input
          id={id}
          ref={inputRef}
          value={draft}
          placeholder={tags.length ? '' : placeholder}
          onChange={(e) => {
            const v = e.target.value;
            if (v.includes(',')) commit(v);
            else setDraft(v);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              commit(draft);
            } else if (e.key === 'Backspace' && !draft && tags.length) {
              onChange(tags.slice(0, -1));
            }
          }}
          onBlur={() => draft && commit(draft)}
        />
      </div>
    </Field>
  );
}

/* ─────────────── Ordered list of lines ─────────────── */
export function move<T>(arr: T[], from: number, to: number): T[] {
  if (to < 0 || to >= arr.length) return arr;
  const next = arr.slice();
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}

function RowControls({
  index,
  length,
  onMove,
  onRemove,
  label,
}: {
  index: number;
  length: number;
  onMove: (to: number) => void;
  onRemove: () => void;
  label: string;
}) {
  return (
    <>
      <button
        type="button"
        className={cx(s.btn, s.icon)}
        aria-label={`Move ${label} up`}
        disabled={index === 0}
        onClick={() => onMove(index - 1)}
      >
        <FiArrowUp />
      </button>
      <button
        type="button"
        className={cx(s.btn, s.icon)}
        aria-label={`Move ${label} down`}
        disabled={index === length - 1}
        onClick={() => onMove(index + 1)}
      >
        <FiArrowDown />
      </button>
      <button
        type="button"
        className={cx(s.btn, s.icon)}
        aria-label={`Remove ${label}`}
        onClick={onRemove}
      >
        <FiX />
      </button>
    </>
  );
}

export function ListField({
  value,
  onChange,
  placeholder,
  addLabel = 'Add line',
  multiline,
  ...shell
}: FieldShell & {
  value: string[] | undefined;
  onChange: (v: string[]) => void;
  placeholder?: string;
  addLabel?: string;
  multiline?: boolean;
}) {
  const items = value ?? [];
  const [focusIndex, setFocusIndex] = useState<number | null>(null);

  return (
    <Field {...shell}>
      <div className={s.list}>
        {items.map((item, i) => (
          <div key={i} className={s.listRow}>
            {multiline ? (
              <textarea
                className={s.textarea}
                rows={3}
                value={item}
                placeholder={placeholder}
                aria-label={`${shell.label} ${i + 1}`}
                autoFocus={focusIndex === i}
                onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
              />
            ) : (
              <input
                className={s.input}
                value={item}
                placeholder={placeholder}
                aria-label={`${shell.label} ${i + 1}`}
                autoFocus={focusIndex === i}
                onChange={(e) => onChange(items.map((x, j) => (j === i ? e.target.value : x)))}
                onKeyDown={(e) => {
                  if (e.key !== 'Enter') return;
                  e.preventDefault();
                  if (i === items.length - 1) {
                    setFocusIndex(items.length);
                    onChange([...items, '']);
                  } else {
                    const rows = e.currentTarget
                      .closest(`.${s.list}`)
                      ?.querySelectorAll<HTMLInputElement>('input');
                    rows?.[i + 1]?.focus();
                  }
                }}
              />
            )}
            <RowControls
              index={i}
              length={items.length}
              label={`line ${i + 1}`}
              onMove={(to) => onChange(move(items, i, to))}
              onRemove={() => onChange(items.filter((_, j) => j !== i))}
            />
          </div>
        ))}
        <button
          type="button"
          className={cx(s.btn, s.add, s.small)}
          onClick={() => {
            setFocusIndex(items.length);
            onChange([...items, '']);
          }}
        >
          <FiPlus /> {addLabel}
        </button>
      </div>
    </Field>
  );
}

/* ─────────────── Label + URL pairs ─────────────── */
export function LinksField<T extends { href: string }>({
  value,
  onChange,
  firstKey,
  firstLabel = 'Label',
  firstOptions,
  create,
  addLabel = 'Add link',
  ...shell
}: FieldShell & {
  value: T[] | undefined;
  onChange: (v: T[]) => void;
  firstKey: keyof T & string;
  firstLabel?: string;
  firstOptions?: { value: string; label: string }[];
  create: () => T;
  addLabel?: string;
}) {
  const items = value ?? [];
  const update = (i: number, patch: Partial<T>) =>
    onChange(items.map((x, j) => (j === i ? { ...x, ...patch } : x)));

  return (
    <Field {...shell}>
      <div className={s.list}>
        {items.map((item, i) => (
          <div key={i} className={s.listRow}>
            <div className={s.rowSplit}>
              {firstOptions ? (
                <select
                  className={s.select}
                  aria-label={firstLabel}
                  value={String(item[firstKey] ?? '')}
                  onChange={(e) => update(i, { [firstKey]: e.target.value } as Partial<T>)}
                >
                  {firstOptions.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : (
                <input
                  className={s.input}
                  aria-label={firstLabel}
                  placeholder={firstLabel}
                  value={String(item[firstKey] ?? '')}
                  onChange={(e) => update(i, { [firstKey]: e.target.value } as Partial<T>)}
                />
              )}
              <input
                className={s.input}
                aria-label="Link"
                placeholder="https://…"
                value={item.href}
                onChange={(e) => update(i, { href: e.target.value } as Partial<T>)}
              />
            </div>
            <RowControls
              index={i}
              length={items.length}
              label={`link ${i + 1}`}
              onMove={(to) => onChange(move(items, i, to))}
              onRemove={() => onChange(items.filter((_, j) => j !== i))}
            />
          </div>
        ))}
        <button
          type="button"
          className={cx(s.btn, s.add, s.small)}
          onClick={() => onChange([...items, create()])}
        >
          <FiPlus /> {addLabel}
        </button>
      </div>
    </Field>
  );
}

/* ─────────────── Fixed-key link map (doi, pubmed…) ─────────────── */
export function LinkMapField<K extends string>({
  value,
  onChange,
  keys,
  ...shell
}: FieldShell & {
  value: Partial<Record<K, string>> | undefined;
  onChange: (v: Partial<Record<K, string>>) => void;
  keys: { key: K; label: string; placeholder?: string }[];
}) {
  const v: Partial<Record<K, string>> = value ?? {};
  return (
    <Field {...shell}>
      <div className={s.grid}>
        {keys.map(({ key, label, placeholder }) => (
          <TextField
            key={key}
            label={label}
            placeholder={placeholder ?? 'https://…'}
            value={v[key]}
            onChange={(next) => {
              const copy = { ...v };
              if (next.trim()) copy[key] = next;
              else delete copy[key];
              onChange(copy);
            }}
          />
        ))}
      </div>
    </Field>
  );
}

/* ─────────────── Layout helpers ─────────────── */
export function Card({
  title,
  hint,
  children,
}: {
  title?: string;
  hint?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className={s.card}>
      {title ? <h3 className={s.cardTitle}>{title}</h3> : null}
      {hint ? <p className={s.cardHint}>{hint}</p> : null}
      {children}
    </div>
  );
}

export function Grid({ children }: { children: ReactNode }) {
  return <div className={s.grid}>{children}</div>;
}

export function Group({
  title,
  children,
  defaultOpen,
}: {
  title: string;
  children: ReactNode;
  defaultOpen?: boolean;
}) {
  return (
    <details className={cx(s.group, s.full)} open={defaultOpen}>
      <summary>{title}</summary>
      <div>{children}</div>
    </details>
  );
}

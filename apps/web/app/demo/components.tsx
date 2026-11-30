import type { ButtonHTMLAttributes, ReactNode } from 'react';

export type Language = 'tr' | 'en';
export type Status = 'open' | 'inProgress' | 'waiting' | 'resolved' | 'closed';

const statuses: Record<Status, Record<Language, string>> = {
  open: { tr: 'Açık', en: 'Open' },
  inProgress: { tr: 'İşlemde', en: 'In progress' },
  waiting: { tr: 'Beklemede', en: 'Waiting' },
  resolved: { tr: 'Çözüldü', en: 'Resolved' },
  closed: { tr: 'Kapalı', en: 'Closed' },
};

export function Field({ id, label, hint, error, children }: {
  id: string; label: string; hint?: string; error?: string; children: ReactNode;
}) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {hint && <p id={id + '-hint'} className="hint">{hint}</p>}
      {children}
      {error && <p id={id + '-error'} className="field-error" role="alert">{error}</p>}
    </div>
  );
}

export function Action({ secondary = false, className, type = 'button', ...props }:
  ButtonHTMLAttributes<HTMLButtonElement> & { secondary?: boolean }) {
  return <button {...props} type={type} className={['action', secondary && 'action-secondary', className].filter(Boolean).join(' ')} />;
}

export function StatusBadge({ status, language = 'tr' }: { status: Status; language?: Language }) {
  return <span className={'status-badge status-' + status}>{statuses[status][language]}</span>;
}

export function Feedback({ kind, children }: { kind: 'loading' | 'empty' | 'error' | 'success'; children: ReactNode }) {
  return <div className={'feedback feedback-' + kind} role={kind === 'error' ? 'alert' : 'status'}>{children}</div>;
}

export function EditButton({ label, onClick }: { label: string; onClick: () => void }) {
  return <button className="edit-button" type="button" aria-label={label} title={label} onClick={onClick}><svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L8 18l-4 1 1-4Z" /></svg></button>;
}

import styles from './Header.module.css';

interface HeaderProps {
  onAddCategory: () => void;
}

export function Header({ onAddCategory }: HeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.left}>
        <svg className={styles.logo} width="20" height="20" viewBox="0 0 32 32" fill="none">
          <rect width="32" height="32" rx="6" fill="currentColor" />
          <rect x="7" y="7" width="7" height="7" rx="1.5" fill="var(--bg)" />
          <rect x="18" y="7" width="7" height="7" rx="1.5" fill="var(--text-tertiary)" />
          <rect x="7" y="18" width="7" height="7" rx="1.5" fill="var(--text-tertiary)" />
          <rect x="18" y="18" width="7" height="7" rx="1.5" fill="var(--bg)" />
        </svg>
        <h1 className={styles.title}>Dashboard</h1>
      </div>
      <button className={styles.addBtn} onClick={onAddCategory}>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
        Add Category
      </button>
    </header>
  );
}

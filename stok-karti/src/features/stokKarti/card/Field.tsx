import type { ReactNode } from 'react';
import styles from './StokKartiCard.module.scss';

interface FieldProps {
  label: string;
  htmlFor: string;
  required?: boolean;
  error?: string;
  children: ReactNode;
}

function Field({
  label,
  htmlFor,
  required = false,
  error,
  children,
}: FieldProps) {
  return (
    <div className={styles.field}>
      <label
        htmlFor={htmlFor}
        className={`${styles.label} ${required ? styles.required : ''}`}
      >
        {label}
      </label>
      {children}
      {error && <p className={styles.error}>{error}</p>}
    </div>
  );
}

export default Field;
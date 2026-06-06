import styles from './PatternControl.module.css';

export function PatternControl({ active, onPublish }) {
  return (
    <div className={styles.container}>
      <button
        className={`${styles.btn} ${active === 'POLA1' ? styles.active : styles.inactive}`}
        onClick={() => onPublish('POLA1')}
      >
        POLA 1: SWEEP LOOP
      </button>
      <button
        className={`${styles.btn} ${active === 'POLA2' ? styles.active : styles.inactive}`}
        onClick={() => onPublish('POLA2')}
      >
        POLA 2: STROBE ACTIVE
      </button>
      <button
        className={styles.stopBtn}
        onClick={() => onPublish('STOP')}
      >
        STOP PATTERN
      </button>
    </div>
  );
}

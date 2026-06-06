import styles from './MasterControl.module.css';

export function MasterControl({ onPublish }) {
  return (
    <div className={styles.container}>
      <button className={styles.onBtn} onClick={() => onPublish('ON')}>
        All On
      </button>
      <button className={styles.offBtn} onClick={() => onPublish('OFF')}>
        All Off
      </button>
    </div>
  );
}

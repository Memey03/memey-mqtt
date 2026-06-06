import styles from './RelayControl.module.css';

export function RelayControl({ states, onToggle }) {
  return (
    <div className={styles.grid}>
      {states.map((isOn, index) => (
        <button
          key={index}
          className={`${styles.btn} ${isOn ? styles.btnOn : styles.btnOff}`}
          onClick={() => onToggle(index)}
        >
          <span className={styles.btnLabel}>Relay {index + 1}</span>
          <span className={styles.btnState}>LAMPU {index + 1}: {isOn ? 'ON' : 'OFF'}</span>
        </button>
      ))}
    </div>
  );
}

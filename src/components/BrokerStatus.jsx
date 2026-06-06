import styles from './BrokerStatus.module.css';

export function BrokerStatus({ brokers }) {
  return (
    <div className={styles.container}>
      {brokers.map(b => (
        <div key={b.id} className={styles.badge}>
          <span className={`${styles.dot} ${styles[b.status]}`}></span>
          <div className={styles.badgeText}>
            <span className={styles.badgeName}>{b.name}</span>
            <span className={styles.badgeStatus}>{b.status}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

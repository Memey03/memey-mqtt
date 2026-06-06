import { useEffect, useState } from 'react';
import styles from './SensorCard.module.css';

export function SensorCard({ data }) {
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    setPulse(true);
    const timer = setTimeout(() => setPulse(false), 200);
    return () => clearTimeout(timer);
  }, [data.lastUpdated]);

  const dateStr = new Date(data.lastUpdated).toLocaleString('sv-SE', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  }).replace(' ', ' ');

  return (
    <div className={`${styles.card} ${pulse ? styles.pulse : ''}`}>
      <div className={styles.metricWrapper}>
        <div className={styles.iconWrapper}>🌡️</div>
        <div>
          <p className={styles.label}>Temperature</p>
          <p className={styles.value}>
            {data.suhu !== null ? Number(data.suhu).toFixed(1) : '--'}
            <span className={styles.unit}>°C</span>
          </p>
        </div>
      </div>
      
      <div className={styles.divider}></div>
      
      <div className={styles.metricWrapper}>
        <div className={styles.iconWrapper}>💧</div>
        <div>
          <p className={styles.label}>Humidity</p>
          <p className={styles.value}>
            {data.kelembapan !== null ? Number(data.kelembapan).toFixed(1) : '--'}
            <span className={styles.unit}>%</span>
          </p>
        </div>
      </div>

      <div className={styles.divider}></div>

      <div className={styles.telemetryWrapper}>
        <p className={styles.telemetryLabel}>LAST TELEMETRY</p>
        <p className={styles.telemetryTime}>{dateStr}</p>
      </div>
    </div>
  );
}

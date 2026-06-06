import { useMQTT } from './hooks/useMQTT';
import { BrokerStatus } from './components/BrokerStatus';
import { SensorCard } from './components/SensorCard';
import { RelayControl } from './components/RelayControl';
import { PatternControl } from './components/PatternControl';
import { MasterControl } from './components/MasterControl';
import { VoiceCommand } from './components/VoiceCommand';
import styles from './App.module.css';

export default function App() {
  const {
    brokerStatus,
    sensorData,
    relayStates,
    activePattern,
    publish,
    toggleRelay
  } = useMQTT();

  return (
    <div className={styles.container}>
      <header className={styles.header}>
        <div className={styles.headerTitles}>
          <h1 className={styles.title}>ESP32 IoT COMMAND CENTER</h1>
          <p className={styles.subtitle}>Secure WSS MQTT Dashboard • v1.0.4</p>
        </div>
        <BrokerStatus brokers={brokerStatus} />
      </header>

      <main className={styles.grid}>
        <section className={styles.sensorSection}>
          <SensorCard data={sensorData} />
        </section>

        <section className={styles.middleSection}>
          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Relay Toggles</h3>
            <RelayControl states={relayStates} onToggle={toggleRelay} />
          </div>

          <div className={styles.panel}>
            <h3 className={styles.panelTitle}>Pattern Sequencer</h3>
            <PatternControl active={activePattern} onPublish={publish} />
          </div>

          <div className={styles.masterPanel}>
            <div className={styles.masterWrapper}>
              <span className={styles.masterTitle}>Master Override</span>
              <MasterControl onPublish={publish} />
            </div>
          </div>
        </section>

        <section className={styles.voiceSection}>
          <VoiceCommand
            relayStates={relayStates}
            toggleRelay={toggleRelay}
            publish={publish}
            sensorData={sensorData}
          />
        </section>
      </main>

      <footer className={styles.footer}>
        <span>Vercel Deployment: Active</span>
        <span>MQTT Protocol: WSS/TLS v1.3</span>
        <span>Node: 18.2.0 • ESP32 FW: 2.1.0</span>
      </footer>
    </div>
  );
}

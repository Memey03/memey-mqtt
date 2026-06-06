import { useState, useEffect, useRef, useCallback } from 'react';
import mqtt from 'mqtt';

const BROKERS = [
  {
    id: 'mosquitto',
    name: 'Mosquitto',
    url: 'wss://test.mosquitto.org:8081/mqtt',
    options: {
      clientId: 'web_broker1_001',
      username: '',
      password: '',
      reconnectPeriod: 5000,
      connectTimeout: 10000,
      clean: true,
      keepalive: 60
    }
  },
  {
    id: 'mqttcool',
    name: 'MQTT.Cool',
    url: 'wss://broker.mqtt.cool:8443/mqtt',
    options: {
      clientId: 'web_broker2_001',
      username: '',
      password: '',
      reconnectPeriod: 5000,
      connectTimeout: 10000,
      clean: true,
      keepalive: 60
    }
  },
  {
    id: 'flespi',
    name: 'Flespi',
    url: 'wss://mqtt.flespi.io:443/mqtt',
    options: {
      clientId: 'web_broker3_001',
      username: 'Sg5wMD6XCo3tb7dGJz9Ss0jZcLX8CqR1f5qiI03K8zPt8tkcdZJXiutyawoclTOo',
      password: '',
      reconnectPeriod: 5000,
      connectTimeout: 10000,
      clean: true,
      keepalive: 60
    }
  }
];

export function useMQTT() {
  const [brokerStatus, setBrokerStatus] = useState([
    { id: 'mosquitto', name: 'Mosquitto', status: 'connecting' },
    { id: 'mqttcool', name: 'MQTT.Cool', status: 'connecting' },
    { id: 'flespi', name: 'Flespi', status: 'connecting' }
  ]);

  const [sensorData, setSensorData] = useState({
    suhu: 0,
    kelembapan: 0,
    lastUpdated: Date.now()
  });

  const [relayStates, setRelayStates] = useState([false, false, false, false]);
  const [activePattern, setActivePattern] = useState(null);

  const clientsRef = useRef([]);

  useEffect(() => {
    clientsRef.current = BROKERS.map((broker, index) => {
      const client = mqtt.connect(broker.url, broker.options);

      client.on('connect', () => {
        setBrokerStatus(prev => {
          const nu = [...prev];
          nu[index] = { ...nu[index], status: 'connected' };
          return nu;
        });
        client.subscribe('esp32/sensor/suhu');
        client.subscribe('esp32/sensor/kelembapan');
        client.subscribe('esp32/sensor/status');
      });

      client.on('reconnect', () => {
        setBrokerStatus(prev => {
          const nu = [...prev];
          nu[index] = { ...nu[index], status: 'connecting' };
          return nu;
        });
      });

      client.on('offline', () => {
        setBrokerStatus(prev => {
          const nu = [...prev];
          nu[index] = { ...nu[index], status: 'disconnected' };
          return nu;
        });
      });

      client.on('error', () => {
        setBrokerStatus(prev => {
          const nu = [...prev];
          nu[index] = { ...nu[index], status: 'disconnected' };
          return nu;
        });
      });

      client.on('message', (topic, message) => {
        const payload = message.toString();
        if (topic === 'esp32/sensor/status') {
          try {
            const data = JSON.parse(payload);
            setSensorData(prev => ({
              ...prev,
              suhu: data.suhu !== undefined ? data.suhu : prev.suhu,
              kelembapan: data.kelembapan !== undefined ? data.kelembapan : prev.kelembapan,
              lastUpdated: Date.now()
            }));
          } catch (e) {}
        } else if (topic === 'esp32/sensor/suhu') {
          setSensorData(prev => ({
            ...prev,
            suhu: parseFloat(payload) || prev.suhu,
            lastUpdated: Date.now()
          }));
        } else if (topic === 'esp32/sensor/kelembapan') {
          setSensorData(prev => ({
            ...prev,
            kelembapan: parseFloat(payload) || prev.kelembapan,
            lastUpdated: Date.now()
          }));
        }
      });

      return client;
    });

    return () => {
      clientsRef.current.forEach(client => client.end());
    };
  }, []);

  const publish = useCallback((payload) => {
    clientsRef.current.forEach(client => {
      if (client.connected) {
        client.publish('esp32/relay/cmd', payload);
      }
    });

    // Optimistic UI updates
    if (payload === 'ON') {
      setRelayStates([true, true, true, true]);
      setActivePattern(null);
    } else if (payload === 'OFF') {
      setRelayStates([false, false, false, false]);
      setActivePattern(null);
    } else if (payload === 'POLA1') {
      setActivePattern('POLA1');
    } else if (payload === 'POLA2') {
      setActivePattern('POLA2');
    } else if (payload === 'STOP') {
      setActivePattern(null);
      setRelayStates([false, false, false, false]);
    }
  }, []);

  const toggleRelay = useCallback((index) => {
    setRelayStates(prev => {
      const nu = [...prev];
      nu[index] = !nu[index];
      return nu;
    });
    publish((index + 1).toString());
  }, [publish]);

  return {
    brokerStatus,
    sensorData,
    relayStates,
    activePattern,
    publish,
    toggleRelay
  };
}

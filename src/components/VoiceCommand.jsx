import { useState, useCallback } from 'react';
import styles from './VoiceCommand.module.css';

const SpeechRecognize = window.SpeechRecognition || window.webkitSpeechRecognition;

export function VoiceCommand({ relayStates, toggleRelay, publish, sensorData }) {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [botResponse, setBotResponse] = useState('');
  const [error, setError] = useState('');

  const speak = useCallback((text) => {
    setBotResponse(text);
    if (!window.speechSynthesis) return;
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'id-ID';
    utter.rate = 0.95;
    window.speechSynthesis.speak(utter);
  }, []);

  const handleCommand = useCallback((cmd) => {
    const lc = cmd.toLowerCase();

    if (lc.includes("hidupkan lampu satu")) { if (!relayStates[0]) toggleRelay(0); speak("Lampu satu dihidupkan"); }
    else if (lc.includes("hidupkan lampu dua")) { if (!relayStates[1]) toggleRelay(1); speak("Lampu dua dihidupkan"); }
    else if (lc.includes("hidupkan lampu tiga")) { if (!relayStates[2]) toggleRelay(2); speak("Lampu tiga dihidupkan"); }
    else if (lc.includes("hidupkan lampu empat")) { if (!relayStates[3]) toggleRelay(3); speak("Lampu empat dihidupkan"); }
    else if (lc.includes("hidupkan semua")) { publish("ON"); speak("Semua lampu dihidupkan"); }

    else if (lc.includes("matikan lampu satu")) { if (relayStates[0]) toggleRelay(0); speak("Lampu satu dimatikan"); }
    else if (lc.includes("matikan lampu dua")) { if (relayStates[1]) toggleRelay(1); speak("Lampu dua dimatikan"); }
    else if (lc.includes("matikan lampu tiga")) { if (relayStates[2]) toggleRelay(2); speak("Lampu tiga dimatikan"); }
    else if (lc.includes("matikan lampu empat")) { if (relayStates[3]) toggleRelay(3); speak("Lampu empat dimatikan"); }
    else if (lc.includes("matikan semua")) { publish("OFF"); speak("Semua lampu dimatikan"); }

    else if (lc.includes("pola satu")) { publish("POLA1"); speak("Pola satu diaktifkan"); }
    else if (lc.includes("pola dua")) { publish("POLA2"); speak("Pola dua diaktifkan"); }
    else if (lc.includes("hentikan pola") || lc.includes("stop")) { publish("STOP"); speak("Pola dihentikan"); }

    else if (lc.includes("suhu")) { speak(`Suhu saat ini ${sensorData.suhu} derajat celcius`); }
    else if (lc.includes("kelembapan")) { speak(`Kelembapan saat ini ${sensorData.kelembapan} persen`); }
    else if (lc.includes("info sensor") || lc.includes("sensor")) { speak(`Suhu ${sensorData.suhu} derajat, kelembapan ${sensorData.kelembapan} persen`); }

    else { speak("Perintah tidak dikenali, silakan coba lagi"); }
  }, [relayStates, toggleRelay, publish, sensorData, speak]);

  const startListening = () => {
    setError('');
    if (!SpeechRecognize) {
      setError("Browser tidak mendukung Speech Recognition");
      return;
    }
    
    // Stop speaking if currently speaking
    if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
    }

    try {
      const recognition = new SpeechRecognize();
      recognition.lang = 'id-ID';
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onstart = () => {
        setIsListening(true);
        setTranscript('');
        setBotResponse('');
      };
      
      recognition.onend = () => {
        setIsListening(false);
      };
      
      recognition.onresult = (e) => {
        let currentTranscript = '';
        let finalTranscript = '';
        for (let i = e.resultIndex; i < e.results.length; i++) {
          const res = e.results[i];
          currentTranscript += res[0].transcript;
          if (res.isFinal) finalTranscript += res[0].transcript;
        }
        
        setTranscript(currentTranscript);
        if (finalTranscript) {
          handleCommand(finalTranscript);
        }
      };
      
      recognition.onerror = (e) => {
        if (e.error !== 'no-speech') {
          setError("Error: " + e.error);
        }
        setIsListening(false);
      };
      
      recognition.start();
    } catch (e) {
      console.error(e);
      setError("Error saat memulai Speech Recognition");
      setIsListening(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.bgBlob}></div>
      
      <div className={styles.header}>
        <button 
          className={`${styles.micIcon} ${isListening ? styles.activeMic : ''}`}
          onClick={isListening ? undefined : startListening}
          disabled={isListening}
        >
          🎙️
        </button>
        <div>
          <h3 className={styles.title}>VOICE COMMAND</h3>
          <p className={styles.subtitle}>
            {isListening ? 'Listening in Indonesian...' : 'Click mic to start...'}
          </p>
        </div>
      </div>

      {error && <div className={styles.error}>{error}</div>}

      <div className={styles.content}>
        <div className={styles.boxTranscript}>
          <p className={styles.boxLabelT}>Transcript</p>
          <p className={styles.boxTextT}>"{transcript || '...'}"</p>
        </div>
        <div className={styles.boxResponse}>
          <p className={styles.boxLabelR}>Bot Response</p>
          <p className={styles.boxTextR}>"{botResponse || '...'}"</p>
        </div>
      </div>

      <div className={styles.footer}>
        <span className={`${styles.statusText} ${isListening ? styles.statusActive : ''}`}>
          {isListening ? 'Active' : 'Ready'}
        </span>
        <div className={styles.waveform}>
          <div className={`${styles.bar} ${styles.bar1} ${isListening ? styles.animate : ''}`}></div>
          <div className={`${styles.bar} ${styles.bar2} ${isListening ? styles.animate : ''}`}></div>
          <div className={`${styles.bar} ${styles.bar3} ${isListening ? styles.animate : ''}`}></div>
          <div className={`${styles.bar} ${styles.bar4} ${isListening ? styles.animate : ''}`}></div>
          <div className={`${styles.bar} ${styles.bar5} ${isListening ? styles.animate : ''}`}></div>
        </div>
      </div>
    </div>
  );
}

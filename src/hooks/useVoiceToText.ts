import { useEffect, useState } from 'react';
import SpeechRecognition, { useSpeechRecognition } from 'react-speech-recognition';

interface UseVoiceToTextOptions {
  language?: string;
  continuous?: boolean;
  interimResults?: boolean;
}

export function useVoiceToText(options: UseVoiceToTextOptions = {}) {
  const {
    language = 'en-US',
    continuous = false,
  } = options;

  const {
    transcript,
    listening,
    resetTranscript,
    browserSupportsSpeechRecognition,
    isMicrophoneAvailable
  } = useSpeechRecognition();

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!browserSupportsSpeechRecognition) {
      setError('Speech Recognition is not supported in this browser.');
    } else if (!isMicrophoneAvailable) {
      // isMicrophoneAvailable might be false initially until permission is granted
    }
  }, [browserSupportsSpeechRecognition, isMicrophoneAvailable]);

  const startListening = () => {
    setError(null);
    SpeechRecognition.startListening({
      continuous,
      language
    }).catch((err) => {
      console.error("Failed to start listening:", err);
      setError("Failed to start voice input. Please check microphone permissions.");
    });
  };

  const stopListening = () => {
    SpeechRecognition.stopListening();
  };

  const toggleListening = () => {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  };

  return {
    isListening: listening,
    transcript,
    interimTranscript: '',
    error,
    isSupported: browserSupportsSpeechRecognition,
    startListening,
    stopListening,
    resetTranscript,
    toggleListening,
    setTranscript: (text: string | ((prev: string) => string)) => {
      console.warn("setTranscript is not fully supported with react-speech-recognition directly.");
    },
  };
}

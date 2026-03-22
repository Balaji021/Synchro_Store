import React, { useEffect, useState } from 'react';
import { useVoiceToText } from '@/hooks/useVoiceToText';
import { Button } from '@/components/ui/button';
import { Mic, MicOff, Copy, Trash2, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface VoiceToTextGridProps {
  onTextCapture?: (text: string) => void;
  placeholder?: string;
  language?: string;
  className?: string;
  title?: string;
}

export function VoiceToTextGrid({
  onTextCapture,
  placeholder = 'Click "Start Listening" or press the microphone button to begin voice input...',
  language = 'en-US',
  className = '',
  title = 'Voice to Text Converter',
}: VoiceToTextGridProps) {
  const {
    isListening,
    transcript,
    interimTranscript,
    error,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    toggleListening,
    setTranscript,
  } = useVoiceToText({ language, interimResults: true });

  const [isCopied, setIsCopied] = useState(false);
  const [charCount, setCharCount] = useState(0);

  useEffect(() => {
    setCharCount(transcript.length);
  }, [transcript]);

  const handleCopyToClipboard = () => {
    const textToCopy = transcript + interimTranscript;
    if (textToCopy) {
      navigator.clipboard.writeText(textToCopy);
      setIsCopied(true);
      toast.success('Text copied to clipboard!');
      setTimeout(() => setIsCopied(false), 2000);
    } else {
      toast.error('No text to copy');
    }
  };

  const handleClear = () => {
    resetTranscript();
    setTranscript('');
    toast.success('Text cleared');
  };

  const handleCapture = () => {
    const textToCapture = transcript + interimTranscript;
    if (textToCapture.trim()) {
      onTextCapture?.(textToCapture);
      toast.success('Text captured successfully!');
      resetTranscript();
      setTranscript('');
    } else {
      toast.error('No text to capture');
    }
  };

  if (!isSupported) {
    return (
      <div className={`voice-to-text-grid rounded-lg border border-border p-6 bg-card ${className}`}>
        <h3 className="text-lg font-semibold mb-4">{title}</h3>
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            {error || 'Speech Recognition is not supported in your browser. You can type manually below to test the voice command flow.'}
          </AlertDescription>
        </Alert>

        <div className="space-y-4">
          <div className="bg-background rounded-lg border border-input p-4">
            <textarea
              className="w-full bg-transparent border-none focus:outline-none resize-none min-h-[100px]"
              placeholder="Type your command here to simulate voice input..."
              value={transcript}
              onChange={(e) => setTranscript(e.target.value)}
            />
          </div>

          <div className="flex justify-end gap-2">
            <Button
              onClick={handleClear}
              variant="outline"
              size="sm"
              disabled={!transcript}
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Clear
            </Button>
            <Button
              onClick={handleCapture}
              variant="secondary"
              size="sm"
              disabled={!transcript}
            >
              Simulate Capture
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const displayText = transcript + interimTranscript;

  return (
    <div className={`voice-to-text-grid rounded-lg border border-border p-6 bg-card ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold">{title}</h3>
        <span className="text-xs text-muted-foreground">{charCount} characters</span>
      </div>

      {/* Microphone Status */}
      <div className="mb-4 p-3 bg-muted rounded-lg flex items-center gap-2">
        <div className={`w-2 h-2 rounded-full ${isListening ? 'bg-red-500 animate-pulse' : 'bg-gray-400'}`} />
        <span className="text-sm font-medium">
          {isListening ? 'Listening...' : 'Ready to listen'}
        </span>
      </div>

      {/* Error Message */}
      {error && (
        <Alert variant="destructive" className="mb-4">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {/* Text Display Area */}
      <div className="mb-4">
        <div className="bg-background rounded-lg border border-input p-4 min-h-[120px] max-h-[200px] overflow-y-auto">
          {displayText ? (
            <div className="space-y-2">
              <p className="text-foreground">{transcript}</p>
              {interimTranscript && (
                <p className="text-muted-foreground italic opacity-70">{interimTranscript}</p>
              )}
            </div>
          ) : (
            <p className="text-muted-foreground text-sm">{placeholder}</p>
          )}
        </div>
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-2 gap-2 mb-4 md:grid-cols-4">
        <Button
          onClick={toggleListening}
          variant={isListening ? 'destructive' : 'default'}
          className="w-full gap-2"
          size="sm"
        >
          {isListening ? (
            <>
              <MicOff className="h-4 w-4" />
              Stop
            </>
          ) : (
            <>
              <Mic className="h-4 w-4" />
              Start
            </>
          )}
        </Button>

        <Button
          onClick={handleCopyToClipboard}
          variant="outline"
          className="w-full gap-2"
          size="sm"
          disabled={!displayText}
        >
          <Copy className="h-4 w-4" />
          Copy
        </Button>

        <Button
          onClick={handleClear}
          variant="outline"
          className="w-full gap-2"
          size="sm"
          disabled={!displayText}
        >
          <Trash2 className="h-4 w-4" />
          Clear
        </Button>

        <Button
          onClick={handleCapture}
          variant="secondary"
          className="w-full"
          size="sm"
          disabled={!displayText || isListening}
        >
          Capture
        </Button>
      </div>

      {/* Instructions */}
      <div className="text-xs text-muted-foreground bg-muted p-3 rounded-lg">
        <p className="font-medium mb-1">💡 Tips:</p>
        <ul className="list-disc list-inside space-y-0.5">
          <li>Speak clearly and at a normal pace</li>
          <li>Ensure your microphone is properly connected</li>
          <li>Use "Capture" to add text to the bill</li>
          <li>Interim text appears in italics while speaking</li>
        </ul>
      </div>
    </div>
  );
}

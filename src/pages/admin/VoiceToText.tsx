import { DashboardLayout } from '@/components/layout/DashboardLayout';
import { VoiceToTextGrid } from '@/components/vendor/VoiceToTextGrid';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { Copy, Download } from 'lucide-react';

export default function VoiceToTextPage() {
  const [capturedTexts, setCapturedTexts] = useState<Array<{ id: string; text: string; timestamp: string }>>([]);

  const handleTextCapture = (text: string) => {
    const newEntry = {
      id: Date.now().toString(),
      text,
      timestamp: new Date().toLocaleString(),
    };
    setCapturedTexts([newEntry, ...capturedTexts]);
    toast.success('Text captured and added to history');
  };

  const handleCopyText = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success('Copied to clipboard!');
  };

  const handleDownloadHistory = () => {
    if (capturedTexts.length === 0) {
      toast.error('No captured text to download');
      return;
    }

    const content = capturedTexts
      .map(entry => `[${entry.timestamp}]\n${entry.text}\n`)
      .join('\n---\n\n');

    const element = document.createElement('a');
    element.setAttribute('href', 'data:text/plain;charset=utf-8,' + encodeURIComponent(content));
    element.setAttribute('download', `voice-transcripts-${new Date().toISOString().split('T')[0]}.txt`);
    element.style.display = 'none';
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    toast.success('History downloaded successfully');
  };

  const handleClearHistory = () => {
    if (window.confirm('Are you sure you want to clear all captured text?')) {
      setCapturedTexts([]);
      toast.success('History cleared');
    }
  };

  return (
    <DashboardLayout title="Voice to Text Converter">
      <div className="space-y-6">
        {/* Main Voice Input Grid */}
        <Card>
          <CardHeader>
            <CardTitle>Real-time Voice Conversion</CardTitle>
            <CardDescription>
              Use your microphone to convert speech to text in real-time
            </CardDescription>
          </CardHeader>
          <CardContent>
            <VoiceToTextGrid
              onTextCapture={handleTextCapture}
              placeholder="Click 'Start' and begin speaking to convert your voice to text..."
              language="en-US"
              title="Microphone Input"
            />
          </CardContent>
        </Card>

        {/* Captured Text History */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>Captured Text History</CardTitle>
              <CardDescription>
                {capturedTexts.length} text(s) captured
              </CardDescription>
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleDownloadHistory}
                variant="outline"
                size="sm"
                disabled={capturedTexts.length === 0}
              >
                <Download className="h-4 w-4 mr-2" />
                Download
              </Button>
              <Button
                onClick={handleClearHistory}
                variant="outline"
                size="sm"
                disabled={capturedTexts.length === 0}
              >
                Clear All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {capturedTexts.length === 0 ? (
              <div className="text-center py-12">
                <p className="text-muted-foreground">No captured text yet. Start recording to see results here.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {capturedTexts.map((entry) => (
                  <div
                    key={entry.id}
                    className="p-4 border border-border rounded-lg bg-muted/50 hover:bg-muted transition-colors"
                  >
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <p className="text-xs text-muted-foreground mb-2">{entry.timestamp}</p>
                        <p className="text-sm leading-relaxed text-foreground">{entry.text}</p>
                      </div>
                      <Button
                        onClick={() => handleCopyText(entry.text)}
                        variant="ghost"
                        size="sm"
                        className="flex-shrink-0"
                      >
                        <Copy className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Features & Info */}
        <Card>
          <CardHeader>
            <CardTitle>Features & Tips</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <h4 className="font-semibold mb-2">✨ Key Features</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Real-time speech-to-text conversion</li>
                <li>100% free - no API keys required</li>
                <li>Works entirely in your browser</li>
                <li>Automatic history tracking</li>
                <li>Copy and download functionality</li>
                <li>Multi-language support</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2">🎯 Best Practices</h4>
              <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
                <li>Speak clearly and at a normal pace</li>
                <li>Minimize background noise</li>
                <li>Check your microphone permissions</li>
                <li>Use punctuation in your speech (e.g., "period", "comma")</li>
                <li>Click 'Capture' when finished speaking</li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold mb-2">🌐 Browser Support</h4>
              <p className="text-sm text-muted-foreground">
                Works on Chrome, Edge, Safari, and other Chromium-based browsers. Firefox has limited support.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}

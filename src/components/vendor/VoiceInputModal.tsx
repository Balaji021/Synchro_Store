import React, { useState } from 'react';
import { VoiceToTextGrid } from '@/components/vendor/VoiceToTextGrid';
import { Button } from '@/components/ui/button';
import { X } from 'lucide-react';

interface VoiceInputModalProps {
  isOpen: boolean;
  onClose: () => void;
  onTextCapture: (text: string) => void;
  language?: string;
  title?: string;
}

export function VoiceInputModal({
  isOpen,
  onClose,
  onTextCapture,
  language = 'en-US',
  title = 'Voice to Text Input',
}: VoiceInputModalProps) {
  if (!isOpen) return null;

  const handleCapture = (text: string) => {
    onTextCapture(text);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-background rounded-lg shadow-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between p-6 border-b border-border sticky top-0 bg-background">
          <h2 className="text-xl font-semibold">{title}</h2>
          <Button
            variant="ghost"
            size="icon"
            onClick={onClose}
            className="h-8 w-8"
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Modal Content */}
        <div className="p-6">
          <VoiceToTextGrid
            language={language}
            onTextCapture={handleCapture}
            placeholder="Click 'Start' to begin recording your voice input..."
          />
        </div>

        {/* Modal Footer */}
        <div className="flex justify-end gap-3 p-6 border-t border-border sticky bottom-0 bg-background">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </div>
    </div>
  );
}

# Voice to Text Module - Developer Quick Reference

## 🚀 Quick Start

### 1. Access the Page
```
http://localhost:5173/admin/voice-to-text
```

### 2. Use in Your Component
```tsx
import { VoiceToTextGrid } from '@/components/vendor/VoiceToTextGrid';

<VoiceToTextGrid 
  onTextCapture={(text) => console.log(text)}
  language="en-US"
  title="Your Title"
/>
```

### 3. Use the Hook
```tsx
import { useVoiceToText } from '@/hooks/useVoiceToText';

const { isListening, transcript, startListening } = useVoiceToText();
```

---

## 📋 Component API

### VoiceToTextGrid Props
```typescript
interface VoiceToTextGridProps {
  onTextCapture?: (text: string) => void;  // Text callback
  placeholder?: string;                     // Help text
  language?: string;                        // Language code
  className?: string;                       // CSS classes
  title?: string;                          // Component title
}
```

### VoiceInputModal Props
```typescript
interface VoiceInputModalProps {
  isOpen: boolean;                         // Show/hide
  onClose: () => void;                     // Close handler
  onTextCapture: (text: string) => void;   // Capture handler
  language?: string;                        // Language code
  title?: string;                          // Modal title
}
```

### useVoiceToText Hook Return
```typescript
{
  isListening: boolean;           // Currently recording?
  transcript: string;             // Final text
  interimTranscript: string;      // Text while speaking
  error: string | null;           // Error message
  isSupported: boolean;           // Browser support?
  startListening();               // Begin recording
  stopListening();                // Stop recording
  resetTranscript();              // Clear text
  toggleListening();              // Start/stop
  setTranscript(text);            // Set text manually
}
```

---

## 🎯 Common Tasks

### Task: Add voice input to a form
```tsx
import { VoiceToTextGrid } from '@/components/vendor/VoiceToTextGrid';
import { useState } from 'react';

export function MyForm() {
  const [description, setDescription] = useState('');

  return (
    <VoiceToTextGrid
      title="Describe Item"
      onTextCapture={(text) => setDescription(text)}
    />
  );
}
```

### Task: Use as a modal
```tsx
import { VoiceInputModal } from '@/components/vendor/VoiceInputModal';
import { useState } from 'react';

export function MyPage() {
  const [open, setOpen] = useState(false);
  
  return (
    <>
      <button onClick={() => setOpen(true)}>Voice Input</button>
      <VoiceInputModal
        isOpen={open}
        onClose={() => setOpen(false)}
        onTextCapture={(text) => console.log(text)}
      />
    </>
  );
}
```

### Task: Custom UI with hook
```tsx
import { useVoiceToText } from '@/hooks/useVoiceToText';

export function CustomVoiceUI() {
  const { 
    isListening, 
    transcript, 
    toggleListening,
    error 
  } = useVoiceToText({ language: 'hi-IN' });

  return (
    <div>
      <button onClick={toggleListening}>
        {isListening ? '⏹ Stop' : '🎤 Start'}
      </button>
      {error && <p style={{color: 'red'}}>{error}</p>}
      <p>{transcript}</p>
    </div>
  );
}
```

### Task: Add to billing system
Already done! In `BillPanel.tsx`:
- Click "Voice" button
- Speak notes
- Click "Capture"

### Task: Tamil voice input
```tsx
<VoiceToTextGrid language="ta-IN" />
```

### Task: Change language dynamically
```tsx
const [lang, setLang] = useState('en-US');
<VoiceToTextGrid language={lang} />
// Change lang state to update
```

---

## 🌍 Language Codes

```
English Variants
├── en-US        English (US) ⭐ Most common
├── en-GB        English (UK)
└── en-IN        English (India)

Indian Languages
├── hi-IN        Hindi
├── ta-IN        Tamil
├── te-IN        Telugu
├── kn-IN        Kannada
└── ml-IN        Malayalam

European Languages
├── fr-FR        French
├── es-ES        Spanish
├── de-DE        German
└── pt-BR        Portuguese (Brazil)

Asian Languages
├── zh-CN        Chinese (Simplified)
├── ja-JP        Japanese
└── ko-KR        Korean
```

---

## 🎨 Customization

### Custom CSS
```tsx
<VoiceToTextGrid 
  className="max-w-2xl mx-auto my-4"
/>
```

### Custom Placeholder
```tsx
<VoiceToTextGrid 
  placeholder="Speak your request here..."
/>
```

### Custom Title
```tsx
<VoiceToTextGrid 
  title="Record Your Voice"
/>
```

### Custom Language
```tsx
<VoiceToTextGrid 
  language="ta-IN"
/>
```

---

## ⚙️ Configuration

### Hook Options
```tsx
const { ... } = useVoiceToText({
  language: 'en-US',        // BCP 47 language code
  continuous: false,        // Keep listening after silence
  interimResults: true      // Show text while speaking
});
```

---

## 🔍 Debugging

### Check browser support
```javascript
// In browser console
const SpeechRecognition = window.webkitSpeechRecognition || window.SpeechRecognition;
console.log('Supported:', !!SpeechRecognition);
```

### Check microphone permission
```javascript
navigator.permissions.query({ name: 'microphone' }).then(result => {
  console.log('Microphone:', result.state);
});
```

### Monitor hook state
```tsx
const {
  isListening,
  transcript,
  interimTranscript,
  error
} = useVoiceToText();

console.log('Listening:', isListening);
console.log('Text:', transcript);
console.log('Interim:', interimTranscript);
console.log('Error:', error);
```

---

## 🚨 Common Errors

### "Speech Recognition not supported"
**Cause**: Browser doesn't support Web Speech API  
**Solution**: Use Chrome, Edge, or Safari

### "Not allowed"
**Cause**: User denied microphone permission  
**Solution**: Grant permission in browser settings

### "No speech"
**Cause**: Microphone didn't detect sound  
**Solution**: Speak louder, check microphone

### "Network error"
**Cause**: Internet connection issue  
**Solution**: Check internet, refresh page

---

## 📁 File Locations

```
Your Project
├── src/
│   ├── hooks/
│   │   └── useVoiceToText.ts          ← Hook
│   ├── components/vendor/
│   │   ├── VoiceToTextGrid.tsx        ← Main component
│   │   ├── VoiceInputModal.tsx        ← Modal component
│   │   └── BillPanel.tsx              ← Integrated
│   ├── pages/admin/
│   │   ├── VoiceToText.tsx            ← Full page
│   │   └── ...
│   ├── App.tsx                        ← Routes
│   └── ...
├── VOICE_TO_TEXT_SETUP.md             ← Full guide
├── VOICE_TO_TEXT_CHECKLIST.md         ← Checklist
├── VOICE_TO_TEXT_SUMMARY.md           ← Summary
└── VOICE_TO_TEXT_QUICKREF.md          ← This file
```

---

## 🧪 Testing

### Manual Test Checklist
- [ ] Visit `/admin/voice-to-text`
- [ ] Click "Start" button
- [ ] Speak clearly
- [ ] See text appear
- [ ] Click "Stop"
- [ ] Click "Copy" 
- [ ] Paste somewhere
- [ ] Click "Clear"
- [ ] Click "Capture"
- [ ] Check history
- [ ] Download file
- [ ] Change language
- [ ] Test on mobile
- [ ] Test error cases

---

## 📞 Resources

### Documentation Files
- `VOICE_TO_TEXT_SETUP.md` - Complete setup guide
- `VOICE_TO_TEXT_CHECKLIST.md` - Implementation checklist
- `VOICE_TO_TEXT_SUMMARY.md` - Full architecture summary
- `VOICE_TO_TEXT_QUICKREF.md` - This file

### Pages
- Admin Page: `/admin/voice-to-text`
- Billing Page: `/vendor/billing` (has voice button)

### Source Files
- Hook: `src/hooks/useVoiceToText.ts`
- Component: `src/components/vendor/VoiceToTextGrid.tsx`
- Modal: `src/components/vendor/VoiceInputModal.tsx`
- Page: `src/pages/admin/VoiceToText.tsx`

---

## 💡 Tips & Tricks

### Tip 1: Speak Like You Text
Use normal speech patterns. The API is designed for natural conversation.

### Tip 2: Use Punctuation Commands
Say "period" for . or "comma" for ,

### Tip 3: Check Permissions
First time users will see a permission prompt. They must click "Allow".

### Tip 4: Minimize Noise
Reduce background sounds for better accuracy.

### Tip 5: Test First
Try a few test runs before deploying to production.

### Tip 6: Provide Fallback
Always have a text input option as fallback.

### Tip 7: Give Feedback
Use toast notifications to confirm captures.

---

## 🎯 Best Practices

```tsx
✅ DO:
- Provide feedback with toast notifications
- Include error handling
- Test on target browsers
- Provide text input fallback
- Use clear, concise language
- Respect user privacy
- Handle denying permissions gracefully

❌ DON'T:
- Assume browser support
- Force voice input only
- Process voice without permission
- Send data to external services
- Store voice without consent
- Ignore error messages
- Use in noisy environments
```

---

## 🔄 Integration Workflow

### Step 1: Import
```tsx
import { VoiceToTextGrid } from '@/components/vendor/VoiceToTextGrid';
```

### Step 2: Add to JSX
```tsx
<VoiceToTextGrid 
  onTextCapture={handleCapture}
/>
```

### Step 3: Handle Capture
```tsx
const handleCapture = (text) => {
  console.log('Captured:', text);
  // Do something with text
};
```

### Step 4: Test
```bash
npm run dev
# Visit page, grant permission, speak
```

---

**Quick Ref Version**: 1.0  
**Last Updated**: February 2026  
**Status**: Ready to Use ✅

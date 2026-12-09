import { useState, useEffect, useRef } from "react";
import { Mic, MicOff, AlertCircle, Globe, Check, X, Sparkles } from "lucide-react";
import { cleanMedicalSpeech } from "../Utils/medicalSpeechCorrection";

// Supported speech recognition locales with high clinical recognition accuracy
const SUPPORTED_LANGUAGES = [
  { code: "en-IN", label: "English (India)" },
  { code: "en-US", label: "English (US)" },
  { code: "en-GB", label: "English (UK)" },
  { code: "hi-IN", label: "Hindi (हिन्दी)" }
];

export default function VoiceInput({ 
  value = "",
  onChange,
  onTranscript, 
  placeholder = "Speak your query...", 
  className = "",
  buttonText = "",
  variant = "icon", // "icon" | "button"
  showLanguagePicker = false
}) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const [errorMessage, setErrorMessage] = useState(null);
  
  // Smart default locale detection (prefers Indian English for +05:30 IST users)
  const [selectedLang, setSelectedLang] = useState(() => {
    try {
      const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
      if (timeZone.includes("Kolkata") || timeZone.includes("Calcutta") || navigator.language?.includes("IN")) {
        return "en-IN";
      }
    } catch {
      // fallback
    }
    return navigator.language || "en-US";
  });

  const [liveTranscript, setLiveTranscript] = useState("");
  const [showLangMenu, setShowLangMenu] = useState(false);

  const recognitionRef = useRef(null);
  const initialTextRef = useRef("");
  const silenceTimerRef = useRef(null);

  // Setup Web Speech Recognition Engine
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.maxAlternatives = 3;
      recognition.lang = selectedLang;

      recognition.onstart = () => {
        setIsListening(true);
        setErrorMessage(null);
        setLiveTranscript("");
      };

      recognition.onresult = (event) => {
        // Clear silence timeout on active speech
        if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);

        let finalSession = "";
        let interimSession = "";

        for (let i = 0; i < event.results.length; i++) {
          const item = event.results[i];
          const text = item[0]?.transcript || "";
          if (item.isFinal) {
            finalSession += text + " ";
          } else {
            interimSession += text;
          }
        }

        const rawSession = (finalSession + interimSession).trim();
        const cleanedSession = cleanMedicalSpeech(rawSession);
        setLiveTranscript(cleanedSession);

        // Intelligently merge without duplicate repetition
        const base = initialTextRef.current.trim();
        const merged = base ? `${base} ${cleanedSession}` : cleanedSession;

        if (onChange) {
          onChange(merged);
        } else if (onTranscript) {
          onTranscript(merged);
        }

        // Auto-stop after 4 seconds of silence
        silenceTimerRef.current = setTimeout(() => {
          stopListening();
        }, 4000);
      };

      recognition.onerror = (event) => {
        console.warn("Speech recognition notice:", event.error);
        if (event.error === "not-allowed" || event.error === "service-not-allowed") {
          setErrorMessage("Microphone access was denied. Please allow microphone permissions in browser settings.");
        } else if (event.error === "no-speech") {
          // Quietly finish if no speech was heard
        } else if (event.error !== "aborted") {
          setErrorMessage(`Speech recognition notice: ${event.error}`);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
        setLiveTranscript("");
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn("Speech recognition initialization error:", err);
      setIsSupported(false);
    }

    return () => {
      if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // ignore
        }
      }
    };
  }, [selectedLang, onChange, onTranscript]);

  const startListening = () => {
    if (!recognitionRef.current) return;
    initialTextRef.current = value || "";
    setErrorMessage(null);
    setLiveTranscript("");

    try {
      recognitionRef.current.lang = selectedLang;
      recognitionRef.current.start();
    } catch (err) {
      console.warn("Error starting recognition, retrying abort cycle:", err);
      try {
        recognitionRef.current.abort();
        setTimeout(() => {
          recognitionRef.current?.start();
        }, 100);
      } catch {
        // ignore
      }
    }
  };

  const stopListening = () => {
    if (silenceTimerRef.current) clearTimeout(silenceTimerRef.current);
    if (recognitionRef.current && isListening) {
      try {
        recognitionRef.current.stop();
      } catch {
        // ignore
      }
    }
    setIsListening(false);
  };

  const toggleListening = (e) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    if (!isSupported) {
      alert("Voice input is not supported in this browser. Please use Google Chrome, Microsoft Edge, or Safari.");
      return;
    }

    if (isListening) {
      stopListening();
    } else {
      startListening();
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <div className="relative inline-flex items-center gap-1.5 select-none">
      
      {/* Primary Voice Action Trigger */}
      {variant === "button" ? (
        <button
          type="button"
          onClick={toggleListening}
          className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
            isListening
              ? "bg-rose-600 text-white animate-pulse shadow-md ring-2 ring-rose-400"
              : "bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200"
          } ${className}`}
          title={isListening ? "Listening... click to finalize" : "Click to speak with medical speech recognition"}
        >
          {isListening ? (
            <>
              <span className="w-2 h-2 rounded-full bg-white animate-ping" />
              <MicOff size={14} />
              <span>Listening...</span>
            </>
          ) : (
            <>
              <Mic size={14} className="text-emerald-700" />
              <span>{buttonText || "Voice Dictate"}</span>
            </>
          )}
        </button>
      ) : (
        <button
          type="button"
          onClick={toggleListening}
          className={`p-2 rounded-xl transition-all cursor-pointer flex items-center justify-center ${
            isListening
              ? "bg-rose-600 text-white animate-pulse shadow-md ring-2 ring-rose-300"
              : "bg-slate-100 hover:bg-emerald-50 text-slate-600 hover:text-emerald-700 border border-slate-200/80"
          } ${className}`}
          title={isListening ? "Listening... click to stop" : "Speak query (Accurate Medical Voice Input)"}
          aria-label={isListening ? "Stop listening" : "Start voice input"}
        >
          {isListening ? (
            <div className="relative flex items-center justify-center">
              <span className="absolute -inset-1 rounded-full bg-rose-400/50 animate-ping" />
              <Mic size={17} />
            </div>
          ) : (
            <Mic size={17} />
          )}
        </button>
      )}

      {/* Language / Accent Selector Pill (Optional) */}
      {showLanguagePicker && (
        <div className="relative">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setShowLangMenu(!showLangMenu);
            }}
            className="text-[10px] font-extrabold uppercase px-1.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 border border-slate-200 transition-colors cursor-pointer flex items-center gap-1"
            title={`Speech Accent: ${selectedLang}. Click to change.`}
          >
            <Globe size={11} className="text-slate-500" />
            <span>{selectedLang.replace("en-", "").toUpperCase()}</span>
          </button>

          {/* Language Selection Dropdown Menu */}
          {showLangMenu && (
            <div className="absolute right-0 top-full mt-1.5 z-50 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 min-w-[170px] animate-in fade-in duration-150">
              <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider px-2 py-1">
                Select Speech Accent
              </div>
              {SUPPORTED_LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  onClick={() => {
                    setSelectedLang(lang.code);
                    setShowLangMenu(false);
                    if (isListening) {
                      stopListening();
                    }
                  }}
                  className={`w-full text-left px-2.5 py-1.5 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                    selectedLang === lang.code
                      ? "bg-emerald-50 text-emerald-800 font-bold"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span>{lang.label}</span>
                  {selectedLang === lang.code && <Check size={13} className="text-emerald-600" />}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Floating Active Transcription Waveform Overlay (Shown while speaking) */}
      {isListening && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-slate-900/95 text-white px-5 py-3 rounded-2xl shadow-2xl backdrop-blur-md border border-slate-700 flex items-center gap-3.5 max-w-lg w-[90vw] animate-in slide-in-from-bottom duration-200">
          <div className="w-8 h-8 rounded-xl bg-rose-600 flex items-center justify-center shrink-0">
            <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
          </div>

          <div className="flex-1 min-w-0">
            <div className="text-[10px] uppercase font-bold text-emerald-400 tracking-wider flex items-center gap-1">
              <Sparkles size={11} />
              <span>Medical Speech ({selectedLang}) • Listening...</span>
            </div>
            <div className="text-sm font-medium text-slate-100 truncate mt-0.5">
              {liveTranscript || "Speak clearly into your microphone..."}
            </div>
          </div>

          <button
            type="button"
            onClick={stopListening}
            className="px-3 py-1.5 rounded-xl bg-white/20 hover:bg-white/30 text-white text-xs font-bold transition-all cursor-pointer shrink-0"
          >
            Done
          </button>
        </div>
      )}

      {/* Error Tooltip */}
      {errorMessage && (
        <div className="absolute top-full left-0 mt-1.5 z-30 bg-red-50 border border-red-200 text-red-700 text-xs p-2.5 rounded-xl shadow-md max-w-xs whitespace-normal">
          <div className="flex items-start gap-1.5">
            <AlertCircle size={14} className="shrink-0 mt-0.5 text-red-500" />
            <span>{errorMessage}</span>
          </div>
        </div>
      )}
    </div>
  );
}

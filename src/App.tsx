import React, { useState, useEffect } from 'react';
import { 
  Glasses, 
  Calendar, 
  Layers, 
  MessageSquare, 
  AlertOctagon, 
  AlertTriangle, 
  CheckCircle2, 
  Send, 
  Smartphone, 
  Check, 
  X, 
  Loader2, 
  Info,
  ShieldCheck,
  LogOut,
  User
} from 'lucide-react';
import { AuthProvider, useAuth } from './context/AuthContext';
import Login from './components/Login';
import ConsentFormInline from './components/ConsentFormInline';

interface MessageTemplate {
  id: string;
  name: string;
  description: string;
  icon: 'Glasses' | 'Calendar' | 'Layers' | 'MessageSquare';
  text: string;
  hasVariables: boolean;
  variables: string[];
}

const TEMPLATES: MessageTemplate[] = [
  {
    id: 'glasses_ready',
    name: 'Glasses Ready',
    description: 'Notify patient that their glasses are ready for pickup.',
    icon: 'Glasses',
    text: 'Hello. Your glasses are ready for pickup at Pal Optical. Please call (859) 266-3003 if you have any questions.',
    hasVariables: false,
    variables: []
  },
  {
    id: 'exam_reminder',
    name: 'Exam Reminder',
    description: 'Remind patient of an upcoming eye appointment.',
    icon: 'Calendar',
    text: "You have an appointment tomorrow, [Date] @ [Time] with [Doctor]. Press C to confirm. Please call (859) 269-6921 if you have any questions.",
    hasVariables: true,
    variables: ['Date', 'Time', 'Doctor']
  },
  {
    id: 'contacts_ready',
    name: 'Contacts Ready',
    description: 'Notify patient that their contacts are ready.',
    icon: 'Layers',
    text: "Hello. Your contacts have arrived at Pal Optical / Dr. Klecker and Dr. Robbins' office. Please call (859) 269-6921 if you have any questions.",
    hasVariables: false,
    variables: []
  },
  {
    id: 'custom',
    name: 'Custom Message',
    description: 'Compose a unique, non-clinical administrative notification.',
    icon: 'MessageSquare',
    text: '',
    hasVariables: false,
    variables: []
  }
];

const generateTimes = (): string[] => {
  const times = [];
  let hour = 9;
  let minute = 0;
  while (hour < 18 || (hour === 18 && minute === 0)) {
    const displayHour = hour > 12 ? hour - 12 : hour;
    const displayMinute = minute === 0 ? '00' : minute;
    const ampm = hour >= 12 ? 'PM' : 'AM';
    times.push(`${displayHour}:${displayMinute} ${ampm}`);
    
    minute += 20;
    if (minute >= 60) {
      minute = 0;
      hour += 1;
    }
  }
  return times;
};

const TIME_OPTIONS = generateTimes();

const formatDisplayDate = (dateStr: string): string => {
  if (!dateStr) return '[Date]';
  try {
    const [year, month, day] = dateStr.split('-').map(Number);
    const date = new Date(year, month - 1, day);
    return date.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric'
    });
  } catch (e) {
    return dateStr;
  }
};

function LoadingScreen() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      {/* Background gradients */}
      <div className="absolute inset-0 bg-[#0b0f19] z-[-1] pointer-events-none">
        <div className="absolute top-0 right-1/4 w-[30rem] h-[30rem] bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none"></div>
      </div>
      <div className="flex flex-col items-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-teal-400" />
        <span className="text-[10px] text-slate-450 font-bold uppercase tracking-widest">Verifying Session Credentials...</span>
      </div>
    </div>
  );
}

function DashboardContent() {
  const { user, logout, isSandbox } = useAuth();
  const [selectedTemplateId, setSelectedTemplateId] = useState<string>('glasses_ready');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [customText, setCustomText] = useState<string>('');
  const [reminderDate, setReminderDate] = useState<string>('');
  const [reminderTime, setReminderTime] = useState<string>('9:00 AM');
  const [reminderDoctor, setReminderDoctor] = useState<'Dr. Klecker' | 'Dr. Robbins'>('Dr. Klecker');
  const [hasMultiplePairs, setHasMultiplePairs] = useState<boolean>(false);
  const [pairsCount, setPairsCount] = useState<number>(2);
  const [phiAttested, setPhiAttested] = useState<boolean>(false);
  const [userInitials, setUserInitials] = useState<string>('');
  const [consentChecked, setConsentChecked] = useState<boolean>(false);
  const [isConfirming, setIsConfirming] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [apiResult, setApiResult] = useState<{ success: boolean; message: string } | null>(null);

  const selectedTemplate = TEMPLATES.find(t => t.id === selectedTemplateId) || TEMPLATES[0];

  // Auto-clear success/error feedback after a few seconds
  useEffect(() => {
    if (apiResult) {
      const timer = setTimeout(() => {
        setApiResult(null);
      }, 7000);
      return () => clearTimeout(timer);
    }
  }, [apiResult]);

  // Reset variables/custom text when changing templates
  useEffect(() => {
    setCustomText('');
    setReminderDate('');
    setReminderTime('9:00 AM');
    setReminderDoctor('Dr. Klecker');
    setHasMultiplePairs(false);
    setPairsCount(2);
    setPhiAttested(false);
    setUserInitials('');
  }, [selectedTemplateId]);

  // Format phone number to (XXX) XXX-XXXX
  const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawVal = e.target.value.replace(/\D/g, '');
    let formatted = '';
    
    if (rawVal.length === 0) {
      formatted = '';
    } else if (rawVal.length <= 3) {
      formatted = `(${rawVal}`;
    } else if (rawVal.length <= 6) {
      formatted = `(${rawVal.slice(0, 3)}) ${rawVal.slice(3)}`;
    } else {
      formatted = `(${rawVal.slice(0, 3)}) ${rawVal.slice(3, 6)}-${rawVal.slice(6, 10)}`;
    }
    
    setPhoneNumber(formatted);
  };

  // Get raw 10-digit number
  const getRawPhoneNumber = () => {
    return phoneNumber.replace(/\D/g, '');
  };

  const isPhoneValid = getRawPhoneNumber().length === 10;

  // Compile the final text message that will be sent
  const getCompiledMessage = (): string => {
    if (selectedTemplate.id === 'custom') {
      return customText;
    }
    if (selectedTemplate.id === 'glasses_ready') {
      if (hasMultiplePairs) {
        return `Hello. You have ${pairsCount} pairs of eyeglasses ready for pickup at Pal Optical. Please call (859) 266-3003 if you have any questions.`;
      }
      return `Hello. Your glasses are ready for pickup at Pal Optical. Please call (859) 266-3003 if you have any questions.`;
    }
    if (selectedTemplate.id === 'exam_reminder') {
      const dateStr = formatDisplayDate(reminderDate);
      const timeStr = reminderTime || '[Time]';
      return `You have an appointment tomorrow, ${dateStr} @ ${timeStr} with ${reminderDoctor}. Press C to confirm. Please call (859) 269-6921 if you have any questions.`;
    }
    if (selectedTemplate.id === 'contacts_ready') {
      return `Hello. Your contacts have arrived at Pal Optical / Dr. Klecker and Dr. Robbins' office. Please call (859) 269-6921 if you have any questions.`;
    }
    return selectedTemplate.text;
  };

  const compiledMessage = getCompiledMessage();
  const isMessageEmpty = 
    selectedTemplate.id === 'custom' 
      ? customText.trim() === ''
      : selectedTemplate.id === 'exam_reminder'
      ? reminderDate.trim() === '' || reminderTime.trim() === ''
      : false;
  const isCustomPHIValid = selectedTemplate.id !== 'custom' || (phiAttested && userInitials.trim() !== '');
  const isSendDisabled = !isPhoneValid || !consentChecked || isMessageEmpty || !isCustomPHIValid || isLoading;

  const handleOpenConfirm = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSendDisabled) return;
    setIsConfirming(true);
  };

  const handleSendMessage = async () => {
    setIsConfirming(false);
    setIsLoading(true);
    setApiResult(null);

    const payload = {
      phone_number: getRawPhoneNumber(),
      text: compiledMessage
    };

    try {
      // Send message to our Node/Express backend relay
      const apiUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await fetch(`${apiUrl}/api/send-message`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok) {
        setApiResult({
          success: true,
          message: 'Notification sent successfully!'
        });
        // Clear input state on success
        setPhoneNumber('');
        setConsentChecked(false);
        setReminderDate('');
        setReminderTime('9:00 AM');
        setReminderDoctor('Dr. Klecker');
        setHasMultiplePairs(false);
        setPairsCount(2);
        setPhiAttested(false);
        setUserInitials('');
        setCustomText('');
      } else {
        setApiResult({
          success: false,
          message: data.error || 'Failed to send the message.'
        });
      }
    } catch (err: any) {
      setApiResult({
        success: false,
        message: 'Could not connect to the gateway server. Is the backend running?'
      });
    } finally {
      setIsLoading(false);
    }
  };



  // Helper to render lucide icon dynamically
  const renderIcon = (iconName: string) => {
    const props = { className: "w-5 h-5" };
    switch (iconName) {
      case 'Glasses': return <Glasses {...props} />;
      case 'Calendar': return <Calendar {...props} />;
      case 'Layers': return <Layers {...props} />;
      default: return <MessageSquare {...props} />;
    }
  };

  return (
    <div className="flex-1 flex flex-col justify-between min-h-screen">
      {/* Top Header warning banner */}
      <div className="sticky top-0 z-40 bg-red-650 text-white font-semibold py-3.5 px-4 text-center text-sm shadow-lg glass-warning warning-banner-pulse border-b border-red-500/30 flex items-center justify-center gap-2.5">
        <AlertOctagon className="w-5 h-5 flex-shrink-0 animate-bounce text-red-200" />
        <span className="tracking-wide">
          This is not HIPAA approved for PHI transmission, only for basic notifications with patient consent.
        </span>
      </div>

      {/* Main Container */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 py-8 md:py-12 flex flex-col lg:flex-row gap-8 items-stretch">
        
        {/* Left Hand side: Form controls */}
        <section className="flex-1 glass-panel rounded-2xl p-6 md:p-8 flex flex-col justify-between relative overflow-hidden">
          
          <div>
            {/* Header info */}
            <div className="flex items-center justify-between mb-6 border-b border-slate-700/50 pb-4">
              <div className="flex items-center gap-3">
                <img 
                  src="/heypt.png" 
                  alt="HeyPT" 
                  className="h-10 w-auto object-contain drop-shadow"
                  onError={(e) => { e.currentTarget.style.display = 'none'; }}
                />
                <div>
                  <h1 className="text-xl md:text-2xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-teal-400 via-indigo-200 to-indigo-400 m-0 p-0 select-none tracking-tight">
                    HeyPT
                  </h1>
                  <p className="text-slate-450 text-[10px] font-semibold mt-0.5">Optical Notification Console</p>
                </div>
              </div>
              
              <div className="flex items-center gap-3">
                <div className="hidden md:flex flex-col items-end text-right">
                  <span className="text-[10px] text-slate-300 font-bold flex items-center gap-1">
                    <User className="w-3 h-3 text-slate-500" /> {user?.email}
                  </span>
                  <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider">
                    {isSandbox ? 'Sandbox Mode' : 'Firebase Auth'}
                  </span>
                </div>
                
                <button
                  onClick={logout}
                  title="Sign Out"
                  className="p-2.5 rounded-xl bg-slate-800/80 hover:bg-red-500/10 border border-slate-700 hover:border-red-500/30 text-slate-400 hover:text-red-400 transition-all cursor-pointer shadow-sm active:scale-95"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            </div>

            <form onSubmit={handleOpenConfirm} className="space-y-6">
              
              {/* Phone number field */}
              <div>
                <label className="block text-slate-355 text-xs uppercase font-bold tracking-wider mb-2">
                  Patient Phone Number (10-Digit US)
                </label>
                <div className="relative">
                  <input
                    type="text"
                    required
                    value={phoneNumber}
                    onChange={handlePhoneChange}
                    placeholder="(555) 555-5555"
                    maxLength={14}
                    className={`w-full bg-slate-950/80 border text-base rounded-xl px-4 py-3.5 pl-11 text-slate-100 placeholder-slate-500 focus:outline-none transition-all ${
                      phoneNumber.length === 0
                        ? 'border-slate-700 focus:border-indigo-500'
                        : isPhoneValid
                        ? 'border-emerald-500/50 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500/20'
                        : 'border-red-500/50 focus:border-red-500 focus:ring-1 focus:ring-red-500/20'
                    }`}
                  />
                  <Smartphone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                  
                  {/* Validation feedback */}
                  <div className="absolute right-3.5 top-1/2 -translate-y-1/2 flex items-center">
                    {phoneNumber.length > 0 && (
                      isPhoneValid ? (
                        <Check className="w-5 h-5 text-emerald-400 bg-emerald-500/10 p-0.5 rounded-full" />
                      ) : (
                        <X className="w-5 h-5 text-red-400 bg-red-500/10 p-0.5 rounded-full" />
                      )
                    )}
                  </div>
                </div>
                {phoneNumber.length > 0 && !isPhoneValid && (
                  <p className="text-red-450 text-[11px] mt-1.5 font-medium flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-red-400 inline-block"></span>
                    Please enter a complete 10-digit phone number.
                  </p>
                )}
              </div>

              {/* Template selector cards */}
              <div>
                <label className="block text-slate-355 text-xs uppercase font-bold tracking-wider mb-3">
                  Select Notification Template
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {TEMPLATES.map((tpl) => {
                    const isSelected = selectedTemplateId === tpl.id;
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => setSelectedTemplateId(tpl.id)}
                        className={`flex flex-col items-start text-left p-4 rounded-xl transition-all glass-card relative cursor-pointer group ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-600/10 shadow-lg shadow-indigo-500/5 ring-1 ring-indigo-500/30'
                            : 'hover:border-slate-600 hover:bg-slate-800/40'
                        }`}
                      >
                        <div className="flex items-center gap-2.5 w-full mb-1">
                          <div className={`p-1.5 rounded-lg transition-colors ${
                            isSelected ? 'bg-indigo-500 text-white' : 'bg-slate-800 text-slate-400 group-hover:text-slate-350'
                          }`}>
                            {renderIcon(tpl.icon)}
                          </div>
                          <span className="font-bold text-sm text-slate-200">{tpl.name}</span>
                        </div>
                        <span className="text-[11px] text-slate-400 line-clamp-2 leading-relaxed pl-8">
                          {tpl.description}
                        </span>
                        
                        {isSelected && (
                          <div className="absolute top-3 right-3 w-4 h-4 bg-indigo-500 rounded-full flex items-center justify-center">
                            <Check className="w-2.5 h-2.5 text-white stroke-[3px]" />
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Custom fields for Glasses Ready template */}
              {selectedTemplate.id === 'glasses_ready' && (
                <div className="p-4 rounded-xl bg-slate-900/45 border border-slate-700/55 animate-fadeIn space-y-4">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Info className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs uppercase font-bold text-slate-355 tracking-wider">Pickup Options</span>
                  </div>

                  <div className="flex items-start gap-3 p-3 rounded-lg border border-slate-800 bg-slate-950/30 hover:border-slate-700/60 transition-all">
                    <div className="flex items-center h-5 mt-0.5">
                      <input
                        id="multiple-pairs-checkbox"
                        type="checkbox"
                        checked={hasMultiplePairs}
                        onChange={(e) => setHasMultiplePairs(e.target.checked)}
                        className="w-4 h-4 rounded border-slate-755 text-indigo-600 focus:ring-indigo-500 bg-slate-950 cursor-pointer"
                      />
                    </div>
                    <label htmlFor="multiple-pairs-checkbox" className="text-xs text-slate-300 leading-relaxed select-none cursor-pointer">
                      <span className="font-semibold text-slate-200 block mb-0.5">Multiple Eyeglass Pairs / Kids</span>
                      Check this box if the patient has multiple pairs or children ready.
                    </label>
                  </div>

                  {hasMultiplePairs && (
                    <div className="animate-fadeIn">
                      <label className="block text-slate-355 text-[11px] font-semibold mb-1.5">
                        Number of Eyeglass Pairs
                      </label>
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => setPairsCount(prev => Math.max(2, prev - 1))}
                          className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 font-bold hover:bg-slate-900 flex items-center justify-center cursor-pointer shadow-sm active:scale-95"
                        >
                          -
                        </button>
                        <input
                          type="number"
                          required
                          min={2}
                          max={20}
                          value={pairsCount}
                          onChange={(e) => setPairsCount(Math.max(2, parseInt(e.target.value) || 2))}
                          className="w-20 bg-slate-950/80 border border-slate-755 text-center text-sm rounded-lg py-2 text-slate-200 focus:outline-none"
                        />
                        <button
                          type="button"
                          onClick={() => setPairsCount(prev => Math.min(20, prev + 1))}
                          className="w-10 h-10 rounded-lg bg-slate-950 border border-slate-700 text-slate-300 font-bold hover:bg-slate-900 flex items-center justify-center cursor-pointer shadow-sm active:scale-95"
                        >
                          +
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}

              {/* Dynamic Variables field for Exam Reminder */}
              {selectedTemplate.id === 'exam_reminder' && (
                <div className="p-4 rounded-xl bg-slate-900/45 border border-slate-700/55 animate-fadeIn space-y-4">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Info className="w-4 h-4 text-indigo-400" />
                    <span className="text-xs uppercase font-bold text-slate-350 tracking-wider">Appointment Details</span>
                  </div>

                  {/* Doctor Selector */}
                  <div>
                    <label className="block text-slate-355 text-[11px] font-semibold mb-2">
                      Assigned Practitioner
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {(['Dr. Klecker', 'Dr. Robbins'] as const).map((doc) => {
                        const isDocSelected = reminderDoctor === doc;
                        return (
                          <button
                            key={doc}
                            type="button"
                            onClick={() => setReminderDoctor(doc)}
                            className={`py-2 px-3 rounded-lg text-xs font-bold transition-all border text-center cursor-pointer ${
                              isDocSelected
                                ? 'bg-indigo-500/20 border-indigo-500 text-indigo-200'
                                : 'bg-slate-950/60 border-slate-700 text-slate-400 hover:text-slate-350 hover:bg-slate-900/40'
                            }`}
                          >
                            {doc}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Date Input - Native Calendar */}
                  <div>
                    <label className="block text-slate-355 text-[11px] font-semibold mb-1.5">
                      Select Date (Click for Calendar)
                    </label>
                    <input
                      type="date"
                      required
                      value={reminderDate}
                      onChange={(e) => setReminderDate(e.target.value)}
                      className="w-full bg-slate-950/80 border border-slate-755 text-sm rounded-lg px-3 py-2 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all cursor-pointer scheme-dark"
                    />
                  </div>

                  {/* Time Input - 20 min interval Dropdown */}
                  <div>
                    <label className="block text-slate-355 text-[11px] font-semibold mb-1.5">
                      Select Time (9:00 AM - 6:00 PM)
                    </label>
                    <select
                      required
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="w-full bg-slate-950/80 border border-slate-755 text-sm rounded-lg px-3 py-2.5 text-slate-200 focus:outline-none focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 transition-all cursor-pointer"
                    >
                      {TIME_OPTIONS.map((timeOpt) => (
                        <option key={timeOpt} value={timeOpt} className="bg-slate-950 text-slate-200">
                          {timeOpt}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              )}

              {/* Custom message field & warn banner */}
              {selectedTemplate.id === 'custom' && (
                <div className="space-y-3 animate-fadeIn">
                  {/* Aggressive PHI Warning */}
                  <div className="p-4 rounded-xl border border-red-500/20 bg-red-950/20 flex gap-3 text-red-200 shadow-md">
                    <AlertTriangle className="w-5 h-5 flex-shrink-0 text-red-400" />
                    <div className="text-xs leading-relaxed">
                      <strong className="font-bold block text-red-400 uppercase tracking-wide mb-1">
                        CAUTION: PROHIBITED FIELD FOR PHI
                      </strong>
                      Do not use this custom field for Protected Health Information (PHI). Ensure no medical details, prescriptions, diagnoses, or insurance details are written here.
                    </div>
                  </div>

                  <div>
                    <label className="block text-slate-355 text-xs font-bold uppercase tracking-wider mb-2">
                      Custom Message Content
                    </label>
                    <textarea
                      required
                      value={customText}
                      onChange={(e) => setCustomText(e.target.value)}
                      placeholder="Type patient notification here..."
                      rows={4}
                      maxLength={160}
                      className="w-full bg-slate-950/80 border border-slate-700 text-sm rounded-xl px-4 py-3 text-slate-200 placeholder-slate-500 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/20 transition-all resize-none"
                    />
                    <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1 px-1">
                      <span>Standard SMS SMS limit applies.</span>
                      <span className={customText.length >= 140 ? 'text-amber-400 font-semibold' : ''}>
                        {customText.length}/160 characters
                      </span>
                    </div>
                  </div>

                  {/* PHI Attestation checkbox & initials input */}
                  <div className="p-4 rounded-xl bg-red-950/10 border border-red-500/15 space-y-3.5">
                    <div className="flex items-start gap-3">
                      <div className="flex items-center h-5 mt-0.5">
                        <input
                          id="phi-attestation-checkbox"
                          type="checkbox"
                          checked={phiAttested}
                          onChange={(e) => setPhiAttested(e.target.checked)}
                          className="w-4 h-4 rounded border-slate-755 text-red-650 focus:ring-red-500 bg-slate-950 cursor-pointer"
                        />
                      </div>
                      <label htmlFor="phi-attestation-checkbox" className="text-xs text-red-200 leading-relaxed select-none cursor-pointer font-medium font-semibold">
                        I attest that there is <span className="text-red-400 font-bold uppercase underline">no PHI</span> (Protected Health Information) included in this message.
                      </label>
                    </div>

                    {phiAttested && (
                      <div className="animate-fadeIn">
                        <label className="block text-slate-300 text-[10px] uppercase font-bold tracking-wide mb-1.5">
                          Enter Your Initials to Confirm
                        </label>
                        <input
                          type="text"
                          required
                          maxLength={4}
                          value={userInitials}
                          onChange={(e) => setUserInitials(e.target.value.toUpperCase().replace(/[^A-Z]/g, ''))}
                          placeholder="e.g. JR"
                          className="w-24 bg-slate-950/80 border border-slate-700 text-center text-xs font-bold rounded-lg py-2 text-slate-200 focus:outline-none focus:border-red-500 focus:ring-1 focus:ring-red-500/20 transition-all uppercase"
                        />
                      </div>
                    )}
                  </div>
                </div>
              )}

            </form>
          </div>

          {/* Action section (Consent & Send) */}
          <div className="mt-8 border-t border-slate-800 pt-6 space-y-4">
            
            {/* Consent Checkbox */}
            <div className={`flex items-start gap-3 p-4 rounded-xl border transition-all ${
              consentChecked 
                ? 'bg-slate-900/60 border-indigo-500/30' 
                : 'bg-slate-950/30 border-slate-800 hover:border-slate-700/60'
            }`}>
              <div className="flex items-center h-5 mt-0.5">
                <input
                  id="consent-checkbox"
                  type="checkbox"
                  checked={consentChecked}
                  onChange={(e) => setConsentChecked(e.target.checked)}
                  className="w-4.5 h-4.5 rounded border-slate-755 text-indigo-600 focus:ring-indigo-500 focus:ring-offset-slate-900 bg-slate-950 cursor-pointer"
                />
              </div>
              <div className="flex-1">
                <label htmlFor="consent-checkbox" className="text-xs text-slate-300 leading-relaxed select-none cursor-pointer">
                  <span className="font-semibold text-slate-200">Consent Verification:</span> Did this number consent to be texted before you send a text message?
                </label>
              </div>
            </div>

            {/* Inline Consent Form */}
            <ConsentFormInline
              phoneNumber={phoneNumber}
              onChangePhone={(formattedPhone) => setPhoneNumber(formattedPhone)}
              consentChecked={consentChecked}
              onChangeConsent={(checked) => setConsentChecked(checked)}
            />

            {/* API response messages */}
            {apiResult && (
              <div className={`p-4 rounded-xl text-xs flex gap-3 shadow-md border animate-fadeIn ${
                apiResult.success 
                  ? 'bg-emerald-950/35 border-emerald-500/20 text-emerald-200' 
                  : 'bg-red-950/35 border-red-500/20 text-red-200'
              }`}>
                {apiResult.success ? (
                  <CheckCircle2 className="w-5 h-5 flex-shrink-0 text-emerald-400" />
                ) : (
                  <AlertOctagon className="w-5 h-5 flex-shrink-0 text-red-400" />
                )}
                <div>
                  <strong className="block font-semibold mb-0.5">
                    {apiResult.success ? 'Success' : 'Error relaying message'}
                  </strong>
                  {apiResult.message}
                </div>
              </div>
            )}

            {/* Send Trigger */}
            <button
              onClick={handleOpenConfirm}
              disabled={isSendDisabled}
              className={`w-full py-4 px-6 rounded-xl font-bold flex items-center justify-center gap-2 shadow-lg transition-all transform active:scale-98 ${
                isSendDisabled
                  ? 'bg-slate-800 text-slate-500 border border-slate-700/35 cursor-not-allowed'
                  : 'bg-gradient-to-r from-teal-500 via-indigo-500 to-indigo-600 hover:from-teal-400 hover:to-indigo-500 text-white cursor-pointer hover:shadow-indigo-500/10'
              }`}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Sending Message...
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Send Notification
                </>
              )}
            </button>
          </div>

        </section>

        {/* Right Hand side: Interactive Preview */}
        <section className="w-full lg:w-96 glass-panel rounded-2xl p-6 flex flex-col justify-between items-center relative overflow-hidden border-indigo-500/5">
          
          <div className="w-full">
            <span className="block text-slate-355 text-xs uppercase font-bold tracking-wider mb-6 pb-4 border-b border-slate-700/50">
              Live SMS Preview
            </span>

            {/* Phone Outline Mockup */}
            <div className="w-full max-w-[280px] mx-auto bg-slate-950 rounded-[40px] border-[6px] border-slate-800 shadow-2xl relative overflow-hidden flex flex-col justify-between aspect-[9/18]">
              
              {/* Phone Speaker notch */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 w-28 h-6 bg-slate-800 rounded-b-2xl z-20 flex justify-center items-center">
                <div className="w-10 h-1 bg-slate-900 rounded-full"></div>
              </div>

              {/* Status bar */}
              <div className="h-9 bg-slate-900/60 flex items-center justify-between px-6 text-[10px] text-slate-400 select-none">
                <span>9:41 AM</span>
                <div className="flex items-center gap-1">
                  <span>5G</span>
                  <div className="w-5 h-2.5 border border-slate-400 rounded-sm p-0.5 flex">
                    <div className="bg-slate-400 flex-1 rounded-2xs"></div>
                  </div>
                </div>
              </div>

              {/* Chat Header */}
              <div className="bg-slate-900/90 border-b border-slate-800/80 py-2.5 text-center flex flex-col items-center select-none">
                <div className="w-7 h-7 rounded-full bg-slate-700 flex items-center justify-center mb-0.5">
                  <Smartphone className="w-4 h-4 text-slate-300" />
                </div>
                <span className="text-[10px] text-slate-300 font-bold block">
                  {phoneNumber || 'Patient Mobile'}
                </span>
                <span className="text-[8px] text-slate-500 font-medium">HeyPT</span>
              </div>

              {/* Message Area */}
              <div className="flex-1 bg-slate-950 p-4 overflow-y-auto flex flex-col justify-end">
                {isMessageEmpty ? (
                  <div className="text-slate-600 text-2xs italic text-center mb-4 select-none">
                    Select a template and input variables to preview message bubble.
                  </div>
                ) : (
                  <div className="flex flex-col items-end mb-4 animate-fadeIn">
                    <span className="text-[8px] text-slate-600 font-semibold mb-1 select-none">SMS Today</span>
                    
                    {/* The chat bubble */}
                    <div className="imessage-bubble imessage-sent shadow-md">
                      {compiledMessage}
                    </div>
                    
                    <span className="text-[8px] text-slate-600 font-medium mt-1 select-none">Delivered</span>
                  </div>
                )}
              </div>

              {/* Bottom Home indicator */}
              <div className="h-6 bg-slate-950 flex justify-center items-center select-none">
                <div className="w-20 h-1 bg-slate-700 rounded-full"></div>
              </div>

            </div>
          </div>

          {/* Secure disclaimer logo badge */}
          <div className="mt-8 flex items-center gap-2 text-slate-550 bg-slate-900/25 px-4 py-2.5 rounded-xl border border-slate-850/60 w-full text-center justify-center select-none">
            <ShieldCheck className="w-4.5 h-4.5 text-teal-400" />
            <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400">
              Approved Admin Template
            </span>
          </div>

        </section>
      </main>

      {/* Confirmation Overlay Modal */}
      {isConfirming && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="w-full max-w-md glass-panel rounded-2xl p-6 md:p-8 shadow-2xl border border-red-500/25 relative animate-scaleIn">
            
            <div className="flex items-center gap-3 text-red-400 border-b border-slate-800 pb-4 mb-5">
              <AlertTriangle className="w-8 h-8 flex-shrink-0" />
              <div>
                <h3 className="font-extrabold text-lg text-slate-100 uppercase tracking-wide">
                  Confirm Outgoing Text
                </h3>
                <p className="text-[10px] text-slate-400 mt-0.5">HeyPT Administrative Relay Protocol</p>
              </div>
            </div>

            <div className="space-y-4 text-xs leading-relaxed text-slate-350">
              
              {/* Recipient Details */}
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Recipient
                </span>
                <span className="text-slate-200 font-bold text-sm">{phoneNumber}</span>
              </div>

              {/* Compiled message content */}
              <div className="bg-slate-950/60 p-3.5 rounded-xl border border-slate-800">
                <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block mb-1">
                  Message Content
                </span>
                <p className="text-slate-200 bg-slate-900/40 p-2.5 rounded border border-slate-850 font-mono text-[11px] leading-relaxed whitespace-pre-wrap">
                  {compiledMessage}
                </p>
              </div>

              {/* The HIPAA Agreement checklist */}
              <div className="p-4 rounded-xl bg-red-950/15 border border-red-500/20 text-red-200">
                <h4 className="font-bold text-red-400 uppercase tracking-wide text-[10px] mb-2 flex items-center gap-1.5">
                  <AlertOctagon className="w-4 h-4" /> Required HIPAA Declaration
                </h4>
                <p className="text-[11px]">
                  By confirming below, you declare that this message is strictly administrative and contains <strong>no Protected Health Information (PHI)</strong>. You certify that you have not typed clinical diagnoses, prescriptions, details of medical consultations, or private patient files.
                </p>
              </div>

              {selectedTemplateId === 'custom' && (
                <div className="p-3 bg-red-950/20 rounded-xl border border-red-500/20 text-center text-[10px] font-bold text-red-300 uppercase tracking-wider">
                  Attested by: {userInitials}
                </div>
              )}

            </div>

            {/* Cancel/Confirm action buttons */}
            <div className="flex gap-3 mt-6 pt-4 border-t border-slate-800">
              <button
                type="button"
                onClick={() => setIsConfirming(false)}
                className="flex-1 py-3 px-4 rounded-xl bg-slate-850 hover:bg-slate-800 border border-slate-755 text-slate-300 font-bold text-xs cursor-pointer text-center transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSendMessage}
                className="flex-1 py-3 px-4 rounded-xl bg-gradient-to-r from-red-650 to-red-600 hover:from-red-600 hover:to-red-500 text-white font-bold text-xs cursor-pointer text-center transition-all shadow-lg shadow-red-900/10 border border-red-500/25"
              >
                Yes, Send Message
              </button>
            </div>

            <button 
              onClick={() => setIsConfirming(false)}
              className="absolute top-4 right-4 text-slate-500 hover:text-slate-350 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

          </div>
        </div>
      )}



      {/* Footer copyright */}
      <footer className="py-6 border-t border-slate-900 text-center text-[10px] text-slate-500 select-none">
        <span>© {new Date().getFullYear()} HeyPT optical notifications. Secure administrative relay. This system is strictly non-clinical and is NOT HIPAA compliant.</span>
      </footer>
    </div>
  );
}

function AppContent() {
  const { user, loading } = useAuth();

  if (loading) {
    return <LoadingScreen />;
  }

  if (!user) {
    return <Login />;
  }

  return <DashboardContent />;
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

import React, { useState, useEffect } from 'react';
import { X, Printer, ShieldCheck, Check } from 'lucide-react';

interface ConsentFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConsentGranted: (phoneNumber: string) => void;
  initialPhoneNumber: string;
}

export default function ConsentFormModal({ 
  isOpen, 
  onClose, 
  onConsentGranted, 
  initialPhoneNumber 
}: ConsentFormModalProps) {
  const [patientName, setPatientName] = useState<string>('');
  const [dob, setDob] = useState<string>('');
  const [phoneNumber, setPhoneNumber] = useState<string>('');
  const [consentChoice, setConsentChoice] = useState<'yes' | 'no' | null>(null);
  const [signature, setSignature] = useState<string>('');
  const [signDate, setSignDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  });

  // Keep phone number synchronized with dashboard when modal opens
  useEffect(() => {
    if (isOpen) {
      // Format number to local layout (XXX) XXX-XXXX for the form
      const cleaned = initialPhoneNumber.replace(/\D/g, '');
      if (cleaned.length === 10) {
        setPhoneNumber(`(${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6)}`);
      } else {
        setPhoneNumber(initialPhoneNumber);
      }
    }
  }, [isOpen, initialPhoneNumber]);

  if (!isOpen) return null;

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

  const handlePrint = (e: React.FormEvent) => {
    e.preventDefault();
    window.print();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (consentChoice === 'yes') {
      const rawNumber = phoneNumber.replace(/\D/g, '');
      onConsentGranted(rawNumber);
      onClose();
    } else {
      alert("Consent was marked as 'No'. The consent verification gate remains locked.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md animate-fadeIn print:p-0 print:bg-white print:static print:block">
      
      {/* Scrollable Container for Desktop */}
      <div className="w-full max-w-4xl h-[90vh] bg-slate-900 border border-slate-800 rounded-2xl flex flex-col justify-between overflow-hidden shadow-2xl print:border-none print:shadow-none print:bg-white print:h-auto print:static print:block">
        
        {/* Modal Header Controls */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800 bg-slate-950/40 print:hidden">
          <div className="flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-indigo-400" />
            <h3 className="font-extrabold text-sm uppercase text-slate-100 tracking-wider">
              Patient SMS Consent Document
            </h3>
          </div>
          <button 
            onClick={onClose} 
            className="p-1 rounded-lg text-slate-400 hover:text-slate-200 hover:bg-slate-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Paper Sheet Preview */}
        <div className="flex-1 overflow-y-auto p-6 bg-slate-950/40 flex justify-center print:p-0 print:bg-white print:static print:block">
          
          {/* The Actual Consent Document (White Paper look for print fidelity) */}
          <div 
            id="printable-consent-form" 
            className="w-full max-w-[800px] bg-white text-slate-850 p-10 md:p-14 shadow-xl border-t-[8px] border-blue-600 rounded-lg text-left print:shadow-none print:border-none print:p-0 print:m-0 print:static print:block print:max-w-full"
          >
            
            {/* Header branding */}
            <div className="text-center mb-8 pb-6 border-b-2 border-slate-100">
              <h1 className="margin-0 text-xl md:text-2xl font-bold text-blue-900 leading-tight">
                Pal Optical / Dr. Klecker and Robbins Office
              </h1>
              <p className="text-xs md:text-sm text-slate-500 font-medium mt-1">
                1555 E New Circle Rd Suite 146 | Lexington, KY 40509
              </p>
              <p className="text-xs md:text-sm text-slate-500 font-medium">
                Fax: (859) 266-9504
              </p>
            </div>

            <div className="text-center text-lg md:text-xl font-extrabold text-slate-800 mb-8 uppercase tracking-wider">
              Patient Consent for Text Messaging
            </div>

            {/* Interactive Form fields */}
            <form onSubmit={handleSubmit} className="space-y-6">
              
              {/* Row 1 */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                <div className="flex flex-col md:col-span-2">
                  <label className="text-xs font-bold text-slate-700 mb-1.5 uppercase">Patient Full Name</label>
                  <input
                    type="text"
                    required
                    value={patientName}
                    onChange={(e) => setPatientName(e.target.value)}
                    placeholder="Enter patient full name"
                    className="border border-slate-300 rounded-md p-2.5 text-sm bg-slate-50/50 text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-all print:border-slate-400 print:bg-transparent"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-slate-700 mb-1.5 uppercase">Date of Birth</label>
                  <input
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="border border-slate-300 rounded-md p-2.5 text-sm bg-slate-50/50 text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-all print:border-slate-400 print:bg-transparent cursor-pointer"
                  />
                </div>
              </div>

              {/* Row 2 */}
              <div className="flex flex-col">
                <label className="text-xs font-bold text-slate-700 mb-1.5 uppercase">Mobile Phone Number</label>
                <input
                  type="tel"
                  required
                  value={phoneNumber}
                  onChange={handlePhoneChange}
                  placeholder="(555) 555-5555"
                  className="border border-slate-300 rounded-md p-2.5 text-sm bg-slate-50/50 text-slate-900 focus:outline-none focus:border-blue-600 focus:bg-white transition-all print:border-slate-400 print:bg-transparent"
                />
              </div>

              {/* Guidelines Box */}
              <div className="bg-slate-50 border-l-4 border-blue-500 p-5 rounded-r-lg space-y-4">
                <div>
                  <h4 className="text-sm font-bold text-blue-900 mt-0 mb-1.5">What to Expect</h4>
                  <p className="text-xs text-slate-650 leading-relaxed">
                    By opting in, you agree to receive automated and manual text messages for administrative purposes only. These may include:
                  </p>
                  <ul className="list-disc pl-5 mt-1.5 text-xs text-slate-600 space-y-1">
                    <li>Notifications that your glasses or contact lenses are ready for pickup.</li>
                    <li>Eye exam appointment reminders and confirmations.</li>
                    <li>General office updates (e.g., holiday closures or weather delays).</li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-blue-900 mt-0 mb-1.5">Important Privacy & Security Disclosures</h4>
                  <ul className="list-disc pl-5 text-xs text-slate-600 space-y-1.5">
                    <li>
                      <strong>No Medical Information:</strong> Standard text messaging is not a secure, encrypted, or HIPAA-compliant form of communication. We will <strong>never</strong> ask for, nor will we send, sensitive Protected Health Information (PHI) such as medical diagnoses, prescriptions, or payment details via text message.
                    </li>
                    <li>
                      <strong>Do Not Reply with PHI:</strong> Please do not reply to our text messages with any personal medical or financial information. If you need to discuss your health or prescription, please call our office directly.
                    </li>
                    <li>
                      <strong>Cost:</strong> Standard message and data rates applied by your mobile carrier may apply.
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="text-sm font-bold text-blue-900 mt-0 mb-1.5">Opting Out</h4>
                  <p className="text-xs text-slate-650 leading-relaxed">
                    Your consent to receive text messages is entirely voluntary. You may opt out at any time by replying "STOP" to any message you receive from us, or by notifying our front desk staff to update your communication preferences.
                  </p>
                </div>
              </div>

              {/* Radio Choices */}
              <div className="space-y-3 print:space-y-2">
                <label className={`flex items-start gap-4 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                  consentChoice === 'yes'
                    ? 'border-blue-600 bg-blue-50/40'
                    : 'border-slate-200 hover:border-slate-300'
                } print:border-slate-400 print:bg-transparent`}>
                  <input
                    type="radio"
                    name="consentChoice"
                    required
                    checked={consentChoice === 'yes'}
                    onChange={() => setConsentChoice('yes')}
                    className="mt-1 w-4 h-4 text-blue-600 accent-blue-600 cursor-pointer"
                  />
                  <span className="text-xs text-slate-700 leading-relaxed font-semibold">
                    YES, I CONSENT to receive text messages from Pal Optical and the office of Dr. Klecker & Dr. Robbins at the mobile number provided above. I understand the security risks of unencrypted SMS communication.
                  </span>
                </label>

                <label className={`flex items-start gap-4 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                  consentChoice === 'no'
                    ? 'border-red-500 bg-red-50/20'
                    : 'border-slate-200 hover:border-slate-300'
                } print:border-slate-400 print:bg-transparent`}>
                  <input
                    type="radio"
                    name="consentChoice"
                    required
                    checked={consentChoice === 'no'}
                    onChange={() => setConsentChoice('no')}
                    className="mt-1 w-4 h-4 text-blue-600 accent-blue-600 cursor-pointer"
                  />
                  <span className="text-xs text-slate-700 leading-relaxed font-semibold">
                    NO, I DO NOT CONSENT to receive text messages. I prefer to be contacted via phone call or standard mail.
                  </span>
                </label>
              </div>

              {/* Signature section */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6 border-t-2 border-slate-100 mt-8">
                <div className="flex flex-col md:col-span-2">
                  <label className="text-xs font-bold text-slate-700 mb-1 uppercase">Digital Signature of Patient (or Guardian)</label>
                  <input
                    type="text"
                    required
                    value={signature}
                    onChange={(e) => setSignature(e.target.value)}
                    placeholder="Type full name to digitally sign"
                    style={{ fontFamily: "'Brush Script MT', 'Cedarville Cursive', cursive, sans-serif" }}
                    className="border-b-2 border-slate-400 border-t-0 border-l-0 border-r-0 rounded-none p-2 text-xl text-blue-900 bg-transparent focus:outline-none focus:border-blue-600 print:border-slate-400 focus:ring-0"
                  />
                </div>
                <div className="flex flex-col">
                  <label className="text-xs font-bold text-slate-700 mb-1 uppercase">Date signed</label>
                  <input
                    type="date"
                    required
                    value={signDate}
                    onChange={(e) => setSignDate(e.target.value)}
                    className="border-b-2 border-slate-400 border-t-0 border-l-0 border-r-0 rounded-none p-2 text-sm bg-transparent text-slate-900 focus:outline-none focus:border-blue-600 print:border-slate-400 cursor-pointer focus:ring-0"
                  />
                </div>
              </div>

              {/* Printable-only stylesheet override to strictly hide other page elements on print */}
              <style dangerouslySetInnerHTML={{__html: `
                @media print {
                  body {
                    background-color: white !important;
                    color: black !important;
                    margin: 0 !important;
                    padding: 0 !important;
                  }
                  /* Hide entire app viewport */
                  #root, header, footer, main, section, .fixed {
                    display: none !important;
                  }
                  /* Strictly display only this container */
                  .fixed.inset-0.z-50 {
                    display: block !important;
                    position: absolute !important;
                    left: 0 !important;
                    top: 0 !important;
                    width: 100% !important;
                    background: white !important;
                    padding: 0 !important;
                    margin: 0 !important;
                    box-shadow: none !important;
                    z-index: 99999 !important;
                  }
                  .max-w-4xl {
                    max-width: 100% !important;
                    height: auto !important;
                    border: none !important;
                    background: white !important;
                    box-shadow: none !important;
                  }
                  #printable-consent-form {
                    box-shadow: none !important;
                    border: none !important;
                    padding: 0 !important;
                    margin: 0 !important;
                    background: white !important;
                    max-width: 100% !important;
                  }
                  .print-btn, button {
                    display: none !important;
                  }
                }
              `}} />

              {/* Submits form actions */}
              <div className="flex flex-col md:flex-row gap-4 mt-10 print:hidden">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="flex-1 py-3.5 px-6 rounded-lg font-bold text-xs bg-slate-200 hover:bg-slate-300 text-slate-700 flex items-center justify-center gap-2 cursor-pointer shadow-sm transition-colors border border-slate-300/60"
                >
                  <Printer className="w-4 h-4" />
                  Print / Save as PDF
                </button>
                <button
                  type="submit"
                  disabled={consentChoice !== 'yes'}
                  className={`flex-1 py-3.5 px-6 rounded-lg font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all ${
                    consentChoice === 'yes'
                      ? 'bg-blue-600 hover:bg-blue-700 text-white cursor-pointer'
                      : 'bg-slate-200 text-slate-400 cursor-not-allowed border border-slate-300/40 shadow-none'
                  }`}
                >
                  <Check className="w-4 h-4" />
                  Accept & Save Consent
                </button>
              </div>

            </form>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="px-6 py-4 border-t border-slate-800 bg-slate-950/40 text-center text-[10px] text-slate-500 print:hidden select-none">
          <span>Pal Optical & Dr. Klecker and Robbins Office • Consent Form Record Protocol</span>
        </div>

      </div>
    </div>
  );
}

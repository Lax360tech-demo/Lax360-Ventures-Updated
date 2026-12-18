import { useState, useRef, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  X,
  Send,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import { COMPANY_INFO } from '../../data/company';
import { cmsStore } from '../../services/cmsStore';

function ChatbotIcon({ className = 'h-5 w-5' }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path
        d="M12 6.75V4.5"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <circle cx="12" cy="3.25" r="1" fill="currentColor" />
      <rect
        x="4.5"
        y="6.75"
        width="15"
        height="11.5"
        rx="4"
        stroke="currentColor"
        strokeWidth="1.75"
      />
      <path
        d="M3 11.5v2M21 11.5v2"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
      <path
        d="M9.5 11.75v1.75M14.5 11.75v1.75"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M9.75 18.25L8 20.5l3.25-1.25"
        stroke="currentColor"
        strokeWidth="1.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const QUICK_PROMPTS = [
  'Healthcare software',
  'Software sectors',
  'Services & AI',
  'Branches & Salem HQ',
  'Request a demo',
];

function buildAssistantReply(rawInput) {
  const q = rawInput.toLowerCase().trim();
  const categories = cmsStore.getCategories();
  const hq = COMPANY_INFO.offices[0];

  if (/^(hi|hello|hey|vanakkam|hai|hola)\b/.test(q)) {
    return {
      text: `Hello! Welcome to ${COMPANY_INFO.name}. I can help you explore our software sectors, IT & AI services, live demos, or connect with our Salem Headquarters. What are you looking for today?`,
      actions: [
        { label: 'Explore Software', to: '/products' },
        { label: 'Request a Demo', to: '/request-demo' },
      ],
    };
  }

  if (/(clinic|hospital|pharmacy|health|medical|doctor|patient)/.test(q)) {
    return {
      text: 'All Clinic, Hospital, and Pharmacy solutions are grouped under our Healthcare Management sector — covering OPD/IPD, doctor scheduling, digital prescriptions, lab/radiology routing, and batch/expiry pharmacy billing.',
      actions: [{ label: 'View Healthcare Software', to: '/products' }],
    };
  }

  if (/(sector|product|software|catalogue|category|categories|retail|pos|erp|education|inventory)/.test(q)) {
    return {
      text: `We offer custom-engineered software across ${categories.length} sectors: ${categories.join(', ')}.`,
      actions: [{ label: 'Browse All Sectors', to: '/products' }],
    };
  }

  if (/(service|ai|automation|cloud|web|app|consulting|marketing|whatsapp|n8n)/.test(q)) {
    return {
      text: 'LAX360 delivers Custom Software Development, Web Applications, AI & Workflow Automation (including WhatsApp/n8n pipelines), Cloud Solutions, and IT Consulting across Salem, Bangalore, and Mumbai.',
      actions: [{ label: 'Explore Services', to: '/services' }],
    };
  }

  if (/(demo|trial|sandbox|walkthrough|price|pricing|cost|quote)/.test(q)) {
    return {
      text: 'You can explore our Featured Live Web Showcases right on the homepage or sign in to book a private, guided software demonstration tailored to your workflow.',
      actions: [
        { label: 'Request a Demo', to: '/request-demo' },
        { label: 'Contact Sales', to: '/contact' },
      ],
    };
  }

  if (/(branch|office|location|address|salem|bangalore|mumbai|headquarter|hq|contact|phone|call|email|mail)/.test(q)) {
    return {
      text: `${COMPANY_INFO.legalName} has branches in Salem (Headquarters: ${hq.address}), Bangalore, and Mumbai. Call ${hq.phones.join(' / ')} or email ${COMPANY_INFO.email}.`,
      actions: [{ label: 'Open Contact Page', to: '/contact' }],
    };
  }

  return {
    text: `I can help you navigate ${COMPANY_INFO.name} — ask me about Healthcare Management (Clinic, Hospital & Pharmacy), other software sectors, AI & IT services, booking a demo, or reaching our Salem Headquarters.`,
    actions: [
      { label: 'Software Catalogue', to: '/products' },
      { label: 'Services', to: '/services' },
      { label: 'Contact Salem HQ', to: '/contact' },
    ],
  };
}

const INITIAL_MESSAGE = {
  id: 'welcome',
  sender: 'bot',
  text: `Hi! I'm the ${COMPANY_INFO.name} assistant. Ask me about our software sectors, Healthcare solutions, AI & IT services, or Salem Headquarters.`,
  actions: [
    { label: 'Browse Software', to: '/products' },
    { label: 'Request a Demo', to: '/request-demo' },
  ],
};

export default function HelpChatbot() {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const messagesEndRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const sendMessage = (text) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed,
    };
    const reply = buildAssistantReply(trimmed);
    const botMsg = {
      id: `bot-${Date.now() + 1}`,
      sender: 'bot',
      text: reply.text,
      actions: reply.actions,
    };

    setMessages((prev) => [...prev, userMsg, botMsg]);
    setInput('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  const handleReset = () => {
    setMessages([INITIAL_MESSAGE]);
  };

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col items-end">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mb-3 flex h-[480px] max-h-[75vh] w-[calc(100vw-2.5rem)] sm:w-[370px] flex-col overflow-hidden rounded-2xl border border-[#E5E2DA] bg-[#FAF9F6] shadow-[0_20px_55px_rgba(20,20,19,0.16)]"
            role="dialog"
            aria-label="LAX360 Website Assistant"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#E5E2DA] bg-[#1B4332] px-4 py-3.5 text-white">
              <div className="flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-white/15 ring-1 ring-white/20">
                  <ChatbotIcon className="h-[18px] w-[18px] text-white" />
                </div>
                <div>
                  <div className="text-sm font-semibold leading-tight">LAX360 Assistant</div>
                  <div className="flex items-center gap-1.5 text-[11px] text-white/80">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-300" />
                    <span>Website Guide · Salem HQ</span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reset chat"
                  aria-label="Reset chat"
                  className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  title="Close assistant"
                  aria-label="Close assistant"
                  className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* DPDP Privacy Notice */}
            <div className="border-b border-[#E5E2DA] bg-[#EAF1ED]/70 px-4 py-2 text-[10.5px] leading-snug text-[#1B4332]">
              Responses run locally in your browser (no external AI transfer). Please do not share
              passwords, financial credentials, or confidential data.{' '}
              <Link
                to="/privacy-policy"
                onClick={() => setIsOpen(false)}
                className="font-medium underline underline-offset-2"
              >
                Privacy Policy
              </Link>
            </div>

            {/* Messages */}
            <div className="flex-1 space-y-3 overflow-y-auto px-4 py-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex flex-col ${
                    msg.sender === 'user' ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs sm:text-[13px] leading-relaxed ${
                      msg.sender === 'user'
                        ? 'rounded-br-sm bg-[#1B4332] text-white'
                        : 'rounded-bl-sm border border-[#E5E2DA] bg-white text-[#141413] shadow-[0_1px_3px_rgba(20,20,19,0.04)]'
                    }`}
                  >
                    {msg.text}
                  </div>
                  {msg.actions && msg.actions.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {msg.actions.map((action) => (
                        <button
                          key={action.to}
                          type="button"
                          onClick={() => {
                            navigate(action.to);
                            setIsOpen(false);
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-[#1B4332]/25 bg-[#EAF1ED] px-3 py-1 text-[11px] font-medium text-[#1B4332] transition hover:bg-[#1B4332] hover:text-white"
                        >
                          <span>{action.label}</span>
                          <ArrowRight className="h-3 w-3" />
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Quick Prompts */}
            <div className="border-t border-[#E5E2DA] bg-white/80 px-3 py-2">
              <div className="flex gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => sendMessage(prompt)}
                    className="shrink-0 rounded-full border border-[#E5E2DA] bg-[#FAF9F6] px-2.5 py-1 text-[11px] font-medium text-[#57544F] transition hover:border-[#1B4332] hover:text-[#1B4332]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>

            {/* Input */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-[#E5E2DA] bg-white px-3 py-2.5"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about software, services, Salem HQ..."
                className="flex-1 bg-transparent px-1.5 py-1 text-xs sm:text-sm text-[#141413] placeholder:text-[#8A867E] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                aria-label="Send message"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1B4332] text-white transition hover:bg-[#122E22] disabled:opacity-40"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Launcher Button */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        title={isOpen ? 'Close LAX360 Assistant' : 'LAX360 AI Assistant'}
        aria-label={isOpen ? 'Close LAX360 AI Assistant' : 'Open LAX360 AI Assistant'}
        aria-expanded={isOpen}
        className="group relative flex h-12 w-12 sm:h-14 sm:w-14 items-center justify-center rounded-full border border-[#A6864E]/35 bg-[#1B4332] text-white shadow-[0_12px_32px_rgba(27,67,50,0.28)] transition-all duration-300 ease-out hover:-translate-y-0.5 hover:bg-[#122E22] hover:shadow-[0_16px_38px_rgba(27,67,50,0.38)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1B4332] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9F6] active:translate-y-0 active:scale-95"
      >
        {!isOpen && (
          <span
            aria-hidden="true"
            className="absolute right-0.5 top-0.5 flex h-2.5 w-2.5"
          >
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-300 opacity-50" />
            <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#FAF9F6]" />
          </span>
        )}
        <AnimatePresence mode="wait" initial={false}>
          {isOpen ? (
            <motion.span
              key="close"
              initial={{ opacity: 0, rotate: -90, scale: 0.75 }}
              animate={{ opacity: 1, rotate: 0, scale: 1 }}
              exit={{ opacity: 0, rotate: 90, scale: 0.75 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="flex items-center justify-center"
            >
              <X className="h-5 w-5 sm:h-5.5 sm:w-5.5" />
            </motion.span>
          ) : (
            <motion.span
              key="bot"
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              transition={{ duration: 0.18, ease: 'easeOut' }}
              className="flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
            >
              <ChatbotIcon className="h-6 w-6 sm:h-[26px] sm:w-[26px]" />
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
}

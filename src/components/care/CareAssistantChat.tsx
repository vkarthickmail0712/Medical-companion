import { useEffect, useState } from 'react';
import {
  AlertCircle,
  Bot,
  Loader2,
  Send,
  Sparkles,
  UserRound,
} from 'lucide-react';
import { CARE_DEPARTMENTS, type CareDepartment } from '../../data/careEcosystem';

interface ChatItem {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  ts: number;
}

interface CareAssistantChatProps {
  initialDepartment?: CareDepartment | null;
  initialPrompt?: string;
  onClearInitialPrompt?: () => void;
  onBookPhysio: () => void;
}

const STARTER_CHIPS = [
  'Knee surgery home physiotherapy steps & safe mobility tips',
  'Post-stroke daily caregiver assist & balance exercise guide',
  'C-section safe home recovery & lifting restrictions',
  'What attender support do I need for dialysis visits?',
  'Cardiac discharge walking plan & vitals to track',
];

export function CareAssistantChat({
  initialDepartment,
  initialPrompt,
  onClearInitialPrompt,
  onBookPhysio,
}: CareAssistantChatProps) {
  const [mode, setMode] = useState<'ai' | 'coordinator'>('ai');
  const [selectedDeptName, setSelectedDeptName] = useState<string>(initialDepartment?.name || '');
  const [aiMessages, setAiMessages] = useState<ChatItem[]>([
    {
      id: 'welcome_ai',
      role: 'assistant',
      text: 'Hello! I am the Manitha Neeyam Care & Physiotherapy Guide. Ask me which hospital department and attender support you need, safe home physiotherapy awareness, equipment prep, or step-by-step recovery plans.',
      ts: Date.now(),
    },
  ]);
  const [deskMessages, setDeskMessages] = useState<ChatItem[]>([
    {
      id: 'welcome_desk',
      role: 'assistant',
      text: 'Welcome to the Human Care & Home Physio Desk. Share your patient area in Chennai, preferred timing, and whether you need a physiotherapist, wheelchair helper, or bedside attender.',
      ts: Date.now(),
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (initialDepartment) setSelectedDeptName(initialDepartment.name);
  }, [initialDepartment]);

  const sendAiMessage = async (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean || loading) return;
    setErrorMsg('');
    const userItem: ChatItem = {
      id: `u_${Date.now()}`,
      role: 'user',
      text: clean,
      ts: Date.now(),
    };
    const nextHistory = [...aiMessages, userItem];
    setAiMessages(nextHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/care-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: clean,
          departmentName: selectedDeptName || undefined,
          history: aiMessages.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.reply) {
        setErrorMsg(
          json.error ||
            'Could not reach the AI Care Guide right now. You can switch to the Human Care Desk tab or try again shortly.',
        );
        return;
      }
      setAiMessages((prev) => [
        ...prev,
        {
          id: `a_${Date.now()}`,
          role: 'assistant',
          text: String(json.reply),
          ts: Date.now(),
        },
      ]);
    } catch {
      setErrorMsg('Network issue reaching the Care Guide. Please retry.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (initialPrompt && initialPrompt.trim()) {
      setMode('ai');
      sendAiMessage(initialPrompt);
      onClearInitialPrompt?.();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialPrompt]);

  const handleDeskSend = (textToSend: string) => {
    const clean = textToSend.trim();
    if (!clean) return;
    setDeskMessages((prev) => [
      ...prev,
      { id: `du_${Date.now()}`, role: 'user', text: clean, ts: Date.now() },
      {
        id: `da_${Date.now() + 1}`,
        role: 'assistant',
        text: `Request logged for our Chennai care desk (${selectedDeptName || 'General Home Assist'}). Typical callback window is 15–30 minutes during daytime hours. You can also tap "Book Home Assist / Physio" to reserve a confirmed slot.`,
        ts: Date.now() + 1,
      },
    ]);
    setInput('');
  };

  const activeList = mode === 'ai' ? aiMessages : deskMessages;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      <div className="lg:col-span-8 bg-white border border-[#DAE6E6] rounded-2xl flex flex-col overflow-hidden min-h-[520px]">
        {/* Header switcher */}
        <div className="p-4 border-b border-[#EEF4F4] flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setMode('ai');
                setErrorMsg('');
              }}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border ${
                mode === 'ai'
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
              }`}
            >
              <Bot className="w-4 h-4" />
              AI Physio &amp; Care Guide
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('coordinator');
                setErrorMsg('');
              }}
              className={`min-h-[40px] px-3.5 rounded-xl text-xs font-semibold inline-flex items-center gap-1.5 border ${
                mode === 'coordinator'
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6]'
              }`}
            >
              <UserRound className="w-4 h-4" />
              Human Care Desk
            </button>
          </div>

          <select
            aria-label="Department context"
            value={selectedDeptName}
            onChange={(e) => setSelectedDeptName(e.target.value)}
            className="min-h-[38px] px-3 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs text-[#0F2429]"
          >
            <option value="">All Departments</option>
            {CARE_DEPARTMENTS.map((d) => (
              <option key={d.id} value={d.name}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 space-y-3 overflow-y-auto max-h-[400px]">
          {activeList.map((m) => (
            <div
              key={m.id}
              className={`max-w-[88%] rounded-2xl px-4 py-3 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'ml-auto bg-[#0F766E] text-white'
                  : 'bg-[#F6FAFA] border border-[#DAE6E6] text-[#0F2429]'
              }`}
            >
              {m.text}
            </div>
          ))}
          {loading && (
            <div className="inline-flex items-center gap-2 rounded-2xl bg-[#F6FAFA] border border-[#DAE6E6] px-4 py-3 text-xs text-[#4A6066]">
              <Loader2 className="w-4 h-4 animate-spin text-[#0F766E]" />
              Preparing personalized care &amp; physio steps...
            </div>
          )}
          {errorMsg && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs text-[#DC2626] flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}
        </div>

        {/* Composer */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (mode === 'ai') sendAiMessage(input);
            else handleDeskSend(input);
          }}
          className="p-3.5 border-t border-[#EEF4F4] bg-[#F6FAFA]/60 flex gap-2"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              mode === 'ai'
                ? 'Ask about physio exercises, home assist, hospital escort...'
                : 'Message coordinator: area, timing, physio/attender need...'
            }
            className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#DAE6E6] bg-white text-sm"
          />
          <button
            type="submit"
            disabled={loading}
            className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5"
          >
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
      </div>

      {/* Quick Prompts & Action Rail */}
      <div className="lg:col-span-4 space-y-4">
        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
          <div className="text-xs font-bold text-[#0F2429] inline-flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-[#0F766E]" />
            Quick Physio &amp; Care Topics
          </div>
          <div className="space-y-2">
            {STARTER_CHIPS.map((prompt) => (
              <button
                key={prompt}
                type="button"
                onClick={() => {
                  setMode('ai');
                  sendAiMessage(prompt);
                }}
                className="w-full text-left min-h-[42px] px-3 py-2 rounded-xl border border-[#DAE6E6] hover:border-[#0F766E] bg-[#F6FAFA] text-xs text-[#0F2429] transition-colors"
              >
                {prompt}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
          <h3 className="font-display text-sm font-bold text-[#0F2429]">
            Need a Real Home Helper?
          </h3>
          <p className="text-xs text-[#4A6066] leading-relaxed">
            Book a verified companion for home physiotherapy assistance, mobility transfers, elderly companionship, or post-surgery recovery shifts.
          </p>
          <button
            type="button"
            onClick={onBookPhysio}
            className="w-full min-h-[44px] rounded-xl bg-[#0F766E] hover:bg-[#0D5F59] text-white text-xs font-semibold"
          >
            Book Home Assist / Physio
          </button>
          <p className="text-[11px] text-[#4A6066] leading-relaxed">
            Informational guidance only — not a substitute for diagnosis or in-person care from your doctor or physiotherapist.
          </p>
        </div>
      </div>
    </div>
  );
}

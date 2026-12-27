import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Circle,
  Droplets,
  Plus,
  RotateCcw,
  Send,
  Trash2,
  Utensils,
} from 'lucide-react';

const DIET_STORAGE_KEY = 'manithaneeyam_diet_tracker_v1';

interface DietPreset {
  id: string;
  label: string;
  waterGoalGlasses: number;
  proteinFocus: string;
  recommendedFoods: string[];
  avoidFoods: string[];
  sampleMeals: Array<{ slot: MealSlot; name: string }>;
}

type MealSlot = 'Breakfast' | 'Mid-Morning' | 'Lunch' | 'Evening' | 'Dinner';

const DIET_PRESETS: DietPreset[] = [
  {
    id: 'post_op',
    label: 'Post-Surgery Healing',
    waterGoalGlasses: 8,
    proteinFocus: 'High protein + vitamin C + fiber to rebuild tissue & prevent constipation',
    recommendedFoods: ['Soft idli / pongal', 'Moong dal / paruppu rasam', 'Boiled egg / paneer / curd', 'Papaya, orange, guava', 'Steamed greens'],
    avoidFoods: ['Deep-fried snacks', 'Very spicy masalas', 'Alcohol & smoking', 'Carbonated sodas'],
    sampleMeals: [
      { slot: 'Breakfast', name: '2 soft idlis + moong dal sambar + boiled egg / paneer' },
      { slot: 'Mid-Morning', name: 'Fresh papaya bowl or tender coconut water' },
      { slot: 'Lunch', name: 'Soft rice + paruppu + spinach poriyal + curd' },
      { slot: 'Evening', name: 'Warm clear veg/chicken soup or roasted chana' },
      { slot: 'Dinner', name: 'Wheat/ragi dosa or khichdi + gentle buttermilk' },
    ],
  },
  {
    id: 'dengue',
    label: 'Dengue & Viral Fever',
    waterGoalGlasses: 10,
    proteinFocus: 'Aggressive oral hydration + gentle easily digested carbs & electrolytes',
    recommendedFoods: ['ORS / Electral water', 'Tender coconut water', 'Rice kanji / porridge', 'Pomegranate & kiwi', 'Moong dal soup'],
    avoidFoods: ['Oily/heavy fried food', 'Caffeinated/sugary sodas', 'Unverified herbal extracts'],
    sampleMeals: [
      { slot: 'Breakfast', name: 'Warm oats / rice kanji with mild salt' },
      { slot: 'Mid-Morning', name: 'Tender coconut water + pomegranate seeds' },
      { slot: 'Lunch', name: 'Soft khichdi + curd + boiled carrot' },
      { slot: 'Evening', name: 'ORS sip + warm tomato/dal soup' },
      { slot: 'Dinner', name: '2 soft idlis + mild veg clear broth' },
    ],
  },
  {
    id: 'diabetes',
    label: 'Diabetes & Sugar Control',
    waterGoalGlasses: 8,
    proteinFocus: 'Low glycemic index, high fiber, steady protein spacing',
    recommendedFoods: ['Ragi / millet dosa', 'Sprouts / sundal', 'Leafy greens & bitter gourd', 'Egg / fish / dal / tofu', 'Nuts (handful)'],
    avoidFoods: ['White sugar & sweets', 'Fruit juices', 'Large white-rice mounds', 'Refined bakery maida'],
    sampleMeals: [
      { slot: 'Breakfast', name: '2 ragi dosas + mint chutney + boiled egg / sprouts' },
      { slot: 'Mid-Morning', name: '1 guava or small apple + 5 soaked almonds' },
      { slot: 'Lunch', name: 'Small millet/brown rice + heavy sambar + beans poriyal + curd' },
      { slot: 'Evening', name: 'Roasted makhana or chana sundal + unsweetened tea' },
      { slot: 'Dinner', name: '2 phulkas + dal palak + cucumber salad' },
    ],
  },
  {
    id: 'cardiac',
    label: 'Heart / Low-Sodium',
    waterGoalGlasses: 7,
    proteinFocus: 'Low salt (<5g/day), low saturated fat, omega-3 & soluble fiber',
    recommendedFoods: ['Oats / broken wheat upma', 'Steamed fish / legumes', 'Walnuts & flaxseed', 'Seasonal veggies', 'Garlic/pepper seasoning'],
    avoidFoods: ['Pickles & papads (appalam)', 'Packaged chips/instant noodles', 'Excess ghee/butter/red meat'],
    sampleMeals: [
      { slot: 'Breakfast', name: 'Vegetable oats porridge + berries / apple' },
      { slot: 'Mid-Morning', name: 'Unsalted walnuts + green tea' },
      { slot: 'Lunch', name: 'Brown rice / 2 chapatis + low-salt dal + steamed greens' },
      { slot: 'Evening', name: 'Steamed corn or fruit bowl (no chaat masala)' },
      { slot: 'Dinner', name: 'Grilled paneer/fish + clear vegetable soup + small dosa' },
    ],
  },
  {
    id: 'maternity',
    label: 'Postpartum / C-Section',
    waterGoalGlasses: 10,
    proteinFocus: 'Iron, calcium, warm hydrating soups & galactagogue fiber',
    recommendedFoods: ['Garlic rasam & kanji', 'Ragi malt / milk', 'Dates, jaggery (modest)', 'Moong dal & greens', 'Boiled egg / lean protein'],
    avoidFoods: ['Cold aerated drinks', 'Very spicy street food', 'Excess caffeine'],
    sampleMeals: [
      { slot: 'Breakfast', name: 'Soft ragi/wheat puttu or idli + warm milk' },
      { slot: 'Mid-Morning', name: '2 dates + roasted nuts + warm jeera water' },
      { slot: 'Lunch', name: 'Soft rice + garlic/paruppu rasam + murungai keerai + curd' },
      { slot: 'Evening', name: 'Ragi malt or warm vegetable soup' },
      { slot: 'Dinner', name: '2 soft dosas or pongal + warm moong dal' },
    ],
  },
  {
    id: 'ortho',
    label: 'Bone & Fracture Repair',
    waterGoalGlasses: 8,
    proteinFocus: 'Calcium, Vitamin D3, collagen-supporting protein & magnesium',
    recommendedFoods: ['Curd, paneer, ragi', 'Sesame seeds (ellu)', 'Eggs / small fish / dal', 'Leafy greens & broccoli', 'Morning sunlight'],
    avoidFoods: ['Excess salt & cola sodas', 'Alcohol & smoking (slows bone union)'],
    sampleMeals: [
      { slot: 'Breakfast', name: 'Ragi dosa + sesame chutney + boiled egg / milk' },
      { slot: 'Mid-Morning', name: 'Curd bowl with chia/flax seeds + banana' },
      { slot: 'Lunch', name: 'Rice + sambar + drumstick/spinach poriyal + fish/paneer' },
      { slot: 'Evening', name: 'Roasted peanuts or sundal' },
      { slot: 'Dinner', name: '2 chapatis + palak paneer + warm milk' },
    ],
  },
];

interface MealLogItem {
  id: string;
  slot: MealSlot;
  name: string;
  done: boolean;
}

interface TrackerState {
  dateKey: string;
  presetId: string;
  dietPref: 'veg' | 'egg' | 'non_veg';
  waterGlasses: number;
  meals: MealLogItem[];
}

interface ChatMsg {
  id: string;
  role: 'user' | 'assistant';
  text: string;
}

function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

function buildInitialTracker(presetId = 'post_op'): TrackerState {
  const preset = DIET_PRESETS.find((p) => p.id === presetId) || DIET_PRESETS[0];
  return {
    dateKey: getTodayKey(),
    presetId: preset.id,
    dietPref: 'veg',
    waterGlasses: 3,
    meals: preset.sampleMeals.map((m, idx) => ({
      id: `meal_${preset.id}_${idx}`,
      slot: m.slot,
      name: m.name,
      done: idx === 0,
    })),
  };
}

export function DietAdvisorTracker() {
  const [tracker, setTracker] = useState<TrackerState>(() => {
    try {
      const raw = localStorage.getItem(DIET_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as TrackerState;
        if (parsed?.dateKey === getTodayKey() && Array.isArray(parsed.meals)) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return buildInitialTracker('post_op');
  });

  const [newMealSlot, setNewMealSlot] = useState<MealSlot>('Evening');
  const [newMealName, setNewMealName] = useState('');

  // AI Diet Advisor Chat state
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: 'Vanakkam! I am your Recovery Diet Advisor. Tell me your surgery/illness, vegetarian or non-veg preference, or ask for a gentle South Indian / Indian meal plan. (Educational guidance — follow your doctor/dietitian restrictions first.)',
    },
  ]);
  const [chatInput, setChatInput] = useState('');
  const [sending, setSending] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem(DIET_STORAGE_KEY, JSON.stringify(tracker));
    } catch {
      // ignore
    }
  }, [tracker]);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  const activePreset = useMemo(
    () => DIET_PRESETS.find((p) => p.id === tracker.presetId) || DIET_PRESETS[0],
    [tracker.presetId],
  );

  const completedMeals = tracker.meals.filter((m) => m.done).length;
  const mealPct = Math.round((completedMeals / Math.max(1, tracker.meals.length)) * 100);
  const waterPct = Math.min(100, Math.round((tracker.waterGlasses / Math.max(1, activePreset.waterGoalGlasses)) * 100));

  const switchPreset = (presetId: string) => {
    const preset = DIET_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    setTracker((prev) => ({
      ...prev,
      presetId: preset.id,
      dateKey: getTodayKey(),
      meals: preset.sampleMeals.map((m, idx) => ({
        id: `meal_${preset.id}_${Date.now()}_${idx}`,
        slot: m.slot,
        name: m.name,
        done: false,
      })),
    }));
  };

  const handleSendChat = async (promptOverride?: string) => {
    const text = (promptOverride ?? chatInput).trim();
    if (!text || sending) return;
    setChatError(null);
    const userMsg: ChatMsg = { id: `u_${Date.now()}`, role: 'user', text };
    setMessages((prev) => [...prev, userMsg]);
    if (!promptOverride) setChatInput('');
    setSending(true);
    try {
      const resp = await fetch('/api/care-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          departmentName: `Recovery Diet Advisor (${activePreset.label}, preference: ${tracker.dietPref}, hydration logged: ${tracker.waterGlasses}/${activePreset.waterGoalGlasses} glasses, meals done: ${completedMeals}/${tracker.meals.length})`,
          message: text,
          history: messages.slice(-6).map((m) => ({
            role: m.role === 'user' ? 'user' : 'model',
            text: m.text,
          })),
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data?.reply) {
        setChatError(data?.error || 'Diet advisor is temporarily unavailable. Please try again.');
        return;
      }
      setMessages((prev) => [
        ...prev,
        { id: `a_${Date.now()}`, role: 'assistant', text: String(data.reply) },
      ]);
    } catch {
      setChatError('Network error reaching Diet Advisor. Check connection and try again.');
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + Condition Preset Picker */}
      <div className="bg-white border border-[#DAE6E6] rounded-2xl p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-start justify-between gap-3">
          <div>
            <h1 className="font-display text-xl sm:text-2xl font-extrabold text-[#0F2429] tracking-tight inline-flex items-center gap-2">
              <Utensils className="w-6 h-6 text-[#0F766E]" />
              Recovery Diet Advisor &amp; Daily Meal Tracker
            </h1>
            <p className="text-xs sm:text-sm text-[#4A6066] mt-1">
              Track hydration, log recovery meals with Indian food plans, and chat live with the AI Diet Advisor companion.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#EEF4F4] rounded-xl self-start">
            {([
              ['veg', 'Veg'],
              ['egg', 'Eggitarian'],
              ['non_veg', 'Non-Veg'],
            ] as const).map(([key, label]) => (
              <button
                key={key}
                type="button"
                onClick={() => setTracker((p) => ({ ...p, dietPref: key }))}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold ${
                  tracker.dietPref === key ? 'bg-white text-[#0F2429] shadow-sm' : 'text-[#4A6066]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-0.5">
          {DIET_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => switchPreset(p.id)}
              className={`min-h-[38px] px-3.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 border ${
                tracker.presetId === p.id
                  ? 'bg-[#0F766E] text-white border-[#0F766E]'
                  : 'bg-[#F6FAFA] text-[#4A6066] border-[#DAE6E6] hover:border-[#0F766E]'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split Grid: Tracker Left | AI Diet Chat Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Hydration + Meal Tracker + Guidance */}
        <div className="lg:col-span-6 space-y-4">
          {/* Hydration Card */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Droplets className="w-5 h-5 text-[#0F766E]" />
                <div>
                  <h2 className="font-display text-sm font-bold text-[#0F2429]">
                    Hydration Tracker ({tracker.dateKey})
                  </h2>
                  <p className="text-[11px] text-[#4A6066] tabular-nums">
                    {tracker.waterGlasses} / {activePreset.waterGoalGlasses} glasses logged ({waterPct}%)
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTracker((p) => ({ ...p, waterGlasses: Math.max(0, p.waterGlasses - 1) }))}
                  className="min-h-[36px] min-w-[36px] rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] text-sm font-bold text-[#0F2429]"
                >
                  −
                </button>
                <button
                  type="button"
                  onClick={() => setTracker((p) => ({ ...p, waterGlasses: p.waterGlasses + 1 }))}
                  className="min-h-[36px] px-3 rounded-lg bg-[#0F766E] text-white text-xs font-semibold"
                >
                  +1 Glass
                </button>
              </div>
            </div>
            <div className="h-2.5 rounded-full bg-[#EEF4F4] overflow-hidden">
              <div className="h-full rounded-full bg-[#0F766E] transition-all" style={{ width: `${waterPct}%` }} />
            </div>
          </div>

          {/* Meals Checklist & Add Meal */}
          <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-sm font-bold text-[#0F2429]">
                  Today&apos;s Recovery Meal Plan ({mealPct}%)
                </h2>
                <p className="text-[11px] text-[#4A6066]">{activePreset.proteinFocus}</p>
              </div>
              <button
                type="button"
                onClick={() => setTracker(buildInitialTracker(activePreset.id))}
                className="min-h-[34px] px-2.5 rounded-lg border border-[#DAE6E6] text-[11px] font-semibold text-[#4A6066] inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            <div className="divide-y divide-[#EEF4F4]">
              {tracker.meals.map((meal) => (
                <div key={meal.id} className="py-2.5 flex items-start justify-between gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setTracker((p) => ({
                        ...p,
                        meals: p.meals.map((m) => (m.id === meal.id ? { ...m, done: !m.done } : m)),
                      }))
                    }
                    className="flex items-start gap-2.5 text-left flex-1 min-w-0"
                  >
                    {meal.done ? (
                      <CheckCircle2 className="w-4 h-4 text-[#0F766E] shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-4 h-4 text-[#9FB4B4] shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-[#0F766E]">{meal.slot}</div>
                      <div className={`text-xs ${meal.done ? 'line-through text-[#4A6066]' : 'text-[#0F2429]'}`}>
                        {meal.name}
                      </div>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setTracker((p) => ({
                        ...p,
                        meals: p.meals.filter((m) => m.id !== meal.id),
                      }))
                    }
                    aria-label="Remove meal"
                    className="p-1 text-[#4A6066] hover:text-[#DC2626]"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!newMealName.trim()) return;
                setTracker((p) => ({
                  ...p,
                  meals: [
                    ...p.meals,
                    { id: `m_${Date.now()}`, slot: newMealSlot, name: newMealName.trim(), done: true },
                  ],
                }));
                setNewMealName('');
              }}
              className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-[#EEF4F4]"
            >
              <select
                value={newMealSlot}
                onChange={(e) => setNewMealSlot(e.target.value as MealSlot)}
                aria-label="Meal slot"
                className="sm:col-span-3 min-h-[38px] px-2 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              >
                {(['Breakfast', 'Mid-Morning', 'Lunch', 'Evening', 'Dinner'] as const).map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
              <input
                type="text"
                value={newMealName}
                onChange={(e) => setNewMealName(e.target.value)}
                placeholder="Log meal or snack eaten..."
                className="sm:col-span-6 min-h-[38px] px-3 rounded-lg border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
              />
              <button
                type="submit"
                className="sm:col-span-3 min-h-[38px] rounded-lg bg-[#0F766E] text-white text-xs font-semibold inline-flex items-center justify-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" />
                Log
              </button>
            </form>
          </div>

          {/* Eat / Avoid Snapshot */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-1.5">
              <div className="font-bold text-[#0F766E]">Prefer Right Now</div>
              <ul className="list-disc pl-4 text-[#4A6066] space-y-1">
                {activePreset.recommendedFoods.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
            <div className="bg-white border border-[#DAE6E6] rounded-2xl p-4 space-y-1.5">
              <div className="font-bold text-[#DC2626]">Limit / Avoid</div>
              <ul className="list-disc pl-4 text-[#4A6066] space-y-1">
                {activePreset.avoidFoods.map((f, i) => <li key={i}>{f}</li>)}
              </ul>
            </div>
          </div>
        </div>

        {/* Right: Live AI Diet Advisor Chat Companion */}
        <div className="lg:col-span-6 bg-white border border-[#DAE6E6] rounded-2xl p-4 sm:p-5 flex flex-col gap-3 min-h-[520px]">
          <div>
            <h2 className="font-display text-base font-bold text-[#0F2429]">
              AI Diet Advisor Companion
            </h2>
            <p className="text-[11px] text-[#4A6066]">
              Tailored to <strong>{activePreset.label}</strong> ({tracker.dietPref}). Ask for recipes, substitutes, or hydration tips.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5">
            {[
              `Give a 1-day ${tracker.dietPref} South Indian meal plan for ${activePreset.label}`,
              'What protein foods heal surgical wounds faster?',
              'Safe drinks for hydration if I have diabetes too?',
            ].map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => handleSendChat(chip)}
                className="text-[11px] font-medium px-2.5 py-1.5 rounded-lg bg-[#F6FAFA] border border-[#DAE6E6] hover:border-[#0F766E] text-[#0F2429] text-left"
              >
                {chip}
              </button>
            ))}
          </div>

          <div className="flex-1 overflow-y-auto space-y-2.5 max-h-[340px] pr-1 border-t border-b border-[#EEF4F4] py-3">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap max-w-[90%] ${
                  m.role === 'user'
                    ? 'ml-auto bg-[#0F766E] text-white'
                    : 'bg-[#F6FAFA] border border-[#DAE6E6] text-[#0F2429]'
                }`}
              >
                {m.text}
              </div>
            ))}
            {sending && (
              <div className="text-xs text-[#4A6066] italic px-2">Preparing diet guidance...</div>
            )}
            <div ref={endRef} />
          </div>

          {chatError && (
            <div className="text-xs text-[#DC2626] bg-red-50 border border-red-200 rounded-xl px-3 py-2">
              {chatError}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendChat();
            }}
            className="flex gap-2"
          >
            <input
              type="text"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              placeholder="Ask about idli/dosa swaps, protein, fruits, fluids..."
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-[#DAE6E6] bg-[#F6FAFA] text-xs"
            />
            <button
              type="submit"
              disabled={sending}
              className="min-h-[44px] px-4 rounded-xl bg-[#0F766E] disabled:opacity-50 text-white text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Send className="w-4 h-4" />
              Ask
            </button>
          </form>

          <p className="text-[10px] text-[#4A6066] leading-relaxed">
            General wellness &amp; nutrition guidance only — not a substitute for a clinical dietitian or physician, especially for kidney, dialysis, severe diabetes, or post-GI surgery restrictions.
          </p>
        </div>
      </div>
    </div>
  );
}

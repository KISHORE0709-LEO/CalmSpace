import { useEffect, useState } from "react";
import { ParentShell } from "@/components/ParentShell";
import { Calendar, Loader2, Users, RefreshCw, AlertTriangle, ChevronDown, ChevronUp } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { careTeamApi, LinkedChild, EmotionEntry } from "@/lib/careTeamApi";

const EMOTION_CONFIG: Record<string, { emoji: string; color: string; bar: string; dot: string }> = {
  Calm:        { emoji: "😌", color: "bg-green-50 border-green-300",   bar: "bg-green-400",  dot: "bg-green-400" },
  Happy:       { emoji: "😊", color: "bg-yellow-50 border-yellow-300", bar: "bg-yellow-400", dot: "bg-yellow-400" },
  Distressed:  { emoji: "😰", color: "bg-orange-50 border-orange-300", bar: "bg-orange-400", dot: "bg-orange-400" },
  Overwhelmed: { emoji: "🤯", color: "bg-red-50 border-red-300",       bar: "bg-red-500",    dot: "bg-red-500" },
  Unknown:     { emoji: "🌫️", color: "bg-gray-50 border-gray-200",    bar: "bg-gray-300",   dot: "bg-gray-400" },
};

const History = () => {
  const { user } = useAuth();
  const [children, setChildren] = useState<LinkedChild[]>([]);
  const [selectedChild, setSelectedChild] = useState<LinkedChild | null>(null);
  const [history, setHistory] = useState<EmotionEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [collapsed, setCollapsed] = useState<Set<string>>(new Set());

  useEffect(() => {
    if (!user) return;
    careTeamApi.getMyChildren(user.uid).then(data => {
      setChildren(data);
      if (data.length > 0) setSelectedChild(data[0]);
    }).finally(() => setLoading(false));
  }, [user]);

  const loadHistory = (child: LinkedChild) => {
    if (!user) return;
    setRefreshing(true);
    careTeamApi.getHistory(child.id, user.uid, 200).then(setHistory).finally(() => setRefreshing(false));
  };

  useEffect(() => { if (selectedChild) loadHistory(selectedChild); }, [selectedChild]);

  const counts = history.reduce((acc, e) => { acc[e.state] = (acc[e.state] || 0) + 1; return acc; }, {} as Record<string, number>);
  const total = history.length || 1;
  const crisisCount = history.filter(e => e.is_crisis).length;

  const grouped = history.reduce((acc, e) => {
    const date = new Date(e.logged_at).toLocaleDateString([], { weekday: "long", year: "numeric", month: "long", day: "numeric" });
    if (!acc[date]) acc[date] = [];
    acc[date].push(e);
    return acc;
  }, {} as Record<string, EmotionEntry[]>);

  const toggleCollapse = (date: string) => {
    setCollapsed(prev => {
      const next = new Set(prev);
      next.has(date) ? next.delete(date) : next.add(date);
      return next;
    });
  };

  return (
    <ParentShell title="" subtitle="" fullWidth>
      <div className="w-full max-w-[96%] mx-auto pt-4 pb-16">

        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-4xl md:text-5xl font-black text-primary tracking-tight mb-2">Emotion History Log</h1>
            <p className="text-lg font-bold text-muted-foreground">
              {selectedChild ? `${selectedChild.name}'s emotional wellness log` : "Select a child to view history"}
            </p>
          </div>
          <button onClick={() => selectedChild && loadHistory(selectedChild)}
            className="p-2.5 rounded-xl border-4 border-foreground hover:bg-muted transition-all shadow-pop-sm self-start">
            <RefreshCw className={`w-5 h-5 ${refreshing ? "animate-spin" : ""}`} />
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : children.length === 0 ? (
          <div className="calm-card p-12 text-center border-4 border-foreground shadow-pop">
            <Users className="w-14 h-14 mx-auto mb-4 text-muted-foreground" />
            <h2 className="text-2xl font-black mb-2">No child linked</h2>
            <p className="text-muted-foreground font-bold">Go to Manage Care Team to link your child.</p>
          </div>
        ) : (
          <>
            {children.length > 1 && (
              <div className="flex gap-3 mb-6 flex-wrap">
                {children.map(c => (
                  <button key={c.id} onClick={() => setSelectedChild(c)}
                    className={`px-5 py-2 rounded-full font-black border-4 transition-all ${selectedChild?.id === c.id ? "bg-primary text-primary-foreground border-foreground shadow-pop" : "bg-background border-foreground/30 hover:border-foreground"}`}>
                    {c.name}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">

              {/* LEFT: Timeline */}
              <div className="lg:col-span-8 flex flex-col gap-5">
                {Object.keys(grouped).length === 0 ? (
                  <div className="calm-card p-12 text-center border-4 border-foreground shadow-pop">
                    <Calendar className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                    <p className="text-xl font-black text-muted-foreground">No emotion history yet.</p>
                    <p className="text-muted-foreground mt-2">Data appears once the child uses the Feelings page with camera on.</p>
                  </div>
                ) : (
                  Object.entries(grouped).map(([date, entries]) => {
                    const isCollapsed = collapsed.has(date);
                    return (
                      <div key={date} className="calm-card bg-card border-4 border-foreground shadow-pop-lg rounded-[2rem] overflow-hidden">

                        {/* Date header — clickable to collapse */}
                        <button
                          onClick={() => toggleCollapse(date)}
                          className="w-full flex items-center justify-between px-6 py-5 hover:bg-muted/30 transition-colors"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-secondary border-4 border-foreground rounded-full flex items-center justify-center shadow-pop-sm shrink-0">
                              <Calendar className="w-5 h-5 text-secondary-foreground" />
                            </div>
                            <div className="text-left">
                              <h2 className="text-xl font-black text-foreground">{date}</h2>
                              <p className="text-xs font-black text-primary uppercase tracking-widest mt-0.5">{entries.length} Events Tracked</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-3">
                            {/* Mini emotion summary pills */}
                            <div className="hidden sm:flex gap-1.5">
                              {(["Calm","Happy","Distressed","Overwhelmed"] as const).map(k => {
                                const cnt = entries.filter(e => e.state === k).length;
                                if (!cnt) return null;
                                const cfg = EMOTION_CONFIG[k];
                                return (
                                  <span key={k} className={`text-xs font-black px-2 py-0.5 rounded-full border-2 ${cfg.color}`}>
                                    {cfg.emoji} {cnt}
                                  </span>
                                );
                              })}
                            </div>
                            {isCollapsed
                              ? <ChevronDown className="w-5 h-5 text-muted-foreground shrink-0" />
                              : <ChevronUp className="w-5 h-5 text-muted-foreground shrink-0" />}
                          </div>
                        </button>

                        {/* Entries — collapsible */}
                        {!isCollapsed && (
                          <div className="px-6 pb-6 flex flex-col gap-3 border-t-2 border-foreground/10 pt-4">
                            {entries.map((e) => {
                              const cfg = EMOTION_CONFIG[e.state] ?? EMOTION_CONFIG.Unknown;
                              const time = new Date(e.logged_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" });
                              const fullDate = new Date(e.logged_at).toLocaleDateString([], { day: "numeric", month: "short", year: "numeric" });
                              return (
                                <div key={e.id}
                                  className={`flex items-center gap-4 p-4 rounded-2xl border-2 transition-all hover:-translate-y-0.5 ${e.is_crisis ? "bg-red-50 border-red-300" : `${cfg.color}`}`}>

                                  {/* Emoji */}
                                  <div className="text-3xl shrink-0 w-12 text-center">{cfg.emoji}</div>

                                  {/* State + time */}
                                  <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2 mb-1">
                                      <span className="font-black text-base">{e.state}</span>
                                      {e.is_crisis && (
                                        <span className="text-xs font-black bg-red-500 text-white px-2 py-0.5 rounded-full border-2 border-foreground">🚨 CRISIS</span>
                                      )}
                                    </div>
                                    <div className="flex flex-wrap gap-3 text-xs font-bold text-muted-foreground">
                                      <span>🕐 {time}</span>
                                      <span>📅 {fullDate}</span>
                                      <span>🎯 {Math.round(e.confidence * 100)}% confidence</span>
                                      <span className="capitalize">🧠 {e.dominant_emotion}</span>
                                    </div>
                                  </div>

                                  {/* Confidence bar */}
                                  <div className="hidden sm:flex flex-col items-end gap-1 shrink-0 w-24">
                                    <span className="text-xs font-black text-muted-foreground">{Math.round(e.confidence * 100)}%</span>
                                    <div className="w-full h-2 bg-muted rounded-full overflow-hidden border border-foreground/10">
                                      <div className={`h-full rounded-full ${cfg.bar}`} style={{ width: `${Math.round(e.confidence * 100)}%` }} />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>

              {/* RIGHT: Summary */}
              <div className="lg:col-span-4 flex flex-col gap-6">
                <div className="calm-card bg-card border-4 border-foreground shadow-pop-lg rounded-[2rem] p-6">
                  <h2 className="text-xl font-black text-primary mb-5 text-center">Sentiment Summary</h2>
                  <div className="grid grid-cols-2 gap-3 mb-5">
                    {[
                      { key: "Calm",        emoji: "😌", color: "bg-green-100 border-green-400 text-green-800" },
                      { key: "Happy",       emoji: "😊", color: "bg-yellow-100 border-yellow-400 text-yellow-800" },
                      { key: "Distressed",  emoji: "😰", color: "bg-orange-100 border-orange-400 text-orange-800" },
                      { key: "Overwhelmed", emoji: "🤯", color: "bg-red-100 border-red-400 text-red-800" },
                    ].map(({ key, emoji, color }) => (
                      <div key={key} className={`calm-card border-4 border-foreground shadow-pop p-3 text-center ${color}`}>
                        <div className="text-2xl mb-1">{emoji}</div>
                        <div className="font-black text-xl">{Math.round(((counts[key] || 0) / total) * 100)}%</div>
                        <div className="text-xs font-black uppercase tracking-widest">{key}</div>
                        <div className="text-xs font-bold mt-0.5">{counts[key] || 0} events</div>
                      </div>
                    ))}
                  </div>
                  <div className="bg-muted border-4 border-foreground rounded-2xl p-4">
                    <h4 className="font-black text-sm mb-2">Summary</h4>
                    <p className="text-sm font-bold text-muted-foreground leading-relaxed">
                      {history.length} total readings.{" "}
                      {crisisCount > 0 ? `⚠️ ${crisisCount} crisis event${crisisCount > 1 ? "s" : ""} detected.` : "✅ No crisis events."}
                    </p>
                  </div>
                </div>

                {crisisCount > 0 && (
                  <div className="calm-card bg-red-50 border-4 border-red-300 shadow-pop-lg rounded-[2rem] p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <AlertTriangle className="w-6 h-6 text-red-600" />
                      <h3 className="text-lg font-black text-red-800">Crisis Events</h3>
                    </div>
                    <p className="text-sm font-bold text-red-700">
                      {crisisCount} overwhelm event{crisisCount > 1 ? "s" : ""} detected. Consider reviewing with the doctor.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </>
        )}
      </div>
    </ParentShell>
  );
};

export default History;

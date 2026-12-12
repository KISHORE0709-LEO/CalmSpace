import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { AppShell } from "@/components/AppShell";
import { Star, Video, Calendar, Clock, Sparkles, ArrowRight, Loader2, CheckCircle2, Bell } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { fetchSessions, TherapySession } from "@/lib/therapyApi";

function formatDate(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString([], { weekday: "long", month: "long", day: "numeric" });
}
function formatTime(iso: string) {
  return new Date(iso).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}
function timeUntil(iso: string): string {
  const diff = new Date(iso).getTime() - Date.now();
  if (diff <= 0) return "Starting soon!";
  const days = Math.floor(diff / 86400000);
  const hrs = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  if (days > 0) return `In ${days} day${days > 1 ? "s" : ""} ${hrs}h`;
  if (hrs > 0) return `In ${hrs}h ${mins}m`;
  return `In ${mins} minute${mins !== 1 ? "s" : ""}`;
}

export default function ChildTherapy() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [sessions, setSessions] = useState<TherapySession[]>([]);
  const [loading, setLoading] = useState(true);
  const [, setTick] = useState(0);

  useEffect(() => {
    if (!user) return;
    const load = () => fetchSessions(user.uid).then(setSessions).finally(() => setLoading(false));
    load();
    const poll = setInterval(load, 10000);
    const ticker = setInterval(() => setTick(t => t + 1), 30000);
    return () => { clearInterval(poll); clearInterval(ticker); };
  }, [user]);

  const upcoming = sessions.filter(s => !["completed", "cancelled", "declined"].includes(s.status));
  const past = sessions.filter(s => s.status === "completed");

  const handleJoin = (session: TherapySession) => {
    navigate("/app/therapy/room", { state: { session } });
  };

  return (
    <AppShell>
      <div className="min-h-screen bg-gradient-to-b from-sky-100 to-yellow-50 pt-24 pb-16 px-4 font-sans">

        <div className="text-center mb-10 animate-fade-up">
          <span className="text-6xl">🎉</span>
          <h1 className="text-4xl font-black text-foreground mt-4 mb-2">Therapy Time!</h1>
          <p className="text-muted-foreground font-bold text-lg">Meet with your doctor online. It's fun and easy!</p>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <Loader2 className="w-10 h-10 text-primary animate-spin" />
          </div>
        ) : (
          <div className="max-w-lg mx-auto space-y-6 animate-fade-up">

            {/* ── Upcoming Sessions ── */}
            {upcoming.length === 0 ? (
              <div className="bg-white rounded-[3rem] border-4 border-foreground shadow-pop-xl p-10 text-center space-y-4">
                <span className="text-6xl">📅</span>
                <h2 className="text-2xl font-black">No sessions yet!</h2>
                <p className="text-muted-foreground font-bold">Your doctor will schedule the next session soon. Come back later!</p>
              </div>
            ) : (
              <>
                <h2 className="text-xl font-black flex items-center gap-2 px-1">
                  <Bell className="w-5 h-5 text-primary" /> Upcoming Sessions
                </h2>
                {upcoming.map(session => {
                  const isLive = session.status === "live";
                  const isAccepted = session.status === "accepted";
                  const canJoin = isLive || isAccepted;

                  return (
                    <div key={session.id} className={`bg-white rounded-[2.5rem] border-4 border-foreground shadow-pop-xl p-7 space-y-5 ${isLive ? "ring-4 ring-red-400" : ""}`}>

                      {isLive && (
                        <div className="flex items-center justify-center gap-2 bg-red-100 border-2 border-red-400 rounded-full py-2 px-6">
                          <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse" />
                          <span className="font-black text-red-600 text-sm uppercase tracking-wider">Your doctor is waiting!</span>
                        </div>
                      )}

                      {session.scheduled_time && !isLive && (
                        <div className="flex items-center justify-center gap-2 bg-primary/10 border-2 border-primary/30 rounded-full py-2 px-5">
                          <Clock className="w-4 h-4 text-primary" />
                          <span className="font-black text-primary text-sm">{timeUntil(session.scheduled_time)}</span>
                        </div>
                      )}

                      <div className="flex flex-col items-center gap-3">
                        <div className="w-20 h-20 rounded-full bg-primary/20 border-4 border-primary flex items-center justify-center text-3xl font-black text-primary shadow-pop">
                          {(session.doctor_name || "D").charAt(0)}
                        </div>
                        <h2 className="text-xl font-black">{session.doctor_name || "Your Doctor"}</h2>
                        <span className="text-muted-foreground font-bold text-sm">is ready for you! 😊</span>
                      </div>

                      <div className="bg-sky-50 rounded-2xl border-2 border-sky-200 p-4 space-y-2 text-sm font-bold">
                        <p className="flex items-center gap-2 text-foreground">
                          <Sparkles className="w-4 h-4 text-primary" />{session.title}
                        </p>
                        {session.scheduled_time && (
                          <>
                            <p className="flex items-center gap-2 text-muted-foreground">
                              <Calendar className="w-4 h-4 text-primary" />
                              {formatDate(session.scheduled_time)}
                            </p>
                            <p className="flex items-center gap-2 text-muted-foreground">
                              <Clock className="w-4 h-4 text-primary" />
                              {formatTime(session.scheduled_time)}
                            </p>
                          </>
                        )}
                        <p className="flex items-center gap-2 text-muted-foreground">
                          <Clock className="w-4 h-4 text-primary" />{session.duration_minutes} minutes
                        </p>
                      </div>

                      {canJoin ? (
                        <button
                          onClick={() => handleJoin(session)}
                          className={`w-full py-5 rounded-[2rem] border-4 border-foreground font-black text-xl flex items-center justify-center gap-3 transition-all hover:-translate-y-1 active:translate-y-1 shadow-pop ${
                            isLive ? "bg-red-500 text-white animate-pulse-soft" : "bg-primary text-primary-foreground hover:bg-primary/90"
                          }`}
                        >
                          <Video className="w-6 h-6" />
                          {isLive ? "Join Now! 🎉" : "Get Ready to Join"}
                          <ArrowRight className="w-6 h-6" />
                        </button>
                      ) : (
                        <div className="w-full py-4 rounded-[2rem] border-4 border-foreground/20 bg-muted text-muted-foreground font-black text-lg text-center">
                          ⏰ Waiting for confirmation…
                        </div>
                      )}
                    </div>
                  );
                })}
              </>
            )}

            {/* ── Stars ── */}
            <div className="flex items-center justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map(i => (
                <Star key={i} className="w-7 h-7 text-yellow-400 fill-yellow-400 animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
              ))}
            </div>
            <p className="text-center font-black text-muted-foreground">You're doing amazing! ⭐</p>

            {/* ── Past Sessions ── */}
            {past.length > 0 && (
              <div className="mt-4">
                <h2 className="text-xl font-black flex items-center gap-2 px-1 mb-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500" /> Past Sessions
                </h2>
                <div className="space-y-3">
                  {past.map(s => (
                    <div key={s.id} className="bg-white/90 rounded-2xl border-2 border-foreground/10 p-5 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-green-100 border-2 border-green-300 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-black text-sm truncate">{s.title}</p>
                        <p className="text-xs text-muted-foreground font-bold mt-0.5">
                          {s.doctor_name} · {s.scheduled_time ? formatDate(s.scheduled_time) : "Completed"}
                        </p>
                        {s.scheduled_time && (
                          <p className="text-xs text-muted-foreground font-bold">{formatTime(s.scheduled_time)} · {s.duration_minutes} min</p>
                        )}
                      </div>
                      <span className="text-xs font-black text-blue-600 bg-blue-50 border border-blue-200 px-3 py-1 rounded-full shrink-0">Done ✓</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

/**
 * Doctor — Therapy Room
 */
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { fetchStreamToken, updateSessionStatus, TherapySession } from "@/lib/therapyApi";
import CalmMeetProvider from "@/contexts/CalmMeetProvider";
import MeetingRoom from "@/components/MeetingRoom";
import { Loader2 } from "lucide-react";

export default function DoctorTherapyRoom() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile } = useAuth();
  const [streamToken, setStreamToken] = useState<string | null>(null);
  const [tokenLoading, setTokenLoading] = useState(true);

  const session: TherapySession | null = location.state?.session || null;

  useEffect(() => {
    if (!session) { navigate("/doctor/therapy/setup"); return; }
    if (!user) { setTokenLoading(false); return; }
    fetchStreamToken(user.uid)
      .then((data) => setStreamToken(data.token))
      .catch(() => {})
      .finally(() => setTokenLoading(false));
  }, [user, session]);

  const handleEndSession = async () => {
    if (user && session) {
      await updateSessionStatus(session.id, user.uid, "completed").catch(console.error);
    }
    navigate("/doctor/therapy/report", { state: { session } });
  };

  if (!session) return null;

  if (tokenLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-white/60 font-bold">Preparing your session…</p>
        </div>
      </div>
    );
  }

  const userId = profile ? String(profile.id) : (user?.uid || "doctor_demo");
  const userName = profile?.name || user?.displayName || "Doctor";

  return (
    <CalmMeetProvider
      session={session}
      userId={userId}
      userName={userName}
      userRole="doctor"
      userToken={streamToken}
    >
      <MeetingRoom
        session={session}
        role="doctor"
        onLeave={() => navigate("/doctor/therapy/setup")}
        onEndSession={handleEndSession}
      />
    </CalmMeetProvider>
  );
}

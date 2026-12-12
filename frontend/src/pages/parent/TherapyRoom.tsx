/**
 * Parent — Therapy Room
 * Joins the virtual therapy session as an observer/parent participant.
 */
import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { fetchStreamToken, TherapySession } from "@/lib/therapyApi";
import CalmMeetProvider from "@/contexts/CalmMeetProvider";
import MeetingRoom from "@/components/MeetingRoom";
import { Loader2 } from "lucide-react";

export default function ParentTherapyRoom() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, profile } = useAuth();
  const [streamToken, setStreamToken] = useState<string | null>(null);
  const [tokenLoading, setTokenLoading] = useState(true);

  const session: TherapySession | null = location.state?.session || null;

  useEffect(() => {
    if (!session) {
      navigate("/parent/therapy");
      return;
    }
    if (!user) { setTokenLoading(false); return; }
    fetchStreamToken(user.uid)
      .then((data) => setStreamToken(data.token))
      .catch(() => {})
      .finally(() => setTokenLoading(false));
  }, [user, session]);

  if (!session) return null;

  if (tokenLoading) {
    return (
      <div className="h-screen flex items-center justify-center bg-slate-900">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-primary animate-spin mx-auto mb-4" />
          <p className="text-white/60 font-bold">Joining session…</p>
        </div>
      </div>
    );
  }

  const userId = profile ? String(profile.id) : (user?.uid || "parent_demo");
  const userName = profile?.name || user?.displayName || "Parent";

  return (
    <CalmMeetProvider
      session={session}
      userId={userId}
      userName={userName}
      userRole="parent"
      userToken={streamToken}
    >
      <MeetingRoom
        session={session}
        role="parent"
        onLeave={() => navigate("/parent/therapy/summary", { state: { session } })}
      />
    </CalmMeetProvider>
  );
}

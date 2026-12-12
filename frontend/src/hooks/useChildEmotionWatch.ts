import { useState, useEffect, useRef, useCallback } from "react";
import { useAuth } from "@/contexts/AuthContext";
import { API_BASE_URL } from "@/lib/api";

export interface LiveEmotionPacket {
  type: "live" | "latest";
  child_id: number;
  state: string;
  dominant_emotion: string;
  confidence: number;
  probs: { Calm: number; Happy: number; Distressed: number; Overwhelmed: number };
  is_crisis: boolean;
  logged_at: string;
}

export type WatchStatus = "connecting" | "connected" | "disconnected" | "error";

export function useChildEmotionWatch(childId: number | null) {
  const { user } = useAuth();
  const [packet, setPacket] = useState<LiveEmotionPacket | null>(null);
  const [status, setStatus] = useState<WatchStatus>("disconnected");
  const [reconnectTick, setReconnectTick] = useState(0);
  const wsRef = useRef<WebSocket | null>(null);
  const mountedRef = useRef(true);
  const lastLoggedAt = useRef<string | null>(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  // ── HTTP polling fallback — always runs every 3s ──────────────────────────
  const poll = useCallback(async () => {
    if (!childId || !user || !API_BASE_URL) return;
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/emotion/latest/${childId}?firebase_uid=${encodeURIComponent(user.uid)}`
      );
      if (!res.ok) return;
      const data = await res.json();
      if (!data.state || data.state === "Unknown") return;
      // Only update if newer than what we have
      if (data.logged_at && data.logged_at !== lastLoggedAt.current) {
        lastLoggedAt.current = data.logged_at;
        if (mountedRef.current) {
          setPacket({
            type: "latest",
            child_id: childId,
            state: data.state,
            dominant_emotion: data.dominant_emotion || data.state,
            confidence: data.confidence || 0,
            probs: data.probs || { Calm: 0, Happy: 0, Distressed: 0, Overwhelmed: 0 },
            is_crisis: data.is_crisis || false,
            logged_at: data.logged_at,
          });
        }
      }
    } catch {}
  }, [childId, user]);

  useEffect(() => {
    if (!childId || !user) return;
    poll(); // immediate first fetch
    const interval = setInterval(poll, 3000);
    return () => clearInterval(interval);
  }, [childId, user, poll]);

  // ── WebSocket for real-time push (upgrades "latest" → "live") ────────────
  useEffect(() => {
    if (!childId || !user) return;
    const isLocal =
      typeof window !== "undefined" &&
      (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1");
    if (!isLocal) return;

    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const url = `${proto}//${window.location.hostname}:8000/ws/emotion-watch/${childId}?firebase_uid=${encodeURIComponent(user.uid)}`;

    setStatus("connecting");
    const ws = new WebSocket(url);
    wsRef.current = ws;
    let pingInterval: ReturnType<typeof setInterval> | null = null;

    ws.onopen = () => {
      if (!mountedRef.current) return;
      setStatus("connected");
      pingInterval = setInterval(() => {
        if (ws.readyState === WebSocket.OPEN) ws.send("ping");
      }, 20000);
    };

    ws.onmessage = (e) => {
      if (e.data === "pong") return;
      try {
        const data: LiveEmotionPacket = JSON.parse(e.data);
        if (data.state && mountedRef.current) {
          lastLoggedAt.current = data.logged_at;
          setPacket(data);
        }
      } catch {}
    };

    ws.onerror = () => { if (mountedRef.current) setStatus("error"); };

    ws.onclose = () => {
      if (pingInterval) clearInterval(pingInterval);
      if (!mountedRef.current) return;
      setStatus("disconnected");
      setTimeout(() => {
        if (mountedRef.current) setReconnectTick(t => t + 1);
      }, 3000);
    };

    return () => {
      if (pingInterval) clearInterval(pingInterval);
      ws.close();
      wsRef.current = null;
    };
  }, [childId, user, reconnectTick]);

  // isLive = WS connected AND packet came via WS push (type=live) within last 10s
  const isLive = status === "connected" && packet?.type === "live";

  return { packet, status: isLive ? "connected" as WatchStatus : status };
}

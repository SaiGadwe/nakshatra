// NAKSHATRA-KAVACH — All Custom Hooks

import { useEffect, useRef, useState, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { useStormStore } from "../store/useStormStore";
import {
  MOCK_SOLAR_WIND, MOCK_KP_FORECAST, MOCK_SATELLITES,
  MOCK_GRID_CORRIDORS, MOCK_ADVISORY,
} from "../mock/mockData";

const USE_MOCK = import.meta.env.VITE_USE_MOCK_DATA !== "false";
const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:5000";

// ── useSolarData ──────────────────────────────────────────────────────────────
export function useSolarData() {
  const { setSolarWind, tickMockData } = useStormStore();

  // Mock: tick every 3s to simulate live updates
  useEffect(() => {
    if (!USE_MOCK) return;
    const t = setInterval(tickMockData, 3000);
    return () => clearInterval(t);
  }, [tickMockData]);

  return useQuery({
    queryKey: ["solar-wind"],
    queryFn: async () => {
      if (USE_MOCK) return MOCK_SOLAR_WIND;
      const { data } = await axios.get(`${API_BASE}/api/solar-wind`);
      setSolarWind(data);
      return data;
    },
    refetchInterval: 60_000,
    staleTime:       30_000,
  });
}

// ── useKpForecast ─────────────────────────────────────────────────────────────
export function useKpForecast() {
  return useQuery({
    queryKey: ["kp-forecast"],
    queryFn: async () => {
      if (USE_MOCK) return MOCK_KP_FORECAST;
      const { data } = await axios.get(`${API_BASE}/api/kp-forecast`);
      return data;
    },
    refetchInterval: 60_000,
  });
}

// ── useSatelliteRisk ──────────────────────────────────────────────────────────
export function useSatelliteRisk() {
  const { setSatellites } = useStormStore();
  return useQuery({
    queryKey: ["satellite-risk"],
    queryFn: async () => {
      if (USE_MOCK) return MOCK_SATELLITES;
      const { data } = await axios.get(`${API_BASE}/api/satellite-risk`);
      setSatellites(data);
      return data;
    },
    refetchInterval: 60_000,
  });
}

// ── useGridRisk ───────────────────────────────────────────────────────────────
export function useGridRisk() {
  return useQuery({
    queryKey: ["grid-risk"],
    queryFn: async () => {
      if (USE_MOCK) return MOCK_GRID_CORRIDORS;
      const { data } = await axios.get(`${API_BASE}/api/grid-risk`);
      return data;
    },
    refetchInterval: 60_000,
  });
}

// ── useAdvisory ───────────────────────────────────────────────────────────────
export function useAdvisory() {
  return useQuery({
    queryKey: ["advisory"],
    queryFn: async () => {
      if (USE_MOCK) return MOCK_ADVISORY;
      const { data } = await axios.get(`${API_BASE}/api/advisory`);
      return data;
    },
    refetchInterval: 300_000, // every 5 min
  });
}

// ── useSocket ─────────────────────────────────────────────────────────────────
export function useSocket() {
  const { setSolarWind, setSatellites, setAdvisory } = useStormStore();
  const socketRef = useRef(null);

  useEffect(() => {
    if (USE_MOCK) return;
    // Dynamic import to avoid errors when socket.io not needed
    import("socket.io-client").then(({ io }) => {
      socketRef.current = io(API_BASE);
      socketRef.current.on("solar_wind_update", setSolarWind);
      socketRef.current.on("satellite_update",  setSatellites);
      socketRef.current.on("advisory_update",   setAdvisory);
    });
    return () => socketRef.current?.disconnect();
  }, [setSolarWind, setSatellites, setAdvisory]);

  return socketRef.current;
}

// ── useTypewriter ─────────────────────────────────────────────────────────────
export function useTypewriter(text, speed = 18, enabled = true) {
  const [displayed, setDisplayed]   = useState("");
  const [isDone, setIsDone]         = useState(false);
  const intervalRef                 = useRef(null);
  const indexRef                    = useRef(0);
  const currentTextRef              = useRef(text);

  const start = useCallback((newText) => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    currentTextRef.current = newText;
    indexRef.current = 0;
    setDisplayed("");
    setIsDone(false);

    intervalRef.current = setInterval(() => {
      indexRef.current++;
      const slice = currentTextRef.current.slice(0, indexRef.current);
      setDisplayed(slice);
      if (indexRef.current >= currentTextRef.current.length) {
        clearInterval(intervalRef.current);
        setIsDone(true);
      }
    }, speed);
  }, [speed]);

  useEffect(() => {
    if (!enabled || !text) return;
    // Finish current word before switching
    const delay = isDone ? 0 : 200;
    const t = setTimeout(() => start(text), delay);
    return () => clearTimeout(t);
  }, [text, enabled, start, isDone]);

  useEffect(() => () => clearInterval(intervalRef.current), []);

  return { displayed, isDone };
}

// ── useAnimatedNumber ─────────────────────────────────────────────────────────
export function useAnimatedNumber(target, duration = 800) {
  const [value, setValue] = useState(target);
  const prevRef           = useRef(target);
  const rafRef            = useRef(null);

  useEffect(() => {
    const start     = prevRef.current;
    const end       = target;
    const startTime = performance.now();

    const animate = (now) => {
      const elapsed  = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const eased    = 1 - Math.pow(1 - progress, 3); // ease-out cubic
      setValue(parseFloat((start + (end - start) * eased).toFixed(1)));
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
      else prevRef.current = end;
    };

    rafRef.current = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, duration]);

  return value;
}

// ── useCountdown (seconds remaining) ─────────────────────────────────────────
export function useCountdown(totalSeconds) {
  const [remaining, setRemaining] = useState(totalSeconds);

  useEffect(() => {
    setRemaining(totalSeconds);
    const t = setInterval(() => {
      setRemaining(r => Math.max(0, r - 1));
    }, 1000);
    return () => clearInterval(t);
  }, [totalSeconds]);

  return remaining;
}

// ── useNowIST ─────────────────────────────────────────────────────────────────
export function useNowIST() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      const ist = new Date(now.getTime() + 5.5 * 60 * 60 * 1000);
      setTime(ist.toISOString().slice(11, 19) + " IST");
    };
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  return time;
}

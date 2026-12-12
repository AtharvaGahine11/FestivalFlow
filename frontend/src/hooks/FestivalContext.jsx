import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const FestivalContext = createContext(null);

export function FestivalProvider({ children }) {
  const { user, token } = useAuth();
  const [festivals, setFestivals] = useState([]);
  const [festival, setFestival] = useState(null);
  const [volunteers, setVolunteers] = useState([]);
  const [activities, setActivities] = useState([]);
  const [compatibility, setCompatibility] = useState([]);
  const [config, setConfig] = useState(null);
  const [latestResult, setLatestResult] = useState(null);
  const [runHistory, setRunHistory] = useState([]);
  const [loading, setLoading] = useState(false);
  const [solving, setSolving] = useState(false);
  const [backendOnline, setBackendOnline] = useState(true);
  const [error, setError] = useState(null);

  const refreshAll = useCallback(async () => {
    if (!token || !user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const isLeaderOrAdmin = user.role === 'ROLE_ADMIN' || user.role === 'ROLE_TEAM_LEADER';
      const [festList, fest, acts] = await Promise.all([
        api.getFestivals(),
        api.getActiveFestival(),
        api.getActivities(),
      ]);
      setFestivals(festList);
      setFestival(fest);
      setActivities(acts);
      setBackendOnline(true);

      if (isLeaderOrAdmin) {
        const [vols, comp, cfg, hist] = await Promise.all([
          api.getVolunteers(),
          api.getCompatibility(),
          api.getConfig(),
          api.getRunHistory(),
        ]);
        setVolunteers(vols);
        setCompatibility(comp);
        setConfig(cfg);
        setRunHistory(hist);
      } else {
        const meVol = await api.getMyVolunteerProfile();
        setVolunteers([meVol]);
      }

      try {
        const res = await api.getLatestResult();
        setLatestResult(res);
      } catch {
        setLatestResult(null);
      }
    } catch (err) {
      setBackendOnline(false);
      setError(err.message || 'Unable to connect to FestivalFlow backend.');
    } finally {
      setLoading(false);
    }
  }, [token, user]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const runAllocation = useCallback(async () => {
    setSolving(true);
    setError(null);
    try {
      const res = await api.solveAllocation();
      setLatestResult(res);
      const hist = await api.getRunHistory();
      setRunHistory(hist);
      return res;
    } finally {
      setSolving(false);
    }
  }, []);

  const resetDemoData = useCallback(async () => {
    await api.resetDemo();
    await refreshAll();
  }, [refreshAll]);

  const createEvent = useCallback(async (payload) => {
    const created = await api.createFestival(payload);
    setLatestResult(null);
    await refreshAll();
    return created;
  }, [refreshAll]);

  const switchEvent = useCallback(async (id) => {
    const activated = await api.activateFestival(id);
    setLatestResult(null);
    await refreshAll();
    return activated;
  }, [refreshAll]);

  return (
    <FestivalContext.Provider
      value={{
        festivals,
        festival,
        volunteers,
        activities,
        compatibility,
        config,
        latestResult,
        runHistory,
        loading,
        solving,
        backendOnline,
        error,
        refreshAll,
        runAllocation,
        resetDemoData,
        createEvent,
        switchEvent,
        setConfig,
        setLatestResult,
      }}
    >
      {children}
    </FestivalContext.Provider>
  );
}

export function useFestival() {
  return useContext(FestivalContext);
}

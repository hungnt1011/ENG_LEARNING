// Quản lý hồ sơ học sinh (nhiều người học trên cùng một thiết bị hoặc cùng một tài khoản Supabase)
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { activeAdapter, cleanName, deviceStorageOk, getActiveProfileId, setActiveProfileId } from './storage.js';

export const AVATARS = ['🦊', '🐼', '🐯', '🐨', '🐸', '🐵', '🦁', '🐰', '🐻', '🐧', '🦄', '🐙', '🐳', '🦖', '🐝', '🌟'];
export const MAX_PROFILES = 20;

const ProfileContext = createContext(null);

export function ProfileProvider({ children }) {
  const adapter = activeAdapter;
  // status: 'loading' | 'auth' (cần đăng nhập) | 'error' | 'ready'
  const [state, setState] = useState({ status: 'loading', profiles: [], activeId: null, error: '' });
  const [storageOk] = useState(() => (adapter.requiresAuth ? true : deviceStorageOk()));

  // Lỗi phiên đăng nhập → về màn hình đăng nhập; lỗi khác → báo lỗi và cho thử lại
  const handleError = useCallback((e) => {
    if (e?.name === 'AuthError') setState((s) => ({ ...s, status: 'auth', activeId: null, error: e.message }));
    else setState((s) => ({ ...s, status: 'error', error: e?.message || 'Có lỗi xảy ra.' }));
  }, []);

  const reload = useCallback(async () => {
    if (adapter.requiresAuth && !adapter.getSession()) {
      setState((s) => ({ ...s, status: 'auth' }));
      return;
    }
    setState((s) => ({ ...s, status: 'loading', error: '' }));
    try {
      const profiles = await adapter.listProfiles();
      const saved = getActiveProfileId();
      const activeId = profiles.some((p) => p.id === saved) ? saved : null;
      setState({ status: 'ready', profiles, activeId, error: '' });
    } catch (e) {
      handleError(e);
    }
  }, [adapter, handleError]);

  useEffect(() => {
    reload();
  }, [reload]);

  const selectProfile = useCallback((id) => {
    setActiveProfileId(id);
    setState((s) => ({ ...s, activeId: id }));
    if (window.location.hash && window.location.hash !== '#home') window.location.hash = '#home';
    window.scrollTo({ top: 0 });
  }, []);

  // Rời hồ sơ hiện tại → về màn hình chọn người học
  const leaveProfile = useCallback(() => {
    setActiveProfileId(null);
    setState((s) => ({ ...s, activeId: null }));
    window.scrollTo({ top: 0 });
  }, []);

  const createProfile = useCallback(
    async ({ name, avatar }) => {
      const n = cleanName(name);
      if (!n) throw new Error('Hãy nhập tên hoặc biệt danh.');
      if (state.profiles.length >= MAX_PROFILES) throw new Error(`Tối đa ${MAX_PROFILES} hồ sơ.`);
      const profile = await adapter.createProfile({ name: n, avatar });
      setState((s) => ({ ...s, profiles: [...s.profiles, profile] }));
      return profile;
    },
    [adapter, state.profiles.length]
  );

  const updateProfile = useCallback(
    async (id, { name, avatar }) => {
      const n = cleanName(name);
      if (!n) throw new Error('Hãy nhập tên hoặc biệt danh.');
      const profile = await adapter.updateProfile(id, { name: n, avatar });
      setState((s) => ({ ...s, profiles: s.profiles.map((p) => (p.id === id ? profile : p)) }));
      return profile;
    },
    [adapter]
  );

  const deleteProfile = useCallback(
    async (id) => {
      await adapter.deleteProfile(id);
      if (getActiveProfileId() === id) setActiveProfileId(null);
      setState((s) => ({
        ...s,
        profiles: s.profiles.filter((p) => p.id !== id),
        activeId: s.activeId === id ? null : s.activeId,
      }));
    },
    [adapter]
  );

  const signIn = useCallback(
    async (email, password) => {
      await adapter.signIn(email, password);
      await reload();
    },
    [adapter, reload]
  );

  const signUp = useCallback(
    async (email, password) => {
      const loggedIn = await adapter.signUp(email, password);
      if (loggedIn) await reload();
      return loggedIn;
    },
    [adapter, reload]
  );

  const signOut = useCallback(async () => {
    setActiveProfileId(null);
    await adapter.signOut();
    setState({ status: 'auth', profiles: [], activeId: null, error: '' });
  }, [adapter]);

  const value = useMemo(
    () => ({
      ...state,
      activeProfile: state.profiles.find((p) => p.id === state.activeId) || null,
      storageOk,
      mode: adapter.name, // 'local' | 'supabase'
      account: adapter.requiresAuth ? adapter.getSession()?.email || '' : null,
      reload,
      handleError,
      selectProfile,
      leaveProfile,
      createProfile,
      updateProfile,
      deleteProfile,
      signIn,
      signUp,
      signOut,
    }),
    [state, storageOk, adapter, reload, handleError, selectProfile, leaveProfile, createProfile, updateProfile, deleteProfile, signIn, signUp, signOut]
  );

  return <ProfileContext.Provider value={value}>{children}</ProfileContext.Provider>;
}

export function useProfiles() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error('useProfiles phải nằm trong ProfileProvider');
  return ctx;
}

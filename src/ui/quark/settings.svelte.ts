import {
  getStoredWorkerMode,
  setStoredWorkerMode,
  getStoredRecordHistory,
  setStoredRecordHistory,
  type WorkerMode,
} from './storage';
import { isWorkerAvailable, registerEchoWorker, setEchoEnabled, onWorkerMessage } from './sw-client';

class SettingsState {
  // 'checking' while the probe is in flight, then a real boolean.
  workerAvailable = $state<'checking' | boolean>('checking');
  mode = $state<WorkerMode>(getStoredWorkerMode());
  recordHistory = $state<boolean>(getStoredRecordHistory());

  constructor() {
    this.init();
    // The worker asks this whenever it wakes up not already knowing the
    // current mode (e.g. it was idle-killed mid-session and just got a
    // fresh request). It's always safe to answer immediately - `mode` is
    // this class's own state, already known synchronously.
    onWorkerMessage((data) => {
      if (data.type === 'sw-query-mode') {
        setEchoEnabled(this.mode === 'echo');
      }
    });
  }

  private async init() {
    const available = await isWorkerAvailable();
    this.workerAvailable = available;

    // A mode was persisted from a previous session (e.g. "echo") - if the
    // worker is available, bring it back up in that state. If it's no
    // longer available (deployment changed, browser changed), fall back
    // to "off" rather than pretending a mode is active that can't work.
    if (!available) {
      if (this.mode !== 'off') {
        this.mode = 'off';
        setStoredWorkerMode('off');
      }
      return;
    }

    if (this.mode !== 'off') {
      await this.ensureControlledOrReload();
      setEchoEnabled(this.mode === 'echo');
    }
  }

  // Registers the worker and, if this is the first time it's become
  // active for this page (no prior controller at all), reloads once
  // unconditionally rather than trusting navigator.serviceWorker.controller
  // as proof that interception is actually wired up. Observed behavior:
  // it's possible for `controller` to report a real ServiceWorker object
  // while the browser still hasn't actually routed this page's fetches
  // through it - the property isn't reliable proof on its own. A fresh
  // navigation after the worker is already active is the only thing
  // that's unconditionally guaranteed, in any engine, because
  // interception has to be resolved before that navigation can even
  // begin.
  private async ensureControlledOrReload() {
    const hadControllerBefore = !!navigator.serviceWorker.controller;
    await registerEchoWorker();
    if (!hadControllerBefore) {
      window.location.reload();
    }
  }

  async setMode(mode: WorkerMode) {
    if (mode === this.mode) return;

    if (mode !== 'off' && this.workerAvailable !== true) {
      // Shouldn't be reachable from the UI (options are disabled when
      // unavailable), but guard against it being called some other way.
      return;
    }

    if (mode !== 'off') {
      await this.ensureControlledOrReload();
    }

    // Only "echo" is actually implemented in the worker right now - the
    // two mock modes are selectable (the settings shape is real) but the
    // engine behind them doesn't exist yet, so don't claim they're active.
    setEchoEnabled(mode === 'echo');

    this.mode = mode;
    setStoredWorkerMode(mode);
  }

  setRecordHistory(value: boolean) {
    this.recordHistory = value;
    setStoredRecordHistory(value);
  }
}

export const settingsState = new SettingsState();

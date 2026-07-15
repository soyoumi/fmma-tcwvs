export type Listener = (...args: any[]) => void;

class EventEmitter {
  private _map: Record<string, Listener[]> = {};
  
  on(e: string, fn: Listener) {
    (this._map[e] ??= []).push(fn);
  }
  
  off(e: string, fn: Listener) {
    this._map[e] = (this._map[e] ?? []).filter(l => l !== fn);
  }
  
  emit(e: string, ...args: any[]) {
    (this._map[e] ?? []).forEach(fn => fn(...args));
  }
  
  removeAllListeners(e?: string) {
    if (e) delete this._map[e];
    else this._map = {};
  }
}

export const EventBus = new EventEmitter();

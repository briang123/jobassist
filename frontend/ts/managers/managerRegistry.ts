// Manager registry for the app

import type { Manager } from '@app-types/managers';

export class ManagerRegistry {
  private managers: Record<string, Manager> = {};
  private app: Record<string, unknown>;

  constructor(app: Record<string, unknown>) {
    this.app = app;
  }

  registerManager(name: string, manager: Manager): void {
    this.managers[name] = manager;
  }

  getManager(name: string): Manager | undefined {
    return this.managers[name];
  }

  getAllManagers(): Record<string, Manager> {
    return { ...this.managers };
  }

  // Proxy handler for dynamic property access
  createProxyHandler(): ProxyHandler<ManagerRegistry> {
    return {
      get: (target: ManagerRegistry, prop: string | symbol) => {
        if (typeof prop === 'string' && this.managers[prop]) {
          return this.managers[prop];
        }
        return (target as any)[prop];
      },
      set: (target: ManagerRegistry, prop: string | symbol, value: Manager) => {
        if (typeof prop === 'string') {
          this.managers[prop] = value;
          return true;
        }
        (target as any)[prop] = value;
        return true;
      },
    };
  }
}

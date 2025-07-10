// Manager registry for the app

import type { Manager } from '@app-types/managers';

export class ManagerRegistry {
  private app: any;
  private managers: Map<string, Manager>;

  constructor(app: any) {
    this.app = app;
    this.managers = new Map();
    return new Proxy(this, this.createProxyHandler()) as ManagerRegistry;
  }

  registerManager(name: string, manager: Manager): void {
    this.managers.set(name, manager);
  }

  getManager(name: string): Manager | undefined {
    return this.managers.get(name);
  }

  getAllManagers(): Record<string, Manager> {
    return Object.fromEntries(this.managers);
  }

  private createProxyHandler(): ProxyHandler<ManagerRegistry> {
    return {
      get: (target: ManagerRegistry, prop: string | symbol) => {
        // If the property exists on the target itself, return it
        if (prop in target) {
          return (target as any)[prop];
        }

        // If the property exists in the managers map, return the manager
        if (typeof prop === 'string' && target.managers.has(prop)) {
          return target.managers.get(prop);
        }

        // If the property is a manager name with 'Manager' suffix, try to get it
        if (typeof prop === 'string') {
          const managerName = prop.replace(/Manager$/, '');
          if (target.managers.has(managerName)) {
            return target.managers.get(managerName);
          }
        }

        // Return undefined for non-existent properties
        return undefined;
      },

      set: (target: ManagerRegistry, prop: string | symbol, value: any) => {
        // If setting a manager property, register it
        if (typeof prop === 'string' && (prop.endsWith('Manager') || target.managers.has(prop))) {
          target.managers.set(prop, value);
          return true;
        }

        // Otherwise, set the property on the target
        (target as any)[prop] = value;
        return true;
      },

      has: (target: ManagerRegistry, prop: string | symbol) => {
        return prop in target || (typeof prop === 'string' && target.managers.has(prop));
      },
    };
  }
}

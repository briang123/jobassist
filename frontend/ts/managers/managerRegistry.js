export class ManagerRegistry {
  constructor(app) {
    this.app = app;
    this.managers = new Map();
    return new Proxy(this, this.createProxyHandler());
  }

  registerManager(name, manager) {
    this.managers.set(name, manager);
  }

  getManager(name) {
    return this.managers.get(name);
  }

  getAllManagers() {
    return Object.fromEntries(this.managers);
  }

  createProxyHandler() {
    return {
      get: (target, prop) => {
        // If the property exists on the target itself, return it
        if (prop in target) {
          return target[prop];
        }

        // If the property exists in the managers map, return the manager
        if (target.managers.has(prop)) {
          return target.managers.get(prop);
        }

        // If the property is a manager name with 'Manager' suffix, try to get it
        const managerName = prop.replace(/Manager$/, '');
        if (target.managers.has(managerName)) {
          return target.managers.get(managerName);
        }

        // Return undefined for non-existent properties
        return undefined;
      },

      set: (target, prop, value) => {
        // If setting a manager property, register it
        if (prop.endsWith('Manager') || target.managers.has(prop)) {
          target.managers.set(prop, value);
          return true;
        }

        // Otherwise, set the property on the target
        target[prop] = value;
        return true;
      },

      has: (target, prop) => {
        return prop in target || target.managers.has(prop);
      },
    };
  }
}

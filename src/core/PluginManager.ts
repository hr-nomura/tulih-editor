import type { Plugin, PluginContext, Features, PluginManagerInstance } from '../types';

/**
 * Registry and lifecycle manager for plugins. Resolves toolbar order,
 * dependency order, and one-time CSS injection.
 */
export default class PluginManager implements PluginManagerInstance {
  private _plugins: Plugin[] = [];
  private _map: Record<string, Plugin> = {};
  private _injectedCSS = new Set<string>();
  private _cssInjected = false;

  register(name: string, plugin: Plugin): this {
    if (this._map[name]) {
      throw new Error('Plugin "' + name + '" is already registered');
    }
    plugin.name = name;
    plugin.deps = plugin.deps || [];
    plugin.order = plugin.order || 100;
    this._plugins.push(plugin);
    this._map[name] = plugin;
    return this;
  }

  unregister(name: string): void {
    const plugin = this._map[name];
    if (!plugin) return;
    if (plugin.destroy) plugin.destroy(undefined as unknown as PluginContext);
    const idx = this._plugins.indexOf(plugin);
    if (idx !== -1) this._plugins.splice(idx, 1);
    delete this._map[name];
  }

  get(name: string): Plugin | null {
    return this._map[name] || null;
  }

  has(name: string): boolean {
    return !!this._map[name];
  }

  getNames(): string[] {
    return Object.keys(this._map);
  }

  private _resolveOrder(): Plugin[] {
    const sorted: Plugin[] = [];
    const visited: Record<string, boolean> = {};
    const visiting: Record<string, boolean> = {};
    const map = this._map;

    function visit(name: string): void {
      if (visited[name]) return;
      if (visiting[name]) throw new Error('Circular dependency: ' + name);
      visiting[name] = true;
      const p = map[name];
      if (p && p.deps) {
        p.deps.forEach((dep) => {
          if (!map[dep]) throw new Error('Plugin "' + name + '" depends on "' + dep + '" but not registered');
          visit(dep);
        });
      }
      visiting[name] = false;
      visited[name] = true;
      sorted.push(map[name]);
    }

    const ordered = this._plugins.slice().sort((a, b) => (a.order || 0) - (b.order || 0));
    ordered.forEach((p) => visit(p.name));

    return sorted;
  }

  initAll(ctx: PluginContext): void {
    this._resolveOrder().forEach((plugin) => {
      if (plugin.init) plugin.init(ctx);
    });
  }

  destroyAll(ctx: PluginContext): void {
    const reversed = this._plugins.slice().reverse();
    reversed.forEach((plugin) => {
      if (plugin.destroy) plugin.destroy(ctx);
    });
  }

  getToolbarHTML(features: Features, toolbar?: string[][]): string {
    if (toolbar && Array.isArray(toolbar)) {
      const parts: string[] = [];
      toolbar.forEach((group, i) => {
        if (i > 0) parts.push('<div class="te-divider"></div>');
        group.forEach((name) => {
          const p = this._map[name];
          if (!p || features[name] === false) return;
          const html = typeof p.toolbarHTML === 'function' ? p.toolbarHTML(features) : p.toolbarHTML;
          if (html) parts.push(html);
        });
      });
      return parts.join('\n');
    }

    const plugins = this._resolveOrder().filter((p) => features[p.name] !== false && p.toolbarHTML);
    const parts: string[] = [];
    let lastGroup = -1;
    plugins.forEach((p) => {
      const html = typeof p.toolbarHTML === 'function' ? p.toolbarHTML(features) : p.toolbarHTML;
      if (!html) return;
      const group = Math.floor((p.order || 0) / 10);
      if (lastGroup !== -1 && group !== lastGroup) {
        parts.push('<div class="te-divider"></div>');
      }
      parts.push(html);
      lastGroup = group;
    });
    return parts.join('\n');
  }

  getModalHTML(features: Features): string {
    const plugins = this._resolveOrder().filter((p) => features[p.name] !== false && p.modalHTML);
    return plugins
      .map((p) => (typeof p.modalHTML === 'function' ? p.modalHTML(features) : p.modalHTML))
      .filter(Boolean)
      .join('\n');
  }

  injectAllCSS(): void {
    if (this._cssInjected) return;
    this._cssInjected = true;
    this._resolveOrder().forEach((p) => {
      if (!p.css || this._injectedCSS.has(p.name)) return;
      this._injectedCSS.add(p.name);
      const cssText = typeof p.css === 'function' ? p.css({}) : p.css;
      if (!cssText) return;
      const style = document.createElement('style');
      style.setAttribute('data-te-css', p.name);
      style.textContent = cssText;
      document.head.appendChild(style);
    });
  }
}

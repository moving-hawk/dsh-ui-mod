/**
 * A minimal stand-in for the DSH client runtime, just large enough to run this
 * plugin's `apply()` and render its components.
 *
 * It exists so the plugin can be tested without a browser or a Host: the four
 * services the plugin actually touches (slots, locale, theme, configForms) are
 * faked at their real interface, and everything else is left out on purpose —
 * if the plugin ever reaches for something outside that set, the test fails
 * instead of silently passing.
 */
import fs from "node:fs";
import path from "node:path";

const BUNDLE = new URL("..", import.meta.url).pathname;

/** Load the built `client.js` against a fake `window` and return its module. */
export function loadClient() {
  let registered = null;
  const previous = globalThis.window;
  globalThis.window = {
    __ModuleLoader__: {
      load: (mod) => {
        registered = mod;
      },
    },
  };
  try {
    new Function("window", fs.readFileSync(path.join(BUNDLE, "client.js"), "utf8"))(globalThis.window);
  } finally {
    if (previous !== undefined) globalThis.window = previous;
  }
  if (registered === null) throw new Error("client.js did not call window.__ModuleLoader__.load()");
  return registered;
}

/** Materialize the module with the two seeds the bundle requires. */
export function materialize(registered, reactExtras = {}) {
  return registered.factory((id) => {
    if (id === "react") {
      return {
        createElement: (type, props, ...children) => ({ type, props, children }),
        ...reactExtras,
      };
    }
    if (id === "@deepseek-ai/dsh-client-store") return { defineStore: (spec) => spec };
    throw new Error(`client.js required "${id}", which is not a seed this plugin may use`);
  });
}

/**
 * Minimal stateful hook runtime for testing interactive components from the
 * built bundle without installing React.
 */
export function createHookRuntime() {
  let active = null;

  const reactHooks = {
    useState(initial) {
      if (active === null) {
        const value = typeof initial === "function" ? initial() : initial;
        return [value, () => {}];
      }
      const instance = active;
      const index = instance.cursor;
      instance.cursor += 1;
      if (!(index in instance.states)) {
        instance.states[index] = typeof initial === "function" ? initial() : initial;
      }
      const setState = (next) => {
        const prev = instance.states[index];
        const resolved = typeof next === "function" ? next(prev) : next;
        if (!Object.is(prev, resolved)) {
          instance.states[index] = resolved;
          instance.render();
        }
      };
      return [instance.states[index], setState];
    },
    useEffect(effect, deps) {
      if (active === null) return;
      const instance = active;
      const index = instance.effectCursor;
      instance.effectCursor += 1;
      const prev = instance.effects[index];
      const changed =
        prev === undefined ||
        deps === undefined ||
        prev.deps === undefined ||
        deps.length !== prev.deps.length ||
        deps.some((value, i) => !Object.is(value, prev.deps[i]));
      if (changed) {
        instance.pendingEffects.push({ index, effect, deps });
      }
    },
  };

  function mount(Component, getProps) {
    const instance = {
      states: [],
      effects: [],
      pendingEffects: [],
      cursor: 0,
      effectCursor: 0,
      tree: null,
      unmounted: false,
      render() {
        if (instance.unmounted) return instance.tree;
        instance.cursor = 0;
        instance.effectCursor = 0;
        instance.pendingEffects = [];
        const previous = active;
        active = instance;
        try {
          instance.tree = Component(typeof getProps === "function" ? getProps() : getProps);
        } finally {
          active = previous;
        }
        const pending = instance.pendingEffects.splice(0);
        for (const item of pending) {
          const prev = instance.effects[item.index];
          if (typeof prev?.cleanup === "function") prev.cleanup();
          const cleanup = item.effect();
          instance.effects[item.index] = { deps: item.deps, cleanup };
        }
        return instance.tree;
      },
      unmount() {
        instance.unmounted = true;
        for (const entry of instance.effects) {
          if (typeof entry?.cleanup === "function") entry.cleanup();
        }
        instance.effects = [];
      },
    };
    instance.render();
    return {
      get tree() {
        return instance.tree;
      },
      get html() {
        return render(instance.tree);
      },
      rerender: () => instance.render(),
      unmount: () => instance.unmount(),
    };
  }

  return { reactHooks, mount };
}

/** Find the first virtual element matching a predicate. */
export function findElement(node, predicate) {
  if (node === null || node === undefined || typeof node !== "object") return null;
  if (Array.isArray(node)) {
    for (const item of node) {
      const found = findElement(item, predicate);
      if (found !== null) return found;
    }
    return null;
  }
  if (predicate(node)) return node;
  for (const child of node.children ?? []) {
    const found = findElement(child, predicate);
    if (found !== null) return found;
  }
  return null;
}

/**
 * Build a fake runtime.
 *
 * @param overrides - settings values to start from (defaults match the schema).
 * @param options - `status`, `writable` and `setImpl` control the form's answers.
 * @returns the runtime plus every observable the plugin produced.
 */
export function createRuntime(overrides = {}, options = {}) {
  const settings = {
    light: "mist",
    dark: "soft",
    accent: "blue",
    ink: "soft",
    heading: "full",
    emphasis: "deep",
    leading: "normal",
    reasoningScroll: "medium",
    composerHeight: "default",
    subagentModel: true,
    showModelProvider: true,
    stepAutoAccordion: true,
    showSystemPrompt: true,
    workspaceSessionScroll: true,
    workspaceGroups: true,
    workspaceGroupsData: "",
    sidebarDirectSettings: true,
    hideSidebarNewSession: true,
    hiddenSidebarPanels: "",
    ...overrides,
  };
  const status = options.status ?? "ready";
  const writable = options.writable ?? true;
  const attributes = new Map();
  const styles = [];
  const writes = [];
  const tokenLayers = [];
  const slots = {};
  const keyedSlots = new Map();
  const sidebarTabs = new Map();
  const uiConversationDefs = new Map();
  const effects = [];
  const slotListeners = new Map();
  const localeListeners = new Set();
  const settingsSections = Array.isArray(options.settingsSections) ? [...options.settingsSections] : [];
  const sidebarPanels = Array.isArray(options.sidebarPanels) ? [...options.sidebarPanels] : [];
  /** Slot scopes mirror DSH `SlotCore`: settings are root, session panels and right-sidebar tabs are session. */
  const SLOT_SCOPES = {
    "conversation.input.model.label": "session",
  };
  const slotScope = (name) =>
    SLOT_SCOPES[name] ?? (name.startsWith("conversation.") || name.startsWith("sidebar.right.") ? "session" : "root");
  /** `SlotCore` allows one store handle under exactly one scope. */
  const handleScopes = new Map();

  globalThis.document = {
    documentElement: {
      setAttribute: (name, value) => attributes.set(name, value),
      removeAttribute: (name) => attributes.delete(name),
      toggleAttribute: (name, on) => {
        if (on) attributes.set(name, "");
        else attributes.delete(name);
      },
      hasAttribute: (name) => attributes.has(name),
    },
    createElement: () => ({
      dataset: {},
      textContent: "",
      remove() {
        const index = styles.indexOf(this);
        if (index >= 0) styles.splice(index, 1);
      },
    }),
    head: {
      appendChild(node) {
        styles.push(node);
      },
    },
  };

  let listener = null;
  const form = {
    getSnapshot: () => ({ value: settings, status, writable, revision: writes.length }),
    subscribe: (fn) => {
      listener = fn;
      return () => {
        listener = null;
      };
    },
    set: async (field, value) => {
      writes.push([field, value]);
      if (typeof options.setImpl === "function") return options.setImpl(field, value, settings);
      settings[field] = value;
      return true;
    },
  };

  const sidebarRightTabsService =
    options.sidebarRightTabs === true
      ? {
          register: (definition) => {
            sidebarTabs.set(definition.id, definition);
            return () => {
              sidebarTabs.delete(definition.id);
            };
          },
        }
      : options.sidebarRightTabs || undefined;

  const extractSystemText = (content) => {
    if (!Array.isArray(content)) return "";
    return content
      .filter((block) => block && block.type === "text" && typeof block.text === "string")
      .map((block) => block.text)
      .join("\n\n")
      .trim();
  };

  const defaultUiConversationService = {
    events: {
      register: (definition) => {
        if (uiConversationDefs.has(definition.kind)) {
          throw new Error(`conversation Definition "${definition.kind}" is already registered`);
        }
        uiConversationDefs.set(definition.kind, definition);
        return () => {
          uiConversationDefs.delete(definition.kind);
        };
      },
    },
    inspectSystemPrompt: (previous, event) => {
      const op = event.surfaceOp;
      const firstSeq = previous?.firstSeq ?? event.seq;
      let nodes = previous?.nodes ? [...previous.nodes] : [];
      if (op !== undefined && op !== "append" && typeof op === "object" && op !== null) {
        const start = op.startSeq;
        const end = op.endSeq;
        nodes = nodes.filter((item) => item.position < start || item.position > end);
      }
      let introduced;
      if (event.type === "system/message") {
        const update = op === "append" && nodes.some((item) => item.node.text !== "");
        const message = event.data?.message;
        const hasSections = message?.source?.sections !== undefined;
        introduced = {
          seq: event.seq,
          time: event.time,
          turn: event.data?.turn ?? 0,
          step: event.data?.step ?? 0,
          text: extractSystemText(message?.content),
          update,
          ...(update && hasSections ? { message: { changes: [], notices: [], reset: false } } : {}),
        };
        nodes.push({ position: event.seq, node: introduced });
        nodes.sort((a, b) => a.position - b.position);
      }
      const nonEmpty = nodes.filter((item) => item.node.text !== "");
      const surviving = nonEmpty.at(-1)?.node;
      const text = nonEmpty.map((item) => item.node.text).join("\n\n");
      let effective = previous?.effective;
      const changed = effective === undefined ? text !== "" : effective.text !== text;
      if (changed) {
        effective = {
          seq: event.seq,
          time: event.time,
          turn: surviving?.turn ?? 0,
          step: surviving?.step ?? 0,
          text,
          update: introduced?.update === true,
          ...(op !== undefined && op !== "append" ? { rebuilt: true } : {}),
          ...(introduced?.message === undefined ? {} : { message: introduced.message }),
        };
      }
      return {
        firstSeq,
        uncertain: false,
        nodes,
        replacements: new Map(),
        effective,
        introduced,
      };
    },
    inspectRequestPrompt: (previous, event, system) => {
      const header = event.data?.header ?? {};
      const prompt = {
        config: header.config ?? {},
        system: system?.text ?? "",
        tools: Array.isArray(header.tools) ? header.tools : [],
      };
      if (previous === undefined && event.data?.reason !== "initial") return { prompt };
      const systemChanged = previous !== undefined && previous.system !== prompt.system && system?.update !== true;
      const toolsChanged =
        previous !== undefined && JSON.stringify(previous.tools) !== JSON.stringify(prompt.tools);
      if (previous !== undefined && !systemChanged && !toolsChanged) return { prompt };
      const origin = system !== undefined && (previous === undefined || systemChanged) ? system : event;
      return {
        prompt,
        change: {
          seq: origin.seq,
          time: origin.time,
          kind:
            previous === undefined
              ? "initial"
              : systemChanged && toolsChanged
                ? "system-and-tools"
                : systemChanged
                  ? "system"
                  : "tools",
        },
      };
    },
  };

  const uiConversationService =
    options.uiConversation === true
      ? defaultUiConversationService
      : options.uiConversation || undefined;

  const hasService = (dep) => {
    if (dep === "sidebarRightTabs") return sidebarRightTabsService !== undefined;
    if (dep === "uiConversation") return uiConversationService !== undefined;
    return false;
  };

  const ctx = {
    effect: (fn) => {
      const dispose = fn();
      effects.push(dispose);
      return dispose;
    },
    locale: {
      register: () => () => {},
      bind: (ns) => (key) => `${ns}:${key}`,
      subscribe: (fn) => {
        localeListeners.add(fn);
        return () => {
          localeListeners.delete(fn);
        };
      },
    },
    configForms: { get: () => form },
    theme: {
      overrideTokens: (source, tokens) => {
        tokenLayers.push({ source, tokens });
        return () => {};
      },
    },
    slots: {
      inject: (_key, register) => {
        const dispose = register();
        if (typeof dispose === "function") {
          effects.push(dispose);
          return dispose;
        }
        return () => {};
      },
      register: (options_, Component) => {
        if (options_.store) {
          const scope = slotScope(options_.name);
          const mounted = handleScopes.get(options_.store);
          if (mounted !== undefined && mounted !== scope) {
            throw new Error(
              `store handle mounted under "${options_.name}" (scope "${scope}") is already mounted under scope "${mounted}" — one handle, one scope`,
            );
          }
          handleScopes.set(options_.store, scope);
        }
        const record = { options: options_, Component };
        slots[options_.name] = record;
        if (typeof options_.key === "string" && options_.key !== "") {
          const composite = `${options_.name}:${options_.key}`;
          keyedSlots.set(composite, record);
          return () => {
            keyedSlots.delete(composite);
          };
        }
        return () => {
          if (slots[options_.name] === record) delete slots[options_.name];
        };
      },
      entries: (name) => {
        if (name === "settings.section") return settingsSections;
        if (name === "sidebar.panellist") return sidebarPanels;
        return [];
      },
      entriesOfSlot: (name) => {
        if (name === "settings.section") return settingsSections;
        if (name === "sidebar.panellist") return sidebarPanels;
        return [];
      },
      subscribe: (name, fn) => {
        let set = slotListeners.get(name);
        if (!set) {
          set = new Set();
          slotListeners.set(name, set);
        }
        set.add(fn);
        return () => {
          set.delete(fn);
        };
      },
    },
    ...(sidebarRightTabsService !== undefined ? { sidebarRightTabs: sidebarRightTabsService } : {}),
    ...(uiConversationService !== undefined ? { uiConversation: uiConversationService } : {}),
    ...(sidebarRightTabsService !== undefined || uiConversationService !== undefined
      ? {
          inject: (deps, callback) => {
            if (deps.every(hasService)) callback(ctx);
          },
        }
      : {}),
  };

  return {
    ctx,
    settings,
    attributes,
    styles,
    writes,
    tokenLayers,
    slots,
    keyedSlots,
    sidebarTabs,
    uiConversationDefs,
    uiConversation: uiConversationService,
    effects,
    form,
    handleScopes,
    slotScope,
    status,
    writable,
    notify: () => listener?.(),
    emitSlot: (name) => {
      for (const fn of slotListeners.get(name) ?? []) fn();
    },
  };
}

/** Turn the fake element tree into HTML. Function components are invoked. */
export function render(node, t = (key) => key) {
  if (node === null || node === undefined || typeof node === "boolean") return "";
  if (Array.isArray(node)) return node.map((child) => render(child, t)).join("");
  if (typeof node === "string" || typeof node === "number") return String(node);
  const { type, props, children } = node;
  if (typeof type === "function") {
    return render(type({ ...props, children: children?.length === 1 ? children[0] : children }), t);
  }
  const attributes = Object.entries(props ?? {})
    .filter(([name, value]) => name !== "key" && name !== "children" && typeof value !== "function")
    .map(([name, value]) => {
      if (value === undefined || value === null || value === false) return "";
      if (name === "className") return ` class="${value}"`;
      if (name.startsWith("aria-") || name === "role") return ` ${name}="${value}"`;
      if (value === true) return ` ${name}`;
      return ` ${name}="${value}"`;
    })
    .join("");
  return `<${type}${attributes}>${(children ?? []).map((child) => render(child, t)).join("")}</${type}>`;
}

/**
 * Render one registration against its own store instance.
 *
 * A real Slot materializes the plugin's store definition per registration, so
 * two entry points are independent stores even though they share actions. The
 * plugin's synchronization is what makes them agree; a single harness state
 * would make that contract pass without exercising it.
 */
export function renderSlot(runtime, slotName, scope = {}) {
  const entry = runtime.slots[slotName];
  if (entry === undefined) throw new Error(`slot "${slotName}" was not registered`);
  if (runtime.storeInstances === undefined) runtime.storeInstances = new Map();
  let instance = runtime.storeInstances.get(slotName);
  if (instance === undefined) {
    const spec = entry.options.store;
    if (spec) {
      const state = spec.init();
      const actions = {};
      for (const [name, action] of Object.entries(spec.actions)) {
        actions[name] = (...args) => action(state, ...args);
      }
      instance = { state, actions };
    } else {
      // Session-scope registrations intentionally carry no store handle.
      instance = { state: null, actions: {} };
    }
    runtime.storeInstances.set(slotName, instance);
  }
  const state = instance.state;
  const useStore = (selector) => selector(state ?? runtime.settings);
  // Session-scoped slots receive the page's session and projections through
  // selector hooks; the defaults model a root session so settings-only tests
  // do not need to know about them.
  const session = scope.session ?? { subagent: null };
  const projections = scope.projections ?? {};
  const sessions = scope.sessions ?? { projectionsBySession: {}, byId: {} };
  const sessionId = scope.sessionId ?? "session-under-test";
  const useSession = (selector) => selector(session);
  const useProjection = (name) => projections[name];
  const useSessions = (selector) => selector(sessions);
  const t = scope.t ?? ((key) => key);
  const actions = instance.actions;
  const face = typeof entry.options.inject === "function" ? entry.options.inject(actions) : {};
  // Let a test wrap injected callbacks (for example to capture route snapshots)
  // before the component receives them.
  if (typeof scope.decorateFace === "function") scope.decorateFace(face);
  const tree = entry.Component({
    ...scope,
    t,
    useStore,
    useSession,
    useProjection,
    useSessions,
    sessionId,
    close() {},
    ...face,
  });
  return { html: render(tree), tree, face, actions, state };
}

// ── Official HoverCard DOM fixture ──────────────────────────────────────────
/**
 * A focused DOM for `installSubagentHoverModels()`.
 *
 * It models exactly the official `PanelDetails` shape — `data-session-panel-details`
 * container, title, optional owner line, status, facts — plus the few element
 * methods the observer uses (children, textContent, insertBefore, querySelector,
 * remove). MutationObserver is a stub; tests drive updates with
 * `dispose.refresh()` or `notify()`.
 */
export function installHoverCardDom({
  title = "Reviewer",
  line = "负责人：reviewer",
  status = "运行中 · 可继续",
  facts = "12.4k tokens",
} = {}) {
  const observers = [];

  const text = (value) => ({ nodeType: 3, parentNode: null, textContent: String(value) });

  function createElement(tag) {
    const el = {
      nodeType: 1,
      tagName: tag.toUpperCase(),
      childNodes: [],
      parentNode: null,
      attributes: {},
      dataset: {},
      className: "",
      isConnected: true,
    };
    const children = () => el.childNodes.filter((node) => node.nodeType === 1);
    Object.defineProperty(el, "children", { get: children });
    Object.defineProperty(el, "firstElementChild", { get: () => children()[0] ?? null });
    Object.defineProperty(el, "nextSibling", {
      get: () => {
        const siblings = el.parentNode?.childNodes ?? [];
        const index = siblings.indexOf(el);
        return index >= 0 ? (siblings[index + 1] ?? null) : null;
      },
    });
    Object.defineProperty(el, "textContent", {
      get: () => el.childNodes.map((node) => node.textContent ?? "").join(""),
      set: (value) => {
        el.childNodes = [];
        if (value !== undefined && value !== null && value !== "") el.appendChild(text(value));
      },
    });
    el.appendChild = (node) => {
      node.parentNode = el;
      el.childNodes.push(node);
      return node;
    };
    el.insertBefore = (node, reference) => {
      if (node.parentNode) node.parentNode.removeChild(node);
      node.parentNode = el;
      if (reference === null || reference === undefined) {
        el.childNodes.push(node);
        return node;
      }
      const index = el.childNodes.indexOf(reference);
      if (index < 0) el.childNodes.push(node);
      else el.childNodes.splice(index, 0, node);
      return node;
    };
    el.removeChild = (node) => {
      const index = el.childNodes.indexOf(node);
      if (index >= 0) el.childNodes.splice(index, 1);
      node.parentNode = null;
      return node;
    };
    el.remove = () => {
      el.parentNode?.removeChild(el);
    };
    el.setAttribute = (name, value) => {
      el.attributes[name] = String(value);
    };
    el.getAttribute = (name) => (name in el.attributes ? el.attributes[name] : null);
    el.hasAttribute = (name) => name in el.attributes;
    el.removeAttribute = (name) => {
      delete el.attributes[name];
    };
    el.toggleAttribute = (name, on) => {
      if (on) el.attributes[name] = "";
      else delete el.attributes[name];
    };
    el.classList = {
      contains: (name) => el.className.split(/\s+/).includes(name),
      add: (name) => {
        const parts = el.className.split(/\s+/).filter(Boolean);
        if (!parts.includes(name)) parts.push(name);
        el.className = parts.join(" ");
      },
    };
    const walk = (node, visit) => {
      for (const child of node.childNodes) {
        if (child.nodeType !== 1) continue;
        visit(child);
        walk(child, visit);
      }
    };
    el.querySelectorAll = (selector) => {
      const found = [];
      walk(el, (node) => {
        if (selector === "[data-rs-hover-model]" && node.hasAttribute("data-rs-hover-model")) found.push(node);
        if (selector === "[data-session-panel-details]" && node.hasAttribute("data-session-panel-details"))
          found.push(node);
      });
      return found;
    };
    el.querySelector = (selector) => el.querySelectorAll(selector)[0] ?? null;
    return el;
  }

  const card = createElement("div");
  card.setAttribute("data-session-panel-details", "");
  const titleEl = createElement("div");
  titleEl.textContent = title;
  card.appendChild(titleEl);
  let lineEl = null;
  if (line !== null) {
    lineEl = createElement("div");
    lineEl.textContent = line;
    card.appendChild(lineEl);
  }
  const statusEl = createElement("div");
  statusEl.textContent = status;
  card.appendChild(statusEl);
  const factsEl = createElement("div");
  factsEl.textContent = facts;
  card.appendChild(factsEl);

  const body = createElement("body");
  body.appendChild(card);
  const documentElement = createElement("html");
  const head = createElement("head");

  globalThis.document = {
    documentElement,
    body,
    head,
    createElement,
    createTextNode: (value) => text(value),
    querySelectorAll: (selector) => {
      if (selector === "[data-session-panel-details]") return [card];
      if (selector === "[data-rs-hover-model]") return card.querySelectorAll("[data-rs-hover-model]");
      return [];
    },
    querySelector: (selector) => globalThis.document.querySelectorAll(selector)[0] ?? null,
  };
  globalThis.MutationObserver = class MutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      observers.push(this);
    }
    observe() {}
    disconnect() {
      this.disconnected = true;
    }
  };

  return {
    card,
    titleEl,
    lineEl,
    statusEl,
    factsEl,
    observers,
    notify: (records = []) => {
      for (const observer of observers) if (!observer.disconnected) observer.callback(records);
    },
  };
}

/**
 * Minimal DOM fixture for `installWorkspaceSessionAutoExpand()`.
 *
 * Models workspace groups (`[data-row-key^="workspace:"]` + direct
 * `[data-row-key^="session:"]` children) and `button[data-row-key^="overflow:"]`
 * nodes inside `document.body`, with event dispatch and a stub `MutationObserver`
 * driven via `notify()`.
 */
export function installWorkspaceOverflowDom(initialButtons = []) {
  const observers = [];

  function matchesSelector(node, selector) {
    if (node.nodeType !== 1) return false;
    const key = node.getAttribute("data-row-key");
    if (selector === 'button[data-row-key^="overflow:"]') {
      return node.tagName === "BUTTON" && typeof key === "string" && key.startsWith("overflow:");
    }
    if (selector === 'button[data-row-key^="overflow:"][aria-expanded="false"]') {
      return (
        node.tagName === "BUTTON" &&
        typeof key === "string" &&
        key.startsWith("overflow:") &&
        node.getAttribute("aria-expanded") === "false"
      );
    }
    if (selector === '[data-row-key^="workspace:"]') {
      return typeof key === "string" && key.startsWith("workspace:");
    }
    if (selector === '[data-row-key^="session:"]') {
      return typeof key === "string" && key.startsWith("session:");
    }
    if (selector === "[data-rs-ws-rail]" || selector === '[data-rs-ws-rail="true"]') {
      return node.getAttribute("data-rs-ws-rail") === "true";
    }
    if (selector === "[data-rs-ws-thumb]" || selector === '[data-rs-ws-thumb="true"]') {
      return node.getAttribute("data-rs-ws-thumb") === "true";
    }
    if (selector === '[data-rs-ws-group="scrollable"]') {
      return node.getAttribute("data-rs-ws-group") === "scrollable";
    }
    if (selector === "[data-rs-ws-header]" || selector === '[data-rs-ws-header="true"]') {
      return node.getAttribute("data-rs-ws-header") === "true";
    }
    return false;
  }

  function createElement(tag) {
    const listeners = new Map();
    const el = {
      nodeType: 1,
      tagName: tag.toUpperCase(),
      childNodes: [],
      parentNode: null,
      attributes: {},
      style: {},
      className: "",
      scrollTop: 0,
      scrollHeight: 0,
      clientHeight: 0,
      offsetTop: 0,
      clickCount: 0,
      onClick: null,
    };
    Object.defineProperty(el, "children", {
      get: () => el.childNodes.filter((node) => node.nodeType === 1),
    });
    Object.defineProperty(el, "parentElement", {
      get: () => (el.parentNode && el.parentNode.nodeType === 1 ? el.parentNode : null),
    });
    el.appendChild = (node) => {
      if (node.parentNode) node.parentNode.removeChild(node);
      node.parentNode = el;
      el.childNodes.push(node);
      return node;
    };
    el.removeChild = (node) => {
      const index = el.childNodes.indexOf(node);
      if (index >= 0) el.childNodes.splice(index, 1);
      node.parentNode = null;
      return node;
    };
    el.remove = () => {
      el.parentNode?.removeChild(el);
    };
    el.setAttribute = (name, value) => {
      el.attributes[name] = String(value);
    };
    el.getAttribute = (name) => (name in el.attributes ? el.attributes[name] : null);
    el.hasAttribute = (name) => name in el.attributes;
    el.removeAttribute = (name) => {
      delete el.attributes[name];
    };
    el.click = () => {
      el.clickCount += 1;
      if (typeof el.onClick === "function") el.onClick(el);
    };
    el.addEventListener = (type, fn) => {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(fn);
    };
    el.removeEventListener = (type, fn) => {
      listeners.get(type)?.delete(fn);
    };
    el.dispatchEvent = (rawEvent) => {
      const event = {
        defaultPrevented: false,
        propagationStopped: false,
        target: el,
        ...rawEvent,
        preventDefault() {
          this.defaultPrevented = true;
        },
        stopPropagation() {
          this.propagationStopped = true;
        },
      };
      let cursor = el;
      while (cursor) {
        const set = cursor._listeners?.get(event.type);
        if (set) {
          for (const fn of Array.from(set)) fn(event);
        }
        if (event.propagationStopped) break;
        cursor = cursor.parentNode;
      }
      return event;
    };
    el._listeners = listeners;
    el.getBoundingClientRect = () => ({
      top: 0,
      height: parseFloat(el.style.height) || 0,
    });
    const walk = (node, visit) => {
      for (const child of node.childNodes) {
        if (child.nodeType !== 1) continue;
        visit(child);
        walk(child, visit);
      }
    };
    el.querySelectorAll = (selector) => {
      const found = [];
      walk(el, (node) => {
        if (matchesSelector(node, selector)) found.push(node);
      });
      return found;
    };
    el.querySelector = (selector) => el.querySelectorAll(selector)[0] ?? null;
    return el;
  }

  const body = createElement("body");
  const documentElement = createElement("html");
  const head = createElement("head");

  const addButton = ({ rowKey, expanded = "false", onClick = null }) => {
    const btn = createElement("button");
    if (rowKey !== undefined) btn.setAttribute("data-row-key", rowKey);
    if (expanded !== undefined) btn.setAttribute("aria-expanded", String(expanded));
    btn.onClick = onClick;
    body.appendChild(btn);
    return btn;
  };

  const addWorkspaceGroup = ({
    workspaceKey = "workspace:ws-1",
    sessionCount = 0,
    headerHeight = 34,
    rowStep = 34,
    parent = body,
    wrapHoverCard = false,
    groupClass = "",
    useRects = false,
    extraTopOffset = 0,
  }) => {
    const groupEl = createElement("div");
    if (groupClass) groupEl.className = groupClass;

    const header = createElement("div");
    header.setAttribute("data-row-key", workspaceKey);
    header.setAttribute("role", "treeitem");
    let headerChild = header;
    if (wrapHoverCard) {
      const span = createElement("span");
      span.className = "hoverCardTrigger";
      span.offsetTop = 0;
      header.offsetTop = 0;
      span.appendChild(header);
      headerChild = span;
    } else {
      header.offsetTop = 0;
    }
    groupEl.appendChild(headerChild);

    const sessions = [];
    const sessionChildren = [];
    for (let i = 0; i < sessionCount; i += 1) {
      const row = createElement("div");
      row.setAttribute("data-row-key", `session:${workspaceKey}-${i + 1}`);
      row.setAttribute("role", "treeitem");
      const top = headerHeight + extraTopOffset + i * rowStep;
      let child = row;
      if (wrapHoverCard) {
        const span = createElement("span");
        span.className = "hoverCardTrigger";
        // Real HoverCard.root has `position: relative`, so inner row.offsetTop is 0.
        span.offsetTop = top;
        row.offsetTop = 0;
        span.appendChild(row);
        child = span;
      } else {
        row.offsetTop = top;
      }
      if (useRects) {
        const height = Math.max(1, rowStep - 2);
        row.getBoundingClientRect = () => ({
          top: 100 + top - groupEl.scrollTop,
          height,
        });
        child.getBoundingClientRect = () => ({
          top: 100 + top - groupEl.scrollTop,
          height,
        });
      }
      groupEl.appendChild(child);
      sessions.push(row);
      sessionChildren.push(child);
    }

    const totalHeight = headerHeight + extraTopOffset + sessionCount * rowStep;
    groupEl.scrollHeight = totalHeight;
    Object.defineProperty(groupEl, "clientHeight", {
      configurable: true,
      get: () => {
        const parsed = parseFloat(groupEl.style.maxHeight);
        return Number.isFinite(parsed) && parsed > 0 ? Math.min(totalHeight, parsed) : totalHeight;
      },
    });
    if (useRects) {
      groupEl.getBoundingClientRect = () => ({
        top: 100,
        height: groupEl.clientHeight,
      });
    }

    parent.appendChild(groupEl);
    return { groupEl, header, headerChild, sessions, sessionChildren };
  };

  const buttons = initialButtons.map(addButton);

  const docListeners = new Map();
  globalThis.document = {
    documentElement,
    body,
    head,
    createElement,
    querySelectorAll: (selector) => body.querySelectorAll(selector),
    querySelector: (selector) => body.querySelector(selector),
    addEventListener: (type, fn) => {
      let set = docListeners.get(type);
      if (!set) {
        set = new Set();
        docListeners.set(type, set);
      }
      set.add(fn);
    },
    removeEventListener: (type, fn) => {
      docListeners.get(type)?.delete(fn);
    },
  };
  globalThis.MutationObserver = class MutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      this.observed = null;
      observers.push(this);
    }
    observe(target, options) {
      this.observed = { target, options };
    }
    disconnect() {
      this.disconnected = true;
    }
  };

  return {
    body,
    buttons,
    observers,
    addButton,
    addWorkspaceGroup,
    createElement,
    notify: (records = []) => {
      for (const observer of observers) if (!observer.disconnected) observer.callback(records);
    },
  };
}

/**
 * Minimal DOM fixture for `installWorkspaceGroups()`.
 *
 * Models the official sidebar: one `[role="tree"]` whose direct children are
 * `.groupSection` divs (each holding a HoverCard-wrapped workspace row, its
 * sessions and an optional nested `role="group"` with a child workspace), plus
 * a flat list and a search tree that the controller must ignore. The fake body
 * dispatches events up the parent chain and a stub `MutationObserver` is driven
 * via `notify()`, mirroring `installWorkspaceOverflowDom()`.
 */
export function installWorkspaceGroupsDom(spec = {}) {
  const observers = [];
  const docListeners = new Map();
  let activeElement = null;

  function matchesSelector(node, selector) {
    if (node.nodeType !== 1) return false;
    for (const part of String(selector).split(",")) {
      if (matchesSingle(node, part.trim())) return true;
    }
    return false;
  }

  function matchesSingle(node, selector) {
    if (selector === "") return false;
    let rest = selector;
    const tag = /^[a-zA-Z][a-zA-Z0-9-]*/.exec(rest);
    if (tag) {
      if (node.tagName !== tag[0].toUpperCase()) return false;
      rest = rest.slice(tag[0].length);
    }
    const attrRe = /\[([a-zA-Z0-9-]+)(?:([\^$*]?)=("[^"]*"|'[^']*'|[^\]\s]+))?\]/g;
    let consumed = 0;
    let match;
    while ((match = attrRe.exec(rest)) !== null) {
      consumed += match[0].length;
      const name = match[1];
      const operator = match[2];
      const rawValue = match[3] ?? "";
      const expected = /^["']/.test(rawValue) ? rawValue.slice(1, -1) : rawValue;
      const actual = node.getAttribute(name);
      if (actual === null || actual === undefined) return false;
      if (operator === undefined) continue;
      if (operator === "^" && !actual.startsWith(expected)) return false;
      if (operator === "$" && !actual.endsWith(expected)) return false;
      if (operator === "*" && !actual.includes(expected)) return false;
      if (operator === "" && actual !== expected) return false;
    }
    return consumed === rest.length;
  }

  function createElement(tag) {
    const listeners = new Map();
    let ownText = "";
    const el = {
      nodeType: 1,
      tagName: String(tag).toUpperCase(),
      childNodes: [],
      parentNode: null,
      attributes: {},
      dataset: {},
      style: {},
      className: "",
      value: "",
      isContentEditable: false,
    };
    Object.defineProperty(el, "children", {
      get: () => el.childNodes.filter((node) => node.nodeType === 1),
    });
    Object.defineProperty(el, "parentElement", {
      get: () => (el.parentNode && el.parentNode.nodeType === 1 ? el.parentNode : null),
    });
    Object.defineProperty(el, "textContent", {
      get: () => ownText + el.childNodes.map((node) => node.textContent ?? "").join(""),
      set: (value) => {
        for (const child of [...el.childNodes]) el.removeChild(child);
        ownText = value === null || value === undefined ? "" : String(value);
      },
    });
    el.appendChild = (node) => {
      if (node.parentNode) node.parentNode.removeChild(node);
      node.parentNode = el;
      el.childNodes.push(node);
      return node;
    };
    el.removeChild = (node) => {
      const index = el.childNodes.indexOf(node);
      if (index >= 0) el.childNodes.splice(index, 1);
      node.parentNode = null;
      return node;
    };
    el.remove = () => {
      el.parentNode?.removeChild(el);
    };
    el.setAttribute = (name, value) => {
      el.attributes[name] = String(value);
    };
    el.getAttribute = (name) => (name in el.attributes ? el.attributes[name] : null);
    el.hasAttribute = (name) => name in el.attributes;
    el.removeAttribute = (name) => {
      delete el.attributes[name];
    };
    el.focus = () => {
      activeElement = el;
    };
    el.select = () => {};
    el.click = () => el.dispatchEvent({ type: "click" });
    el.addEventListener = (type, fn) => {
      let set = listeners.get(type);
      if (!set) {
        set = new Set();
        listeners.set(type, set);
      }
      set.add(fn);
    };
    el.removeEventListener = (type, fn) => {
      listeners.get(type)?.delete(fn);
    };
    el.dispatchEvent = (rawEvent) => {
      const event = {
        defaultPrevented: false,
        propagationStopped: false,
        target: el,
        ...rawEvent,
        preventDefault() {
          this.defaultPrevented = true;
        },
        stopPropagation() {
          this.propagationStopped = true;
        },
      };
      let cursor = el;
      while (cursor) {
        const set = cursor._listeners?.get(event.type);
        if (set) {
          for (const fn of Array.from(set)) fn(event);
        }
        if (event.propagationStopped) break;
        cursor = cursor.parentNode;
      }
      return event;
    };
    el._listeners = listeners;
    el.getBoundingClientRect = () => ({ top: 0, left: 0, width: 100, height: 20 });
    el.querySelectorAll = (selector) => {
      const found = [];
      const walk = (node) => {
        for (const child of node.childNodes) {
          if (child.nodeType !== 1) continue;
          if (matchesSelector(child, selector)) found.push(child);
          walk(child);
        }
      };
      walk(el);
      return found;
    };
    el.querySelector = (selector) => el.querySelectorAll(selector)[0] ?? null;
    return el;
  }

  const body = createElement("body");
  const documentElement = createElement("html");
  const head = createElement("head");
  documentElement.appendChild(body);

  const workspaceSpecs =
    spec.workspaces ??
    [
      { key: "ws-1", sessions: 1 },
      { key: "ws-2", sessions: 1 },
      { key: "ws-3", sessions: 1 },
    ];

  const tree = createElement("div");
  tree.setAttribute("role", "tree");
  body.appendChild(tree);

  const flatList = createElement("div");
  flatList.className = "flatList";
  body.appendChild(flatList);

  const searchTree = createElement("div");
  searchTree.setAttribute("role", "tree");
  const searchRow = createElement("button");
  searchRow.setAttribute("data-row-key", "session:search-1");
  searchRow.setAttribute("role", "treeitem");
  searchTree.appendChild(searchRow);
  body.appendChild(searchTree);

  const sections = [];
  const rows = [];
  const nestedRows = [];

  const addWorkspace = (workspaceSpec, parent = tree) => {
    const config = typeof workspaceSpec === "string" ? { key: workspaceSpec } : workspaceSpec;
    const section = createElement("div");
    section.className = "groupSection";

    const hover = createElement("span");
    hover.className = "hoverCard";
    const row = createElement("div");
    row.setAttribute("data-row-key", `workspace:${config.key}`);
    row.setAttribute("role", "treeitem");
    row.textContent = `Workspace ${config.key}`;
    hover.appendChild(row);
    section.appendChild(hover);

    const sessionCount = typeof config.sessions === "number" ? config.sessions : 1;
    for (let index = 0; index < sessionCount; index += 1) {
      const session = createElement("div");
      session.setAttribute("data-row-key", `session:${config.key}-${index + 1}`);
      session.setAttribute("role", "treeitem");
      section.appendChild(session);
    }

    if (typeof config.nested === "string") {
      const nestedGroup = createElement("div");
      nestedGroup.setAttribute("role", "group");
      const nestedRow = createElement("div");
      nestedRow.setAttribute("data-row-key", `workspace:${config.nested}`);
      nestedRow.setAttribute("role", "treeitem");
      nestedGroup.appendChild(nestedRow);
      section.appendChild(nestedGroup);
      nestedRows.push(nestedRow);
    }

    parent.appendChild(section);
    sections.push(section);
    rows.push(row);
    return section;
  };

  for (const workspaceSpec of workspaceSpecs) addWorkspace(workspaceSpec);

  if (spec.flat !== false) {
    const flatRow = createElement("div");
    flatRow.setAttribute("data-row-key", "workspace:flat-1");
    flatRow.setAttribute("role", "treeitem");
    flatList.appendChild(flatRow);
  }

  const storage = new Map();
  const localStorageStub = {
    getItem: (key) => (storage.has(key) ? storage.get(key) : null),
    setItem: (key, value) => {
      storage.set(key, String(value));
    },
    removeItem: (key) => {
      storage.delete(key);
    },
    clear: () => storage.clear(),
  };
  if (spec.storage !== false) globalThis.localStorage = localStorageStub;

  globalThis.document = {
    documentElement,
    body,
    head,
    createElement,
    get activeElement() {
      return activeElement;
    },
    querySelectorAll: (selector) => body.querySelectorAll(selector),
    querySelector: (selector) => body.querySelector(selector),
    addEventListener: (type, fn) => {
      let set = docListeners.get(type);
      if (!set) {
        set = new Set();
        docListeners.set(type, set);
      }
      set.add(fn);
    },
    removeEventListener: (type, fn) => {
      docListeners.get(type)?.delete(fn);
    },
  };
  globalThis.MutationObserver = class MutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      this.observed = null;
      observers.push(this);
    }
    observe(target, options) {
      this.observed = { target, options };
    }
    disconnect() {
      this.disconnected = true;
    }
  };

  return {
    body,
    documentElement,
    tree,
    flatList,
    searchTree,
    sections,
    rows,
    nestedRows,
    createElement,
    addWorkspace,
    localStorage: localStorageStub,
    storage,
    observers,
    notify: (records = []) => {
      for (const observer of observers) if (!observer.disconnected) observer.callback(records);
    },
    tick: () => new Promise((resolve) => setTimeout(resolve, 0)),
  };
}

/**
 * Minimal DOM fixture for `installSidebarPanelHider()`.
 *
 * Models `[data-slot="sidebar"] > nav` with panel entry wrappers containing
 * `button[aria-label]` and an optional More menu wrapper containing
 * `button[aria-haspopup="menu"]`.
 */
export function installSidebarNavDom() {
  const observers = [];

  function hasAncestorAttr(node, attrName, attrVal) {
    let cursor = node.parentNode;
    while (cursor) {
      if (cursor.nodeType === 1 && cursor.getAttribute?.(attrName) === attrVal) return true;
      cursor = cursor.parentNode;
    }
    return false;
  }

  function matchesSelector(node, selector) {
    if (node.nodeType !== 1) return false;
    if (selector === '[data-slot="sidebar"] nav') {
      return node.tagName === "NAV" && hasAncestorAttr(node, "data-slot", "sidebar");
    }
    if (selector === "nav") return node.tagName === "NAV";
    if (selector === '[data-slot="sidebar"]') return node.getAttribute("data-slot") === "sidebar";
    if (selector === 'button[aria-haspopup="menu"]') {
      return node.tagName === "BUTTON" && node.getAttribute("aria-haspopup") === "menu";
    }
    if (selector === "button[aria-label]") {
      return node.tagName === "BUTTON" && node.getAttribute("aria-label") !== null;
    }
    if (selector === "button") return node.tagName === "BUTTON";
    if (selector === "[data-rs-hidden-panel]") return node.hasAttribute("data-rs-hidden-panel");
    return false;
  }

  function createElement(tag) {
    const el = {
      nodeType: 1,
      tagName: tag.toUpperCase(),
      childNodes: [],
      parentNode: null,
      attributes: {},
      textContent: "",
    };
    Object.defineProperty(el, "children", {
      get: () => el.childNodes.filter((node) => node.nodeType === 1),
    });
    Object.defineProperty(el, "parentElement", {
      get: () => (el.parentNode && el.parentNode.nodeType === 1 ? el.parentNode : null),
    });
    el.appendChild = (node) => {
      if (node.parentNode) node.parentNode.removeChild(node);
      node.parentNode = el;
      el.childNodes.push(node);
      return node;
    };
    el.removeChild = (node) => {
      const idx = el.childNodes.indexOf(node);
      if (idx >= 0) el.childNodes.splice(idx, 1);
      node.parentNode = null;
    };
    el.setAttribute = (name, value) => {
      el.attributes[name] = String(value);
    };
    el.getAttribute = (name) => (name in el.attributes ? el.attributes[name] : null);
    el.hasAttribute = (name) => name in el.attributes;
    el.removeAttribute = (name) => {
      delete el.attributes[name];
    };
    const walk = (node, visit) => {
      for (const child of node.childNodes) {
        if (child.nodeType !== 1) continue;
        visit(child);
        walk(child, visit);
      }
    };
    el.querySelectorAll = (selector) => {
      const found = [];
      walk(el, (node) => {
        if (matchesSelector(node, selector)) found.push(node);
      });
      return found;
    };
    el.querySelector = (selector) => el.querySelectorAll(selector)[0] ?? null;
    return el;
  }

  const body = createElement("body");
  const documentElement = createElement("html");
  const head = createElement("head");
  const sidebar = createElement("div");
  sidebar.setAttribute("data-slot", "sidebar");
  const nav = createElement("nav");
  sidebar.appendChild(nav);
  body.appendChild(sidebar);

  const addPanelItem = ({ label, isMore = false }) => {
    const wrapper = createElement("div");
    const btn = createElement("button");
    btn.setAttribute("aria-label", label);
    if (isMore) btn.setAttribute("aria-haspopup", "menu");
    btn.textContent = label;
    wrapper.appendChild(btn);
    nav.appendChild(wrapper);
    return { wrapper, btn };
  };

  globalThis.document = {
    documentElement,
    body,
    head,
    createElement,
    querySelectorAll: (selector) => body.querySelectorAll(selector),
    querySelector: (selector) => body.querySelector(selector),
  };
  globalThis.MutationObserver = class MutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      this.observed = null;
      observers.push(this);
    }
    observe(target, options) {
      this.observed = { target, options };
    }
    disconnect() {
      this.disconnected = true;
    }
  };

  return {
    body,
    sidebar,
    nav,
    observers,
    addPanelItem,
    createElement,
    notify: (records = []) => {
      for (const observer of observers) if (!observer.disconnected) observer.callback(records);
    },
  };
}

/**
 * Focused DOM fixture for `installStepAutoAccordion()`.
 *
 * Models `[data-step-process]`, `[data-variant="think"][data-state]`,
 * `[data-tool][data-state]`, `[data-inspect-scope][data-state]`,
 * `[data-disclosure-row]`, `[data-disclosure-header] button[aria-expanded]`,
 * `[data-chat-flow-kind="assistant-step"]`, `button[data-turn-process]`,
 * `[inert]` subcalls, capture-phase `document.addEventListener("click", ..., true)`,
 * and `compareDocumentPosition`.
 */
export function installStepAccordionDom() {
  const observers = [];
  const docCaptureListeners = new Map();

  function hasAncestor(node, predicate) {
    let cursor = node.parentNode;
    while (cursor) {
      if (cursor.nodeType === 1 && predicate(cursor)) return true;
      cursor = cursor.parentNode;
    }
    return false;
  }

  function matchesSimple(node, selector) {
    if (node.nodeType !== 1) return false;
    const s = selector.trim();
    if (s === "[data-step-process]") return node.hasAttribute("data-step-process");
    if (s === "button[aria-expanded][aria-controls]") {
      return node.tagName === "BUTTON" && node.hasAttribute("aria-expanded") && node.hasAttribute("aria-controls");
    }
    if (s === '[data-shimmer="true"]') return node.getAttribute("data-shimmer") === "true";
    if (s === "button[data-turn-process]") return node.tagName === "BUTTON" && node.hasAttribute("data-turn-process");
    if (s === '[data-chat-flow-kind="assistant-step"]') return node.getAttribute("data-chat-flow-kind") === "assistant-step";
    if (s === '[data-chat-flow-kind="tool-call"]') return node.getAttribute("data-chat-flow-kind") === "tool-call";
    if (s === '[data-variant="think"]') return node.getAttribute("data-variant") === "think";
    if (s === '[data-variant="think"][data-state]') {
      return node.getAttribute("data-variant") === "think" && node.hasAttribute("data-state");
    }
    if (s === "[data-variant][data-state]") return node.hasAttribute("data-variant") && node.hasAttribute("data-state");
    if (s === "[data-tool][data-state]") return node.hasAttribute("data-tool") && node.hasAttribute("data-state");
    if (s === "[data-inspect-scope][data-state]") {
      return node.hasAttribute("data-inspect-scope") && node.hasAttribute("data-state");
    }
    if (s === "[data-program-call][data-state]") {
      return node.hasAttribute("data-program-call") && node.hasAttribute("data-state");
    }
    if (s === "[data-disclosure-row][aria-expanded]") {
      return node.hasAttribute("data-disclosure-row") && node.hasAttribute("aria-expanded");
    }
    if (s === "[data-disclosure-header] button[aria-expanded]") {
      return (
        node.tagName === "BUTTON" &&
        node.hasAttribute("aria-expanded") &&
        hasAncestor(node, (el) => el.hasAttribute("data-disclosure-header"))
      );
    }
    if (s === '[role="button"][aria-expanded]') {
      return node.getAttribute("role") === "button" && node.hasAttribute("aria-expanded");
    }
    if (s === "button[aria-expanded]") {
      return node.tagName === "BUTTON" && node.hasAttribute("aria-expanded");
    }
    if (s === "[data-expandable][aria-expanded]") {
      return node.hasAttribute("data-expandable") && node.hasAttribute("aria-expanded");
    }
    if (s === "[data-sample][aria-expanded]") {
      return node.hasAttribute("data-sample") && node.hasAttribute("aria-expanded");
    }
    return false;
  }

  function matchesSelectorList(node, selectorList) {
    const parts = selectorList.split(",");
    for (const part of parts) {
      if (matchesSimple(node, part)) return true;
    }
    return false;
  }

  function createText(value) {
    return { nodeType: 3, parentNode: null, textContent: String(value) };
  }

  let activeElement = null;

  function createElement(tag) {
    const el = {
      nodeType: 1,
      tagName: tag.toUpperCase(),
      childNodes: [],
      parentNode: null,
      attributes: {},
      className: "",
      clickCount: 0,
      onClick: null,
      focusCalls: 0,
      focusOptions: [],
      blurCalls: 0,
      onFocus: null,
      onBlur: null,
      selectionStart: null,
      selectionEnd: null,
      selectionDirection: "none",
    };
    Object.defineProperty(el, "children", {
      get: () => el.childNodes.filter((node) => node.nodeType === 1),
    });
    Object.defineProperty(el, "parentElement", {
      get: () => (el.parentNode && el.parentNode.nodeType === 1 ? el.parentNode : null),
    });
    Object.defineProperty(el, "isConnected", {
      get: () => {
        let cur = el;
        while (cur) {
          if (cur === body) return true;
          cur = cur.parentNode;
        }
        return false;
      },
    });
    Object.defineProperty(el, "textContent", {
      get: () => el.childNodes.map((node) => node.textContent ?? "").join(""),
      set: (value) => {
        el.childNodes = [];
        if (value !== undefined && value !== null && value !== "") {
          el.appendChild(createText(value));
        }
      },
    });
    el.appendChild = (node) => {
      if (node.parentNode) node.parentNode.removeChild(node);
      node.parentNode = el;
      el.childNodes.push(node);
      return node;
    };
    el.removeChild = (node) => {
      const idx = el.childNodes.indexOf(node);
      if (idx >= 0) el.childNodes.splice(idx, 1);
      node.parentNode = null;
      return node;
    };
    el.remove = () => {
      el.parentNode?.removeChild(el);
    };
    el.setAttribute = (name, value) => {
      el.attributes[name] = String(value);
    };
    el.getAttribute = (name) => (name in el.attributes ? el.attributes[name] : null);
    el.hasAttribute = (name) => name in el.attributes;
    el.removeAttribute = (name) => {
      delete el.attributes[name];
    };
    el.click = () => {
      const event = { type: "click", target: el };
      for (const fn of Array.from(docCaptureListeners.get("click") ?? [])) {
        fn(event);
      }
      el.clickCount += 1;
      if (typeof el.onClick === "function") el.onClick(el);
    };
    el.focus = (opts) => {
      el.focusCalls += 1;
      el.focusOptions.push(opts);
      if (activeElement !== el) {
        const prev = activeElement;
        activeElement = el;
        if (prev && prev !== body && prev !== documentElement) {
          prev.blurCalls += 1;
          if (typeof prev.onBlur === "function") prev.onBlur(prev);
        }
        if (typeof el.onFocus === "function") el.onFocus(el);
      }
    };
    el.blur = () => {
      if (activeElement === el) {
        activeElement = body;
        el.blurCalls += 1;
        if (typeof el.onBlur === "function") el.onBlur(el);
      }
    };
    el.setSelectionRange = (start, end, direction = "none") => {
      el.selectionStart = start;
      el.selectionEnd = end;
      el.selectionDirection = direction;
    };
    el.contains = (other) => {
      let cur = other;
      while (cur) {
        if (cur === el) return true;
        cur = cur.parentNode;
      }
      return false;
    };
    el.compareDocumentPosition = (other) => {
      if (el === other) return 0;
      const order = [];
      const walkAll = (node) => {
        order.push(node);
        for (const child of node.childNodes ?? []) walkAll(child);
      };
      walkAll(body);
      const a = order.indexOf(el);
      const b = order.indexOf(other);
      if (a < 0 || b < 0) return 1;
      if (hasAncestor(other, (anc) => anc === el)) return 20;
      if (hasAncestor(el, (anc) => anc === other)) return 10;
      return a < b ? 4 : 2;
    };
    const walk = (node, visit) => {
      for (const child of node.childNodes) {
        if (child.nodeType !== 1) continue;
        visit(child);
        walk(child, visit);
      }
    };
    el.querySelectorAll = (selectorList) => {
      const found = [];
      walk(el, (node) => {
        if (matchesSelectorList(node, selectorList)) found.push(node);
      });
      return found;
    };
    el.querySelector = (selectorList) => el.querySelectorAll(selectorList)[0] ?? null;
    return el;
  }

  const body = createElement("body");
  const documentElement = createElement("html");
  const head = createElement("head");
  activeElement = body;

  globalThis.document = {
    documentElement,
    body,
    head,
    get activeElement() {
      return activeElement;
    },
    createElement,
    createTextNode: createText,
    querySelectorAll: (selectorList) => body.querySelectorAll(selectorList),
    querySelector: (selectorList) => body.querySelector(selectorList),
    addEventListener: (type, fn, capture) => {
      if (capture) {
        let set = docCaptureListeners.get(type);
        if (!set) {
          set = new Set();
          docCaptureListeners.set(type, set);
        }
        set.add(fn);
      }
    },
    removeEventListener: (type, fn, capture) => {
      if (capture) docCaptureListeners.get(type)?.delete(fn);
    },
  };
  globalThis.MutationObserver = class MutationObserver {
    constructor(callback) {
      this.callback = callback;
      this.disconnected = false;
      this.observed = null;
      observers.push(this);
    }
    observe(target, options) {
      this.observed = { target, options };
    }
    disconnect() {
      this.disconnected = true;
    }
  };

  let groupSeq = 0;

  const addGroup = ({ turn = "1", expanded = false, expandedMode = false, shimmer = false, parent = body } = {}) => {
    groupSeq += 1;
    const groupEl = createElement("div");
    groupEl.setAttribute("data-step-process", "");
    if (turn !== null) groupEl.setAttribute("data-chat-turn", String(turn));
    if (expandedMode) groupEl.setAttribute("data-group-expanded-mode", "true");

    const headerWrap = createElement("div");
    const headerBtn = createElement("button");
    headerBtn.setAttribute("aria-expanded", String(expanded));
    headerBtn.setAttribute("aria-controls", `group-body-${groupSeq}`);
    const shimmerEl = createElement("span");
    if (shimmer) shimmerEl.setAttribute("data-shimmer", "true");
    headerBtn.appendChild(shimmerEl);
    headerBtn.onClick = () => {
      const next = headerBtn.getAttribute("aria-expanded") !== "true";
      headerBtn.setAttribute("aria-expanded", String(next));
    };
    headerWrap.appendChild(headerBtn);
    groupEl.appendChild(headerWrap);

    const bodyEl = createElement("div");
    bodyEl.setAttribute("data-step-process-body", "");
    const contentEl = createElement("div");
    contentEl.setAttribute("data-step-process-content", "");
    bodyEl.appendChild(contentEl);
    groupEl.appendChild(bodyEl);
    parent.appendChild(groupEl);

    return {
      groupEl,
      headerBtn,
      shimmerEl,
      bodyEl,
      contentEl,
      setShimmer: (on) => {
        if (on) shimmerEl.setAttribute("data-shimmer", "true");
        else shimmerEl.removeAttribute("data-shimmer");
      },
      setExpanded: (on) => headerBtn.setAttribute("aria-expanded", String(on)),
      get expanded() {
        return headerBtn.getAttribute("aria-expanded") === "true";
      },
      get clicks() {
        return headerBtn.clickCount;
      },
      userClick: () => {
        headerBtn.click();
      },
    };
  };

  const addStep = ({
    parent = body,
    variant,
    tool,
    programCall,
    inspectScope = false,
    state = "running",
    expanded = false,
    toggleKind = "row",
    expandable = true,
    inert = false,
    title = "step",
  } = {}) => {
    const stepEl = createElement("div");
    if (variant) stepEl.setAttribute("data-variant", variant);
    if (tool) stepEl.setAttribute("data-tool", tool);
    if (programCall) stepEl.setAttribute("data-program-call", programCall);
    if (inspectScope) stepEl.setAttribute("data-inspect-scope", "");
    if (state !== null) stepEl.setAttribute("data-state", state);
    if (inert) stepEl.setAttribute("inert", "");

    const headerEl = createElement("div");
    headerEl.setAttribute("data-disclosure-header", "");
    const rowEl = createElement("div");
    rowEl.setAttribute("data-disclosure-row", "");

    let toggleEl;
    if (toggleKind === "button") {
      toggleEl = createElement("button");
      if (expandable) toggleEl.setAttribute("aria-expanded", String(expanded));
      rowEl.appendChild(toggleEl);
    } else {
      toggleEl = rowEl;
      if (expandable) rowEl.setAttribute("aria-expanded", String(expanded));
    }
    const labelSpan = createElement("span");
    labelSpan.textContent = title;
    toggleEl.appendChild(labelSpan);

    toggleEl.onClick = () => {
      if (!toggleEl.hasAttribute("aria-expanded")) return;
      const next = toggleEl.getAttribute("aria-expanded") !== "true";
      toggleEl.setAttribute("aria-expanded", String(next));
    };

    headerEl.appendChild(rowEl);
    stepEl.appendChild(headerEl);
    parent.appendChild(stepEl);

    return {
      stepEl,
      headerEl,
      rowEl,
      toggleEl,
      labelSpan,
      setState: (next) => stepEl.setAttribute("data-state", next),
      setExpanded: (on) => toggleEl.setAttribute("aria-expanded", String(on)),
      setExpandable: (on, nextExpanded = false) => {
        if (on) toggleEl.setAttribute("aria-expanded", String(nextExpanded));
        else toggleEl.removeAttribute("aria-expanded");
      },
      get expanded() {
        return toggleEl.getAttribute("aria-expanded") === "true";
      },
      get clicks() {
        return toggleEl.clickCount;
      },
      userClick: () => {
        const event = { type: "click", target: labelSpan };
        for (const fn of Array.from(docCaptureListeners.get("click") ?? [])) {
          fn(event);
        }
        toggleEl.clickCount += 1;
        if (typeof toggleEl.onClick === "function") toggleEl.onClick(toggleEl);
      },
    };
  };

  /**
   * Models DSH's real `BashRow` (`bash-sample.tsx`):
   * `<div data-inspect-scope><div data-sample="bash" data-variant="bash" data-state={state} aria-expanded={expandable ? open : undefined}>...</div></div>`.
   */
  const addBashRow = ({
    parent = body,
    state = "running",
    expanded = false,
    expandable = true,
    inert = false,
    command = "ls -la",
  } = {}) => {
    const scopeEl = createElement("div");
    scopeEl.setAttribute("data-inspect-scope", "");
    if (inert) scopeEl.setAttribute("inert", "");

    const rowEl = createElement("div");
    rowEl.setAttribute("data-sample", "bash");
    rowEl.setAttribute("data-variant", "bash");
    if (state !== null) rowEl.setAttribute("data-state", state);
    if (expandable) rowEl.setAttribute("aria-expanded", String(expanded));

    const labelSpan = createElement("span");
    labelSpan.textContent = command;
    rowEl.appendChild(labelSpan);

    rowEl.onClick = () => {
      if (!rowEl.hasAttribute("aria-expanded")) return;
      const next = rowEl.getAttribute("aria-expanded") !== "true";
      rowEl.setAttribute("aria-expanded", String(next));
    };

    scopeEl.appendChild(rowEl);
    parent.appendChild(scopeEl);

    return {
      scopeEl,
      stepEl: rowEl,
      toggleEl: rowEl,
      labelSpan,
      setState: (next) => rowEl.setAttribute("data-state", next),
      setExpanded: (on) => rowEl.setAttribute("aria-expanded", String(on)),
      setExpandable: (on, nextExpanded = false) => {
        if (on) rowEl.setAttribute("aria-expanded", String(nextExpanded));
        else rowEl.removeAttribute("aria-expanded");
      },
      get expanded() {
        return rowEl.getAttribute("aria-expanded") === "true";
      },
      get clicks() {
        return rowEl.clickCount;
      },
      userClick: (directOnRow = false) => {
        const event = { type: "click", target: directOnRow ? rowEl : labelSpan };
        for (const fn of Array.from(docCaptureListeners.get("click") ?? [])) {
          fn(event);
        }
        rowEl.clickCount += 1;
        if (typeof rowEl.onClick === "function") rowEl.onClick(rowEl);
      },
    };
  };

  const addAssistantStep = ({ turn = "1", groupPart, text = "", markdown = false, parent = body } = {}) => {
    const stepEl = createElement("div");
    stepEl.setAttribute("data-chat-flow-kind", "assistant-step");
    if (turn !== null) stepEl.setAttribute("data-chat-turn", String(turn));
    if (groupPart) stepEl.setAttribute("data-chat-group-part", groupPart);

    const bodyWrap = createElement("div");
    stepEl.appendChild(bodyWrap);

    const setContent = ({ nextText = "", nextMarkdown = false } = {}) => {
      bodyWrap.childNodes = [];
      if (nextMarkdown) {
        const md = createElement("div");
        md.className = "md-prose";
        if (nextText) {
          const p = createElement("p");
          p.textContent = nextText;
          md.appendChild(p);
        }
        bodyWrap.appendChild(md);
      } else if (nextText) {
        const p = createElement("p");
        p.textContent = nextText;
        bodyWrap.appendChild(p);
      }
    };
    setContent({ nextText: text, nextMarkdown: markdown });
    parent.appendChild(stepEl);

    return {
      stepEl,
      bodyWrap,
      setContent,
    };
  };

  const addTurnProcessButton = ({ turn = "1", parent = body } = {}) => {
    const btn = createElement("button");
    btn.setAttribute("data-turn-process", String(turn));
    parent.appendChild(btn);
    return btn;
  };

  return {
    body,
    observers,
    docCaptureListeners,
    createElement,
    addGroup,
    addStep,
    addBashRow,
    addAssistantStep,
    addTurnProcessButton,
    notify: (records = []) => {
      for (const observer of observers) if (!observer.disconnected) observer.callback(records);
    },
  };
}

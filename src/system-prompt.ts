/**
 * Initial full System prompt disclosure for `conversation.chat.node`.
 *
 * DSH's `isVisibleChatNode` intentionally hides non-sectioned `system-prompt`
 * nodes from the Chat flow. This module registers two lightweight `target: "chat"`
 * definitions (`ui-mod-system-prompt-msg` and `ui-mod-system-prompt-req`) that project
 * only the conversation's initial system prompt as kind `"ui-mod-system-prompt"` with
 * `groupTree: "turn"` and `anchorSeq` placed before Turn 1's first user message,
 * plus a collapsed disclosure renderer (`SystemPromptView`) with expand & copy.
 *
 * Hot-reloadable via `showSystemPrompt` and strictly isolated from the root store.
 */
import { SP_CLASS } from "./styles.ts";
import type { ChatFlowNodeLike, ClientContext, ComponentHooks, ConversationLocationLike, ConversationNodeDefinitionLike, CreateElement, RequestPromptInspectionLike, SystemPromptNodeViewProps, SystemPromptStateLike, UiConversationService } from "./types.ts";

type SpDisposer = () => void;

interface SpRequestPromptState extends RequestPromptInspectionLike {
  readonly anchorSeq: number;
  readonly showsPrompt: boolean;
}

function spBaseSeq(location: ConversationLocationLike | undefined, fallbackSeq: number): number {
  if (location?.kind === "step") {
    return location.turn.start?.seq ?? location.step.start?.seq ?? fallbackSeq;
  }
  if (location?.kind === "turn") {
    return location.turn.start?.seq ?? fallbackSeq;
  }
  return fallbackSeq;
}

function spAnchorSeq(location: ConversationLocationLike | undefined, fallbackSeq: number): number {
  return Math.max(0, spBaseSeq(location, fallbackSeq) - 0.5);
}

function spHiddenNode(
  key: string,
  id: string,
  anchorSeq: number,
  location: ConversationLocationLike,
  text: string,
): ChatFlowNodeLike {
  return {
    key,
    kind: "ui-mod-system-prompt",
    id,
    target: "chat",
    anchorSeq,
    location,
    visibility: "hidden",
    groupTree: "turn",
    data: { text },
  };
}

function spInjectSlot(ctx: ClientContext, owner: string, register: () => SpDisposer): SpDisposer {
  let innerDispose: SpDisposer | null = null;
  const outerDispose = ctx.slots.inject(owner, () => {
    innerDispose = register();
    return () => {
      if (innerDispose !== null) {
        const fn = innerDispose;
        innerDispose = null;
        fn();
      }
    };
  });
  return () => {
    if (typeof outerDispose === "function") outerDispose();
    if (innerDispose !== null) {
      const fn = innerDispose;
      innerDispose = null;
      fn();
    }
  };
}

/** Build the collapsed System prompt disclosure component (no root store). */
export function createSystemPromptView(
  h: CreateElement,
  hooks: ComponentHooks = {},
): (props: SystemPromptNodeViewProps) => unknown {
  const useState = hooks.useState;
  const useEffect = hooks.useEffect;

  function useStateSafe<T>(initial: T | (() => T)): [T, (next: T | ((prev: T) => T)) => void] {
    if (typeof useState === "function") {
      return useState<T>(initial);
    }
    const value = typeof initial === "function" ? (initial as () => T)() : initial;
    return [value, () => {}];
  }

  function useEffectSafe(effect: () => unknown, deps?: readonly unknown[]): void {
    if (typeof useEffect === "function") {
      useEffect(effect, deps);
    }
  }

  function PromptIcon() {
    return h(
      "svg",
      {
        width: 14,
        height: 14,
        viewBox: "0 0 16 16",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.4,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        "aria-hidden": "true",
      },
      h("rect", { x: 2.5, y: 2, width: 11, height: 12, rx: 1.75 }),
      h("path", { d: "M5.2 5.6h5.6M5.2 8.2h5.6M5.2 10.8h3.6" }),
    );
  }

  function ChevronIcon({ direction, className }: { direction: "down" | "up"; className?: string }) {
    return h(
      "svg",
      {
        width: 14,
        height: 14,
        viewBox: "0 0 16 16",
        fill: "none",
        stroke: "currentColor",
        strokeWidth: 1.5,
        strokeLinecap: "round",
        strokeLinejoin: "round",
        className,
        "aria-hidden": "true",
      },
      h("path", { d: direction === "up" ? "M4.5 9.8L8 6.2l3.5 3.6" : "M4.5 6.2L8 9.8l3.5-3.6" }),
    );
  }

  return function SystemPromptView({ node, t }: SystemPromptNodeViewProps): unknown {
    const [open, setOpen] = useStateSafe<boolean>(false);
    const [copied, setCopied] = useStateSafe<boolean>(false);
    const [timerBox] = useStateSafe<{ id: ReturnType<typeof setTimeout> | null }>(() => ({ id: null }));

    useEffectSafe(
      () => () => {
        if (timerBox.id !== null) {
          clearTimeout(timerBox.id);
          timerBox.id = null;
        }
      },
      [timerBox],
    );

    const rawText = node?.data?.text;
    const text = typeof rawText === "string" ? rawText : "";
    if (text.trim() === "") return null;

    const handleCopy = (): void => {
      const clipboard = typeof navigator !== "undefined" ? navigator.clipboard : undefined;
      if (!clipboard || typeof clipboard.writeText !== "function") return;
      const markCopied = (): void => {
        if (timerBox.id !== null) clearTimeout(timerBox.id);
        setCopied(true);
        timerBox.id = setTimeout(() => {
          timerBox.id = null;
          setCopied(false);
        }, 1500);
      };
      try {
        const result = clipboard.writeText(text) as unknown;
        if (result !== null && typeof result === "object" && "then" in result && typeof (result as Promise<unknown>).then === "function") {
          (result as Promise<void>).then(markCopied, () => {});
        } else {
          markCopied();
        }
      } catch {
        // Ignore clipboard errors in restricted contexts.
      }
    };

    const leading = h(
      "span",
      { className: SP_CLASS.leading },
      h("span", { className: SP_CLASS.iconIdle }, h(PromptIcon)),
      h(ChevronIcon, { direction: "down", className: SP_CLASS.chevronHover }),
    );

    const charLabel = t("systemPrompt.chars").replace("{count}", String(text.length));
    const copyLabel = copied ? t("systemPrompt.copied") : t("systemPrompt.copy");

    return h(
      "div",
      { className: SP_CLASS.root, "data-open": open ? "true" : undefined },
      h(
        "button",
        {
          type: "button",
          className: SP_CLASS.toggle,
          "aria-expanded": open,
          "data-ui-mod-system-prompt-toggle": "true",
          onClick: () => setOpen((prev) => !prev),
        },
        leading,
        h("span", { className: SP_CLASS.title }, t("systemPrompt.title")),
        h("span", { className: SP_CLASS.sep, "aria-hidden": "true" }),
        h("span", { className: SP_CLASS.chars }, charLabel),
      ),
      h(
        "div",
        {
          className: SP_CLASS.collapse,
          "aria-hidden": open ? undefined : "true",
        },
        h(
          "div",
          { className: SP_CLASS.collapseInner },
          h(
            "div",
            { className: SP_CLASS.body, "data-ui-mod-system-prompt-body": "true" },
            h(
              "div",
              { className: SP_CLASS.bar },
              h(
                "button",
                {
                  type: "button",
                  className: SP_CLASS.copy,
                  "data-ui-mod-system-prompt-copy": "true",
                  "aria-label": copyLabel,
                  tabIndex: open ? undefined : -1,
                  onClick: handleCopy,
                },
                copyLabel,
              ),
            ),
            h("pre", { className: SP_CLASS.pre }, text),
          ),
        ),
      ),
    );
  };
}

/** Build the two `uiConversation` definitions for the initial system prompt. */
export function createSystemPromptDefinitions(uiConv: UiConversationService): {
  msgDefinition: ConversationNodeDefinitionLike<SystemPromptStateLike>;
  reqDefinition: ConversationNodeDefinitionLike<SpRequestPromptState>;
} {
  const msgDefinition: ConversationNodeDefinitionLike<SystemPromptStateLike> = {
    kind: "ui-mod-system-prompt-msg",
    target: "chat",
    match: (event) =>
      event.type === "system/message" || ("surfaceOp" in event && event.surfaceOp !== "append")
        ? { id: String(event.seq), role: "start" }
        : null,
    start: (_context, match, reader) => {
      if (match.event.type === "assistant/live-chunk") {
        throw new Error("ui-mod-system-prompt-msg requires a durable event");
      }
      return uiConv.inspectSystemPrompt(
        reader.previous<SystemPromptStateLike>("ui-mod-system-prompt-msg")?.state,
        match.event,
      );
    },
    update: (context) => context.state,
    buildViewNode: (context) => {
      const state = context.state?.introduced;
      const isAppendSystem =
        context.start?.event.type === "system/message" && context.start.event.surfaceOp === "append";
      const isUpdate = state?.update === true;
      if (state === undefined || !isAppendSystem || state.text.trim() === "" || isUpdate) {
        const current = context.current.get("chat") as ChatFlowNodeLike | null | undefined;
        if (current?.kind !== "ui-mod-system-prompt") return null;
        return spHiddenNode(context.key, context.id, current.anchorSeq, current.location, current.data.text);
      }
      const location = context.start?.location ?? context.matches[0]?.location ?? { kind: "unresolved" };
      const anchorSeq = spAnchorSeq(location, state.seq);
      return {
        key: context.key,
        kind: "ui-mod-system-prompt",
        id: context.id,
        target: "chat",
        anchorSeq,
        location,
        visibility: "visible",
        groupTree: "turn",
        data: { text: state.text },
      };
    },
  };

  const reqDefinition: ConversationNodeDefinitionLike<SpRequestPromptState> = {
    kind: "ui-mod-system-prompt-req",
    target: "chat",
    match: (event) => (event.type === "request/header" ? { id: String(event.seq), role: "start" } : null),
    start: (_context, match, reader) => {
      if (match.event.type !== "request/header") {
        throw new Error("ui-mod-system-prompt-req start requires request/header");
      }
      const previous = reader.previous<SpRequestPromptState>("ui-mod-system-prompt-req")?.state;
      const systemContext = reader.previous<SystemPromptStateLike>("ui-mod-system-prompt-msg");
      const system = systemContext?.state.effective;
      const location =
        match.location.kind === "step"
          ? { turn: match.location.turn.turn, step: match.location.step.step }
          : {};
      const inspection = uiConv.inspectRequestPrompt(previous?.prompt, match.event, system);
      const systemEvent = systemContext?.matches[0]?.event;
      const shownByMsg =
        system !== undefined &&
        systemEvent?.type === "system/message" &&
        systemEvent.surfaceOp === "append" &&
        system.text.trim() !== "" &&
        ((system.turn === location.turn && system.step === location.step) || (!system.update && previous === undefined));
      const anchorSeq = spAnchorSeq(match.location, match.event.seq);
      return {
        anchorSeq,
        showsPrompt: !shownByMsg && previous === undefined,
        ...inspection,
      };
    },
    update: (context) => context.state,
    buildViewNode: (context) => {
      const state = context.state;
      if (state === undefined) return null;
      const visible = state.showsPrompt && state.prompt.system.trim() !== "";
      if (!visible) {
        const current = context.current.get("chat") as ChatFlowNodeLike | null | undefined;
        if (current?.kind !== "ui-mod-system-prompt") return null;
        return spHiddenNode(context.key, context.id, state.anchorSeq, current.location, state.prompt.system);
      }
      const location = context.start?.location ?? context.matches[0]?.location ?? { kind: "unresolved" };
      return {
        key: context.key,
        kind: "ui-mod-system-prompt",
        id: context.id,
        target: "chat",
        anchorSeq: state.anchorSeq,
        location,
        visibility: "visible",
        groupTree: "turn",
        data: { text: state.prompt.system },
      };
    },
  };

  return { msgDefinition, reqDefinition };
}

/**
 * Optionally mount the initial System prompt disclosure when `uiConversation`
 * is available and `showSystemPrompt` is enabled. Hot-updates on toggle.
 */
export function registerSystemPrompt({
  ctx,
  localeNs,
  h,
  hooks,
  getEnabled,
  subscribeEnabled,
}: {
  ctx: ClientContext;
  localeNs: string;
  h: CreateElement;
  hooks: ComponentHooks;
  getEnabled: () => boolean;
  subscribeEnabled: (listener: () => void) => SpDisposer;
}): void {
  if (typeof ctx.inject !== "function") return;

  const SystemPromptView = createSystemPromptView(h, hooks);

  ctx.inject(["uiConversation"], (subCtx: ClientContext) => {
    const uiConv = subCtx.uiConversation;
    if (!uiConv || typeof uiConv.events?.register !== "function") return;

    const { msgDefinition, reqDefinition } = createSystemPromptDefinitions(uiConv);
    let slotDispose: SpDisposer | null = null;
    let msgDispose: SpDisposer | null = null;
    let reqDispose: SpDisposer | null = null;
    let tornDown = false;

    const mount = (): void => {
      if (tornDown || slotDispose !== null) return;
      slotDispose = spInjectSlot(subCtx, "conversation.chat.node", () =>
        subCtx.slots.register(
          {
            name: "conversation.chat.node",
            key: "ui-mod-system-prompt",
            locale: localeNs,
          },
          SystemPromptView as (props: never) => unknown,
        ),
      );
      msgDispose = uiConv.events.register(msgDefinition);
      reqDispose = uiConv.events.register(reqDefinition);
    };

    const unmount = (): void => {
      // Dispose event definitions before the renderer slot so Chat never falls back to JsonBlock.
      if (reqDispose !== null) {
        const fn = reqDispose;
        reqDispose = null;
        fn();
      }
      if (msgDispose !== null) {
        const fn = msgDispose;
        msgDispose = null;
        fn();
      }
      if (slotDispose !== null) {
        const fn = slotDispose;
        slotDispose = null;
        fn();
      }
    };

    const sync = (): void => {
      if (tornDown) return;
      if (getEnabled() === true) mount();
      else unmount();
    };

    sync();
    const unsubToggle = subscribeEnabled(sync);
    subCtx.effect(
      () => () => {
        tornDown = true;
        unsubToggle();
        unmount();
      },
      "dsh-ui-mod: system-prompt",
    );
  });
}

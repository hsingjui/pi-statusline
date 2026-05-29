import { truncateToWidth } from "@earendil-works/pi-tui";
import type { StatusLineCommandConfig } from "./types";

const UI_KEY = "pi-statusline";

function padLines(lines: string[], padding: number): string[] {
  const pad = " ".repeat(Math.max(0, padding));
  return lines.length === 0 ? [""] : lines.map((line) => `${pad}${line}`);
}

function truncateLine(line: string, maxWidth: number): string {
  // Delegate to pi-tui's width-aware truncation so our column math matches the
  // renderer's `visibleWidth()` assertion exactly. The previous hand-rolled
  // version counted every code unit as width 1, undercounting CJK/emoji
  // (visible width 2) and leaving lines visibly wider than `maxWidth` — which
  // made pi-tui throw a fatal "exceeds terminal width" error and crash the agent.
  return truncateToWidth(line, maxWidth, "");
}

export function clearStatusLineUi(ctx: any): void {
  ctx.ui.setWidget(UI_KEY, undefined);
  ctx.ui.setFooter(undefined);
}

export function applyStatusLineUi(ctx: any, config: StatusLineCommandConfig, lines: string[]): void {
  const padded = padLines(lines, config.padding ?? 0);

  if (config.placement === "widget") {
    ctx.ui.setWidget(UI_KEY, padded, {
      placement: config.widgetPlacement ?? "belowEditor",
    });
    ctx.ui.setFooter(undefined);
    return;
  }

  ctx.ui.setWidget(UI_KEY, undefined);
  ctx.ui.setFooter(() => ({
    render(width: number) {
      return padded.map((line) => truncateLine(line, width));
    },
    invalidate() {
      // static until next refresh
    },
  }));
}

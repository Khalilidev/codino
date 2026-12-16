"""Standalone interactive Codino flowchart studio HTML template."""
from __future__ import annotations

import html
import json

DIFFICULTY_META: dict[str, tuple[str, str]] = {
    "easy": ("آسان", "diff-easy"),
    "medium": ("متوسط", "diff-medium"),
    "hard": ("سخت", "diff-hard"),
}

FLOWCHART_HTML_TEMPLATE = r"""<!DOCTYPE html>
<html lang="fa" dir="rtl" data-theme="light">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <meta name="theme-color" content="#5b4bff" />
  <title>__PAGE_TITLE__ | Codino</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Vazirmatn:wght@400;500;600;700;800;900&display=swap" rel="stylesheet" />
  <style>
    :root {
      --brand: #5b4bff;
      --brand-2: #a855f7;
      --brand-btn: #5b4bff;
      --brand-btn-2: #9333ea;
      --brand-soft: #eeebff;
      --accent: #06b6d4;
      --accent-soft: #ecfeff;
      --success: #059669;
      --success-soft: #ecfdf5;
      --warn: #d97706;
      --warn-soft: #fffbeb;
      --danger: #dc2626;
      --danger-soft: #fef2f2;
      --proc-stroke: #7c3aed;
      --proc-fill: #f5f3ff;

      --bg: #f5f4fb;
      --surface: #ffffff;
      --surface-2: #faf9ff;
      --surface-3: #f1effc;
      --border: #e6e2f2;
      --border-strong: #d5cfee;
      --text: #181a33;
      --text-2: #4d5170;
      --text-3: #7d819b;

      --shadow-sm: 0 1px 2px rgba(26, 24, 74, 0.06), 0 1px 3px rgba(26, 24, 74, 0.05);
      --shadow: 0 5px 18px rgba(26, 24, 74, 0.09), 0 1px 3px rgba(26, 24, 74, 0.05);

      --r-sm: 8px;
      --r: 12px;
      --r-lg: 20px;
      --r-xl: 26px;

      --font: "Vazirmatn", "Segoe UI", Tahoma, system-ui, sans-serif;
      --mono: "Cascadia Code", "JetBrains Mono", Consolas, "Courier New", monospace;
      --grid-dot: rgba(100, 116, 139, 0.22);
    }

    [data-theme="dark"] {
      --brand: #9a8bff;
      --brand-2: #c084fc;
      --brand-btn: #6d5efc;
      --brand-btn-2: #9333ea;
      --brand-soft: #242046;
      --accent: #22d3ee;
      --accent-soft: #0d2b33;
      --success: #34d399;
      --success-soft: #12281f;
      --warn: #fbbf24;
      --warn-soft: #2a2313;
      --danger: #f87171;
      --danger-soft: #2a1517;
      --proc-stroke: #a78bfa;
      --proc-fill: #20193b;

      --bg: #090b1a;
      --surface: #11152a;
      --surface-2: #161b34;
      --surface-3: #1d2340;
      --border: #283052;
      --border-strong: #39436b;
      --text: #e9ecfb;
      --text-2: #b0b8d4;
      --text-3: #7f89a9;

      --shadow-sm: 0 1px 2px rgba(0, 0, 0, 0.32);
      --shadow: 0 6px 18px rgba(0, 0, 0, 0.36);
      --grid-dot: rgba(148, 163, 184, 0.16);
    }

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: var(--font);
      background:
        radial-gradient(1100px 540px at 88% -12%, rgba(91, 75, 255, 0.09), transparent 62%),
        radial-gradient(900px 500px at 4% 16%, rgba(6, 182, 212, 0.06), transparent 58%),
        var(--bg);
      color: var(--text);
      font-size: 15px;
      line-height: 1.8;
      min-height: 100vh;
      display: flex;
      flex-direction: column;
    }

    button, input, textarea { font-family: inherit; font-size: inherit; color: inherit; }
    button { cursor: pointer; }
    code {
      font-family: var(--mono);
      direction: ltr;
      unicode-bidi: embed;
      display: inline-block;
      background: var(--surface-3);
      border: 1px solid var(--border);
      color: var(--brand);
      padding: 0 7px;
      border-radius: 6px;
      font-size: 0.86em;
    }

    .site-header {
      position: sticky;
      top: 0;
      z-index: 60;
      background: rgba(255, 255, 255, 0.86);
      backdrop-filter: saturate(1.6) blur(16px);
      -webkit-backdrop-filter: saturate(1.6) blur(16px);
      border-bottom: 1px solid var(--border);
      box-shadow: var(--shadow-sm);
    }

    [data-theme="dark"] .site-header {
      background: rgba(17, 21, 42, 0.88);
    }

    .header-inner {
      max-width: 1260px;
      margin: 0 auto;
      padding: 12px 20px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 16px;
    }

    .brand { display: flex; align-items: center; gap: 10px; }
    .brand-mark { width: 40px; height: 40px; flex: none; display: block; }
    .brand-text { display: flex; flex-direction: column; line-height: 1.2; }
    .brand-text b {
      font-size: 1.24rem;
      font-weight: 900;
      direction: ltr;
      text-align: right;
      background: linear-gradient(120deg, var(--brand), var(--brand-2));
      -webkit-background-clip: text;
      background-clip: text;
      color: transparent;
    }
    .brand-text small { font-size: 0.72rem; color: var(--text-3); font-weight: 600; }

    .icon-btn {
      width: 40px;
      height: 40px;
      border-radius: 10px;
      border: 1px solid var(--border);
      background: var(--surface);
      color: var(--text-2);
      display: inline-grid;
      place-items: center;
      transition: 0.16s ease;
    }
    .icon-btn:hover { border-color: var(--brand); color: var(--brand); background: var(--surface-2); }
    .icon-btn svg { width: 20px; height: 20px; }
    .i-moon { display: none; }
    [data-theme="dark"] .i-sun { display: none; }
    [data-theme="dark"] .i-moon { display: block; }

    .studio-shell {
      width: 100%;
      max-width: 1260px;
      margin: 20px auto 28px;
      padding: 0 20px;
      display: flex;
      flex-direction: column;
      gap: 16px;
      flex: 1;
    }

    .card {
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--r-lg);
      box-shadow: var(--shadow-sm);
    }

    .brief-card {
      padding: 22px 24px;
      border-radius: var(--r-xl);
      background: linear-gradient(135deg, rgba(91, 75, 255, 0.05), var(--surface) 45%);
      box-shadow: var(--shadow);
    }

    .brief-top {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      margin-bottom: 10px;
    }

    .eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 4px 12px;
      border-radius: 999px;
      background: var(--brand-soft);
      color: var(--brand);
      font-size: 0.76rem;
      font-weight: 700;
    }

    .meta-badges { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; }

    .badge {
      display: inline-flex;
      align-items: center;
      padding: 3px 10px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
      background: var(--surface-3);
      color: var(--text-2);
    }

    .diff-easy { background: var(--success-soft); color: var(--success); }
    .diff-medium { background: var(--warn-soft); color: var(--warn); }
    .diff-hard { background: var(--danger-soft); color: var(--danger); }

    .tag {
      font-size: 0.72rem;
      padding: 2px 8px;
      border-radius: 6px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--text-3);
    }

    .brief-title {
      font-size: clamp(1.2rem, 2.2vw, 1.55rem);
      font-weight: 800;
      margin-bottom: 10px;
      color: var(--text);
    }

    .question-text { font-size: 0.96rem; color: var(--text-2); line-height: 1.95; }
    .question-text p { margin-bottom: 8px; }
    .question-text p:last-child { margin-bottom: 0; }
    .question-text ul, .question-text ol { padding-inline-start: 22px; margin: 6px 0; }

    .tips-callout {
      margin-top: 14px;
      padding: 12px 15px;
      border-radius: var(--r);
      background: var(--warn-soft);
      border: 1px solid rgba(217, 119, 6, 0.25);
      font-size: 0.82rem;
      color: var(--text-2);
    }

    .tips-callout strong { color: var(--warn); display: block; margin-bottom: 4px; font-size: 0.8rem; }
    .tips-callout ul { padding-inline-start: 18px; display: flex; flex-direction: column; gap: 3px; }

    /* 3-Column Flowchart Studio */
    .flow-layout {
      display: grid;
      grid-template-columns: 192px minmax(0, 1fr) 300px;
      gap: 14px;
      align-items: start;
    }

    .flow-tool, .flow-props { padding: 14px; }
    .flow-tool-group + .flow-tool-group {
      border-top: 1px solid var(--border);
      margin-top: 12px;
      padding-top: 12px;
    }

    .flow-tool h3, .flow-props h3 {
      font-size: 0.78rem;
      color: var(--text-3);
      margin-bottom: 8px;
      font-weight: 700;
    }

    .shape-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 7px; }

    .shape-btn {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 5px;
      padding: 9px 5px;
      border: 1px solid var(--border);
      border-radius: 10px;
      background: var(--surface-2);
      color: var(--text-2);
      font-size: 0.7rem;
      font-weight: 700;
      transition: 0.15s ease;
    }

    .shape-btn:hover {
      border-color: var(--brand);
      background: var(--brand-soft);
      color: var(--brand);
      transform: translateY(-1px);
    }

    .shape-btn svg { width: 44px; height: 24px; }

    .action-list { display: flex; flex-direction: column; gap: 6px; }

    .tool-action {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      width: 100%;
      padding: 8px 10px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      border-radius: 9px;
      font-size: 0.78rem;
      font-weight: 600;
      color: var(--text-2);
      transition: 0.15s ease;
    }

    .tool-action:hover:not(:disabled) {
      border-color: var(--brand);
      color: var(--brand);
      background: var(--brand-soft);
    }

    .tool-action.primary {
      background: linear-gradient(135deg, var(--brand-btn), var(--brand-btn-2));
      border-color: transparent;
      color: #ffffff;
      font-weight: 700;
      box-shadow: 0 4px 12px rgba(91, 75, 255, 0.25);
    }

    .tool-action.primary:hover:not(:disabled) { filter: brightness(1.07); color: #ffffff; }

    .tool-action.active {
      background: linear-gradient(135deg, var(--brand-btn), var(--brand-btn-2));
      border-color: transparent;
      color: #ffffff;
    }

    .tool-action.danger:hover:not(:disabled) {
      border-color: var(--danger);
      background: var(--danger-soft);
      color: var(--danger);
    }

    .tool-action:disabled { opacity: 0.45; cursor: not-allowed; }

    .zoom-row {
      display: grid;
      grid-template-columns: 34px 1fr 34px;
      gap: 4px;
      align-items: center;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 9px;
      padding: 3px;
    }

    .zoom-btn {
      height: 30px;
      border: 0;
      border-radius: 7px;
      background: transparent;
      font-weight: 800;
      color: var(--text-2);
    }
    .zoom-btn:hover { background: var(--surface-3); color: var(--brand); }
    .zoom-label {
      text-align: center;
      font-size: 0.76rem;
      font-weight: 700;
      color: var(--text-2);
      border: 0;
      background: transparent;
    }

    .tool-stats {
      margin-top: 12px;
      padding-top: 10px;
      border-top: 1px dashed var(--border);
      font-size: 0.76rem;
      color: var(--text-3);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .stat-row { display: flex; justify-content: space-between; }
    .stat-row b { color: var(--text); }

    /* Canvas Panel */
    .canvas-panel { display: flex; flex-direction: column; overflow: hidden; min-width: 0; }

    .canvas-bar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 10px;
      flex-wrap: wrap;
      padding: 9px 14px;
      background: var(--surface-2);
      border-bottom: 1px solid var(--border);
      font-size: 0.76rem;
      color: var(--text-3);
    }

    .status-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-weight: 700;
      color: var(--text-2);
    }

    .status-dot { width: 8px; height: 8px; border-radius: 50%; background: var(--success); }
    .status-pill.linking .status-dot { background: var(--brand); }
    .status-pill.linking { color: var(--brand); }

    .canvas-wrap {
      position: relative;
      height: clamp(480px, 64vh, 720px);
      background: var(--surface);
      overflow: hidden;
      touch-action: none;
    }

    .flow-svg {
      display: block;
      width: 100%;
      height: 100%;
      user-select: none;
      cursor: grab;
      outline: none;
    }
    .flow-svg:active { cursor: grabbing; }
    .flow-svg.linking-mode { cursor: crosshair; }

    .empty-overlay {
      position: absolute;
      inset: 0;
      display: grid;
      place-items: center;
      text-align: center;
      pointer-events: none;
      padding: 20px;
      color: var(--text-3);
    }
    .empty-overlay[hidden] { display: none; }
    .empty-overlay strong { display: block; font-size: 0.98rem; color: var(--text-2); margin-bottom: 4px; }
    .empty-overlay span { font-size: 0.8rem; }

    .canvas-foot {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      padding: 7px 14px;
      border-top: 1px solid var(--border);
      background: var(--surface-2);
      font-size: 0.72rem;
      color: var(--text-3);
    }

    /* SVG Elements */
    .flow-node { cursor: move; }
    .flow-svg.linking-mode .flow-node { cursor: crosshair; }

    .flow-shape {
      fill: var(--proc-fill);
      stroke: var(--proc-stroke);
      stroke-width: 2.1;
      transition: stroke 0.14s ease, filter 0.14s ease;
    }

    .flow-node:hover .flow-shape { stroke: var(--brand); }
    .flow-node.type-start .flow-shape { fill: var(--success-soft); stroke: var(--success); }
    .flow-node.type-end .flow-shape { fill: var(--danger-soft); stroke: var(--danger); }
    .flow-node.type-io .flow-shape { fill: var(--warn-soft); stroke: var(--warn); }
    .flow-node.type-process .flow-shape { fill: var(--proc-fill); stroke: var(--proc-stroke); }
    .flow-node.type-decision .flow-shape { fill: var(--brand-soft); stroke: var(--brand); }

    .flow-node.selected .flow-shape {
      stroke-width: 3.2;
      filter: drop-shadow(0 0 8px rgba(91, 75, 255, 0.3));
    }

    .flow-node.running .flow-shape {
      stroke: var(--accent);
      stroke-width: 3.6;
      filter: drop-shadow(0 0 11px rgba(6, 182, 212, 0.55));
    }

    .flow-node.link-source .flow-shape {
      stroke: var(--brand);
      stroke-dasharray: 6 4;
      stroke-width: 3;
    }

    .flow-node-text {
      fill: var(--text);
      font-family: var(--font);
      font-size: 12.5px;
      font-weight: 600;
      text-anchor: middle;
      pointer-events: none;
    }

    .flow-edge-hit { fill: none; stroke: transparent; stroke-width: 18; cursor: pointer; }
    .flow-edge-line { fill: none; stroke: var(--text-3); stroke-width: 2.1; pointer-events: none; }
    .flow-edge:hover .flow-edge-line { stroke: var(--brand); }
    .flow-edge.selected .flow-edge-line { stroke: var(--brand); stroke-width: 3; }

    .edge-label-bg { fill: var(--surface); stroke: var(--border-strong); stroke-width: 1.2; }
    .flow-edge.selected .edge-label-bg { fill: var(--brand-soft); stroke: var(--brand); }
    .edge-label-text { fill: var(--text-2); font-family: var(--font); font-size: 11px; font-weight: 700; text-anchor: middle; pointer-events: none; }

    /* Properties & Runner Panel */
    .props-empty { font-size: 0.8rem; color: var(--text-3); line-height: 1.85; }
    .props-empty ul { margin-top: 8px; padding-inline-start: 18px; display: flex; flex-direction: column; gap: 4px; }

    .prop-head { display: flex; align-items: center; justify-content: space-between; margin-bottom: 10px; }

    .type-pill {
      font-size: 0.74rem;
      font-weight: 700;
      padding: 3px 10px;
      border-radius: 999px;
      background: var(--proc-fill);
      color: var(--proc-stroke);
    }
    .type-pill.type-start { background: var(--success-soft); color: var(--success); }
    .type-pill.type-end { background: var(--danger-soft); color: var(--danger); }
    .type-pill.type-io { background: var(--warn-soft); color: var(--warn); }
    .type-pill.type-decision { background: var(--brand-soft); color: var(--brand); }

    .prop-label { display: block; font-size: 0.76rem; font-weight: 700; color: var(--text-2); margin: 10px 0 6px; }

    .prop-input {
      width: 100%;
      padding: 9px 11px;
      border-radius: 9px;
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text);
      font-size: 0.86rem;
      resize: vertical;
    }

    .prop-input:focus {
      outline: none;
      border-color: var(--brand);
      box-shadow: 0 0 0 3px rgba(91, 75, 255, 0.14);
    }

    .quick-chips { display: flex; flex-wrap: wrap; gap: 6px; margin-top: 8px; }
    .chip-btn {
      border: 1px solid var(--border);
      background: var(--surface-2);
      color: var(--text-2);
      padding: 4px 10px;
      border-radius: 999px;
      font-size: 0.75rem;
      font-weight: 700;
    }
    .chip-btn:hover { border-color: var(--brand); background: var(--brand-soft); color: var(--brand); }

    .prop-actions {
      display: flex;
      flex-direction: column;
      gap: 7px;
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }

    .edge-route {
      font-size: 0.78rem;
      background: var(--surface-2);
      border: 1px solid var(--border);
      border-radius: 9px;
      padding: 8px 10px;
      color: var(--text-2);
    }

    .runner-box {
      margin-top: 14px;
      padding-top: 12px;
      border-top: 1px solid var(--border);
    }

    .runner-banner {
      padding: 9px 11px;
      border-radius: 10px;
      font-size: 0.78rem;
      font-weight: 700;
      margin-bottom: 8px;
    }
    .runner-banner.ok { background: var(--success-soft); color: var(--success); border: 1px solid rgba(5, 150, 105, 0.25); }
    .runner-banner.warn { background: var(--warn-soft); color: var(--warn); border: 1px solid rgba(217, 119, 6, 0.25); }
    .runner-banner.err { background: var(--danger-soft); color: var(--danger); border: 1px solid rgba(220, 38, 38, 0.25); }

    .runner-list {
      list-style: none;
      display: flex;
      flex-direction: column;
      gap: 5px;
      max-height: 220px;
      overflow-y: auto;
      font-size: 0.75rem;
    }

    .runner-list li {
      padding: 6px 9px;
      border-radius: 8px;
      background: var(--surface-2);
      border: 1px solid var(--border);
      color: var(--text-2);
      line-height: 1.65;
    }

    .runner-list li.err-item {
      background: var(--danger-soft);
      border-color: rgba(220, 38, 38, 0.25);
      color: var(--danger);
    }

    .site-footer {
      border-top: 1px solid var(--border);
      background: var(--surface);
      padding: 18px 20px;
      text-align: center;
      font-size: 0.82rem;
      color: var(--text-3);
      margin-top: auto;
    }

    @media (max-width: 1020px) {
      .flow-layout { grid-template-columns: 1fr; }
      .shape-grid { grid-template-columns: repeat(5, 1fr); }
      .canvas-wrap { height: 56vh; min-height: 380px; }
    }

    @media (max-width: 620px) {
      .shape-grid { grid-template-columns: repeat(3, 1fr); }
      .brief-card { padding: 18px; }
    }

    @media print {
      .site-header, .flow-tool, .flow-props, .canvas-bar, .canvas-foot, .site-footer {
        display: none !important;
      }
      body { background: #ffffff; }
      .flow-layout { display: block; }
      .card { box-shadow: none; border: 1px solid #cbd5e1; }
      .canvas-wrap { height: 560px; }
    }
  </style>
</head>
<body>
  <header class="site-header">
    <div class="header-inner">
      <div class="brand">
        <svg class="brand-mark" viewBox="0 0 48 48" fill="none" aria-hidden="true">
          <defs>
            <linearGradient id="codinoGrad" x1="0" y1="0" x2="48" y2="48">
              <stop stop-color="#5b4bff" />
              <stop offset="1" stop-color="#a855f7" />
            </linearGradient>
          </defs>
          <rect width="48" height="48" rx="13" fill="url(#codinoGrad)" />
          <path d="M19 15 9 24l10 9M29 15l10 9-10 9" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
          <circle cx="36" cy="12" r="3" fill="#ffd166" />
        </svg>
        <div class="brand-text">
          <b>Codino</b>
          <small>کارگاه تعاملی طراحی و اجرای فلوچارت</small>
        </div>
      </div>
      <button type="button" class="icon-btn" id="themeToggle" title="تغییر پوسته روشن/تیره" aria-label="تغییر پوسته">
        <svg class="i-sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke-linecap="round" />
        </svg>
        <svg class="i-moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">
          <path d="M20 14.5A8 8 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z" stroke-linejoin="round" />
        </svg>
      </button>
    </div>
  </header>

  <main class="studio-shell">
    <section class="card brief-card">
      <div class="brief-top">
        <span class="eyebrow">کارگاه الگوریتم و فلوچارت</span>
        <div class="meta-badges">
          <span class="badge __DIFF_CLASS__">__DIFF_LABEL__</span>
          <span class="badge">موضوع: __TOPIC__</span>
          __TAGS_HTML__
        </div>
      </div>
      <h1 class="brief-title">__PAGE_TITLE__</h1>
      <div class="question-text">
        __QUESTION_HTML__
      </div>
      <div class="tips-callout">
        <strong>نکات کلیدی طراحی فلوچارت</strong>
        <ul>
          __TIPS_HTML__
        </ul>
      </div>
    </section>

    <section class="flow-layout" aria-label="محیط رسم و اجرای فلوچارت">
      <aside class="card flow-tool">
        <div class="flow-tool-group">
          <h3>افزودن بلوک</h3>
          <div class="shape-grid">
            <button type="button" class="shape-btn" data-add="start">
              <svg viewBox="0 0 54 28"><rect x="3" y="4" width="48" height="20" rx="10" fill="var(--success-soft)" stroke="var(--success)" stroke-width="2" /></svg>
              <span>شروع</span>
            </button>
            <button type="button" class="shape-btn" data-add="io">
              <svg viewBox="0 0 54 28"><polygon points="11,4 51,4 43,24 3,24" fill="var(--warn-soft)" stroke="var(--warn)" stroke-width="2" /></svg>
              <span>ورودی/خروجی</span>
            </button>
            <button type="button" class="shape-btn" data-add="process">
              <svg viewBox="0 0 54 28"><rect x="4" y="4" width="46" height="20" rx="4" fill="var(--proc-fill)" stroke="var(--proc-stroke)" stroke-width="2.1" /></svg>
              <span>پردازش</span>
            </button>
            <button type="button" class="shape-btn" data-add="decision">
              <svg viewBox="0 0 54 28"><polygon points="27,2 51,14 27,26 3,14" fill="var(--brand-soft)" stroke="var(--brand)" stroke-width="2" /></svg>
              <span>شرط</span>
            </button>
            <button type="button" class="shape-btn" data-add="end">
              <svg viewBox="0 0 54 28"><rect x="3" y="4" width="48" height="20" rx="10" fill="var(--danger-soft)" stroke="var(--danger)" stroke-width="2" /></svg>
              <span>پایان</span>
            </button>
          </div>
        </div>

        <div class="flow-tool-group">
          <h3>بررسی و اجرا</h3>
          <div class="action-list">
            <button type="button" class="tool-action primary" id="btnCheckRun">
              <span>بررسی و اجرای فلوچارت</span>
              <span>▶</span>
            </button>
            <button type="button" class="tool-action" id="btnConnectMode">
              <span>حالت اتصال فلش</span>
              <span id="connectBadge">خاموش</span>
            </button>
            <button type="button" class="tool-action" id="btnUndo" disabled>
              <span>بازگشت (Undo)</span>
              <span>Ctrl+Z</span>
            </button>
            <button type="button" class="tool-action" id="btnExportSvg">
              <span>دانلود تصویر SVG</span>
              <span>↓</span>
            </button>
            <button type="button" class="tool-action danger" id="btnClear">
              <span>پاک کردن بوم</span>
              <span>×</span>
            </button>
          </div>
        </div>

        <div class="flow-tool-group">
          <h3>بزرگ‌نمایی</h3>
          <div class="zoom-row">
            <button type="button" class="zoom-btn" id="btnZoomOut" title="کوچک‌نمایی">-</button>
            <button type="button" class="zoom-label" id="btnZoomReset" title="بازنشانی نما">100%</button>
            <button type="button" class="zoom-btn" id="btnZoomIn" title="بزرگ‌نمایی">+</button>
          </div>
        </div>

        <div class="tool-stats">
          <div class="stat-row"><span>تعداد بلوک‌ها</span><b id="statNodes">0</b></div>
          <div class="stat-row"><span>تعداد اتصال‌ها</span><b id="statEdges">0</b></div>
        </div>
      </aside>

      <div class="card canvas-panel">
        <div class="canvas-bar">
          <span class="status-pill" id="canvasStatus">
            <span class="status-dot"></span>
            <span id="statusText">آماده رسم — ذخیره خودکار فعال</span>
          </span>
          <span>برای جابه‌جایی صفحه، فضای خالی بوم را بکشید</span>
        </div>

        <div class="canvas-wrap">
          <div class="empty-overlay" id="emptyOverlay">
            <div>
              <strong>بوم فلوچارت آماده طراحی است</strong>
              <span>برای شروع، از جعبه ابزار سمت راست یک بلوک اضافه کنید.</span>
            </div>
          </div>
          <svg id="flowSvg" class="flow-svg" viewBox="0 0 920 560" tabindex="0" aria-label="بوم رسم فلوچارت">
            <defs>
              <pattern id="gridPattern" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.2" fill="var(--grid-dot)" />
              </pattern>
              <marker id="arrowHead" markerWidth="10" markerHeight="10" refX="8" refY="3.5" orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L9,3.5 L0,7 Z" fill="var(--text-3)" />
              </marker>
              <marker id="arrowHeadSelected" markerWidth="10" markerHeight="10" refX="8" refY="3.5" orient="auto" markerUnits="strokeWidth">
                <path d="M0,0 L9,3.5 L0,7 Z" fill="var(--brand)" />
              </marker>
            </defs>
            <rect id="gridBg" x="-4000" y="-4000" width="8000" height="8000" fill="url(#gridPattern)" />
            <g id="edgesLayer"></g>
            <g id="nodesLayer"></g>
          </svg>
        </div>

        <div class="canvas-foot">
          <span>کلیک روی بلوک برای ویرایش متن | کلید Delete برای حذف مورد انتخاب‌شده</span>
          <span>تغییرات در مرورگر ذخیره می‌شوند</span>
        </div>
      </div>

      <aside class="card flow-props" id="propsPanel" aria-label="تنظیمات و اجرای فلوچارت"></aside>
    </section>
  </main>

  <footer class="site-footer">
    Codino — مسیر یادگیری مبانی برنامه‌نویسی، گام‌به‌گام و با تمرین
  </footer>

  <script>
    (function () {
      const STORAGE_KEY = "codino_flowchart_" + __STORAGE_KEY_JSON__;
      const THEME_KEY = "codino_theme";
      const SVG_NS = "http://www.w3.org/2000/svg";

      const TYPE_CONFIG = {
        start: { label: "شروع", defaultText: "شروع", w: 136, h: 48 },
        io: { label: "ورودی / خروجی", defaultText: "خواندن ورودی", w: 168, h: 56 },
        process: { label: "پردازش", defaultText: "عملیات پردازش", w: 164, h: 56 },
        decision: { label: "تصمیم (شرط)", defaultText: "شرط ؟", w: 170, h: 88 },
        end: { label: "پایان", defaultText: "پایان", w: 136, h: 48 }
      };

      const state = {
        nodes: [],
        edges: [],
        selected: null,
        runningNodeId: null,
        connectMode: false,
        linkFromId: null,
        zoom: 1,
        viewX: 0,
        viewY: 0,
        history: [],
        checkReport: null
      };

      const BASE_W = 920;
      const BASE_H = 560;

      const svg = document.getElementById("flowSvg");
      const edgesLayer = document.getElementById("edgesLayer");
      const nodesLayer = document.getElementById("nodesLayer");
      const propsPanel = document.getElementById("propsPanel");
      const emptyOverlay = document.getElementById("emptyOverlay");
      const statNodes = document.getElementById("statNodes");
      const statEdges = document.getElementById("statEdges");
      const btnConnectMode = document.getElementById("btnConnectMode");
      const connectBadge = document.getElementById("connectBadge");
      const btnUndo = document.getElementById("btnUndo");
      const btnZoomReset = document.getElementById("btnZoomReset");
      const canvasStatus = document.getElementById("canvasStatus");
      const statusText = document.getElementById("statusText");

      // Theme setup
      const savedTheme = localStorage.getItem(THEME_KEY) || "light";
      document.documentElement.setAttribute("data-theme", savedTheme);
      document.getElementById("themeToggle").addEventListener("click", function () {
        const cur = document.documentElement.getAttribute("data-theme");
        const next = cur === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        localStorage.setItem(THEME_KEY, next);
      });

      function uid(prefix) {
        return prefix + "_" + Math.random().toString(36).slice(2, 9);
      }

      function snap(val) {
        return Math.round(val / 10) * 10;
      }

      function snapshot() {
        state.history.push(JSON.stringify({ nodes: state.nodes, edges: state.edges }));
        if (state.history.length > 40) state.history.shift();
        btnUndo.disabled = state.history.length === 0;
      }

      function persist() {
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes: state.nodes, edges: state.edges }));
        } catch (e) {}
      }

      function loadSaved() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return;
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
            state.nodes = parsed.nodes;
            state.edges = parsed.edges;
          }
        } catch (e) {}
      }

      function updateViewBox() {
        const w = BASE_W / state.zoom;
        const h = BASE_H / state.zoom;
        svg.setAttribute("viewBox", state.viewX + " " + state.viewY + " " + w + " " + h);
        btnZoomReset.textContent = Math.round(state.zoom * 100) + "%";
      }

      function clientToSvg(clientX, clientY) {
        const pt = svg.createSVGPoint();
        pt.x = clientX;
        pt.y = clientY;
        const ctm = svg.getScreenCTM();
        return ctm ? pt.matrixTransform(ctm.inverse()) : { x: 0, y: 0 };
      }

      function createSvgEl(tag, attrs) {
        const el = document.createElementNS(SVG_NS, tag);
        for (const k in attrs) {
          el.setAttribute(k, String(attrs[k]));
        }
        return el;
      }

      function getNode(id) {
        return state.nodes.find(function (n) { return n.id === id; });
      }

      function getPorts(node) {
        const cfg = TYPE_CONFIG[node.type] || TYPE_CONFIG.process;
        const hw = cfg.w / 2;
        const hh = cfg.h / 2;
        return {
          top: { x: node.x, y: node.y - hh },
          bottom: { x: node.x, y: node.y + hh },
          left: { x: node.x - hw, y: node.y },
          right: { x: node.x + hw, y: node.y }
        };
      }

      function pickEndpoints(fromNode, toNode) {
        const pFrom = getPorts(fromNode);
        const pTo = getPorts(toNode);
        const dx = toNode.x - fromNode.x;
        const dy = toNode.y - fromNode.y;

        if (dy > 35 && Math.abs(dy) >= Math.abs(dx) * 0.7) {
          return { a: pFrom.bottom, b: pTo.top, curved: false };
        }
        if (dy < -35 && Math.abs(dy) >= Math.abs(dx) * 0.7) {
          const useRight = dx >= 0;
          return {
            a: useRight ? pFrom.right : pFrom.left,
            b: useRight ? pTo.right : pTo.left,
            curved: true,
            side: useRight ? 1 : -1
          };
        }
        if (dx >= 0) {
          return { a: pFrom.right, b: pTo.left, curved: false };
        }
        return { a: pFrom.left, b: pTo.right, curved: false };
      }

      function wrapLines(text, maxChars) {
        const clean = String(text || "").trim();
        if (!clean) return ["..."];
        const rawLines = clean.split("\n");
        const result = [];
        for (let i = 0; i < rawLines.length; i++) {
          const words = rawLines[i].split(/\s+/);
          let current = "";
          for (let j = 0; j < words.length; j++) {
            const candidate = current ? current + " " + words[j] : words[j];
            if (candidate.length > maxChars && current) {
              result.push(current);
              current = words[j];
            } else {
              current = candidate;
            }
          }
          if (current) result.push(current);
        }
        return result.slice(0, 3);
      }

      function buildShapeElement(node) {
        const cfg = TYPE_CONFIG[node.type] || TYPE_CONFIG.process;
        const hw = cfg.w / 2;
        const hh = cfg.h / 2;

        if (node.type === "start" || node.type === "end") {
          return createSvgEl("rect", {
            x: -hw, y: -hh, width: cfg.w, height: cfg.h, rx: hh, ry: hh, class: "flow-shape"
          });
        }
        if (node.type === "io") {
          const skew = 16;
          const pts = (-hw + skew) + "," + (-hh) + " " + hw + "," + (-hh) + " " + (hw - skew) + "," + hh + " " + (-hw) + "," + hh;
          return createSvgEl("polygon", { points: pts, class: "flow-shape" });
        }
        if (node.type === "decision") {
          const pts = "0," + (-hh) + " " + hw + ",0 0," + hh + " " + (-hw) + ",0";
          return createSvgEl("polygon", { points: pts, class: "flow-shape" });
        }
        return createSvgEl("rect", {
          x: -hw, y: -hh, width: cfg.w, height: cfg.h, rx: 10, ry: 10, class: "flow-shape"
        });
      }

      function renderEdges() {
        edgesLayer.innerHTML = "";
        for (let i = 0; i < state.edges.length; i++) {
          const edge = state.edges[i];
          const fromNode = getNode(edge.from);
          const toNode = getNode(edge.to);
          if (!fromNode || !toNode) continue;

          const isSel = state.selected && state.selected.kind === "edge" && state.selected.id === edge.id;
          const g = createSvgEl("g", {
            class: "flow-edge" + (isSel ? " selected" : ""),
            "data-edge-id": edge.id
          });

          const ep = pickEndpoints(fromNode, toNode);
          let pathD = "";
          let midX = (ep.a.x + ep.b.x) / 2;
          let midY = (ep.a.y + ep.b.y) / 2;

          if (ep.curved) {
            const offset = 85 * ep.side;
            const cx = Math.max(ep.a.x, ep.b.x) * (ep.side > 0 ? 1 : 0) + Math.min(ep.a.x, ep.b.x) * (ep.side < 0 ? 1 : 0) + offset;
            const cy = (ep.a.y + ep.b.y) / 2;
            pathD = "M " + ep.a.x + " " + ep.a.y + " Q " + cx + " " + cy + " " + ep.b.x + " " + ep.b.y;
            midX = 0.25 * ep.a.x + 0.5 * cx + 0.25 * ep.b.x;
            midY = 0.25 * ep.a.y + 0.5 * cy + 0.25 * ep.b.y;
          } else {
            pathD = "M " + ep.a.x + " " + ep.a.y + " L " + ep.b.x + " " + ep.b.y;
          }

          g.appendChild(createSvgEl("path", { d: pathD, class: "flow-edge-hit" }));
          g.appendChild(createSvgEl("path", {
            d: pathD,
            class: "flow-edge-line",
            "marker-end": isSel ? "url(#arrowHeadSelected)" : "url(#arrowHead)"
          }));

          if (edge.label && edge.label.trim()) {
            const txt = edge.label.trim();
            const boxW = Math.max(40, txt.length * 8 + 18);
            g.appendChild(createSvgEl("rect", {
              x: midX - boxW / 2,
              y: midY - 12,
              width: boxW,
              height: 24,
              rx: 7,
              class: "edge-label-bg"
            }));
            const tEl = createSvgEl("text", { x: midX, y: midY + 4, class: "edge-label-text" });
            tEl.textContent = txt;
            g.appendChild(tEl);
          }

          g.addEventListener("pointerdown", function (ev) {
            ev.stopPropagation();
            state.selected = { kind: "edge", id: edge.id };
            render();
          });

          edgesLayer.appendChild(g);
        }
      }

      function renderNodes() {
        nodesLayer.innerHTML = "";
        for (let i = 0; i < state.nodes.length; i++) {
          const node = state.nodes[i];
          const isSel = state.selected && state.selected.kind === "node" && state.selected.id === node.id;
          const isRun = state.runningNodeId === node.id;
          const isSrc = state.linkFromId === node.id;
          const g = createSvgEl("g", {
            class: "flow-node type-" + node.type +
              (isSel ? " selected" : "") +
              (isRun ? " running" : "") +
              (isSrc ? " link-source" : ""),
            transform: "translate(" + node.x + "," + node.y + ")",
            "data-node-id": node.id
          });

          g.appendChild(buildShapeElement(node));

          const maxChars = node.type === "decision" ? 16 : 20;
          const lines = wrapLines(node.text, maxChars);
          const lineHeight = 17;
          const startY = -((lines.length - 1) * lineHeight) / 2 + 4;
          const textEl = createSvgEl("text", { x: 0, y: startY, class: "flow-node-text" });

          for (let j = 0; j < lines.length; j++) {
            const tspan = createSvgEl("tspan", { x: 0, dy: j === 0 ? 0 : lineHeight });
            tspan.textContent = lines[j];
            textEl.appendChild(tspan);
          }
          g.appendChild(textEl);

          g.addEventListener("pointerdown", function (ev) {
            ev.stopPropagation();
            handleNodePointerDown(ev, node);
          });

          nodesLayer.appendChild(g);
        }
      }

      function setConnectMode(enabled, sourceId) {
        state.connectMode = enabled;
        state.linkFromId = enabled ? (sourceId || null) : null;
        btnConnectMode.classList.toggle("active", enabled);
        connectBadge.textContent = enabled ? "فعال" : "خاموش";
        svg.classList.toggle("linking-mode", enabled);
        canvasStatus.classList.toggle("linking", enabled);
        if (!enabled) {
          statusText.textContent = "آماده رسم — ذخیره خودکار فعال";
        } else if (state.linkFromId) {
          statusText.textContent = "حالت اتصال: روی بلوک مقصد کلیک کنید";
        } else {
          statusText.textContent = "حالت اتصال: ابتدا بلوک مبدأ را انتخاب کنید";
        }
      }

      function addEdge(fromId, toId) {
        if (fromId === toId) return;
        const exists = state.edges.some(function (e) { return e.from === fromId && e.to === toId; });
        if (exists) return;
        snapshot();
        const fromNode = getNode(fromId);
        let defaultLabel = "";
        if (fromNode && fromNode.type === "decision") {
          const outCount = state.edges.filter(function (e) { return e.from === fromId; }).length;
          defaultLabel = outCount === 0 ? "بله" : (outCount === 1 ? "خیر" : "");
        }
        const edge = { id: uid("e"), from: fromId, to: toId, label: defaultLabel };
        state.edges.push(edge);
        state.selected = { kind: "edge", id: edge.id };
        persist();
      }

      let dragState = null;

      function handleNodePointerDown(ev, node) {
        if (state.connectMode) {
          if (!state.linkFromId) {
            state.linkFromId = node.id;
            state.selected = { kind: "node", id: node.id };
            statusText.textContent = "حالت اتصال: حالا روی بلوک مقصد کلیک کنید";
            render();
          } else if (state.linkFromId === node.id) {
            setConnectMode(false);
            render();
          } else {
            addEdge(state.linkFromId, node.id);
            setConnectMode(false);
            render();
          }
          return;
        }

        state.selected = { kind: "node", id: node.id };
        const pt = clientToSvg(ev.clientX, ev.clientY);
        dragState = {
          kind: "node",
          node: node,
          offsetX: node.x - pt.x,
          offsetY: node.y - pt.y,
          moved: false
        };
        svg.setPointerCapture(ev.pointerId);
        render();
      }

      svg.addEventListener("pointerdown", function (ev) {
        if (ev.target === svg || ev.target.id === "gridBg") {
          if (state.connectMode) setConnectMode(false);
          state.selected = null;
          dragState = {
            kind: "pan",
            startClientX: ev.clientX,
            startClientY: ev.clientY,
            startViewX: state.viewX,
            startViewY: state.viewY
          };
          svg.setPointerCapture(ev.pointerId);
          render();
        }
      });

      svg.addEventListener("pointermove", function (ev) {
        if (!dragState) return;
        if (dragState.kind === "node") {
          const pt = clientToSvg(ev.clientX, ev.clientY);
          const nx = snap(pt.x + dragState.offsetX);
          const ny = snap(pt.y + dragState.offsetY);
          if (nx !== dragState.node.x || ny !== dragState.node.y) {
            if (!dragState.moved) {
              snapshot();
              dragState.moved = true;
            }
            dragState.node.x = nx;
            dragState.node.y = ny;
            renderEdges();
            renderNodes();
          }
        } else if (dragState.kind === "pan") {
          const rect = svg.getBoundingClientRect();
          const scaleX = (BASE_W / state.zoom) / rect.width;
          const scaleY = (BASE_H / state.zoom) / rect.height;
          state.viewX = dragState.startViewX - (ev.clientX - dragState.startClientX) * scaleX;
          state.viewY = dragState.startViewY - (ev.clientY - dragState.startClientY) * scaleY;
          updateViewBox();
        }
      });

      svg.addEventListener("pointerup", function () {
        if (dragState && dragState.kind === "node" && dragState.moved) {
          persist();
        }
        dragState = null;
      });

      function deleteSelected() {
        if (!state.selected) return;
        snapshot();
        if (state.selected.kind === "node") {
          const id = state.selected.id;
          state.nodes = state.nodes.filter(function (n) { return n.id !== id; });
          state.edges = state.edges.filter(function (e) { return e.from !== id && e.to !== id; });
        } else if (state.selected.kind === "edge") {
          const id = state.selected.id;
          state.edges = state.edges.filter(function (e) { return e.id !== id; });
        }
        state.selected = null;
        persist();
        render();
      }

      // Check & Step-by-step Simulation
      function checkAndSimulateFlowchart() {
        const errors = [];
        const logs = [];
        const starts = state.nodes.filter(function (n) { return n.type === "start"; });
        const ends = state.nodes.filter(function (n) { return n.type === "end"; });

        if (starts.length !== 1) {
          errors.push("باید دقیقاً یک بلوک «شروع» وجود داشته باشد (فعلی: " + starts.length + ").");
        }
        if (ends.length < 1) {
          errors.push("حداقل یک بلوک «پایان» لازم است.");
        }

        state.nodes.forEach(function (n) {
          if (n.type !== "start" && n.type !== "end" && !String(n.text || "").trim()) {
            errors.push("بلوک «" + (TYPE_CONFIG[n.type] ? TYPE_CONFIG[n.type].label : n.type) + "» متن خالی دارد.");
          }
          const hasIn = state.edges.some(function (e) { return e.to === n.id; });
          const hasOut = state.edges.some(function (e) { return e.from === n.id; });
          if (n.type !== "start" && !hasIn) {
            errors.push("بلوک «" + (n.text || "بدون متن") + "» هیچ فلش ورودی ندارد.");
          }
          if (n.type !== "end" && !hasOut) {
            errors.push("بلوک «" + (n.text || "بدون متن") + "» هیچ فلش خروجی ندارد.");
          }
          if (n.type === "decision") {
            const outEdges = state.edges.filter(function (e) { return e.from === n.id; });
            if (outEdges.length < 2) {
              errors.push("شرط «" + (n.text || "بدون متن") + "» باید حداقل دو شاخه خروجی (بله/خیر) داشته باشد.");
            }
          }
        });

        if (starts.length === 1 && ends.length >= 1) {
          const endIds = new Set(ends.map(function (e) { return e.id; }));
          let current = starts[0];
          let steps = 0;
          const maxSteps = 30;
          let hitLoopLimit = false;

          logs.push("شروع اجرا از بلوک: «" + (current.text || "شروع") + "»");

          while (current && !endIds.has(current.id)) {
            steps++;
            if (steps > maxSteps) {
              hitLoopLimit = true;
              errors.push("اجرا پس از " + maxSteps + " گام متوقف شد (احتمال حلقه بی‌نهایت یا مسیر ناقص).");
              break;
            }

            const outEdges = state.edges.filter(function (e) { return e.from === current.id; });
            if (!outEdges.length) {
              errors.push("مسیر در بلوک «" + (current.text || current.type) + "» بدون خروجی متوقف شد.");
              break;
            }

            let chosenEdge = outEdges[0];
            if (current.type === "decision") {
              const ans = prompt("شرط: «" + current.text + "»\nنتیجه این شرط «بله» است یا «خیر»؟ (بله / خیر)", "بله");
              if (ans === null) {
                logs.push("اجرا توسط کاربر لغو شد.");
                break;
              }
              const norm = ans.trim().toLowerCase();
              const isYes = ["بله", "yes", "true", "1", "درست"].indexOf(norm) !== -1;
              const matched = outEdges.find(function (e) {
                const lbl = String(e.label || "").trim().toLowerCase();
                if (isYes) return ["بله", "yes", "true", "1", "درست"].indexOf(lbl) !== -1;
                return ["خیر", "نه", "no", "false", "0", "نادرست"].indexOf(lbl) !== -1;
              });
              chosenEdge = matched || outEdges[0];
              logs.push("گام " + steps + ": شرط «" + current.text + "» → مسیر «" + (chosenEdge.label || "پیش‌فرض") + "»");
            } else if (current.type === "io") {
              const val = prompt("ورودی/خروجی: «" + current.text + "»\nمقدار تستی را وارد کنید (اختیاری):", "");
              logs.push("گام " + steps + ": «" + current.text + "»" + (val ? " [مقدار: " + val + "]" : ""));
            } else {
              logs.push("گام " + steps + ": «" + current.text + "»");
            }

            const nextNode = getNode(chosenEdge.to);
            if (!nextNode) {
              errors.push("مقصد اتصال نامعتبر است.");
              break;
            }
            current = nextNode;
          }

          if (current && endIds.has(current.id) && !hitLoopLimit) {
            logs.push("پایان اجرا در بلوک: «" + (current.text || "پایان") + "»");
          }
          state.runningNodeId = current ? current.id : null;
        }

        state.checkReport = {
          ok: errors.length === 0,
          errors: errors,
          logs: logs,
          checkedAt: new Date().toLocaleTimeString("fa-IR")
        };
        render();
      }

      function renderRunnerSection() {
        if (!state.checkReport) return "";
        const r = state.checkReport;
        const bannerClass = r.ok ? "ok" : (r.logs.length > 1 ? "warn" : "err");
        const bannerTitle = r.ok
          ? "بررسی ساختار و شبیه‌سازی موفق بود (" + r.checkedAt + ")"
          : "موارد نیازمند اصلاح (" + r.errors.length + " مورد)";

        let htmlStr = '<div class="runner-box">';
        htmlStr += '<div class="runner-banner ' + bannerClass + '">' + htmlEscape(bannerTitle) + "</div>";
        htmlStr += '<ul class="runner-list">';
        r.errors.forEach(function (err) {
          htmlStr += '<li class="err-item">⚠ ' + htmlEscape(err) + "</li>";
        });
        r.logs.forEach(function (lg) {
          htmlStr += "<li>• " + htmlEscape(lg) + "</li>";
        });
        htmlStr += "</ul></div>";
        return htmlStr;
      }

      function htmlEscape(str) {
        return String(str || "")
          .replace(/&/g, "&amp;")
          .replace(/</g, "&lt;")
          .replace(/>/g, "&gt;")
          .replace(/"/g, "&quot;");
      }

      function renderProps() {
        propsPanel.innerHTML = "";
        if (!state.selected) {
          propsPanel.innerHTML =
            "<h3>راهنما و وضعیت اجرا</h3>" +
            "<div class=\"props-empty\">" +
            "هیچ بلوک یا اتصالی انتخاب نشده است." +
            "<ul>" +
            "<li>از ستون راست بلوک اضافه کنید و روی بوم بکشید.</li>" +
            "<li>برای وصل کردن دو بلوک، «حالت اتصال فلش» را بزنید.</li>" +
            "<li>با «بررسی و اجرای فلوچارت» مسیرها را گام‌به‌گام تست کنید.</li>" +
            "</ul></div>" +
            renderRunnerSection();
          return;
        }

        if (state.selected.kind === "node") {
          const node = getNode(state.selected.id);
          if (!node) return;
          const cfg = TYPE_CONFIG[node.type] || TYPE_CONFIG.process;

          const head = document.createElement("div");
          head.className = "prop-head";
          head.innerHTML = "<h3>ویژگی‌های بلوک</h3><span class=\"type-pill type-" + node.type + "\">" + cfg.label + "</span>";
          propsPanel.appendChild(head);

          const lbl = document.createElement("label");
          lbl.className = "prop-label";
          lbl.textContent = "متن داخل بلوک";
          propsPanel.appendChild(lbl);

          const ta = document.createElement("textarea");
          ta.className = "prop-input";
          ta.rows = 3;
          ta.value = node.text;
          ta.addEventListener("input", function () {
            node.text = ta.value;
            renderNodes();
            persist();
          });
          propsPanel.appendChild(ta);

          const actions = document.createElement("div");
          actions.className = "prop-actions";

          const btnLink = document.createElement("button");
          btnLink.type = "button";
          btnLink.className = "tool-action";
          btnLink.innerHTML = "<span>اتصال از این بلوک به بلوک دیگر</span><span>→</span>";
          btnLink.addEventListener("click", function () {
            setConnectMode(true, node.id);
            render();
          });
          actions.appendChild(btnLink);

          const btnDel = document.createElement("button");
          btnDel.type = "button";
          btnDel.className = "tool-action danger";
          btnDel.innerHTML = "<span>حذف این بلوک</span><span>×</span>";
          btnDel.addEventListener("click", deleteSelected);
          actions.appendChild(btnDel);

          propsPanel.appendChild(actions);

          const runnerWrap = document.createElement("div");
          runnerWrap.innerHTML = renderRunnerSection();
          propsPanel.appendChild(runnerWrap);
          return;
        }

        if (state.selected.kind === "edge") {
          const edge = state.edges.find(function (e) { return e.id === state.selected.id; });
          if (!edge) return;
          const fromNode = getNode(edge.from);
          const toNode = getNode(edge.to);

          const head = document.createElement("div");
          head.className = "prop-head";
          head.innerHTML = "<h3>ویژگی‌های اتصال</h3><span class=\"type-pill\">فلش جهت‌دار</span>";
          propsPanel.appendChild(head);

          const route = document.createElement("div");
          route.className = "edge-route";
          route.textContent = (fromNode ? fromNode.text : "مبدأ") + "  ←  " + (toNode ? toNode.text : "مقصد");
          propsPanel.appendChild(route);

          const lbl = document.createElement("label");
          lbl.className = "prop-label";
          lbl.textContent = "برچسب روی فلش (برای شرط‌ها)";
          propsPanel.appendChild(lbl);

          const inp = document.createElement("input");
          inp.type = "text";
          inp.className = "prop-input";
          inp.value = edge.label || "";
          inp.addEventListener("input", function () {
            edge.label = inp.value;
            renderEdges();
            persist();
          });
          propsPanel.appendChild(inp);

          const chips = document.createElement("div");
          chips.className = "quick-chips";
          [["بله", "بله"], ["خیر", "خیر"], ["پاک کردن", ""]].forEach(function (pair) {
            const b = document.createElement("button");
            b.type = "button";
            b.className = "chip-btn";
            b.textContent = pair[0];
            b.addEventListener("click", function () {
              edge.label = pair[1];
              inp.value = pair[1];
              renderEdges();
              persist();
            });
            chips.appendChild(b);
          });
          propsPanel.appendChild(chips);

          const actions = document.createElement("div");
          actions.className = "prop-actions";
          const btnDel = document.createElement("button");
          btnDel.type = "button";
          btnDel.className = "tool-action danger";
          btnDel.innerHTML = "<span>حذف این اتصال</span><span>×</span>";
          btnDel.addEventListener("click", deleteSelected);
          actions.appendChild(btnDel);
          propsPanel.appendChild(actions);

          const runnerWrap = document.createElement("div");
          runnerWrap.innerHTML = renderRunnerSection();
          propsPanel.appendChild(runnerWrap);
        }
      }

      function render() {
        emptyOverlay.hidden = state.nodes.length > 0;
        statNodes.textContent = String(state.nodes.length);
        statEdges.textContent = String(state.edges.length);
        btnUndo.disabled = state.history.length === 0;
        renderEdges();
        renderNodes();
        renderProps();
      }

      // Toolbox bindings
      document.querySelectorAll("[data-add]").forEach(function (btn) {
        btn.addEventListener("click", function () {
          const type = btn.getAttribute("data-add");
          const cfg = TYPE_CONFIG[type] || TYPE_CONFIG.process;
          snapshot();
          const idx = state.nodes.length;
          const x = snap(state.viewX + (BASE_W / state.zoom) / 2 + ((idx % 3) - 1) * 30);
          const y = snap(state.viewY + 90 + (idx % 6) * 70);
          const node = { id: uid("n"), type: type, x: x, y: y, text: cfg.defaultText };
          state.nodes.push(node);
          state.selected = { kind: "node", id: node.id };
          setConnectMode(false);
          persist();
          render();
        });
      });

      document.getElementById("btnCheckRun").addEventListener("click", function () {
        setConnectMode(false);
        checkAndSimulateFlowchart();
      });

      btnConnectMode.addEventListener("click", function () {
        const startId = (state.selected && state.selected.kind === "node") ? state.selected.id : null;
        setConnectMode(!state.connectMode, startId);
        render();
      });

      btnUndo.addEventListener("click", function () {
        if (!state.history.length) return;
        const prev = JSON.parse(state.history.pop());
        state.nodes = prev.nodes;
        state.edges = prev.edges;
        state.selected = null;
        state.runningNodeId = null;
        setConnectMode(false);
        persist();
        render();
      });

      document.getElementById("btnClear").addEventListener("click", function () {
        if (!state.nodes.length) return;
        if (!confirm("تمام بلوک‌ها و اتصال‌های بوم پاک شوند؟")) return;
        snapshot();
        state.nodes = [];
        state.edges = [];
        state.selected = null;
        state.runningNodeId = null;
        state.checkReport = null;
        setConnectMode(false);
        persist();
        render();
      });

      document.getElementById("btnZoomIn").addEventListener("click", function () {
        state.zoom = Math.min(2, +(state.zoom + 0.15).toFixed(2));
        updateViewBox();
      });

      document.getElementById("btnZoomOut").addEventListener("click", function () {
        state.zoom = Math.max(0.5, +(state.zoom - 0.15).toFixed(2));
        updateViewBox();
      });

      btnZoomReset.addEventListener("click", function () {
        state.zoom = 1;
        state.viewX = 0;
        state.viewY = 0;
        updateViewBox();
      });

      document.getElementById("btnExportSvg").addEventListener("click", function () {
        const clone = svg.cloneNode(true);
        const styles = getComputedStyle(document.documentElement);
        const bg = styles.getPropertyValue("--surface").trim() || "#ffffff";
        const styleTag = document.createElementNS(SVG_NS, "style");
        styleTag.textContent =
          "svg { background: " + bg + "; font-family: Vazirmatn, Tahoma, sans-serif; }" +
          ".flow-shape { fill: #f5f3ff; stroke: #7c3aed; stroke-width: 2.1; }" +
          ".type-start .flow-shape { fill: #ecfdf5; stroke: #059669; }" +
          ".type-end .flow-shape { fill: #fef2f2; stroke: #dc2626; }" +
          ".type-io .flow-shape { fill: #fffbeb; stroke: #d97706; }" +
          ".type-process .flow-shape { fill: #f5f3ff; stroke: #7c3aed; }" +
          ".type-decision .flow-shape { fill: #eeebff; stroke: #5b4bff; }" +
          ".flow-node-text { fill: #181a33; font-size: 12.5px; font-weight: 600; text-anchor: middle; }" +
          ".flow-edge-line { fill: none; stroke: #64748b; stroke-width: 2; }" +
          ".edge-label-bg { fill: #ffffff; stroke: #cbd5e1; stroke-width: 1; }" +
          ".edge-label-text { fill: #334155; font-size: 11px; font-weight: 700; text-anchor: middle; }";
        clone.insertBefore(styleTag, clone.firstChild);
        const gridEl = clone.querySelector("#gridBg");
        if (gridEl) gridEl.remove();
        const blob = new Blob([new XMLSerializer().serializeToString(clone)], { type: "image/svg+xml;charset=utf-8" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "codino-flowchart.svg";
        a.click();
        URL.revokeObjectURL(url);
      });

      document.addEventListener("keydown", function (ev) {
        const tag = (ev.target && ev.target.tagName) ? ev.target.tagName.toLowerCase() : "";
        if (tag === "input" || tag === "textarea") return;
        if (ev.key === "Delete" || ev.key === "Backspace") {
          deleteSelected();
        } else if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "z") {
          ev.preventDefault();
          btnUndo.click();
        } else if (ev.key === "Escape") {
          setConnectMode(false);
          state.selected = null;
          render();
        }
      });

      loadSaved();
      updateViewBox();
      render();
    })();
  </script>
</body>
</html>
"""


def render_flowchart_page(
    topic: str,
    difficulty: str,
    title: str,
    tags: list[str],
    question_html: str,
    design_tips: list[str],
    page_id: str,
) -> str:
    """Renders a complete standalone Codino interactive flowchart HTML page.

    Args:
        topic: Educational topic name (e.g., loops, conditionals).
        difficulty: Difficulty level ('easy', 'medium', or 'hard').
        title: Short Persian title for the exercise.
        tags: Short topic tags shown in the exercise header.
        question_html: Validated HTML snippet containing the full problem statement.
        design_tips: Non-spoiler algorithmic checklist tips for the student.
        page_id: Unique identifier used to isolate localStorage autosave per question.

    Returns:
        str: Complete standalone HTML5 document with embedded CSS and interactive JS.
    """
    diff_label, diff_class = DIFFICULTY_META.get(difficulty, ("متوسط", "diff-medium"))

    safe_title = html.escape(title.strip())
    safe_topic = html.escape(topic.strip())
    tags_html = "\n          ".join(
        f'<span class="tag">{html.escape(t.strip())}</span>'
        for t in tags
        if t and t.strip()
    )
    tips_html = "\n          ".join(
        f"<li>{html.escape(tip.strip())}</li>"
        for tip in design_tips
        if tip and tip.strip()
    )

    rendered = FLOWCHART_HTML_TEMPLATE
    replacements = {
        "__PAGE_TITLE__": safe_title,
        "__DIFF_LABEL__": diff_label,
        "__DIFF_CLASS__": diff_class,
        "__TOPIC__": safe_topic,
        "__TAGS_HTML__": tags_html,
        "__QUESTION_HTML__": question_html.strip(),
        "__TIPS_HTML__": tips_html,
        "__STORAGE_KEY_JSON__": json.dumps(page_id),
    }
    for key, value in replacements.items():
        rendered = rendered.replace(key, value)
    return rendered

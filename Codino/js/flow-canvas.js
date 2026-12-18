/* Shared interactive SVG Flowchart Canvas + Rule-based Flowchart Evaluator (for both studio.js & app.js). */
(function () {
  "use strict";

  const { $, esc, toast } = window.CodinoCommon;

  const NODE_SPECS = {
    start: { label: "شروع", w: 148, h: 54, padX: 24, padY: 8 },
    end: { label: "پایان", w: 148, h: 54, padX: 24, padY: 8 },
    process: { label: "پردازش", w: 176, h: 64, padX: 14, padY: 10 },
    io: { label: "ورودی/خروجی", w: 186, h: 64, padX: 28, padY: 10 },
    decision: { label: "شرط", w: 176, h: 104, padX: 28, padY: 32 },
  };
  const VALID_TYPES = Object.keys(NODE_SPECS);
  const PORTS = {
    n: { ax: 0.5, ay: 0, dx: 0, dy: -1 },
    s: { ax: 0.5, ay: 1, dx: 0, dy: 1 },
    e: { ax: 1, ay: 0.5, dx: 1, dy: 0 },
    w: { ax: 0, ay: 0.5, dx: -1, dy: 0 },
  };
  let idSeq = 0;
  const makeId = (prefix) => `${prefix}${Date.now().toString(36)}${(++idSeq).toString(36)}`;
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  function sanitizeGraph(raw, maxNodes = 120, maxEdges = 240) {
    const nodes = [];
    const seenN = new Set();
    (Array.isArray(raw?.nodes) ? raw.nodes : []).slice(0, maxNodes).forEach((u) => {
      if (!u || typeof u !== "object" || !NODE_SPECS[u.type]) return;
      let id = String(u.id || "").replace(/[^\w-]/g, "").slice(0, 40) || makeId("n");
      if (seenN.has(id)) id = makeId("n");
      seenN.add(id);
      nodes.push({
        id,
        type: u.type,
        x: clamp(Number(u.x) || 0, -4000, 8000),
        y: clamp(Number(u.y) || 0, -4000, 8000),
        text: String(u.text || "").slice(0, 220),
      });
    });
    const edges = [];
    const seenE = new Set();
    (Array.isArray(raw?.edges) ? raw.edges : []).slice(0, maxEdges).forEach((u) => {
      if (!u || typeof u !== "object") return;
      const from = String(u.from || "");
      const to = String(u.to || "");
      if (!seenN.has(from) || !seenN.has(to) || from === to) return;
      let id = String(u.id || "").replace(/[^\w-]/g, "").slice(0, 40) || makeId("e");
      if (seenE.has(id)) id = makeId("e");
      seenE.add(id);
      edges.push({ id, from, to, label: String(u.label || "").slice(0, 30) });
    });
    return { nodes, edges };
  }

  function shapeSvg(type, w, h) {
    if (type === "start" || type === "end") {
      return `<ellipse class="flow-shape" cx="${w / 2}" cy="${h / 2}" rx="${w / 2 - 1}" ry="${h / 2 - 1}"/>`;
    }
    if (type === "decision") {
      return `<path class="flow-shape" d="M${w / 2} 1 L${w - 1} ${h / 2} L${w / 2} ${h - 1} L1 ${h / 2} Z"/>`;
    }
    if (type === "io") {
      return `<path class="flow-shape" d="M24 1 L${w - 1} 1 L${w - 24} ${h - 1} L1 ${h - 1} Z"/>`;
    }
    return `<rect class="flow-shape" x="1" y="1" width="${w - 2}" height="${h - 2}" rx="12"/>`;
  }

  function shapePreviewSvg(type) {
    let body = '<rect x="5" y="4" width="36" height="16" rx="4"/>';
    if (type === "start" || type === "end") body = '<ellipse cx="23" cy="12" rx="21" ry="9"/>';
    else if (type === "decision") body = '<path d="M23 2 43 12 23 22 3 12Z"/>';
    else if (type === "io") body = '<path d="M12 3h31L34 21H3Z"/>';
    return `<svg viewBox="0 0 46 24" class="flow-shape-preview" aria-hidden="true">${body}</svg>`;
  }

  function portPoint(node, dir) {
    const spec = NODE_SPECS[node.type];
    const p = PORTS[dir];
    return { x: node.x + spec.w * p.ax, y: node.y + spec.h * p.ay };
  }

  function edgePath(a, b) {
    const dx = (b.x + NODE_SPECS[b.type].w / 2) - (a.x + NODE_SPECS[a.type].w / 2);
    const dy = (b.y + NODE_SPECS[b.type].h / 2) - (a.y + NODE_SPECS[a.type].h / 2);
    let pA, pB;
    if (Math.abs(dx) >= Math.abs(dy)) {
      pA = dx >= 0 ? "e" : "w";
      pB = dx >= 0 ? "w" : "e";
    } else {
      pA = dy >= 0 ? "s" : "n";
      pB = dy >= 0 ? "n" : "s";
    }
    const s = portPoint(a, pA);
    const t = portPoint(b, pB);
    const bend = clamp(Math.hypot(dx, dy) * 0.32, 34, 90);
    const c1 = { x: s.x + PORTS[pA].dx * bend, y: s.y + PORTS[pA].dy * bend };
    const c2 = { x: t.x + PORTS[pB].dx * bend, y: t.y + PORTS[pB].dy * bend };
    const mx = (s.x + 3 * c1.x + 3 * c2.x + t.x) / 8;
    const my = (s.y + 3 * c1.y + 3 * c2.y + t.y) / 8;
    return { d: `M${s.x} ${s.y} C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${t.x} ${t.y}`, mx, my };
  }

  class FlowchartCanvas {
    constructor(root, opts = {}) {
      this.root = root;
      this.opts = opts;
      this.strictServer = Boolean(opts.strictServer);
      this.readOnly = Boolean(opts.readOnly);
      this.data = sanitizeGraph(opts.data, this.strictServer ? 100 : 120, this.strictServer ? 200 : 240);
      this.selected = null;
      this.tracedIds = new Set();
      this.zoom = 1;
      this.pan = { x: 60, y: 40 };
      this.undoStack = [];
      this.redoStack = [];
      this.drag = null;
      this.panning = null;
      this.linking = null;
      this.textBefore = null;
      this.destroyed = false;

      this._move = this._onMove.bind(this);
      this._up = this._onUp.bind(this);
      this._wheel = this._onWheel.bind(this);
      this._key = this._onKey.bind(this);

      this.root.innerHTML = `
        <svg class="flow-svg ${this.readOnly ? "readonly" : ""}" xmlns="http://www.w3.org/2000/svg" tabindex="0" aria-label="بوم طراحی فلوچارت">
          <defs>
            <pattern id="flow-grid" width="24" height="24" patternUnits="userSpaceOnUse">
              <path d="M24 0H0V24" fill="none" stroke="var(--flow-grid, rgba(100,116,139,.16))" stroke-width="1"/>
            </pattern>
            <marker id="flow-arrow" viewBox="0 0 12 12" refX="10.5" refY="6" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
              <path d="M1 1 L11 6 L1 11 Z" fill="var(--flow-arrow, #64748b)"/>
            </marker>
          </defs>
          <g class="flow-world">
            <rect class="flow-grid-rect" x="-8000" y="-8000" width="24000" height="24000" fill="url(#flow-grid)"/>
            <g class="flow-content"></g>
            <g class="flow-overlay"></g>
          </g>
        </svg>
        <div class="flow-empty" hidden>
          <h3>بوم خالی است</h3>
          <p>از نوار ابزار یک بلوک اضافه کنید تا شروع کنید.</p>
        </div>`;

      this.svg = $(".flow-svg", this.root);
      this.world = $(".flow-world", this.root);
      this.content = $(".flow-content", this.root);
      this.overlay = $(".flow-overlay", this.root);
      this.emptyEl = $(".flow-empty", this.root);

      this.svg.addEventListener("pointerdown", (e) => this._onDown(e));
      this.svg.addEventListener("wheel", this._wheel, { passive: false });
      window.addEventListener("pointermove", this._move);
      window.addEventListener("pointerup", this._up);
      window.addEventListener("pointercancel", this._up);
      this.svg.addEventListener("keydown", this._key);

      this.render();
      this.applyTransform();
      requestAnimationFrame(() => { if (!this.destroyed) this.fit(); });
    }

    destroy() {
      this.destroyed = true;
      window.removeEventListener("pointermove", this._move);
      window.removeEventListener("pointerup", this._up);
      window.removeEventListener("pointercancel", this._up);
      this.root.innerHTML = "";
    }

    snapshot() { return JSON.stringify(this.getData()); }
    getData() {
      return {
        nodes: this.data.nodes.map((n) => ({ ...n })),
        edges: this.data.edges.map((e) => ({ ...e })),
      };
    }

    setTracedNodes(ids) {
      this.tracedIds = new Set(ids || []);
      this.render();
    }

    emitChange() {
      this.opts.onChange?.(this.getData(), {
        canUndo: this.undoStack.length > 0,
        canRedo: this.redoStack.length > 0,
        nodes: this.data.nodes.length,
        edges: this.data.edges.length,
      });
    }

    emitSelect() {
      const sel = this.selected;
      if (!sel) { this.opts.onSelect?.(null); return; }
      if (sel.kind === "node") {
        const node = this.data.nodes.find((n) => n.id === sel.id);
        if (!node) { this.selected = null; this.opts.onSelect?.(null); return; }
        this.opts.onSelect?.({
          kind: "node",
          node: { ...node },
          incoming: this.data.edges.filter((e) => e.to === node.id).length,
          outgoing: this.data.edges.filter((e) => e.from === node.id).length,
          branchEdges: this.data.edges.filter((e) => e.from === node.id),
        });
        return;
      }
      const edge = this.data.edges.find((e) => e.id === sel.id);
      if (!edge) { this.selected = null; this.opts.onSelect?.(null); return; }
      this.opts.onSelect?.({
        kind: "edge",
        edge: { ...edge },
        from: this.data.nodes.find((n) => n.id === edge.from),
        to: this.data.nodes.find((n) => n.id === edge.to),
      });
    }

    pushHistory(prev) {
      if (!prev || prev === this.snapshot()) return;
      this.undoStack.push(prev);
      if (this.undoStack.length > 80) this.undoStack.shift();
      this.redoStack = [];
    }

    mutate(fn) {
      if (this.readOnly) return false;
      const prev = this.snapshot();
      fn();
      if (prev === this.snapshot()) return false;
      this.pushHistory(prev);
      this.render();
      this.emitChange();
      this.emitSelect();
      return true;
    }

    select(sel) {
      this.selected = sel && sel.kind && sel.id ? { kind: sel.kind, id: sel.id } : null;
      this.render();
      this.emitSelect();
    }

    render() {
      if (this.destroyed) return;
      const sel = this.selected;
      const edgesHtml = this.data.edges.map((e) => {
        const from = this.data.nodes.find((n) => n.id === e.from);
        const to = this.data.nodes.find((n) => n.id === e.to);
        if (!from || !to) return "";
        const g = edgePath(from, to);
        const isSel = sel?.kind === "edge" && sel.id === e.id;
        const lbl = esc(e.label);
        const boxW = clamp(lbl.length * 8 + 20, 34, 150);
        return `
          <g class="flow-edge ${isSel ? "selected" : ""}" data-edge="${esc(e.id)}">
            <path class="flow-edge-hit" d="${g.d}"/>
            <path class="flow-edge-line" d="${g.d}" marker-end="url(#flow-arrow)"/>
            ${lbl ? `<g class="flow-edge-tag">
              <rect x="${g.mx - boxW / 2}" y="${g.my - 11}" width="${boxW}" height="22" rx="11"/>
              <text x="${g.mx}" y="${g.my + 4}">${lbl}</text>
            </g>` : ""}
          </g>`;
      }).join("");

      const nodesHtml = this.data.nodes.map((n) => {
        const spec = NODE_SPECS[n.type];
        const isSel = sel?.kind === "node" && sel.id === n.id;
        const isTraced = this.tracedIds.has(n.id);
        const textHtml = esc(n.text).replace(/\n/g, "<br>");
        const isCodeLike = (n.type === "io" || n.type === "process" || n.type === "decision")
          && /^[a-zA-Z0-9_\s=+\-*/%<>!().'"&|]+$/.test(n.text.trim());
        const dirAttr = isCodeLike ? ' style="direction:ltr;font-family:var(--mono);font-size:12px"' : "";
        return `
          <g class="flow-node type-${n.type} ${isSel ? "selected" : ""} ${isTraced ? "traced" : ""}"
             data-node="${esc(n.id)}" transform="translate(${n.x} ${n.y})">
            ${shapeSvg(n.type, spec.w, spec.h)}
            <foreignObject x="${spec.padX}" y="${spec.padY}" width="${spec.w - spec.padX * 2}" height="${spec.h - spec.padY * 2}">
              <div xmlns="http://www.w3.org/1999/xhtml" class="flow-node-label"${dirAttr}>${textHtml || `<span class="flow-placeholder">${esc(spec.label)}</span>`}</div>
            </foreignObject>
            <g class="flow-ports">
              ${Object.keys(PORTS).map((k) => `
                <circle class="flow-port" data-port="${k}" data-node="${esc(n.id)}"
                        cx="${spec.w * PORTS[k].ax}" cy="${spec.h * PORTS[k].ay}" r="7">
                  <title>کشیدن اتصال</title>
                </circle>`).join("")}
            </g>
          </g>`;
      }).join("");

      this.content.innerHTML = edgesHtml + nodesHtml;
      this.emptyEl.hidden = this.data.nodes.length > 0;
      this.svg.classList.toggle("is-linking", Boolean(this.linking));
    }

    applyTransform() {
      this.world.setAttribute("transform", `translate(${this.pan.x} ${this.pan.y}) scale(${this.zoom})`);
      this.opts.onZoom?.(this.zoom);
    }

    renderGhost(pt) {
      if (!this.linking) { this.overlay.innerHTML = ""; return; }
      const from = this.data.nodes.find((n) => n.id === this.linking.from);
      if (!from) { this.overlay.innerHTML = ""; return; }
      const spec = NODE_SPECS[from.type];
      const sx = from.x + spec.w / 2;
      const sy = from.y + spec.h / 2;
      this.overlay.innerHTML = `
        <path class="flow-ghost-line" d="M${sx} ${sy} L${pt.x} ${pt.y}"/>
        <circle class="flow-ghost-dot" cx="${pt.x}" cy="${pt.y}" r="5"/>`;
    }

    clientToWorld(cx, cy) {
      const r = this.svg.getBoundingClientRect();
      return { x: (cx - r.left - this.pan.x) / this.zoom, y: (cy - r.top - this.pan.y) / this.zoom };
    }

    centerWorld() {
      const r = this.svg.getBoundingClientRect();
      return this.clientToWorld(r.left + r.width / 2, r.top + r.height / 2);
    }

    fit() {
      if (!this.svg || this.destroyed) return;
      const r = this.svg.getBoundingClientRect();
      const w = r.width || 700;
      const h = r.height || 460;
      if (!this.data.nodes.length) {
        this.zoom = 1;
        this.pan = { x: w / 2 - 120, y: h / 2 - 80 };
        this.applyTransform();
        return;
      }
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      this.data.nodes.forEach((n) => {
        const s = NODE_SPECS[n.type];
        minX = Math.min(minX, n.x);
        minY = Math.min(minY, n.y);
        maxX = Math.max(maxX, n.x + s.w);
        maxY = Math.max(maxY, n.y + s.h);
      });
      const bw = Math.max(120, maxX - minX);
      const bh = Math.max(90, maxY - minY);
      this.zoom = clamp(Math.min((w - 80) / bw, (h - 80) / bh), 0.35, 1.1);
      this.pan = { x: (w - bw * this.zoom) / 2 - minX * this.zoom, y: (h - bh * this.zoom) / 2 - minY * this.zoom };
      this.applyTransform();
    }

    zoomBy(factor, cx, cy) {
      const r = this.svg.getBoundingClientRect();
      const x = cx ?? r.left + r.width / 2;
      const y = cy ?? r.top + r.height / 2;
      const before = this.clientToWorld(x, y);
      const next = clamp(this.zoom * factor, 0.25, 2.4);
      if (next !== this.zoom) {
        this.zoom = next;
        this.pan = { x: x - r.left - before.x * this.zoom, y: y - r.top - before.y * this.zoom };
        this.applyTransform();
      }
    }

    _onWheel(e) {
      e.preventDefault();
      this.zoomBy(e.deltaY < 0 ? 1.1 : 0.9, e.clientX, e.clientY);
    }

    _onDown(e) {
      if (e.button !== 0) return;
      const target = e.target;
      const port = target.closest?.(".flow-port");
      const nodeEl = target.closest?.(".flow-node");
      const edgeEl = target.closest?.(".flow-edge");
      if (port) {
        if (this.readOnly) return;
        e.preventDefault();
        const fromId = port.dataset.node;
        if (this.linking?.from === fromId) {
          this.linking = null;
          this.overlay.innerHTML = "";
          this.render();
          return;
        }
        this.linking = { from: fromId, startX: e.clientX, startY: e.clientY, moved: false };
        this.renderGhost(this.clientToWorld(e.clientX, e.clientY));
        this.svg.classList.add("is-linking");
        return;
      }
      if (nodeEl) {
        const nid = nodeEl.dataset.node;
        if (this.linking) {
          e.preventDefault();
          const fromId = this.linking.from;
          this.linking = null;
          this.overlay.innerHTML = "";
          if (nid !== fromId) this.createEdge(fromId, nid);
          else this.render();
          return;
        }
        e.preventDefault();
        this.select({ kind: "node", id: nid });
        if (this.readOnly) return;
        const node = this.data.nodes.find((n) => n.id === nid);
        if (!node) return;
        const pt = this.clientToWorld(e.clientX, e.clientY);
        this.drag = { id: nid, ox: pt.x - node.x, oy: pt.y - node.y, before: this.snapshot(), moved: false };
        return;
      }
      if (edgeEl) {
        e.preventDefault();
        this.select({ kind: "edge", id: edgeEl.dataset.edge });
        return;
      }
      if (this.linking) {
        this.linking = null;
        this.overlay.innerHTML = "";
        this.render();
      } else {
        this.select(null);
      }
      this.panning = { sx: e.clientX, sy: e.clientY, pan: { ...this.pan } };
    }

    _onMove(e) {
      if (this.linking) {
        this.linking.moved = Math.hypot(e.clientX - this.linking.startX, e.clientY - this.linking.startY) > 5;
        this.renderGhost(this.clientToWorld(e.clientX, e.clientY));
        return;
      }
      if (this.drag) {
        const pt = this.clientToWorld(e.clientX, e.clientY);
        const node = this.data.nodes.find((n) => n.id === this.drag.id);
        if (!node) return;
        const nx = Math.round(pt.x - this.drag.ox);
        const ny = Math.round(pt.y - this.drag.oy);
        if (nx === node.x && ny === node.y) return;
        node.x = nx;
        node.y = ny;
        this.drag.moved = true;
        this.render();
        this.emitChange();
        return;
      }
      if (this.panning) {
        this.pan = {
          x: this.panning.pan.x + (e.clientX - this.panning.sx),
          y: this.panning.pan.y + (e.clientY - this.panning.sy),
        };
        this.applyTransform();
      }
    }

    _onUp(e) {
      if (this.linking) {
        const targetNode = document.elementFromPoint?.(e.clientX, e.clientY)?.closest?.(".flow-node");
        if (targetNode && targetNode.dataset.node !== this.linking.from) {
          const fromId = this.linking.from;
          const toId = targetNode.dataset.node;
          this.linking = null;
          this.overlay.innerHTML = "";
          this.createEdge(fromId, toId);
          return;
        }
        if (this.linking.moved) {
          this.linking = null;
          this.overlay.innerHTML = "";
          this.render();
        }
        return;
      }
      if (this.drag) {
        const d = this.drag;
        this.drag = null;
        if (d.moved) { this.pushHistory(d.before); this.emitChange(); }
        return;
      }
      this.panning = null;
    }

    _onKey(e) {
      if (this.readOnly) return;
      if (e.target instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      if (e.key === "Delete" || e.key === "Backspace") {
        if (this.selected) { e.preventDefault(); this.deleteSelection(); }
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) this.redo(); else this.undo();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        this.redo();
      } else if (e.key === "Escape") {
        this.linking = null;
        this.overlay.innerHTML = "";
        this.select(null);
      }
    }

    addNode(type = "process") {
      if (this.readOnly || !NODE_SPECS[type]) return;
      if (type === "start" && this.data.nodes.some((n) => n.type === "start")) {
        const existing = this.data.nodes.find((n) => n.type === "start");
        this.select({ kind: "node", id: existing.id });
        toast("توجه", "هر فلوچارت فقط یک بلوک «شروع» دارد.", "warn", 2600);
        return;
      }
      const center = this.centerWorld();
      const spec = NODE_SPECS[type];
      const idx = this.data.nodes.length;
      const pos = { x: Math.round(center.x - spec.w / 2 + (idx % 4) * 18), y: Math.round(center.y - spec.h / 2 + (idx % 4) * 16) };
      for (let i = 0; i < 16 && this.data.nodes.some((n) => Math.abs(n.x - pos.x) < 44 && Math.abs(n.y - pos.y) < 34); i += 1) {
        pos.x += 34; pos.y += 28;
      }
      const defaults = this.strictServer
        ? { start: "شروع", end: "پایان", io: "input x", process: "x = x + 1", decision: "x > 0" }
        : { start: "شروع", end: "پایان", io: "", process: "", decision: "" };
      const node = { id: makeId("n"), type, x: pos.x, y: pos.y, text: defaults[type] ?? "" };
      this.mutate(() => { this.data.nodes.push(node); });
      this.select({ kind: "node", id: node.id });
    }

    beginLink(fromId) {
      if (this.readOnly || !this.data.nodes.some((n) => n.id === fromId)) return;
      if (this.linking?.from === fromId) {
        this.linking = null;
        this.overlay.innerHTML = "";
        this.render();
        return;
      }
      this.linking = { from: fromId, startX: 0, startY: 0, moved: false };
      this.svg.classList.add("is-linking");
      toast("حالت اتصال", "روی بلوک مقصد کلیک کنید تا فلش ساخته شود.", "info", 2800);
    }

    createEdge(fromId, toId) {
      if (this.readOnly || !fromId || !toId || fromId === toId) return;
      const fromNode = this.data.nodes.find((n) => n.id === fromId);
      const toNode = this.data.nodes.find((n) => n.id === toId);
      if (!fromNode || !toNode) return;
      if (this.data.edges.some((e) => e.from === fromId && e.to === toId)) {
        toast("توجه", "این اتصال از قبل وجود دارد.", "warn", 2500);
        this.render();
        return;
      }
      if (this.strictServer && toNode.type === "start") {
        toast("اتصال مجاز نیست", "فلش نمی‌تواند به بلوک شروع وارد شود.", "warn", 3000);
        this.render();
        return;
      }
      if (this.strictServer && fromNode.type === "end") {
        toast("اتصال مجاز نیست", "بلوک پایان نمی‌تواند خروجی داشته باشد.", "warn", 3000);
        this.render();
        return;
      }
      let label = "";
      if (fromNode.type === "decision") {
        const existing = this.data.edges.filter((e) => e.from === fromId).map((e) => e.label.trim());
        if (!existing.includes("بله")) label = "بله";
        else if (!existing.includes("خیر")) label = "خیر";
      } else if (this.strictServer && this.data.edges.some((e) => e.from === fromId)) {
        toast("توجه", "این بلوک قبلاً یک فلش خروجی دارد. برای تغییر، فلش قبلی را حذف کنید.", "warn", 3200);
        this.render();
        return;
      }
      const edge = { id: makeId("e"), from: fromId, to: toId, label };
      this.mutate(() => { this.data.edges.push(edge); });
      this.select({ kind: "edge", id: edge.id });
    }

    deleteSelection() {
      if (this.readOnly || !this.selected) return;
      const sel = this.selected;
      this.mutate(() => {
        if (sel.kind === "node") {
          this.data.nodes = this.data.nodes.filter((n) => n.id !== sel.id);
          this.data.edges = this.data.edges.filter((e) => e.from !== sel.id && e.to !== sel.id);
        } else {
          this.data.edges = this.data.edges.filter((e) => e.id !== sel.id);
        }
      });
      this.selected = null;
      this.emitSelect();
    }

    beginTextEdit() { if (!this.readOnly) this.textBefore = this.snapshot(); }
    endTextEdit() {
      if (!this.textBefore) return;
      const before = this.textBefore;
      this.textBefore = null;
      if (before !== this.snapshot()) { this.pushHistory(before); this.emitChange(); }
    }

    setNodeText(id, text) {
      if (this.readOnly) return;
      const n = this.data.nodes.find((u) => u.id === id);
      if (!n) return;
      const next = String(text).slice(0, this.strictServer ? 200 : 220);
      if (n.text !== next) { n.text = next; this.render(); this.emitChange(); }
    }

    setNodeType(id, type) {
      if (this.readOnly || !NODE_SPECS[type]) return;
      const n = this.data.nodes.find((u) => u.id === id);
      if (!n || n.type === type) return;
      if (type === "start" && this.data.nodes.some((u) => u.id !== id && u.type === "start")) {
        toast("توجه", "فقط یک بلوک شروع مجاز است.", "warn");
        return;
      }
      this.mutate(() => {
        n.type = type;
        if (!n.text && (type === "start" || type === "end")) n.text = NODE_SPECS[type].label;
      });
      this.select({ kind: "node", id });
    }

    setEdgeLabel(id, label) {
      if (this.readOnly) return;
      const e = this.data.edges.find((u) => u.id === id);
      if (!e) return;
      const next = String(label).slice(0, this.strictServer ? 24 : 30);
      if (e.label !== next) { e.label = next; this.render(); this.emitChange(); }
    }

    reverseEdge(id) {
      if (this.readOnly) return;
      const e = this.data.edges.find((u) => u.id === id);
      if (!e) return;
      this.mutate(() => { const tmp = e.from; e.from = e.to; e.to = tmp; });
      this.select({ kind: "edge", id });
    }

    duplicateSelected() {
      if (this.readOnly || this.selected?.kind !== "node") return;
      const n = this.data.nodes.find((u) => u.id === this.selected.id);
      if (!n || n.type === "start") return;
      const spec = NODE_SPECS[n.type];
      const copy = { ...n, id: makeId("n"), x: n.x + spec.w + 26, y: n.y + 20 };
      this.mutate(() => { this.data.nodes.push(copy); });
      this.select({ kind: "node", id: copy.id });
    }

    clear() {
      if (this.readOnly || !this.data.nodes.length) return;
      this.mutate(() => { this.data.nodes = []; this.data.edges = []; });
      this.selected = null;
      this.emitSelect();
    }

    undo() {
      if (this.readOnly || !this.undoStack.length) return;
      const prev = this.undoStack.pop();
      this.redoStack.push(this.snapshot());
      this.data = sanitizeGraph(JSON.parse(prev));
      this.selected = null;
      this.render();
      this.emitChange();
      this.emitSelect();
    }

    redo() {
      if (this.readOnly || !this.redoStack.length) return;
      const next = this.redoStack.pop();
      this.undoStack.push(this.snapshot());
      this.data = sanitizeGraph(JSON.parse(next));
      this.selected = null;
      this.render();
      this.emitChange();
      this.emitSelect();
    }
  }

  // =========================================================================
  // Rule-Based Flowchart Evaluator (for educational data.js flowchart exercises)
  // =========================================================================
  function normFa(s) {
    return String(s || "").toLowerCase()
      .replace(/ي/g, "ی").replace(/ك/g, "ک").replace(/\u200c/g, " ")
      .replace(/[۰-۹]/g, (t) => String(t.charCodeAt(0) - 1776))
      .replace(/\s+/g, " ").trim();
  }

  function toInt(v, fallback = 0) {
    const n = Number.parseInt(v, 10);
    return Number.isFinite(n) ? n : fallback;
  }

  function buildAdjacency(graph) {
    const nodes = new Map(graph.nodes.map((n) => [n.id, n]));
    const out = new Map();
    const inc = new Map();
    for (const e of graph.edges) {
      if (!out.has(e.from)) out.set(e.from, []);
      if (!inc.has(e.to)) inc.set(e.to, []);
      out.get(e.from).push(e);
      inc.get(e.to).push(e);
    }
    return { nodes, out, inc };
  }

  function reachable(starts, out) {
    const seen = new Set(starts);
    const q = [...starts];
    while (q.length) {
      const cur = q.shift();
      for (const e of out.get(cur) || []) {
        if (!seen.has(e.to)) { seen.add(e.to); q.push(e.to); }
      }
    }
    return seen;
  }

  function hasCycle(nodes, out) {
    const color = new Map([...nodes.keys()].map((k) => [k, 0]));
    function dfs(u) {
      color.set(u, 1);
      for (const e of out.get(u) || []) {
        const c = color.get(e.to);
        if (c === 1 || (c === 0 && dfs(e.to))) return true;
      }
      color.set(u, 2);
      return false;
    }
    for (const k of nodes.keys()) if (color.get(k) === 0 && dfs(k)) return true;
    return false;
  }

  function isConnectedUndirected(nodes, edges) {
    if (!nodes.size) return false;
    const adj = new Map();
    for (const e of edges) {
      if (!adj.has(e.from)) adj.set(e.from, new Set());
      if (!adj.has(e.to)) adj.set(e.to, new Set());
      adj.get(e.from).add(e.to);
      adj.get(e.to).add(e.from);
    }
    const first = nodes.keys().next().value;
    const seen = new Set([first]);
    const q = [first];
    while (q.length) {
      const cur = q.shift();
      for (const nxt of adj.get(cur) || []) {
        if (!seen.has(nxt)) { seen.add(nxt); q.push(nxt); }
      }
    }
    return seen.size === nodes.size;
  }

  function hasYesNoLabels(edges) {
    const labels = edges.map((e) => normFa(e.label));
    if (labels.length < 2 || labels.some((l) => !l) || new Set(labels).size < 2) return false;
    const yesSet = new Set(["بله", "yes", "true", "درست", "1"]);
    const noSet = new Set(["خیر", "نه", "no", "false", "نادرست", "0"]);
    return labels.some((l) => yesSet.has(l)) && labels.some((l) => noSet.has(l));
  }

  function checkCriterion(crit, graph, nodes, out, inc) {
    const type = crit.type;
    const params = crit.params && typeof crit.params === "object" ? crit.params : {};
    const vals = [...nodes.values()];
    const starts = vals.filter((n) => n.type === "start");
    const ends = vals.filter((n) => n.type === "end");
    const decisions = vals.filter((n) => n.type === "decision");

    if (type === "start_end") {
      const ok = starts.length === 1 && ends.length >= 1;
      return { ok, message: ok ? "" : "دقیقاً یک شروع و حداقل یک پایان لازم است." };
    }
    if (type === "required_types") {
      const missing = [];
      for (const [k, req] of Object.entries(params)) {
        if (!VALID_TYPES.includes(k)) continue;
        const cnt = vals.filter((n) => n.type === k).length;
        if (cnt < toInt(req)) missing.push(`${NODE_SPECS[k].label}: ${cnt} از ${req}`);
      }
      return { ok: !missing.length, message: missing.length ? `کمبود بلوک‌ها: ${missing.join("، ")}` : "" };
    }
    if (type === "connectivity") {
      const errs = [];
      if (!starts.length) errs.push("بلوک شروع ندارد");
      for (const n of vals) {
        if (n.type !== "start" && !(inc.get(n.id) || []).length) errs.push(`«${n.text.slice(0, 20) || NODE_SPECS[n.type].label}» ورودی ندارد`);
        if (n.type !== "end" && !(out.get(n.id) || []).length) errs.push(`«${n.text.slice(0, 20) || NODE_SPECS[n.type].label}» خروجی ندارد`);
      }
      return { ok: !errs.length, message: errs.slice(0, 4).join("؛ ") };
    }
    if (type === "path_start_end") {
      if (!starts.length || !ends.length) return { ok: false, message: "برای بررسی مسیر، شروع و پایان لازم است." };
      const reach = reachable(starts.map((s) => s.id), out);
      const ok = ends.some((e) => reach.has(e.id));
      return { ok, message: ok ? "" : "هیچ مسیری از شروع به پایان نمی‌رسد." };
    }
    if (type === "decision_branches") {
      const bad = decisions.filter((d) => new Set((out.get(d.id) || []).map((e) => e.to)).size < 2);
      return { ok: !bad.length, message: bad.length ? `این شرط‌ها دو مسیر جدا ندارند: ${bad.slice(0, 3).map((d) => `«${d.text.slice(0, 20)}»`).join("، ")}` : "" };
    }
    if (type === "decision_labels") {
      const bad = decisions.filter((d) => !hasYesNoLabels(out.get(d.id) || []));
      return { ok: !bad.length, message: bad.length ? `مسیرهای این شرط‌ها برچسب بله/خیر ندارند: ${bad.slice(0, 3).map((d) => `«${d.text.slice(0, 20)}»`).join("، ")}` : "" };
    }
    if (type === "all_branches_end") {
      if (!ends.length) return { ok: false, message: "بلوک پایان وجود ندارد." };
      const endIds = new Set(ends.map((e) => e.id));
      const bad = [];
      for (const d of decisions) {
        for (const e of out.get(d.id) || []) {
          if (![...reachable([e.to], out)].some((id) => endIds.has(id))) {
            bad.push(`مسیر «${e.label || "بدون برچسب"}» شرط «${d.text.slice(0, 16)}»`);
          }
        }
      }
      return { ok: !bad.length, message: bad.length ? `این مسیرها به پایان نمی‌رسند: ${bad.slice(0, 3).join("، ")}` : "" };
    }
    if (type === "has_cycle") {
      const ok = hasCycle(nodes, out);
      return { ok, message: ok ? "" : "الگوریتم هیچ حلقه یا مسیر بازگشتی ندارد." };
    }
    if (type === "no_cycle") {
      const ok = !hasCycle(nodes, out);
      return { ok, message: ok ? "" : "الگوریتم بدون نیاز حلقه دارد؛ مسیر بازگشتی را حذف کنید." };
    }
    if (type === "no_orphan") {
      const ok = isConnectedUndirected(nodes, graph.edges);
      return { ok, message: ok ? "" : "برخی بلوک‌ها به شبکه‌ی اصلی متصل نیستند." };
    }
    if (type === "node_text") {
      const bad = vals.filter((n) => ["process", "io", "decision"].includes(n.type) && n.text.trim().length < 1);
      return { ok: !bad.length, message: bad.length ? `این بلوک‌ها متن ندارند: ${bad.slice(0, 4).map((n) => `«${NODE_SPECS[n.type].label}»`).join("، ")}` : "" };
    }
    if (type === "keywords") {
      const allText = normFa(vals.map((n) => n.text).join(" "));
      const anyList = (Array.isArray(params.any) ? params.any : []).map(normFa).filter(Boolean);
      const allList = (Array.isArray(params.all) ? params.all : []).map(normFa).filter(Boolean);
      const minMatch = Math.max(0, toInt(params.min, 1));
      const matched = new Set(anyList.filter((w) => allText.includes(w)));
      const missingAll = allList.filter((w) => !allText.includes(w));
      if (!missingAll.length && (!anyList.length || matched.size >= minMatch)) return { ok: true, message: "" };
      const msgs = [];
      if (missingAll.length) msgs.push(`واژه‌های غایب: ${missingAll.slice(0, 4).join("، ")}`);
      if (anyList.length && matched.size < minMatch) msgs.push(`دست‌کم ${minMatch} واژه از مفاهیم کلیدی لازم است.`);
      return { ok: false, message: msgs.join(" ") };
    }
    if (type === "min_nodes") {
      const req = toInt(params.count, 1);
      const ok = nodes.size >= req;
      return { ok, message: ok ? "" : `حداقل ${req} بلوک لازم است (فعلی: ${nodes.size}).` };
    }
    if (type === "max_nodes") {
      const req = toInt(params.count, 120);
      const ok = nodes.size <= req;
      return { ok, message: ok ? "" : `حداکثر ${req} بلوک مجاز است (فعلی: ${nodes.size}).` };
    }
    return { ok: true, message: "" };
  }

  function evaluateFlowchart(graph, spec, points = 20) {
    const clean = sanitizeGraph(graph);
    const { nodes, out, inc } = buildAdjacency(clean);
    const criteria = (spec && Array.isArray(spec.criteria) ? spec.criteria : []).filter((c) => c && typeof c === "object");
    const results = [];
    let earned = 0;
    let total = 0;
    for (const c of criteria) {
      const w = Math.max(1, Math.min(20, toInt(c.weight, 1)));
      total += w;
      const { ok, message } = checkCriterion(c, clean, nodes, out, inc);
      if (ok) earned += w;
      results.push({
        id: String(c.id || c.type || "criterion").slice(0, 40),
        type: c.type,
        label: String(c.label || c.type || "معیار").slice(0, 120),
        weight: w,
        passed: Boolean(ok),
        message,
      });
    }
    const percent = total ? Math.round((earned * 1000) / total) / 10 : 0;
    const passScore = Math.max(0, Math.min(100, toInt(spec?.pass_score, 70)));
    const score = total ? Math.round((points * earned) / total) : 0;
    const errors = results.filter((r) => !r.passed && r.message).map((r) => r.message);
    return {
      score: Math.max(0, Math.min(points, score)),
      max_score: points,
      percent,
      passed: percent >= passScore,
      pass_score: passScore,
      criteria: results,
      errors,
      earned_weight: earned,
      total_weight: total,
    };
  }

  window.CodinoFlow = {
    NODE_SPECS,
    shapePreviewSvg,
    sanitizeGraph,
    FlowchartCanvas,
    evaluateFlowchart,
  };
})();


    import {api} from './common.js'
async function openStudio(){
      const qid=location.pathname.split('/').pop()
      const exercise=await api('exercise/'+qid)
      const wait=document.getElementById('studioWait')
      if(exercise.mode==='cpp'){
        const {workshop}=await import('./code.js')
        workshop(qid,exercise)
        wait.hidden=true
        return
      }
      wait.hidden=true
      document.querySelector('.studio-shell').hidden=false
      document.querySelector('.brand-text small').textContent='کارگاه فلوچارت'
      document.title=exercise.title
      document.getElementById('title').textContent=exercise.title
      document.getElementById('body').textContent=exercise.body
      document.getElementById('sample').textContent='ورودی نمونه  '+exercise.sample.inputs.join('  ')+'\nپاسخ نمونه  '+exercise.sample.outputs.join('  |  ')
      document.getElementById('stdin').value=exercise.sample.inputs.join(' ')

      const STORAGE_KEY = "codino_flowchart_" + exercise.owner+'_'+qid+'_'+exercise.revision;
      const THEME_KEY = "codino_theme";
      const SVG_NS = "http://www.w3.org/2000/svg";

      const TYPE_CONFIG = {
        start: { label: "شروع", defaultText: "شروع", w: 136, h: 48 },
        io: { label: "ورودی / خروجی", defaultText: "input x", w: 168, h: 56 },
        process: { label: "پردازش", defaultText: "x = x + 1", w: 164, h: 56 },
        decision: { label: "تصمیم (شرط)", defaultText: "x > 0", w: 170, h: 88 },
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

      // Theme setup (localStorage may be unavailable inside a sandboxed iframe)
      let savedTheme = "light";
      try { savedTheme = localStorage.getItem(THEME_KEY) || document.documentElement.getAttribute("data-theme") || "light"; } catch (e) {}
      document.documentElement.setAttribute("data-theme", savedTheme);
      document.getElementById("themeToggle").addEventListener("click", function () {
        const cur = document.documentElement.getAttribute("data-theme");
        const next = cur === "dark" ? "light" : "dark";
        document.documentElement.setAttribute("data-theme", next);
        try { localStorage.setItem(THEME_KEY, next); } catch (e) {}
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
        invalidate();
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify({ nodes: state.nodes, edges: state.edges }));
         } catch (e) {statusText.textContent='ذخیره در مرورگر انجام نشد.'}
      }

      function loadSaved() {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          if (!raw) return;
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed.nodes) && Array.isArray(parsed.edges)) {
            if(!parsed.nodes.every(n=>Object.hasOwn(TYPE_CONFIG,n.type)))return;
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
        const source=getNode(fromId)
        if(getNode(toId).type==='start'||source.type==='end'||state.edges.filter(e=>e.from===fromId).length>=(source.type==='decision'?2:1)){
          alert('این اتصال ممکن نیست. فلش‌های خروجی و بلوک مقصد را بررسی کنید.')
          return
        }
        snapshot();
        const fromNode = getNode(fromId);
        let defaultLabel = "";
        if (fromNode && fromNode.type === "decision") {
          const outCount = state.edges.filter(function (e) { return e.from === fromId; }).length;
          defaultLabel = state.edges.some(e=>e.from===fromId && e.label==="بله")?"خیر":"بله";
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
          
          const scaleX = 1 / svg.getScreenCTM().a;
          const scaleY = 1 / svg.getScreenCTM().d;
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
            const runBox=document.getElementById('result')
      const stdin=document.getElementById('stdin')
      const traceBox=document.getElementById('trace')
      let trace=[],pos=0,serial=0
      function invalidate(){
        serial++
        trace=[]
        state.runningNodeId=null
        runBox.textContent=''
        traceBox.hidden=true
      }
      function showStep(index){
        pos=Math.max(0,Math.min(index,trace.length-1))
        const [id,note]=trace[pos]
        state.runningNodeId=id
        document.getElementById('current').textContent='گام '+(pos+1)+' از '+trace.length+' · '+getNode(id).text+(note?' ← '+note:'')
        document.getElementById('prev').disabled=pos===0
        document.getElementById('next').disabled=pos===trace.length-1
        renderNodes()
      }
      document.getElementById('prev').onclick=()=>showStep(pos-1)
      document.getElementById('next').onclick=()=>showStep(pos+1)
      stdin.oninput=()=>{invalidate();renderNodes()}
      async function execute(mode){
        invalidate()
        renderNodes()
        const ticket=serial
        runBox.textContent='در حال بررسی…'
        try{
          const s=stdin.value.trim().replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/٫/g,'.')
          const inputs=mode==='run'&&s?s.split(/[\s,،]+/).map(v=>v?Number(v):NaN):[]
          if(!inputs.every(Number.isFinite))throw Error('ورودی‌ها باید عددی و با فاصله جدا شوند.')
          const r=await api('exercise/'+qid+'/'+mode,{nodes:state.nodes,edges:state.edges,revision:exercise.revision,inputs})
          if(ticket!==serial)return
          if(mode==='submit'){
            runBox.textContent=r.passed?'✓ همهٔ آزمون‌ها درست بود. حل ثبت شد.':'پاسخ در همهٔ آزمون‌ها درست نیست. ترتیب خواندن، چاپ و حالت‌های مرزی را بررسی کنید.'
          }else{
            trace=r.steps
            traceBox.hidden=false
            runBox.textContent='نتیجهٔ اجرای آزمایشی\n'+(r.outputs.length?r.outputs.join('\n'):'چیزی چاپ نشد.')
            showStep(0)
          }
        }catch(e){if(ticket===serial)runBox.textContent=e.message}
      }
      document.getElementById('submit').onclick=()=>execute('submit')
      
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
            "<li>با «اجرای آزمایشی» مسیرها را گام‌به‌گام تست کنید.</li>" +
            "</ul></div>";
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
          ta.rows = 2;
          ta.maxLength=200
          if(node.type==='io'){
            const toggle=document.createElement('button')
            toggle.className='tool-action'
            toggle.textContent='تبدیل به ورودی / چاپ'
            toggle.onclick=()=>{
              snapshot()
              node.text=node.text.startsWith('input ')?'print '+node.text.slice(6):'input x'
              persist()
              render()
            }
            propsPanel.appendChild(toggle)
          }
          ta.addEventListener('focus', snapshot);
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
          let x = snap(state.viewX + (BASE_W / state.zoom) / 2 + [0,1,-1][Math.floor(idx / 5) % 3] * 230 / state.zoom);
          let y = snap(state.viewY + (70 + (idx % 5) * 105) / state.zoom);
          for(let i=0;i<10 && state.nodes.some(n=>n.x===x&&n.y===y);i++){x+=20;y+=20}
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
        execute('run');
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
     }
openStudio().catch(e=>{
  const wait=document.getElementById('studioWait')
  wait.hidden=false
  wait.textContent=e.message
})

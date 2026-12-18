(function () {
  var box = document.getElementById("categories-list");
  if (!box) return;

  var css = document.createElement("style");
  css.textContent =
    '#categories-list{display:none;padding:12px 16px 96px}' +
    '#categories-list .cat{background:#16211d;border:1px solid #26342e;border-radius:14px;margin:10px 0;overflow:hidden}' +
    '#categories-list .cat>button{width:100%;min-height:52px;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:0 14px;background:none;border:0;color:#e8f0ec;font:inherit;font-size:17px;font-weight:700;cursor:pointer}' +
    '#categories-list .cat>button span{color:#9caba4;font-size:13px;font-weight:400}' +
    '#categories-list .subs{display:none;flex-wrap:wrap;gap:8px;padding:4px 12px 14px}' +
    '#categories-list .cat.open .subs{display:flex}' +
    '#categories-list .sub{min-height:44px;padding:0 16px;border-radius:22px;border:1px solid #2c3d36;background:#0f1513;color:#e8f0ec;font:inherit;cursor:pointer}' +
    '#categories-list .sub.on{background:#10b982;border-color:#10b982;color:#06251a;font-weight:700}' +
    '#categories-list .cat-empty{color:#9caba4;padding:12px 4px}' +
    'header img[alt="شعار مجمع"]{filter:hue-rotate(28deg) saturate(.9) brightness(.8);mix-blend-mode:lighten}';
  document.head.appendChild(css);

  var loaded = false, loading = false, lastTry = 0;

  function getClient() {
    if (typeof sb !== "undefined") return sb;
    if (typeof supabase !== "undefined" && typeof SUPABASE_URL !== "undefined") {
      return supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    }
    return null;
  }

  function e(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function render(rows) {
    var parents = rows.filter(function (r) { return !r.parent_id; });
    var kids = {};
    rows.forEach(function (r) {
      if (r.parent_id) { (kids[r.parent_id] = kids[r.parent_id] || []).push(r); }
    });
    if (!parents.length) {
      box.innerHTML = '<p class="cat-empty">لا توجد فئات بعد.</p>';
      return;
    }
    box.innerHTML = parents.map(function (p) {
      var ch = kids[p.id] || [];
      return '<div class="cat"><button type="button" aria-expanded="false"><b>' + e(p.name) + '</b><span>' +
        (ch.length ? ch.length + " ▾" : "") + '</span></button><div class="subs">' +
        ch.map(function (c) {
          return '<button type="button" class="sub" data-id="' + e(c.id) + '" data-name="' + e(c.name) + '">' + e(c.name) + '</button>';
        }).join("") + '</div></div>';
    }).join("");
  }

  box.addEventListener("click", function (ev) {
    var head = ev.target.closest(".cat > button");
    if (head) {
      var open = head.parentNode.classList.toggle("open");
      head.setAttribute("aria-expanded", open ? "true" : "false");
      return;
    }
    var sub = ev.target.closest(".sub");
    if (sub) {
      box.querySelectorAll(".sub.on").forEach(function (x) { x.classList.remove("on"); });
      sub.classList.add("on");
      window.SELECTED_CATEGORY = { id: sub.dataset.id, name: sub.dataset.name };
      document.dispatchEvent(new CustomEvent("category-selected", { detail: window.SELECTED_CATEGORY }));
      if (typeof toast === "function") toast("الفئة: " + sub.dataset.name);
    }
  });

  async function load() {
    loading = true;
    lastTry = Date.now();
    var c = getClient();
    if (!c) {
      box.innerHTML = '<p class="cat-empty">تعذر الاتصال بقاعدة البيانات.</p>';
      loading = false;
      return;
    }
    try {
      var r = await c.from("categories").select("id,name,parent_id,sort_order").eq("active", true).order("sort_order");
      if (r.error) throw r.error;
      render(r.data || []);
      loaded = true;
    } catch (err) {
      box.innerHTML = '<p class="cat-empty">تعذر تحميل الفئات. سنحاول مرة أخرى.</p>';
    }
    loading = false;
  }

  setInterval(function () {
    var t = (typeof S !== "undefined" && S && S.tab) ? String(S.tab) : "";
    var show = /cat/i.test(t);
    box.style.display = show ? "block" : "none";
    if (show && !loaded && !loading && Date.now() - lastTry > 4000) load();
  }, 300);
})();

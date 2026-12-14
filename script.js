"use strict";
const $ = (id) => document.getElementById(id);
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
let invoices = read("igs.invoices", []);
let company = read("igs.company", { name: "", addr: "", phone: "", email: "", logo: "" });
let counter = read("igs.counter", 0);
let editingId = null, viewingId = null, deleteId = null, logoData = "";

const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = (n, cur = "USD") => new Intl.NumberFormat(undefined, { style: "currency", currency: cur }).format(n || 0);
const r2 = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
const today = () => new Date().toISOString().slice(0, 10);
const fmtDate = (d) => (d ? new Date(d + "T00:00:00").toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }) : "—");
const emailOk = (v) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const phoneOk = (v) => /^\+?[\d\s\-().]+$/.test(v) && v.replace(/\D/g, "").length >= 7 && v.replace(/\D/g, "").length <= 15;
let tt; const toast = (m) => { const t = $("toast"); t.textContent = m; t.classList.add("show"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("show"), 2200); };
function persist() {
  try {
    localStorage.setItem("igs.invoices", JSON.stringify(invoices));
    localStorage.setItem("igs.company", JSON.stringify(company));
    localStorage.setItem("igs.counter", JSON.stringify(counter));
  } catch { toast("Storage is full. Try a smaller logo."); }
}
function calc(items, taxPct, discPct) {
  const sub = r2(items.reduce((s, i) => s + i.qty * i.price, 0));
  const disc = r2(sub * discPct / 100), tax = r2((sub - disc) * taxPct / 100);
  return { sub, disc, tax, total: r2(sub - disc + tax) };
}
const totalOf = (inv) => calc(inv.items, inv.tax, inv.disc).total;

/* ---------- Views ---------- */
function show(v) { ["list", "edit", "view"].forEach((n) => ($("v-" + n).hidden = n !== v)); window.scrollTo(0, 0); }

/* ---------- Dashboard ---------- */
function renderList() {
  const paid = invoices.filter((i) => i.status === "Paid");
  $("s-count").textContent = invoices.length;
  $("s-paid").textContent = paid.length;
  $("s-unpaid").textContent = invoices.filter((i) => i.status === "Unpaid").length;
  const byCur = {};
  paid.forEach((i) => (byCur[i.cur] = (byCur[i.cur] || 0) + totalOf(i)));
  $("s-rev").textContent = Object.keys(byCur).length ? Object.entries(byCur).map(([c, v]) => money(v, c)).join(" + ") : money(0);

  const q = $("q").value.trim().toLowerCase(), st = $("fStatus").value, so = $("fSort").value;
  const list = invoices.filter((i) => (!st || i.status === st) && (!q || i.num.toLowerCase().includes(q) || i.cust.name.toLowerCase().includes(q)));
  list.sort((a, b) => so === "old" ? a.date.localeCompare(b.date) || a.num.localeCompare(b.num)
    : so === "high" ? totalOf(b) - totalOf(a) : so === "low" ? totalOf(a) - totalOf(b)
    : b.date.localeCompare(a.date) || b.num.localeCompare(a.num));
  $("rows").innerHTML = list.map((i) => `
    <tr data-id="${i.id}">
      <td class="num" data-l="Invoice">${esc(i.num)}</td>
      <td data-l="Customer">${esc(i.cust.name)}</td>
      <td data-l="Date">${fmtDate(i.date)}</td>
      <td class="num" data-l="Amount">${money(totalOf(i), i.cur)}</td>
      <td data-l="Status"><span class="badge b-${i.status}">${i.status}</span></td>
      <td><div class="acts"><button data-a="view">View</button><button data-a="edit">Edit</button><button class="del" data-a="del">Delete</button></div></td>
    </tr>`).join("");
  $("empty").hidden = list.length > 0;
  $("empty").querySelector("h2").textContent = invoices.length ? "No matching invoices" : "No invoices yet";
  $("empty").querySelector("p").textContent = invoices.length ? "Try a different search or status filter." : "Create your first invoice to see it here.";
  document.querySelector(".tbl").hidden = list.length === 0;
}
$("rows").addEventListener("click", (e) => {
  const b = e.target.closest("[data-a]"); if (!b) return;
  const id = b.closest("tr").dataset.id, inv = invoices.find((x) => x.id === id);
  if (b.dataset.a === "view") openView(id);
  else if (b.dataset.a === "edit") openEditor(id);
  else { deleteId = id; $("delMsg").textContent = `${inv.num} for ${inv.cust.name} will be removed permanently.`; $("delDlg").showModal(); }
});
["q", "fStatus", "fSort"].forEach((id) => $(id).addEventListener("input", renderList));
$("delNo").onclick = () => $("delDlg").close();
$("delYes").onclick = () => { invoices = invoices.filter((i) => i.id !== deleteId); persist(); renderList(); $("delDlg").close(); toast("Invoice deleted"); };
$("delDlg").addEventListener("click", (e) => { if (e.target === $("delDlg")) $("delDlg").close(); });

/* ---------- Editor ---------- */
function nextNumber() {
  let n = counter, num;
  do { n++; num = `INV-${new Date().getFullYear()}-${String(n).padStart(4, "0")}`; } while (invoices.some((i) => i.num === num));
  return { n, num };
}
function setLogo() { const b = $("logoBox"); b.style.backgroundImage = logoData ? `url('${logoData}')` : ""; b.textContent = logoData ? "" : "Logo"; }
function addItemRow(it = { desc: "", qty: 1, price: 0 }) {
  const d = document.createElement("div"); d.className = "item";
  d.innerHTML = `<input class="i-desc" placeholder="Product or service" aria-label="Description">
    <input class="i-qty" type="number" min="0" step="any" aria-label="Quantity">
    <input class="i-price" type="number" min="0" step="0.01" aria-label="Unit price">
    <span class="lt">0.00</span><button type="button" aria-label="Remove item">✕</button>`;
  d.querySelector(".i-desc").value = it.desc; d.querySelector(".i-qty").value = it.qty; d.querySelector(".i-price").value = it.price;
  $("items").appendChild(d);
}
function readItems() {
  return [...document.querySelectorAll("#items .item")].map((r) => ({
    desc: r.querySelector(".i-desc").value.trim(), qty: parseFloat(r.querySelector(".i-qty").value) || 0, price: parseFloat(r.querySelector(".i-price").value) || 0,
  }));
}
function recalc() {
  const cur = $("cur").value;
  document.querySelectorAll("#items .item").forEach((r) => {
    r.querySelector(".lt").textContent = money(r2((parseFloat(r.querySelector(".i-qty").value) || 0) * (parseFloat(r.querySelector(".i-price").value) || 0)), cur);
  });
  const t = calc(readItems(), parseFloat($("tax").value) || 0, parseFloat($("disc").value) || 0);
  $("t-sub").textContent = money(t.sub, cur); $("t-disc").textContent = "− " + money(t.disc, cur);
  $("t-tax").textContent = money(t.tax, cur); $("t-grand").textContent = money(t.total, cur);
}
function openEditor(id = null) {
  editingId = id; $("formErr").textContent = "";
  document.querySelectorAll("#form .bad").forEach((x) => x.classList.remove("bad"));
  const inv = invoices.find((i) => i.id === id);
  $("eTitle").textContent = inv ? `Edit ${inv.num}` : "New invoice";
  const c = inv ? inv.company : company;
  $("cName").value = c.name; $("cAddr").value = c.addr; $("cPhone").value = c.phone; $("cEmail").value = c.email;
  logoData = c.logo || ""; setLogo();
  $("uName").value = inv?.cust.name || ""; $("uAddr").value = inv?.cust.addr || ""; $("uPhone").value = inv?.cust.phone || ""; $("uEmail").value = inv?.cust.email || "";
  $("num").value = inv ? inv.num : nextNumber().num;
  $("date").value = inv?.date || today(); $("due").value = inv?.due || "";
  if (!inv) { const d = new Date(); d.setDate(d.getDate() + 14); $("due").value = d.toISOString().slice(0, 10); }
  $("status").value = inv?.status || "Unpaid"; $("tax").value = inv?.tax ?? 0; $("disc").value = inv?.disc ?? 0; $("cur").value = inv?.cur || "USD"; $("notes").value = inv?.notes || "";
  $("items").innerHTML = ""; (inv ? inv.items : [undefined]).forEach((it) => addItemRow(it));
  recalc(); show("edit"); $("uName").focus();
}
$("items").addEventListener("input", recalc);
$("items").addEventListener("click", (e) => {
  if (!e.target.matches("button")) return;
  if (document.querySelectorAll("#items .item").length === 1) return toast("An invoice needs at least one item");
  e.target.closest(".item").remove(); recalc();
});
["tax", "disc", "cur"].forEach((id) => $(id).addEventListener("input", recalc));
$("addItem").onclick = () => { addItemRow(); $("items").lastElementChild.querySelector("input").focus(); };
$("logo").addEventListener("change", (e) => {
  const f = e.target.files[0]; if (!f) return;
  const img = new Image(), url = URL.createObjectURL(f);
  img.onload = () => {
    const s = Math.min(1, 300 / img.width), cv = document.createElement("canvas");
    cv.width = Math.round(img.width * s); cv.height = Math.round(img.height * s);
    cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
    logoData = cv.toDataURL("image/png"); URL.revokeObjectURL(url); setLogo();
  };
  img.onerror = () => { URL.revokeObjectURL(url); toast("That file is not a valid image."); };
  img.src = url; e.target.value = "";
});
$("logoX").onclick = () => { logoData = ""; setLogo(); };
$("newBtn").onclick = () => openEditor();
$("eCancel").onclick = () => { show("list"); renderList(); };

function flag(id, bad) { $(id).classList.toggle("bad", bad); return bad; }
$("form").addEventListener("submit", (e) => {
  e.preventDefault();
  const items = readItems(), tax = parseFloat($("tax").value), disc = parseFloat($("disc").value);
  const errs = [];
  if (flag("cName", !$("cName").value.trim())) errs.push("Enter your company name.");
  if (flag("uName", !$("uName").value.trim())) errs.push("Enter the customer name.");
  if (flag("cEmail", $("cEmail").value.trim() && !emailOk($("cEmail").value.trim()))) errs.push("Company email is not valid.");
  if (flag("uEmail", $("uEmail").value.trim() && !emailOk($("uEmail").value.trim()))) errs.push("Customer email is not valid.");
  if (flag("cPhone", $("cPhone").value.trim() && !phoneOk($("cPhone").value.trim()))) errs.push("Company phone needs 7–15 digits.");
  if (flag("uPhone", $("uPhone").value.trim() && !phoneOk($("uPhone").value.trim()))) errs.push("Customer phone needs 7–15 digits.");
  if (flag("date", !$("date").value)) errs.push("Choose an invoice date.");
  if (items.some((i) => !i.desc || i.qty <= 0)) errs.push("Every item needs a description and a quantity above 0.");
  if (!(tax >= 0 && tax <= 100) || !(disc >= 0 && disc <= 100)) errs.push("Tax and discount must be between 0 and 100.");
  $("formErr").textContent = errs[0] || "";
  if (errs.length) return;

  const data = {
    company: { name: $("cName").value.trim(), addr: $("cAddr").value.trim(), phone: $("cPhone").value.trim(), email: $("cEmail").value.trim(), logo: logoData },
    cust: { name: $("uName").value.trim(), addr: $("uAddr").value.trim(), phone: $("uPhone").value.trim(), email: $("uEmail").value.trim() },
    date: $("date").value, due: $("due").value, status: $("status").value, items, tax, disc, cur: $("cur").value, notes: $("notes").value.trim(),
  };
  company = { ...data.company };
  if (editingId) invoices = invoices.map((i) => (i.id === editingId ? { ...i, ...data } : i));
  else { const { n, num } = nextNumber(); counter = n; editingId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6); invoices.push({ id: editingId, num, ...data }); }
  persist(); toast("Invoice saved"); openView(editingId);
});

/* ---------- Preview / print ---------- */
function openView(id) {
  const i = invoices.find((x) => x.id === id); if (!i) return;
  viewingId = id; const t = calc(i.items, i.tax, i.disc), c = i.company;
  $("doc").innerHTML = `
    <div class="d-head">
      <div>${c.logo ? `<img src="${c.logo}" alt="">` : ""}<h2>${esc(c.name)}</h2>
        <p>${esc(c.addr)}${c.phone ? "\n" + esc(c.phone) : ""}${c.email ? "\n" + esc(c.email) : ""}</p></div>
      <div class="d-meta"><h1>INVOICE</h1><p><b>${esc(i.num)}</b>\nDate: ${fmtDate(i.date)}\nDue: ${fmtDate(i.due)}</p>
        <span class="badge b-${i.status}">${i.status}</span></div>
    </div>
    <div class="d-bill"><small>Bill to</small><h3>${esc(i.cust.name)}</h3>
      <p style="white-space:pre-line;color:#555b70;font-size:.9rem">${esc(i.cust.addr)}${i.cust.phone ? "\n" + esc(i.cust.phone) : ""}${i.cust.email ? "\n" + esc(i.cust.email) : ""}</p></div>
    <table class="d-tbl"><thead><tr><th>Description</th><th class="r">Qty</th><th class="r">Unit price</th><th class="r">Amount</th></tr></thead><tbody>
      ${i.items.map((x) => `<tr><td>${esc(x.desc)}</td><td class="r">${x.qty}</td><td class="r">${money(x.price, i.cur)}</td><td class="r">${money(r2(x.qty * x.price), i.cur)}</td></tr>`).join("")}
    </tbody></table>
    <div class="d-tot"><div><span>Subtotal</span><span>${money(t.sub, i.cur)}</span></div>
      <div><span>Discount (${i.disc}%)</span><span>− ${money(t.disc, i.cur)}</span></div>
      <div><span>Tax (${i.tax}%)</span><span>${money(t.tax, i.cur)}</span></div>
      <div class="grand"><span>Total</span><span>${money(t.total, i.cur)}</span></div></div>
    ${i.notes ? `<div class="d-notes"><b>Notes</b>\n${esc(i.notes)}</div>` : ""}`;
  show("view");
}
function printDoc() {
  const old = document.title; document.title = invoices.find((x) => x.id === viewingId).num;
  window.print(); document.title = old;
}
$("vPrint").onclick = printDoc; $("vPdf").onclick = printDoc;
$("vBack").onclick = () => { show("list"); renderList(); };
$("vEdit").onclick = () => openEditor(viewingId);

renderList();

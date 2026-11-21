/* Yida — §11 notice generator. Facts locked; do not invent more law. */
(function () {
  const ENTITY = {
    exempt: "עוסק פטור",
    licensed: "עוסק מורשה",
    company: "חברה",
    ngo: "עמותה",
  };
  const COLLECT = {
    name: "שם",
    phone: "טלפון",
    email: "כתובת דוא״ל",
    address: "כתובת",
    payment: "פרטי תשלום",
    other: "פרטים נוספים שמסרתם",
  };
  const HOW = {
    web: "טופס באתר",
    whatsapp: "וואטסאפ",
    person: "פנים אל פנים",
    phone: "שיחת טלפון",
    list: "רשימת תפוצה",
  };
  const WHY = {
    service: "מתן השירות שביקשתם",
    updates: "משלוח עדכונים",
    invoices: "הפקת חשבוניות",
    legal: "מילוי חובה שבדין",
  };
  const WHO = {
    only: "אנחנו בלבד, לצורך המטרות שלמעלה",
    accountant: "רואה חשבון או יועץ מס, לדיווח ולחשבוניות",
    tools: "כלי מייל או וואטסאפ שבהם אנחנו מנהלים פניות",
    payments: "ספק סליקה, אם שילמתם דרך האתר או הקישור",
  };
  const KEEP = {
    done: "נמחק כשהעבודה נגמרת, אלא אם חובה שבדין מחייבת שמירה ארוכה יותר",
    tax: "נשמר כנדרש לשנות המס",
    until: "נשמר עד שתבקשו שנפסיק, אלא אם חובה שבדין מחייבת שמירה",
  };

  const DISCLAIMER_HE =
    "זה אינו ייעוץ משפטי ואינו אישור שהעסק עומד בחוק. תיקון 13 וסעיף 11. בדקו מול עו״ד במקרה גבול. גרסה 1 של יידה היא רק ההודעה, הודעת הוואטסאפ וקובץ המגירה — לא באנר עוגיות, לא ממונה פרטיות, לא יומן הסכמות.";
  const DISCLAIMER_EN =
    "This is not legal advice and not a certificate that the business complies with the law. Amendment 13 and §11. Check with counsel on edge cases. Yida V1 is only the notice, the WhatsApp pin, and the drawer file — no cookie banner, no DPO, no consent log.";

  const SAMPLE = {
    biz: "סטודיו ברק",
    owner: "ברק לוי",
    email: "hello@studiobaraq.co.il",
    phone: "050-1234567",
    site: "https://studiobaraq.co.il",
    entity: "licensed",
    collect: ["name", "phone", "email"],
    how: ["web", "whatsapp"],
    why: ["service", "invoices"],
    who: ["accountant"],
    keep: "tax",
  };

  function $(sel, root) {
    return (root || document).querySelector(sel);
  }
  function $all(sel, root) {
    return Array.from((root || document).querySelectorAll(sel));
  }
  function esc(s) {
    return String(s == null ? "" : s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }
  function joinHe(arr) {
    const a = arr.filter(Boolean);
    if (a.length === 0) return "";
    if (a.length === 1) return a[0];
    if (a.length === 2) return a[0] + " ו" + a[1];
    return a.slice(0, -1).join(", ") + " ו" + a[a.length - 1];
  }
  function mapJoin(keys, dict) {
    return joinHe(keys.map((k) => dict[k]).filter(Boolean));
  }

  function readState() {
    const form = $("#yidaForm");
    const val = (name) => (form.elements[name] ? form.elements[name].value.trim() : "");
    const boxes = (name) => $all(`input[name="${name}"]:checked`, form).map((i) => i.value);
    return {
      v: 1,
      biz: val("biz"),
      owner: val("owner"),
      email: val("email"),
      phone: val("phone"),
      site: val("site"),
      entity: val("entity") || "licensed",
      collect: boxes("collect"),
      how: boxes("how"),
      why: boxes("why"),
      who: boxes("who"),
      keep: (form.elements.keep && form.elements.keep.value) || "tax",
    };
  }

  function writeState(s) {
    const form = $("#yidaForm");
    if (!form) return;
    ["biz", "owner", "email", "phone", "site", "entity"].forEach((k) => {
      if (form.elements[k]) form.elements[k].value = s[k] || "";
    });
    ["collect", "how", "why"].forEach((name) => {
      $all(`input[name="${name}"]`, form).forEach((i) => {
        i.checked = (s[name] || []).includes(i.value);
      });
    });
    $all('input[name="who"]', form).forEach((i) => {
      i.checked = (s.who || []).includes(i.value);
    });
    $all('input[name="keep"]', form).forEach((i) => {
      i.checked = i.value === (s.keep || "tax");
    });
  }

  function safeWebsite(site) {
    if (typeof site !== "string" || !site.trim()) return "";
    try {
      const url = new URL(site);
      return url.protocol === "https:" || url.protocol === "http:" ? url.href : "";
    } catch (e) {
      return "";
    }
  }

  function validStateShape(s) {
    if (!s || typeof s !== "object" || Array.isArray(s)) return false;
    if (s.v !== undefined && s.v !== 1) return false;
    if (!["biz", "owner", "email", "phone", "site", "entity", "keep"].every(
      (key) => typeof s[key] === "string"
    )) return false;
    if (!Object.hasOwn(ENTITY, s.entity) || !Object.hasOwn(KEEP, s.keep)) return false;
    return [["collect", COLLECT], ["how", HOW], ["why", WHY], ["who", WHO]].every(
      ([key, dict]) => Array.isArray(s[key]) && s[key].every(
        (value) => typeof value === "string" && Object.hasOwn(dict, value)
      )
    );
  }

  function validate(s) {
    if (!validStateShape(s)) return "פרטי ההודעה אינם תקינים. מלאו את הטופס מחדש.";
    if (!s.biz.trim()) return "חסר שם העסק.";
    if (!s.owner.trim()) return "חסר שם איש הקשר.";
    if (!/^[a-zA-Z0-9.!#$%&'*+\/=?^_`{|}~-]+@[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?(?:\.[a-zA-Z0-9](?:[a-zA-Z0-9-]*[a-zA-Z0-9])?)*$/.test(s.email)) return "חסר דוא״ל תקין.";
    if (s.site && !safeWebsite(s.site)) return "הזינו כתובת אתר תקינה שמתחילה ב־http:// או https://.";
    if (!s.phone.trim()) return "חסר טלפון.";
    if (!s.collect.length) return "סמנו לפחות סוג מידע אחד.";
    if (!s.how.length) return "סמנו לפחות ערוץ איסוף אחד.";
    if (!s.why.length) return "סמנו לפחות מטרה אחת.";
    if (!s.who.length) return "סמנו מי עשוי לראות את המידע.";
    return "";
  }

  function requiredVsVoluntary(s) {
    const requiredPurposes = s.why.filter((w) => w === "service" || w === "invoices" || w === "legal");
    const voluntaryPurposes = s.why.filter((w) => w === "updates");
    if (requiredPurposes.length && voluntaryPurposes.length) {
      return (
        "מסירת הפרטים הדרושים ל" +
        mapJoin(requiredPurposes, WHY) +
        " היא תנאי לקבלת השירות או למילוי החובה. מסירה לצורך " +
        mapJoin(voluntaryPurposes, WHY) +
        " היא רשות."
      );
    }
    if (requiredPurposes.length) {
      return "מסירת הפרטים הדרושים ל" + mapJoin(requiredPurposes, WHY) + " היא תנאי לקבלת השירות או למילוי החובה.";
    }
    if (voluntaryPurposes.length) {
      return "מסירת המידע לצורך " + mapJoin(voluntaryPurposes, WHY) + " היא רשות.";
    }
    return "יש לציין בעת האיסוף אם מסירת המידע חובה או רשות.";
  }

  function whoText(s) {
    const keys = s.who.slice();
    if (keys.includes("only") && keys.length > 1) {
      // "only us" plus others: keep others; "only" is then false as exclusive
    }
    return mapJoin(keys, WHO) || "לא צוין.";
  }

  function encodeHash(s) {
    return "#" + encodeURIComponent(JSON.stringify(s));
  }
  function decodeHash() {
    const raw = location.hash.replace(/^#/, "");
    if (!raw) return null;
    try {
      const state = JSON.parse(decodeURIComponent(raw));
      return validate(state) ? null : state;
    } catch (e) {
      try {
        const state = JSON.parse(decodeURIComponent(decodeURIComponent(raw)));
        return validate(state) ? null : state;
      } catch (e2) {
        return null;
      }
    }
  }

  function disclaimerBlock() {
    return (
      '<div class="disclaimer" dir="rtl">' +
      esc(DISCLAIMER_HE) +
      "</div>" +
      '<div class="disclaimer" dir="ltr" lang="en">' +
      esc(DISCLAIMER_EN) +
      "</div>"
    );
  }

  function noticeHtml(s) {
    const entity = ENTITY[s.entity] || "";
    const collect = mapJoin(s.collect, COLLECT);
    const how = mapJoin(s.how, HOW);
    const why = mapJoin(s.why, WHY);
    const website = safeWebsite(s.site);
    const siteLine = website
      ? '<p>אתר: <a href="' + esc(website) + '">' + esc(s.site) + "</a></p>"
      : "";
    return (
      '<p class="doc-kicker">חוק הגנת הפרטיות, התשמ״א–1981 · סעיף 11 · תיקון 13</p>' +
      "<h3>הודעת יידוע</h3>" +
      "<p>הודעה זו נמסרת בעת איסוף מידע אישי, כנדרש בסעיף 11.</p>" +
      "<h4>1. בעל השליטה במאגר</h4>" +
      "<p>" +
      esc(s.biz) +
      (entity ? ", " + esc(entity) : "") +
      ".</p>" +
      "<p>איש קשר: " +
      esc(s.owner) +
      " · " +
      esc(s.email) +
      " · " +
      esc(s.phone) +
      "</p>" +
      siteLine +
      "<h4>2. איזה מידע נאסף</h4>" +
      "<p>" +
      esc(collect) +
      ".</p>" +
      "<h4>3. איך נאסף</h4>" +
      "<p>" +
      esc(how) +
      ".</p>" +
      "<h4>4. מטרת האיסוף</h4>" +
      "<p>" +
      esc(why) +
      ".</p>" +
      "<h4>5. האם מסירת המידע חובה או רשות</h4>" +
      "<p>" +
      esc(requiredVsVoluntary(s)) +
      "</p>" +
      "<h4>6. למי המידע עשוי להימסר</h4>" +
      "<p>" +
      esc(whoText(s)) +
      ".</p>" +
      "<h4>7. כמה זמן נשמר</h4>" +
      "<p>" +
      esc(KEEP[s.keep] || KEEP.tax) +
      ".</p>" +
      "<h4>8. זכויות עיון ותיקון — סעיפים 13–14</h4>" +
      "<p>אפשר לבקש לעיין במידע שמוחזק עליך, ולדרוש תיקון אם אינו נכון, שלם, ברור או מעודכן. מחיקה לפי סעיף 14 חלה רק כשהמידע פגום כך. זו אינה הזכות להישכח של ה־GDPR, ואין בדין הישראלי ניידות נתונים.</p>" +
      "<p>פניות: " +
      esc(s.email) +
      (s.phone ? " · " + esc(s.phone) : "") +
      ".</p>" +
      disclaimerBlock()
    );
  }

  function waText(s) {
    const collect = mapJoin(s.collect, COLLECT);
    const why = mapJoin(s.why, WHY);
    const who = whoText(s);
    return [
      "שלום, כאן " + s.biz + ".",
      "אנחנו שומרים " + collect + " כדי " + why + ".",
      "המידע: " + who + ".",
      "אפשר לבקש עיון או תיקון ב־" + s.email + ". מחיקה רק אם הפרטים שגויים, חסרים, לא ברורים או לא מעודכנים.",
    ].join("\n");
  }

  function auditHtml(s) {
    const today = new Date();
    const date =
      today.getFullYear() +
      "-" +
      String(today.getMonth() + 1).padStart(2, "0") +
      "-" +
      String(today.getDate()).padStart(2, "0");
    const rows = [
      ["תאריך הפקה", date],
      ["בעל שליטה", s.biz + (ENTITY[s.entity] ? " · " + ENTITY[s.entity] : "")],
      ["איש קשר", s.owner + " · " + s.email + " · " + s.phone],
      ["אתר", s.site || "—"],
      ["סוגי מידע", mapJoin(s.collect, COLLECT)],
      ["ערוצי איסוף", mapJoin(s.how, HOW)],
      ["מטרות", mapJoin(s.why, WHY)],
      ["חובה / רשות", requiredVsVoluntary(s)],
      ["מקבלי מידע", whoText(s)],
      ["שמירה", KEEP[s.keep] || KEEP.tax],
    ];
    let body = '<p class="doc-kicker">מסמך פנימי · למגירה · לא לפרסום כלקוח</p>';
    body += "<h3>מסמך הגדרות מאגר</h3>";
    body += '<p class="audit-meta">עזר פנימי שהופק ביידה. אינו אישור עמידה בחוק. גרסה 1 אינה כוללת באנר עוגיות, ממונה פרטיות או יומן הסכמות.</p>';
    rows.forEach((r) => {
      body += "<h4>" + esc(r[0]) + "</h4><p>" + esc(r[1]) + "</p>";
    });
    body += disclaimerBlock();
    return body;
  }

  function applyLang(lang) {
    const html = document.documentElement;
    html.lang = lang;
    html.dir = lang === "he" ? "rtl" : "ltr";
    const btn = $("#langToggle");
    if (btn) btn.textContent = lang === "he" ? "EN" : "עב";
    try {
      localStorage.setItem("yida-lang", lang);
    } catch (e) {}
    document.title = lang === "he" ? "יידה · הודעת סעיף 11" : "Yida · §11 notice";
  }

  function renderOutputs(s) {
    const box = $("#outputs");
    const notice = $("#noticeDoc");
    const wa = $("#waDoc");
    const audit = $("#auditDoc");
    if (!notice) return;
    notice.innerHTML = noticeHtml(s);
    if (wa) wa.textContent = waText(s);
    if (audit) audit.innerHTML = auditHtml(s);
    if (box) box.hidden = false;
    const open = $("#openPageBtn");
    if (open) open.href = "notice.html" + encodeHash(s);
  }

  function copyText(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text);
    }
    const ta = document.createElement("textarea");
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    ta.remove();
    return Promise.resolve();
  }

  function flash(btn, okHe, okEn) {
    if (!btn) return;
    const lang = document.documentElement.lang;
    const old = btn.innerHTML;
    btn.textContent = lang === "en" ? okEn : okHe;
    setTimeout(() => {
      btn.innerHTML = old;
    }, 1400);
  }

  function bindLanding() {
    const form = $("#yidaForm");
    if (!form) return;

    let lang = "he";
    try {
      lang = localStorage.getItem("yida-lang") || "he";
    } catch (e) {}
    applyLang(lang);

    $("#langToggle") &&
      $("#langToggle").addEventListener("click", () => {
        applyLang(document.documentElement.lang === "he" ? "en" : "he");
      });

    $all('input[name="who"]', form).forEach((box) => {
      box.addEventListener("change", () => {
        if (box.value === "only" && box.checked) {
          $all('input[name="who"]', form).forEach((i) => {
            if (i.value !== "only") i.checked = false;
          });
        } else if (box.value !== "only" && box.checked) {
          const only = form.querySelector('input[name="who"][value="only"]');
          if (only) only.checked = false;
        }
      });
    });

    form.addEventListener("submit", (ev) => {
      ev.preventDefault();
      const s = readState();
      const err = validate(s);
      const errEl = $("#formErr");
      if (err) {
        if (errEl) errEl.textContent = err;
        return;
      }
      if (errEl) errEl.textContent = "";
      renderOutputs(s);
      history.replaceState(null, "", encodeHash(s));
      $("#outputs").scrollIntoView({ behavior: "smooth", block: "start" });
    });

    $("#sampleBtn") &&
      $("#sampleBtn").addEventListener("click", () => {
        writeState(SAMPLE);
        const errEl = $("#formErr");
        if (errEl) errEl.textContent = "";
        renderOutputs(SAMPLE);
        history.replaceState(null, "", encodeHash(SAMPLE));
        $("#form").scrollIntoView({ behavior: "smooth", block: "start" });
        setTimeout(() => $("#outputs").scrollIntoView({ behavior: "smooth", block: "start" }), 80);
      });

    $("#copyHtmlBtn") &&
      $("#copyHtmlBtn").addEventListener("click", (ev) => {
        const html = $("#noticeDoc") ? $("#noticeDoc").innerHTML : "";
        copyText(html).then(() => flash(ev.currentTarget, "הועתק", "Copied"));
      });
    $("#copyWaBtn") &&
      $("#copyWaBtn").addEventListener("click", (ev) => {
        copyText($("#waDoc") ? $("#waDoc").textContent : "").then(() =>
          flash(ev.currentTarget, "הועתק", "Copied")
        );
      });
    $("#printAuditBtn") &&
      $("#printAuditBtn").addEventListener("click", () => {
        window.print();
      });

    const existing = decodeHash();
    if (existing && existing.biz) {
      writeState(existing);
      renderOutputs(existing);
    }
  }

  function bindNoticePage() {
    const root = $("#noticeDoc");
    if (!root || $("#yidaForm")) return;
    const s = decodeHash();
    const missing = $("#noticeMissing");
    if (!s || !s.biz) {
      if (missing) missing.hidden = false;
      root.innerHTML = "<p>אין הודעה בכתובת הזאת.</p>" + disclaimerBlock();
      return;
    }
    document.title = "הודעת יידוע · " + s.biz;
    root.innerHTML = noticeHtml(s);
    $("#printNoticeBtn") &&
      $("#printNoticeBtn").addEventListener("click", () => window.print());
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => {
      bindLanding();
      bindNoticePage();
    });
  } else {
    bindLanding();
    bindNoticePage();
  }
})();

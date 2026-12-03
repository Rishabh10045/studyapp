/* 30-day plan page: today highlight (Asia/Kolkata), per-block checkboxes in localStorage (plan.* keys), progress and week summaries. */
(function () {
  "use strict";
  var template = window.PLAN, P = template, DAYS = P.days, WEEKS = P.weeks;
  var account = null;
  var calendar = window.StudyCalendar;
  var $ = function (id) { return document.getElementById(id); };
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }
  function get(k, d) { try { var v = localStorage.getItem("plan." + k); return v === null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { if (v === null) localStorage.removeItem("plan." + k); else localStorage.setItem("plan." + k, v); } catch (e) { /* storage blocked */ } }
  function ck(d, i) { return "check." + d + "." + i; }
  function blockKey(date, index) {
    return "d" + DAYS.find(function (day) { return day.date === date; }).n + "_b" + index;
  }
  function isDone(date, index) {
    return account ? account.checks[blockKey(date, index)] === true : get(ck(date, index), "") === "1";
  }
  var TODAY = calendar.dateInIndia(new Date());
  var MON = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  function fmt(s) { var p = s.split("-"); return +p[2] + " " + MON[+p[1] - 1]; }
  function hrs(m) { return (m / 60).toFixed(m % 60 ? 1 : 0) + " h"; }
  var TYPE = { dsa: "DSA", core: "Core lesson", design: "Design lesson", hands: "Hands-on", rev: "Revision", mc: "Machine coding", hld: "HLD design", mock: "Mock", notes: "Notes", weekly: "Weekly revision", project: "Project", fde: "FDE case", gap: "Gap-filling" };
  var READY = { HLD: window.HLD_READY || [], LLD: window.LLD_READY || [], Java: window.JAVA_READY || [] };
  var START_STANDARD = "19:00", START_INTENSIVE = "10:00";
  // The original storage keys preserve preferences set before the plan supported flexible starts.
  var KEY_STANDARD = "start.weekday", KEY_INTENSIVE = "start.weekend";
  function startMin(day) {
    var parts = get(day.intensive ? KEY_INTENSIVE : KEY_STANDARD, day.intensive ? START_INTENSIVE : START_STANDARD).split(":");
    return Number(parts[0]) * 60 + Number(parts[1]);
  }
  function clock(minutes) {
    var time = minutes % 1440;
    var hour = String(Math.floor(time / 60)).padStart(2, "0");
    var minute = String(time % 60).padStart(2, "0");
    return hour + ":" + minute + (minutes >= 1440 ? " (next day)" : "");
  }

  function linkHtml(l) {
    var soon = l.k === "lesson" && READY[l.track].indexOf(l.code) < 0;
    return "<a href='" + esc(l.h) + "'>" + esc(l.t) + "</a>" + (soon ? " <span class='soon'>(not written yet)</span>" : "");
  }
  function dayBlocks(day) {
    var time = startMin(day);
    var blocks = day.blocks.map(function (block, index) {
      var from = time;
      var until = from + block.min;
      time = until + 5;
      var done = isDone(day.date, index);
      return "<li" + (done ? " class='done'" : "") + "><input type='checkbox' data-d='" + day.date + "' data-i='" + index + "'" + (done ? " checked" : "") + (account && !account.start ? " disabled" : "") + " aria-label='Mark " + esc(block.title) + " done'>" +
        "<div class='when'>" + clock(from) + "–" + clock(until) + "<span class='duration'>" + block.min + " min</span></div>" +
        "<div class='kind'><span class='pill t-" + block.type + "'>" + esc(TYPE[block.type] || block.type) + "</span></div>" +
        "<div class='block-content'><div class='bt'>" + esc(block.title) + "</div><div class='bd'>" + esc(block.detail) + "</div>" + (block.links.length ? "<div class='bl'>" + block.links.map(linkHtml).join("") + "</div>" : "") + "</div></li>";
    }).join("");
    return "<ul class='blk' role='list' aria-label='Day " + day.n + " study blocks'>" + blocks + "</ul>" +
      (day.note ? "<p class='caption' style='margin-top:8px'>" + esc(day.note) + "</p>" : "");
  }
  function dayDone(d) { var n = 0; d.blocks.forEach(function (b, i) { if (isDone(d.date, i)) n++; }); return n; }
  function dayPill(d) { var n = dayDone(d); return n === d.blocks.length ? "<span class='pill success'>Done</span>" : n ? "<span class='pill accent'>" + n + " / " + d.blocks.length + "</span>" : d.date < TODAY ? "<span class='pill warning'>Missed</span>" : ""; }

  function renderToday() {
    if (account && !account.start) {
      $("today-caption").textContent = "Your schedule begins when you select Start Day 1.";
      $("today-card").innerHTML = dayBlocks(DAYS[0]);
      return;
    }
    var d = DAYS.filter(function (x) { return x.date === TODAY; })[0];
    if (d) {
      $("today-caption").textContent = "Day " + d.n + " of 30 · " + d.wd + " " + fmt(d.date) + " · " + hrs(d.min) + " (date in India time).";
      $("today-card").innerHTML = "<div class='callout info' style='margin-bottom:12px'><span class='lead'>Focus:</span>" + esc(d.focus) + "</div>" + dayBlocks(d);
    } else if (TODAY < P.start) {
      $("today-caption").textContent = "The plan starts on " + fmt(P.start) + ".";
      $("today-card").innerHTML = "<div class='callout'>Nothing scheduled yet. Day 1 is shown first in Day by day.</div>";
    } else {
      $("today-caption").textContent = "The plan ended on " + fmt(P.end) + ".";
      $("today-card").innerHTML = "<div class='callout'>Open any day to continue unfinished blocks or revisit completed exercises.</div>";
    }
  }
  function renderProgress() {
    var tb = 0, db = 0, tm = 0, dm = 0, dd = 0;
    DAYS.forEach(function (d) { var all = true; d.blocks.forEach(function (b, i) { tb++; tm += b.min; if (isDone(d.date, i)) { db++; dm += b.min; } else all = false; }); if (all) dd++; });
    var left = DAYS.filter(function (d) { return d.date >= TODAY; }).length;
    $("metrics").innerHTML = [[Math.round(100 * dm / tm) + "%", "Plan done (by time)"], [dd + " / 30", "Days complete"], [db + " / " + tb, "Blocks done"], [hrs(dm) + " / " + hrs(tm), "Hours done"], [left, "Days left incl. today"]]
      .map(function (m) { return "<div class='metric'><div class='v'>" + m[0] + "</div><div class='l'>" + m[1] + "</div></div>"; }).join("");
    function bar(label, done, total) { var p = total ? 100 * done / total : 0; return "<div class='bar'><span>" + esc(label) + "</span><div class='track'><div class='fill' style='width:" + p.toFixed(1) + "%'></div></div><span class='val'>" + Math.round(p) + "%</span></div>"; }
    var html = bar("Whole plan", dm, tm);
    WEEKS.forEach(function (w) { var a = 0, b = 0; DAYS.forEach(function (d) { if (d.week !== w.n) return; d.blocks.forEach(function (x, i) { b += x.min; if (isDone(d.date, i)) a += x.min; }); }); html += bar("Week " + w.n + " · " + fmt(w.from) + "–" + fmt(w.to), a, b); });
    $("bars").innerHTML = html;
  }
  function renderWeeks() {
    $("week-cards").innerHTML = WEEKS.map(function (w) {
      var cur = TODAY >= w.from && TODAY <= w.to;
      return "<div class='card wk" + (cur ? " cur" : "") + "'><h3>Week " + w.n + " · " + fmt(w.from) + " – " + fmt(w.to) + (cur ? " <span class='pill accent'>This week</span>" : "") + "</h3><p class='caption'>" + w.days + " days · " + hrs(w.min) + "</p><p style='font-weight:600;margin-bottom:8px'>" + esc(w.theme) + "</p><ul>" + w.points.map(function (p) { return "<li>" + esc(p) + "</li>"; }).join("") + "</ul></div>";
    }).join("");
  }
  var VIEWS = [["all", "All 30 days"], ["week", "This week"], ["left", "Remaining"]];
  $("view").innerHTML = VIEWS.map(function (option) {
    return "<button type='button' data-v='" + option[0] + "'>" + option[1] + "</button>";
  }).join("");
  function curWeek() { var w = WEEKS.filter(function (w) { return TODAY >= w.from && TODAY <= w.to; })[0]; return w ? w.n : (TODAY < P.start ? 1 : WEEKS.length); }
  function renderDays() {
    var v = get("view", "all");
    $("view").querySelectorAll("button").forEach(function (button) {
      var selected = button.dataset.v === v;
      button.classList.toggle("on", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
    var list = DAYS.filter(function (d) { return v === "all" || (v === "week" && d.week === curWeek()) || (v === "left" && d.date >= TODAY); });
    var html = "", wk = 0;
    list.forEach(function (d) {
      if (d.week !== wk) { wk = d.week; var w = WEEKS[wk - 1]; html += "<h3 style='margin:22px 0 8px'>Week " + wk + ": " + esc(w.theme) + "</h3>"; }
      var cls = "day" + (d.date === TODAY ? " today" : "") + (d.date < TODAY ? " past" : "");
      html += "<details class='" + cls + "' id='d-" + d.date + "'" + (d.date === TODAY ? " open" : "") + "><summary><span class='dn'>Day " + d.n + "</span><span class='dt'>" + d.wd.slice(0, 3) + " " + fmt(d.date) + "</span>" +
        "<span class='pill" + (d.intensive ? " accent" : "") + "'>" + (d.intensive ? "Intensive · " : "") + hrs(d.min) + "</span>" + (d.date === TODAY ? "<span class='pill accent'>Today</span>" : "") + dayPill(d) + "<span class='fc'>" + esc(d.focus) + "</span></summary><div class='body'>" + dayBlocks(d) + "</div></details>";
    });
    $("day-list").innerHTML = html || "<p class='caption'>No days in this view.</p>";
  }
  function renderAll() {
    var open = Array.from(document.querySelectorAll("#day-list details[open]"), function (day) { return day.id; });
    var active = document.activeElement;
    var checkbox = active && active.matches("input[type=checkbox][data-d]") ? active : null;
    var scope = checkbox && checkbox.closest("#today-card, #day-list");
    renderToday();
    renderProgress();
    renderWeeks();
    renderDays();
    open.forEach(function (id) {
      var day = $(id);
      if (day) day.open = true;
    });
    if (scope) {
      var replacement = scope.querySelector("input[data-d='" + checkbox.dataset.d + "'][data-i='" + checkbox.dataset.i + "']");
      if (replacement) replacement.focus({ preventScroll: true });
    }
  }

  window.StudyPlan = {
    setAccount: function (state) {
      account = state;
      TODAY = calendar.dateInIndia(new Date());
      P = account ? calendar.schedule(template, calendar.dateInIndia(account.start || new Date())) : template;
      DAYS = P.days;
      WEEKS = P.weeks;
      renderAll();
    }
  };

  document.addEventListener("change", function (e) {
    var t = e.target;
    if (t.matches && t.matches("input[type=checkbox][data-d]")) {
      if (account) {
        if (!account.start) return;
        var key = blockKey(t.dataset.d, t.dataset.i);
        account.save(key, t.checked).catch(function () {
          $("account-status").textContent = "Could not save that check. Try again.";
          if (t.isConnected) t.checked = isDone(t.dataset.d, t.dataset.i);
        });
        return;
      }
      set(ck(t.getAttribute("data-d"), t.getAttribute("data-i")), t.checked ? "1" : null);
      renderAll();
    }
  });
  $("view").addEventListener("click", function (e) { var b = e.target.closest("button[data-v]"); if (b) { set("view", b.getAttribute("data-v")); renderDays(); } });
  $("start-standard").value = get(KEY_STANDARD, START_STANDARD);
  $("start-intensive").value = get(KEY_INTENSIVE, START_INTENSIVE);
  $("start-standard").addEventListener("change", function () { set(KEY_STANDARD, this.value || null); renderAll(); });
  $("start-intensive").addEventListener("change", function () { set(KEY_INTENSIVE, this.value || null); renderAll(); });
  $("jump").addEventListener("click", function () {
    var id = "d-" + (TODAY < P.start ? P.start : TODAY > P.end ? P.end : TODAY), el = document.getElementById(id);
    if (!el) { set("view", "all"); renderDays(); el = document.getElementById(id); }
    if (el) { el.open = true; el.scrollIntoView({ behavior: "smooth", block: "start" }); }
  });
  $("reset").addEventListener("click", function () {
    if (!window.confirm("Clear all ticked blocks in the daily plan?")) return;
    if (account) {
      if (account.start) account.clear().catch(function () {
        $("account-status").textContent = "Could not clear progress. Try again.";
      });
      return;
    }
    DAYS.forEach(function (d) { d.blocks.forEach(function (b, i) { set(ck(d.date, i), null); }); });
    renderAll();
  });
  renderAll();
})();

/* =========================================================
   Green&Green 管理画面 共通スクリプト
   ========================================================= */
(function (global) {
  "use strict";

  var SESSION = "gg_admin_session";
  // デモ用の固定アカウント（実運用ではサーバー認証に置き換え）
  var ACCOUNT = { id: "admin", pw: "green2023" };

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function yen(n) { return n ? "¥" + Number(n).toLocaleString("ja-JP") : "-"; }

  var Admin = {
    esc: esc, yen: yen, account: ACCOUNT,

    /* ---- 認証 ---- */
    login: function (id, pw) {
      if (id === ACCOUNT.id && pw === ACCOUNT.pw) {
        global.localStorage.setItem(SESSION, JSON.stringify({ id: id, at: Date.now() }));
        return true;
      }
      return false;
    },
    isLoggedIn: function () {
      try { return !!JSON.parse(global.localStorage.getItem(SESSION)); }
      catch (e) { return false; }
    },
    logout: function () { global.localStorage.removeItem(SESSION); location.href = "login.html"; },
    requireAuth: function () {
      if (!Admin.isLoggedIn()) { location.href = "login.html"; }
    },

    /* ---- 共通UI（サイドバー/トップバー） ---- */
    chrome: function (active, title) {
      var nav = [
        ["index.html", "📊", "ダッシュボード"],
        ["menu.html", "🥗", "メニュー登録"],
        ["seasonal.html", "🍂", "季節限定メニュー"],
        ["shops.html", "🏪", "店舗情報"],
        ["inquiries.html", "✉️", "問い合わせ管理"],
        ["news.html", "📰", "お知らせ管理"]
      ];
      var links = nav.map(function (n) {
        var cls = n[0] === active ? " active" : "";
        return '<a class="' + cls.trim() + '" href="' + n[0] + '"><span class="ico">' + n[1] + '</span>' + n[2] + "</a>";
      }).join("");
      var side = document.getElementById("sidebar");
      if (side) side.innerHTML =
        '<div class="logo"><img src="https://static.wixstatic.com/media/285a63_aea784f0166149c18dc4d7fe7c8e16f8~mv2.png" alt="logo"><b>Green&amp;Green</b></div>' +
        '<nav>' + links + '</nav>' +
        '<div class="foot">管理システム v1<a href="../index.html" target="_blank">↗ サイトを表示</a>' +
        '<a href="#" id="logout-link">→ ログアウト</a></div>';
      var top = document.getElementById("topbar");
      if (top) top.innerHTML =
        '<div style="display:flex;align-items:center;"><button class="menu-btn" id="menu-btn">☰</button><h1>' + esc(title) + '</h1></div>' +
        '<div class="user">👤 ' + esc((JSON.parse(global.localStorage.getItem(SESSION)) || {}).id || "admin") + ' さん</div>';
      var lo = document.getElementById("logout-link");
      if (lo) lo.addEventListener("click", function (e) { e.preventDefault(); Admin.logout(); });
      var mb = document.getElementById("menu-btn");
      if (mb) mb.addEventListener("click", function () { document.getElementById("sidebar").classList.toggle("open"); });
    },

    /* ---- トースト ---- */
    toast: function (msg) {
      var t = document.getElementById("toast");
      if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; document.body.appendChild(t); }
      t.textContent = msg; t.classList.add("show");
      clearTimeout(Admin._tt); Admin._tt = setTimeout(function () { t.classList.remove("show"); }, 2200);
    },

    /* ---- モーダル ---- */
    openModal: function (id) { document.getElementById(id).classList.add("open"); },
    closeModal: function (id) { document.getElementById(id).classList.remove("open"); }
  };

  global.GGAdmin = Admin;
})(window);

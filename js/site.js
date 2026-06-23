/* =========================================================
   Green&Green フロントエンド共通スクリプト
   - 共通ヘッダー/フッターの描画
   - 各ページの動的コンテンツ描画
   ========================================================= */
(function () {
  "use strict";
  var LOGO = "https://static.wixstatic.com/media/285a63_aea784f0166149c18dc4d7fe7c8e16f8~mv2.png";
  var LOGO_WHITE = "https://static.wixstatic.com/media/285a63_d79cf6d0664a42dabaee5fb1a54654f5~mv2.png";

  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c];
    });
  }
  function yen(n) { return "¥" + Number(n).toLocaleString("ja-JP"); }

  /* ---- ヘッダー ---- */
  function header(active) {
    var items = [
      ["index.html", "HOME"], ["menu.html", "MENU"], ["shop.html", "SHOP"],
      ["delivery.html", "DELIVERY"], ["contact.html", "CONTACT"],
      ["recruit.html", "RECRUIT"], ["news.html", "What's NEW"]
    ];
    var links = items.map(function (it) {
      var cls = it[0] === active ? ' class="active"' : "";
      return '<a href="' + it[0] + '"' + cls + '>' + it[1] + "</a>";
    }).join("");
    return '' +
      '<header class="site-header"><div class="header-inner">' +
        '<a class="brand" href="index.html">' +
          '<img src="' + LOGO + '" alt="Green&Green ロゴ">' +
          '<span class="brand-name">Green&amp;Green</span>' +
        '</a>' +
        '<button class="menu-toggle" aria-label="menu">☰</button>' +
        '<nav class="nav">' + links +
          '<a class="recruit-btn" href="recruit.html">スタッフ募集！</a>' +
        '</nav>' +
      '</div></header>';
  }

  /* ---- フッター ---- */
  function footer() {
    var shops = window.GGStore ? GGStore.list("shops") : [];
    var shopHtml = shops.map(function (s) {
      return '<p>' + esc(s.address) + '<br>Tel：' + esc(s.tel) + '<br>営業時間：' + esc(s.hours) + '</p>';
    }).join("");
    return '' +
      '<footer class="site-footer"><div class="wrap"><div class="footer-inner">' +
        '<div><img src="' + LOGO_WHITE + '" alt="Green&Green">' +
          '<p>国産野菜のサラダボウル専門店</p>' +
          '<p>あなたの毎日に、国産野菜で60万通りの満足を。</p></div>' +
        '<div><h4>MENU</h4><div class="footer-nav">' +
          '<a href="index.html">TOP</a>' +
          '<a href="menu.html">メニュー</a>' +
          '<a href="contact.html">店舗情報</a>' +
          '<a href="contact.html">お問い合わせ</a>' +
          '<a href="recruit.html">アルバイト・正社員募集</a>' +
          '<a href="news.html">What\'s NEW</a>' +
          '<a href="information.html">アレルギー/栄養成分一覧</a>' +
        '</div></div>' +
        '<div class="footer-shops"><h4>SHOP INFO</h4>' + shopHtml + '</div>' +
      '</div><div class="copyright">©2023 Green&amp;Green &quot;グリグリ&quot; All Rights Reserved</div>' +
      '</div></footer>';
  }

  function mountChrome(active) {
    var h = document.getElementById("header");
    var f = document.getElementById("footer");
    if (h) h.innerHTML = header(active);
    if (f) f.innerHTML = footer();
    var toggle = document.querySelector(".menu-toggle");
    if (toggle) toggle.addEventListener("click", function () {
      document.querySelector(".nav").classList.toggle("open");
    });
  }

  /* ---- カード描画ヘルパ ---- */
  function foodCard(item, badge) {
    var img = item.img ? '<img src="' + esc(item.img) + '" alt="' + esc(item.name) + '">'
                       : '<div style="display:flex;align-items:center;justify-content:center;height:100%;color:#9bbf7e;font-size:13px;">No Image</div>';
    return '<article class="card"><div class="thumb">' + img + '</div><div class="body">' +
      (badge ? '<span class="badge">' + esc(badge) + '</span>' : '') +
      '<h3>' + esc(item.name) + '</h3>' +
      (item.price ? '<p class="price">' + yen(item.price) + '〜</p>' : '') +
      '<p>' + esc(item.desc) + '</p>' +
      (item.ingredients ? '<p class="ing">（' + esc(item.ingredients) + '）</p>' : '') +
      '</div></article>';
  }

  /* ---- カルーセル（横スクロールギャラリー）描画ヘルパ ---- */
  function carousel(containerId, cardsHtml) {
    var el = document.getElementById(containerId);
    if (!el) return;
    if (!cardsHtml.length) { el.innerHTML = '<p style="color:#6b6b6b;text-align:center;padding:20px;">登録がありません。</p>'; return; }
    el.className = "carousel";
    el.innerHTML =
      '<button class="carousel-btn prev" type="button" aria-label="前へ">‹</button>' +
      '<div class="carousel-track">' +
        cardsHtml.map(function (h) { return '<div class="carousel-item">' + h + '</div>'; }).join("") +
      '</div>' +
      '<button class="carousel-btn next" type="button" aria-label="次へ">›</button>';
    var track = el.querySelector(".carousel-track");
    function step() {
      var it = track.querySelector(".carousel-item");
      return it ? it.getBoundingClientRect().width + 18 : 300;
    }
    el.querySelector(".prev").addEventListener("click", function () { track.scrollBy({ left: -step(), behavior: "smooth" }); });
    el.querySelector(".next").addEventListener("click", function () { track.scrollBy({ left: step(), behavior: "smooth" }); });
  }

  /* ---- 店舗カード（一覧/トップ共通） ---- */
  function shopCardHtml(s) {
    var imgs = (s.images && s.images.length) ? s.images : (s.img ? [s.img] : []);
    var img = imgs.length
      ? '<img src="' + esc(imgs[0]) + '" alt="' + esc(s.name) + '">'
      : '<div class="shopcard-noimg">🥗</div>';
    return '<a class="shopcard" href="shop-detail.html?id=' + encodeURIComponent(s.id) + '">' +
      '<div class="shopcard-img">' + img + '</div>' +
      '<div class="shopcard-body">' +
        '<h3>' + esc(s.name) + '</h3>' +
        '<p class="shopcard-row"><span class="ic">📍</span>' + esc(s.address) + '</p>' +
        '<p class="shopcard-row"><span class="ic">☎</span>' + esc(s.tel) + '</p>' +
        '<p class="shopcard-row"><span class="ic">🕙</span>' + esc(s.hours) + '</p>' +
        '<span class="shopcard-more">詳細を見る ›</span>' +
      '</div></a>';
  }

  /* ---- 各ページ描画 ---- */
  function renderHomePickup() {
    var el;
    // 登録済みの全件をカルーセルで表示
    carousel("home-salads", GGStore.list("salads").map(function (x) { return foodCard(x); }));
    carousel("home-donburi", GGStore.list("donburi").map(function (x) { return foodCard(x); }));
    carousel("home-drinks", GGStore.list("drinks").map(function (x) { return foodCard(x); }));
    carousel("home-shops", GGStore.list("shops").map(function (s) { return shopCardHtml(s); }));
    el = document.getElementById("home-news");
    if (el) {
      var news = GGStore.list("news").filter(function (n) { return n.published; }).slice(0, 5);
      el.innerHTML = news.map(function (n) {
        var thumb = n.img
          ? '<img class="news-thumb" src="' + esc(n.img) + '" alt="' + esc(n.title) + '">'
          : '<span class="news-thumb news-thumb-empty"></span>';
        return '<a class="news-row" href="news-detail.html?id=' + encodeURIComponent(n.id) + '">' +
          '<span class="date">' + esc(n.date) + '</span>' +
          '<span class="cat">' + esc(n.category) + '</span>' +
          thumb +
          '<span class="ttl">' + esc(n.title) + '</span>' +
          '<span class="news-arrow">›</span></a>';
      }).join("");
    }
    el = document.getElementById("home-seasonal");
    if (el) {
      var sea = GGStore.list("seasonal").filter(function (s) { return s.active; });
      if (sea.length === 0) { el.closest(".section") && (el.closest(".section").style.display = "none"); }
      else el.innerHTML = sea.map(function (s) { return foodCard(s, s.season); }).join("");
    }
  }

  function renderMenu() {
    var el;
    el = document.getElementById("menu-salads");
    if (el) el.innerHTML = GGStore.list("salads").map(function (x) { return foodCard(x); }).join("");
    el = document.getElementById("menu-donburi");
    if (el) el.innerHTML = GGStore.list("donburi").map(function (x) { return foodCard(x); }).join("");
    el = document.getElementById("menu-drinks");
    if (el) el.innerHTML = GGStore.list("drinks").map(function (x) { return foodCard(x); }).join("");
    el = document.getElementById("menu-seasonal");
    if (el) {
      var sea = GGStore.list("seasonal").filter(function (s) { return s.active; });
      var sec = document.getElementById("menu-seasonal-sec");
      if (sea.length === 0 && sec) sec.style.display = "none";
      else el.innerHTML = sea.map(function (s) { return foodCard(s, s.season); }).join("");
    }
  }

  function renderNews() {
    var el = document.getElementById("news-list");
    if (!el) return;
    var news = GGStore.list("news").filter(function (n) { return n.published; });
    if (!news.length) { el.innerHTML = '<p style="text-align:center;color:#6b6b6b;padding:40px;">現在、お知らせはありません。</p>'; return; }
    el.innerHTML = news.map(function (n) {
      var thumb = n.img ? '<img class="news-thumb" src="' + esc(n.img) + '" alt="' + esc(n.title) + '">' : '';
      return '<a class="news-row" href="news-detail.html?id=' + encodeURIComponent(n.id) + '">' +
        '<span class="date">' + esc(n.date) + '</span>' +
        '<span class="cat">' + esc(n.category) + '</span>' +
        thumb +
        '<div><div class="ttl">' + esc(n.title) + '</div>' +
        '<div class="news-excerpt">' + esc((n.body || "").slice(0, 60)) + ((n.body || "").length > 60 ? "…" : "") + '</div></div>' +
        '<span class="news-arrow">›</span></a>';
    }).join("");
  }

  function renderArticle() {
    var el = document.getElementById("news-article");
    if (!el) return;
    var params = new URLSearchParams(location.search);
    var id = params.get("id");
    var n = id ? GGStore.get("news", id) : null;

    if (!n || !n.published) {
      el.innerHTML =
        '<div class="article-inner"><p class="article-back"><a href="news.html">‹ お知らせ一覧へ戻る</a></p>' +
        '<div class="article-missing"><h1>お知らせが見つかりません</h1>' +
        '<p>このお知らせは削除されたか、非公開になっている可能性があります。</p>' +
        '<p style="margin-top:24px;"><a class="btn" href="news.html">お知らせ一覧を見る</a></p></div></div>';
      return;
    }

    var t = document.getElementById("page-title");
    if (t) t.textContent = n.title + " | Green&Green サラダボウル専門店";

    var bodyHtml = (n.body || "").split(/\n+/).filter(function (p) { return p.trim(); })
      .map(function (p) { return "<p>" + esc(p) + "</p>"; }).join("");
    var img = n.img ? '<img class="article-hero" src="' + esc(n.img) + '" alt="' + esc(n.title) + '">' : '';

    el.innerHTML =
      '<div class="article-inner">' +
        '<p class="article-back"><a href="news.html">‹ お知らせ一覧へ戻る</a></p>' +
        '<div class="article-meta"><span class="cat">' + esc(n.category) + '</span>' +
          '<time>' + esc(n.date) + '</time></div>' +
        '<h1 class="article-title">' + esc(n.title) + '</h1>' +
        img +
        '<div class="article-body">' + bodyHtml + '</div>' +
        '<div class="article-foot"><a class="btn outline" href="news.html">お知らせ一覧へ戻る</a></div>' +
      '</div>';
  }

  function renderShops() {
    var el = document.getElementById("shop-grid");
    if (!el) return;
    el.innerHTML = GGStore.list("shops").map(function (s) {
      var imgs = (s.images && s.images.length) ? s.images : (s.img ? [s.img] : []);
      var gallery;
      if (imgs.length) {
        var main = '<img class="shop-main" src="' + esc(imgs[0]) + '" alt="' + esc(s.name) + '">';
        var thumbs = imgs.length > 1
          ? '<div class="shop-thumbs">' + imgs.map(function (src, i) {
              return '<img class="shop-thumb' + (i === 0 ? ' active' : '') + '" src="' + esc(src) + '" alt="">';
            }).join("") + '</div>'
          : '';
        gallery = '<div class="shop-gallery">' + main + thumbs + '</div>';
      } else {
        gallery = '<div class="shop-gallery shop-noimg"></div>';
      }
      return '<div class="shop">' + gallery + '<div class="info"><h3>' + esc(s.name) + '</h3>' +
        '<p>' + esc(s.address) + '</p>' +
        '<p>TEL：<a href="tel:' + esc(s.tel) + '">' + esc(s.tel) + '</a></p>' +
        '<p>営業時間：' + esc(s.hours) + '</p></div></div>';
    }).join("");

    // サムネイルをクリックでメイン画像を切り替え
    el.querySelectorAll(".shop-gallery").forEach(function (g) {
      var main = g.querySelector(".shop-main");
      g.querySelectorAll(".shop-thumb").forEach(function (th) {
        th.addEventListener("click", function () {
          if (main) main.src = th.src;
          g.querySelectorAll(".shop-thumb").forEach(function (x) { x.classList.remove("active"); });
          th.classList.add("active");
        });
      });
    });
  }

  /* ---- 店舗の画像配列を取得（後方互換つき） ---- */
  function shopImages(s) {
    return (s.images && s.images.length) ? s.images : (s.img ? [s.img] : []);
  }

  /* ---- 店舗一覧ページ（SHOP） ---- */
  function renderShopList() {
    var el = document.getElementById("shop-list");
    if (!el) return;
    var shops = GGStore.list("shops");
    if (!shops.length) { el.innerHTML = '<p style="text-align:center;color:#6b6b6b;padding:40px;">店舗情報は準備中です。</p>'; return; }
    el.innerHTML = shops.map(function (s) { return shopCardHtml(s); }).join("");
  }

  /* ---- 店舗詳細ページ ---- */
  function renderShopDetail() {
    var el = document.getElementById("shop-detail");
    if (!el) return;
    var id = new URLSearchParams(location.search).get("id");
    var s = id ? GGStore.get("shops", id) : null;

    if (!s) {
      el.innerHTML = '<div class="wrap" style="padding:60px 20px;text-align:center;">' +
        '<h1 style="color:var(--green-dark);">店舗が見つかりません</h1>' +
        '<p>この店舗は削除された可能性があります。</p>' +
        '<p style="margin-top:24px;"><a class="btn" href="shop.html">店舗一覧へ戻る</a></p></div>';
      return;
    }

    var t = document.getElementById("page-title");
    if (t) t.textContent = s.name + " | Green&Green サラダボウル専門店";

    var imgs = shopImages(s);
    var main = imgs.length ? '<img class="shop-main" src="' + esc(imgs[0]) + '" alt="' + esc(s.name) + '">'
                           : '<div class="shop-main shop-noimg"></div>';
    var thumbs = imgs.length > 1
      ? '<div class="shop-thumbs">' + imgs.map(function (src, i) {
          return '<img class="shop-thumb' + (i === 0 ? ' active' : '') + '" src="' + esc(src) + '" alt="">';
        }).join("") + '</div>'
      : '';

    el.innerHTML =
      '<div class="wrap shopdetail">' +
        '<p class="article-back"><a href="shop.html">‹ 店舗一覧へ戻る</a></p>' +
        '<h1 class="shopdetail-title">' + esc(s.name) + '</h1>' +
        '<div class="shopdetail-grid">' +
          '<div class="shop-gallery">' + main + thumbs + '</div>' +
          '<div class="shopdetail-info">' +
            '<dl>' +
              '<dt>住所</dt><dd>' + esc(s.address) + '</dd>' +
              '<dt>電話番号</dt><dd><a href="tel:' + esc(s.tel) + '">' + esc(s.tel) + '</a></dd>' +
              '<dt>営業時間</dt><dd>' + esc(s.hours) + '</dd>' +
            '</dl>' +
            '<a class="btn" href="delivery.html">デリバリーで注文する</a>' +
          '</div>' +
        '</div>' +
        // ▼ 将来の拡張用セクション（情報が入ったら表示）
        section("アクセス", s.access) +
        sectionMap(s.mapUrl) +
        section("デリバリー情報", s.deliveryInfo) +
        sectionShopNews(s.notice) +
      '</div>';

    // 将来用セクションのヘルパ
    function section(title, body) {
      if (!body) return "";
      return '<section class="shopdetail-sec"><h2>' + esc(title) + '</h2><p>' + esc(body) + '</p></section>';
    }
    function sectionMap(url) {
      if (!url) return "";
      return '<section class="shopdetail-sec"><h2>Google Map</h2>' +
        '<div class="shopdetail-map"><iframe src="' + esc(url) + '" loading="lazy" allowfullscreen></iframe></div></section>';
    }
    function sectionShopNews(notice) {
      if (!notice) return "";
      return '<section class="shopdetail-sec"><h2>店舗からのお知らせ</h2><p>' + esc(notice) + '</p></section>';
    }

    // ギャラリーのサムネ切替
    var g = el.querySelector(".shop-gallery");
    if (g) {
      var mainImg = g.querySelector(".shop-main");
      g.querySelectorAll(".shop-thumb").forEach(function (th) {
        th.addEventListener("click", function () {
          if (mainImg) mainImg.src = th.src;
          g.querySelectorAll(".shop-thumb").forEach(function (x) { x.classList.remove("active"); });
          th.classList.add("active");
        });
      });
    }
  }

  /* ---- フォーム送信（問い合わせ/応募を保存） ---- */
  function bindForm(formId, type) {
    var form = document.getElementById(formId);
    if (!form) return;
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var now = new Date();
      var pad = function (n) { return ("0" + n).slice(-2); };
      var stamp = now.getFullYear() + "-" + pad(now.getMonth() + 1) + "-" + pad(now.getDate()) +
        " " + pad(now.getHours()) + ":" + pad(now.getMinutes());
      GGStore.add("inquiries", {
        date: stamp, type: type,
        company: fd.get("company") || "",
        lastName: fd.get("lastName") || "",
        firstName: fd.get("firstName") || "",
        email: fd.get("email") || "",
        tel: fd.get("tel") || "",
        address: fd.get("address") || "",
        birth: fd.get("birth") || "",
        message: fd.get("message") || "",
        status: "未対応"
      });
      form.reset();
      var ok = form.querySelector(".alert-ok");
      if (ok) { ok.style.display = "block"; ok.scrollIntoView({ behavior: "smooth", block: "center" }); }
    });
  }

  window.GGSite = {
    init: function (active) {
      mountChrome(active);
      renderHomePickup();
      renderMenu();
      renderNews();
      renderArticle();
      renderShops();
      renderShopList();
      renderShopDetail();
      bindForm("contact-form", "お問い合わせ");
      bindForm("recruit-form", "採用応募");
    }
  };
})();

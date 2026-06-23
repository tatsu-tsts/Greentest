/* =========================================================
   Green&Green - 共有データ層 (localStorage ベースの簡易DB)
   フロントエンドと管理画面の両方から利用します。
   ========================================================= */
(function (global) {
  "use strict";

  var KEY = "gg_data_v1";
  var IMG = "https://static.wixstatic.com/media/";

  /* ---- 初期データ（元サイトの内容を再現） ---- */
  function seed() {
    return {
      // ----- サラダボウル -----
      salads: [
        { id: "s1", name: "ハーブチキンのクラシックサラダ", price: 1080,
          desc: "独自調合のハーブチキンが主役のオーソドックスなサラダ",
          ingredients: "ハーブチキン/トマト/キュウリ/紫キャベツ/コーン",
          img: IMG + "285a63_0dca5f565b4c4dd68b2fa98672342da4~mv2.png" },
        { id: "s2", name: "極旨チャーシューの蒲焼きサラダ", price: 1180,
          desc: "肉の旨味が凝縮された蒲焼きチャーシューに和食材を合わせた満足感のあるサラダ",
          ingredients: "蒲焼きチャーシュー/雑穀米/大根/ニンジン/レッドオニオン",
          img: IMG + "285a63_bd07bb11f5f7407a8cd63b3fade284fc~mv2.png" },
        { id: "s3", name: "食べるコラーゲンのビューティーサラダ", price: 1180,
          desc: "コリコリ食感のコラーゲンと食物繊維・不飽和脂肪酸でヘルシー＆ビューティーサラダ",
          ingredients: "食べるコラーゲン/おから/ニンジン/きのこ/ウォルナッツ",
          img: IMG + "285a63_09b769bcdab64d5782fa9437495e24a6~mv2.png" },
        { id: "s4", name: "トリプルMEATサラダ", price: 1280,
          desc: "肉好きにはたまらない！贅沢なミートトッピング３種盛り。食べごたえ満点！",
          ingredients: "鴨パストラミ/ポークベーコン/蒸し鶏/コーン/紫キャベツ",
          img: IMG + "285a63_30fd9d881536473db780e0ea5a4ca6c9~mv2.png" },
        { id: "s5", name: "モッツァレラパールとトマトのサラダ", price: 1180,
          desc: "パールのような粒々モッツァレラチーズとトマトのカプレーゼ風サラダ",
          ingredients: "モッツァレラパール/トマト/きのこ/レッドオニオン/コーン",
          img: IMG + "285a63_78dd42819b2e4d4181b3da5add6e6b49~mv2.png" },
        { id: "s6", name: "エビとタマゴのサラダ", price: 1180,
          desc: "プリッと美味しいエビがマイルドなポテトサラダと相性バツグン！",
          ingredients: "エビ/ニンジン/ポテトサラダ/タマゴ/ビーンズ",
          img: IMG + "285a63_cba97ca62de345f89080cfec0b336d4d~mv2.png" },
        { id: "s7", name: "肉そぼろの和食サラダ", price: 1080,
          desc: "しっとり甘辛い醤油味、ほんのりショウガが香るジューシーな肉そぼろのサラダ",
          ingredients: "肉そぼろ/サツマイモ/豆腐/ひじき/食物繊維海藻麺",
          img: IMG + "285a63_74569353153849489a25308d3b8efef6~mv2.png" },
        { id: "s8", name: "スパイシーカレーチキンのサラダ", price: 1080,
          desc: "スパイシーな香りが食欲をそそるカレーチキンと彩り野菜のサラダ",
          ingredients: "スパイシーカレーチキン/ニンジン/タマゴ/トマト/レッドオニオン",
          img: IMG + "285a63_085c78c86a6f44fcb6a69324159d051d~mv2.png" },
        { id: "s9", name: "レッドホットチリチキンのコブサラダ", price: 1180,
          desc: "やみつき旨辛チキンが刺激的なボリューム満点のカラフルサラダ",
          ingredients: "レッドホットチリチキン/ビーンズ/トマト/タマゴ/キュウリ",
          img: IMG + "285a63_bc39427949fe44bea3edbb56975eed62~mv2.png" },
        { id: "s10", name: "一日分の野菜ギュッとサラダ", price: 1080,
          desc: "１日に必要な350ｇの野菜がこの１杯でまるごと摂れる健康サラダ",
          ingredients: "紫キャベツ/大根/トマト/きのこ/キュウリ/サツマイモ/シーウィード",
          img: IMG + "285a63_7f29edb0e4264abca9a379000d8ab23f~mv2.png" }
      ],
      // ----- サラダ丼 -----
      donburi: [
        { id: "d1", name: "和風おろしドレッシングの蒸し鶏サラダ丼", price: 1080,
          desc: "ヘルシーなほぐし蒸し鶏と彩り野菜を、さっぱりとした和風おろしだれで召し上がれ！",
          ingredients: "蒸し鶏/紫キャベツ/ニンジン",
          img: IMG + "285a63_d10ebcc498cc44b39798bb4e1abd5e71~mv2.png" },
        { id: "d2", name: "ガーリック風味のチャーシューサラダ丼", price: 1180,
          desc: "蒲焼チャーシューの旨味、にんにく風味のたれと野菜でバランスもスタミナも満点！",
          ingredients: "蒲焼チャーシュー/キュウリ/レッドオニオン",
          img: IMG + "285a63_4402abcfd06a493aa99aba8675c37538~mv2.png" },
        { id: "d3", name: "クリーミーごまドレッシングのピリ辛坦々サラダ丼", price: 1080,
          desc: "ピリッと辛い坦々ごまだれとそぼろが食欲をそそる、美味しさ大満足のサラダ丼。",
          ingredients: "肉そぼろ/レッドオニオン/大根/いりごま",
          img: IMG + "285a63_545fe34d2ec0435187f6ba2fb5812c06~mv2.png" },
        { id: "d4", name: "モッツァレラパールのカレーシーザーサラダ丼", price: 1180,
          desc: "オリジナルカレースパイスが効いたシーザードレッシングと粒々モッツァレラチーズの食感がマッチ！",
          ingredients: "モッツァレラパール/トマト/ウォルナッツ",
          img: IMG + "285a63_c2052a05a4044096b38e3ac571bd84be~mv2.png" }
      ],
      // ----- ドリンク -----
      drinks: [
        { id: "k1", name: "野菜フルーツ・オレ", price: 390, cat: "野菜フルーツ・オレ",
          desc: "βカロテン / ビタミンC / ポリフェノール / リコピントマト / 青汁食物繊維グリーン",
          img: IMG + "285a63_87a1725520774022864fc5db8adeb02b~mv2.jpg" },
        { id: "k2", name: "野菜フルーツドリンク", price: 360, cat: "野菜フルーツドリンク",
          desc: "βカロテン / ビタミンC / ポリフェノール / リコピントマト",
          img: IMG + "285a63_e84db5f0d74e41c8b907067afaff9684~mv2.jpg" },
        { id: "k3", name: "青汁食物繊維グリーン・オレ", price: 390, cat: "野菜フルーツ・オレ",
          desc: "大麦若葉の青汁を新鮮なミルクで美味しく仕上げたグリーンオレ",
          img: IMG + "285a63_eb6ba7f5fbd4428a9452d32e7bdc89a0~mv2.jpg" },
        { id: "k4", name: "その他ソフトドリンク", price: 210, cat: "ソフトドリンク",
          desc: "アールグレイティー / コーヒー / オレンジ100％ジュース / ミルク",
          img: "" },
        { id: "k5", name: "アルコールドリンク", price: 500, cat: "アルコール",
          desc: "ビール / ワイン（赤・白）",
          img: "" }
      ],
      // ----- 季節限定メニュー -----
      seasonal: [
        { id: "p1", season: "2024 Winter", name: "国産牛ローストビーフのサラダボウル",
          desc: "寒い季節にうれしい、贅沢な国産牛ローストビーフを贅沢にのせた冬限定サラダボウル。",
          start: "2024-12-01", end: "2025-02-28", active: true,
          img: IMG + "285a63_30fd9d881536473db780e0ea5a4ca6c9~mv2.png" },
        { id: "p2", season: "2024 Summer", name: "スパイシーサルサのタコライスサラダ丼",
          desc: "スパイシーなサルサと彩り野菜が夏にぴったりのタコライス風サラダ丼。",
          start: "2024-06-01", end: "2024-08-31", active: false,
          img: IMG + "285a63_c2052a05a4044096b38e3ac571bd84be~mv2.png" },
        { id: "p3", season: "2024 Summer", name: "ごま香る棒々鶏のサラダボウル",
          desc: "ごまの香りがきいた棒々鶏とたっぷり野菜の夏限定サラダボウル。",
          start: "2024-06-01", end: "2024-08-31", active: false,
          img: IMG + "285a63_0dca5f565b4c4dd68b2fa98672342da4~mv2.png" },
        { id: "p4", season: "2024 X'mas", name: "X'masサラダオードブルセット",
          desc: "パーティーにぴったりの華やかなクリスマス限定オードブルセット。",
          start: "2024-12-15", end: "2024-12-25", active: false,
          img: IMG + "285a63_78dd42819b2e4d4181b3da5add6e6b49~mv2.png" }
      ],
      // ----- 店舗情報 -----
      shops: [
        { id: "sh1", name: "アクアシティお台場店",
          address: "東京都港区台場1-7-1 アクアシティお台場1F",
          tel: "03-5500-8899",
          hours: "平日 11:00～20:00 / 土日祝 11:00～21:00",
          img: IMG + "285a63_6eed166408d14ebd927a4e607803d3d3~mv2.jpg" },
        { id: "sh2", name: "カメイドクロック店",
          address: "東京都江東区亀戸6-31-6 KAMEIDO CLOCK B1F",
          tel: "03-5858-8855",
          hours: "10:00～21:00",
          img: IMG + "285a63_8b6e4e448e444d55953e5b4fb1792e6f~mv2.jpeg" },
        { id: "sh3", name: "上野マルイ店",
          address: "東京都台東区上野6-15-1 上野マルイ1F",
          tel: "03-3833-3333",
          hours: "11:00～20:00",
          img: IMG + "285a63_52b4d42d821449f0a437f33ef4b64308~mv2.jpg" }
      ],
      // ----- お知らせ (What's NEW) -----
      news: [
        { id: "n1", date: "2025-03-01", category: "OPEN", title: "Green&Green上野マルイ店OPEN！",
          body: "上野マルイ1FにOPENしました！皆さまのご来店を心よりお待ちしております。", published: true },
        { id: "n2", date: "2024-12-01", category: "MENU", title: "2024 Winter MENU",
          body: "国産牛ローストビーフのサラダボウルが冬限定で登場します。", published: true },
        { id: "n3", date: "2024-12-15", category: "MENU", title: "2024 X'mas MENU",
          body: "X'masサラダオードブルセットの予約を承ります。", published: true },
        { id: "n4", date: "2024-06-01", category: "MENU", title: "2024 Summer NEW item",
          body: "スパイシーサルサのタコライスサラダ丼が新登場。", published: true },
        { id: "n5", date: "2024-06-01", category: "MENU", title: "2024 Summer MENU",
          body: "ごま香る棒々鶏のサラダボウルが夏限定で登場。", published: true },
        { id: "n6", date: "2023-11-01", category: "OPEN", title: "Green&Greenカメイドクロック店OPEN！",
          body: "KAMEIDO CLOCK B1FにOPENしました。", published: true },
        { id: "n7", date: "2023-12-01", category: "MENU", title: "2023 Winter MENU",
          body: "エビのピリ辛チゲホットサラダボウルが冬限定で登場。", published: true }
      ],
      // ----- 問い合わせ（フロントから送信されたものが溜まる） -----
      inquiries: [
        { id: "q1", date: "2025-05-20 14:32", type: "お問い合わせ",
          company: "株式会社サンプル", lastName: "山田", firstName: "太郎",
          email: "yamada@example.com", tel: "090-0000-0000",
          address: "東京都港区...", message: "イベントで50食分の大量注文は可能でしょうか？",
          status: "未対応" },
        { id: "q2", date: "2025-05-18 10:05", type: "採用応募",
          company: "", lastName: "鈴木", firstName: "花子",
          email: "suzuki@example.com", tel: "080-1111-2222",
          birth: "2000-04-01", message: "土日メインで勤務希望です。未経験ですがよろしくお願いします。",
          status: "対応済" }
      ]
    };
  }

  /* ---- ストレージ操作 ---- */
  function load() {
    try {
      var raw = global.localStorage.getItem(KEY);
      if (!raw) {
        var s = seed();
        global.localStorage.setItem(KEY, JSON.stringify(s));
        return s;
      }
      return JSON.parse(raw);
    } catch (e) {
      return seed();
    }
  }
  function saveAll(data) {
    global.localStorage.setItem(KEY, JSON.stringify(data));
  }
  function uid(prefix) {
    return (prefix || "id") + "_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  var Store = {
    IMG: IMG,
    reset: function () { var s = seed(); saveAll(s); return s; },
    all: function () { return load(); },

    list: function (coll) { return load()[coll] || []; },
    get: function (coll, id) {
      return (load()[coll] || []).filter(function (x) { return x.id === id; })[0] || null;
    },
    add: function (coll, item) {
      var data = load();
      if (!data[coll]) data[coll] = [];
      item.id = item.id || uid(coll.slice(0, 2));
      data[coll].unshift(item);
      saveAll(data);
      return item;
    },
    update: function (coll, id, patch) {
      var data = load();
      (data[coll] || []).forEach(function (x) {
        if (x.id === id) { for (var k in patch) x[k] = patch[k]; }
      });
      saveAll(data);
    },
    remove: function (coll, id) {
      var data = load();
      data[coll] = (data[coll] || []).filter(function (x) { return x.id !== id; });
      saveAll(data);
    }
  };

  global.GGStore = Store;
})(window);

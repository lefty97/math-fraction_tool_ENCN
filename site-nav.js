/* Math Learning site navigation — one menu catalog shared by every page. */
(function () {
  "use strict";
  const host = document.getElementById("ml-site-nav");
  if (!host || host.dataset.page === "fraction-algebra.html" && new URLSearchParams(location.search).get("embed")==="1") { if(host)host.hidden=true; return; }
  const homeLink = "home.html", preferenceKey = "mlNavLanguage";
  const group = (id, names, sections) => ({id,names,sections});
  const entry = (href, title, description) => ({href,title,description});
  const categories = [
    group("learn", ["Learn","概念學習","学ぶ"], [
      {title:["Number & algebra","數與代數","数と代数"], items:[
        entry("index.html",["Fractions","分數","分数"],["Explore mixed numbers, improper fractions and fraction operations.","理解假分數、帶分數與分數運算。","仮分数・帯分数と分数の計算を学ぶ。"]),
        entry("decimal.html",["Decimals","小數","小数"],["Visualize place value and decimals.","用視覺化方式理解小數位值。","位取りと小数を視覚化する。"]),
        entry("algebra.html",["Algebra Balance","代數平衡天平","代数の天びん"],["Solve equations by keeping both sides balanced.","透過天平理解等式與移項。","天びんを使って方程式を解く。"]),
        entry("fraction-algebra.html",["Fraction Algebra Lab","分數代數實驗室","分数代数ラボ"],["Explore equations with fractional coefficients.","練習含分數係數的方程式。","分数係数の方程式を練習する。"]),
        entry("word-to-expression.html",["Expression Lab","文字轉代數式","文章題から式へ"],["Turn word problems into algebraic expressions.","把英文應用題轉換成代數式。","文章題を代数式に変換する。"])
      ]},
      {title:["Measurement & geometry","測量與幾何","測定と図形"],items:[
        entry("angles.html",["Geometry Explorer","幾何與角度","図形と角度"],["Discover angle relationships and geometric shapes.","探索角度關係與幾何圖形。","角度の関係と図形を学ぶ。"]),
        entry("area.html",["Area & Perimeter","面積與周長","面積と周長"],["Compare area and perimeter with visual models.","透過視覺模型理解面積與周長。","図を使って面積と周長を比べる。"]),
        entry("time-converter.html",["Time Lab","時間轉換實驗室","時間ラボ"],["Convert clock time and duration units.","練習時刻與時間單位換算。","時刻と時間の単位を変換する。"])
      ]}
    ]),
    group("practice",["Practice & Assessment","練習與評量","練習と評価"],[{items:[
      entry("practice-challenges.html",["Practice Challenges","綜合練習挑戰","練習チャレンジ"],["Timed, graded practice across math topics.","跨單元計時作答與批改。","時間制限と採点付きの総合練習。"]),
      entry("concept-diagnostic.html",["Maths Concept Diagnostic","數學概念診斷","数学概念診断"],["Teacher-guided assessment of mathematical understanding.","由老師引導的數學概念評量。","教師の指導による数学概念の評価。"])
    ]}]),
    group("games",["Games","數學遊戲","ゲーム"],[{items:[
      entry("math-conquest.html",["Math Conquest","數學王國攻防戰","数学王国の攻略戦"],["Two-player strategy game with math challenges.","兩人回合制數學策略遊戲。","数学の課題を使う二人対戦ゲーム。"]),
      entry("1a2b.html",["1A2B Number Game","1A2B 猜數字","1A2B 数字ゲーム"],["Use logic to guess a secret number.","運用邏輯推理猜出秘密數字。","論理的に秘密の数字を当てる。"]),
      entry("multiplication.html",["99 Multiplication","九九乘法","九九"],["Practice multiplication facts.","練習九九乘法與運算。","九九を練習する。"]),
      entry("logic.html",["Logic Puzzle","邏輯推理謎題","論理パズル"],["Solve clues by deductive elimination.","閱讀線索進行邏輯排除。","手掛かりから論理的に解く。"])
    ]}]),
    group("progress",["Learning Progress","學習紀錄","学習記録"],[{items:[
      entry("curriculum-checklist.html",["Year 4–7 Curriculum Checklist","Year 4–7 課綱進度表","Year 4–7 カリキュラム"],["Access individual curriculum progress with sign-in.","登入後檢視個人課綱進度。","サインインして個人の学習進度を確認。"]),
      entry("journal.html",["Learning Journal","學習日誌","学習日誌"],["Review lesson records and teaching plans.","查看課程紀錄與教學計畫。","授業記録と指導計画を確認する。"])
    ]}])
  ];
  const languages = ["en","zh","ja"], languageLabels = ["English","繁體中文","日本語"];
  const i18n = {
    site:["Math Learning","數學學習網站","数学学習"],
    home:["Learning Home","學習總覽","学習ホーム"],
    nav:["Main navigation","網站導覽","メインナビゲーション"],
    menu:["Menu","目錄","メニュー"],
    language:["Language","語言","言語"],
    menuLanguage:["Menu language","目錄語言","メニュー言語"],
    englishContent:["Page content: English","本頁內容：英文","ページ本文：英語"],
    homeSubtitle:["Explore mathematical concepts, practice at your own pace, play strategy games, and review learning progress.","探索數學概念、進行互動練習、挑戰策略遊戲，並查看學習進度。","数学の概念を学び、練習やゲームに挑戦し、学習の進度を確認しましょう。"]
  };
  const stored = key => { try{return localStorage.getItem(key)}catch{return null} };
  const save = (key,value) => {try{localStorage.setItem(key,value)}catch{}};
  let language = stored(preferenceKey) || stored("mySiteLang") || "en";
  if(!languages.includes(language))language="en";
  const page = host.dataset.page || location.pathname.split("/").pop() || "index.html";
  const currentGroup = categories.find(g=>g.sections.some(s=>s.items.some(x=>x.href===page)));
  const current = currentGroup?.sections.flatMap(s=>s.items).find(x=>x.href===page);
  const langText = values => (values||[])[languages.indexOf(language)] || values?.[0] || "";
  const e = s => String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const root = host.attachShadow({mode:"open"});
  const original = document.getElementById("language");
  const nativeLanguages = original ? [...original.options].map(x=>x.value) : [];
  const contentLanguage = () => nativeLanguages.includes(language) ? language : "en";
  const pageSupports = l => nativeLanguages.includes(l)||page===homeLink;
  let menuOpen=false, openGroup="", ready=false;
  const navCss=document.createElement("link");navCss.rel="stylesheet";navCss.href=new URL("site-nav.css?v=20270102-nav1",location.href).href;
  const mount=document.createElement("div");
  root.append(navCss,mount);
  function link(item){return '<a class="ml-link" href="'+e(item.href)+'"'+(item.href===page?' aria-current="page"':'')+'>'+e(langText(item.title))+'</a>';}
  function paint(){
    const label=pageSupports(language)?langText(i18n.language):langText(i18n.menuLanguage);
    const crumb=page===homeLink?'': '<div class="ml-context"><div class="ml-context-inner"><a href="'+homeLink+'">'+e(langText(i18n.home))+'</a><span class="ml-slash">/</span>'+(currentGroup?'<span>'+e(langText(currentGroup.names))+'</span><span class="ml-slash">/</span>':'')+'<strong aria-current="page">'+e(current?langText(current.title):document.title)+'</strong>'+(!pageSupports(language)&&language!=="en"?'<span class="ml-language-note">'+e(langText(i18n.englishContent))+'</span>':'')+'</div></div>';
    mount.innerHTML='<div class="ml-main"><nav class="ml-inner" aria-label="'+e(langText(i18n.nav))+'"><a href="'+homeLink+'" class="ml-brand"'+(page===homeLink?' aria-current="page"':'')+'><span class="ml-mark" aria-hidden="true">M</span><span>'+e(langText(i18n.site))+'</span></a><div class="ml-groups'+(menuOpen?' ml-open':'')+'" id="ml-groups">'+categories.map(g=>'<div class="ml-group"><button type="button" class="ml-trigger'+(currentGroup===g?' ml-current':'')+'" data-group="'+g.id+'" aria-expanded="'+(openGroup===g.id)+'" aria-controls="ml-menu-'+g.id+'">'+e(langText(g.names))+'<span class="ml-chevron" aria-hidden="true"></span></button><div id="ml-menu-'+g.id+'" class="ml-dropdown"'+(openGroup===g.id?'':' hidden')+'>'+g.sections.map(s=>(s.title?'<div class="ml-subheading">'+e(langText(s.title))+'</div>':'')+s.items.map(link).join("")).join("")+'</div></div>').join("")+'</div><div class="ml-tools"><select class="ml-language" aria-label="'+e(label)+'" title="'+e(label)+'">'+languages.map((l,i)=>'<option value="'+l+'"'+(l===language?' selected':'')+'>'+languageLabels[i]+'</option>').join("")+'</select><button type="button" class="ml-menu-toggle" aria-expanded="'+menuOpen+'" aria-controls="ml-groups"><span class="ml-hamburger" aria-hidden="true"><i></i><i></i><i></i></span><span class="ml-menu-label">'+e(langText(i18n.menu))+'</span></button></div></nav></div>'+crumb;
    root.querySelector(".ml-menu-toggle").addEventListener("click",()=>{menuOpen=!menuOpen;if(!menuOpen)openGroup="";updateMenus()});
    root.querySelectorAll("[data-group]").forEach(b=>b.addEventListener("click",()=>{openGroup=openGroup===b.dataset.group?"":b.dataset.group;updateMenus()}));
    root.querySelector(".ml-language").addEventListener("change",event=>{
      language=event.target.value;save(preferenceKey,language);syncContent();paint();renderDirectory();root.querySelector(".ml-language")?.focus();
    });
    root.querySelectorAll("a[href]").forEach(a=>a.addEventListener("click",event=>{
      if(page==="math-conquest.html"&&a.getAttribute("href")!==page&&typeof window.leaveForLearningHub==="function"&&!window.leaveForLearningHub()){event.preventDefault();return}
    }));
  }
  function updateMenus(){
    const toggle=root.querySelector(".ml-menu-toggle"),groups=root.querySelector(".ml-groups");
    if(!toggle||!groups)return;
    toggle.setAttribute("aria-expanded",String(menuOpen));groups.classList.toggle("ml-open",menuOpen);
    root.querySelectorAll("[data-group]").forEach(b=>{const expanded=b.dataset.group===openGroup;b.setAttribute("aria-expanded",String(expanded));root.getElementById(b.getAttribute("aria-controls")).hidden=!expanded;});
  }
  function closeMenus(){openGroup="";menuOpen=false;updateMenus()}
  document.addEventListener("pointerdown",event=>{if(!event.composedPath().includes(host))closeMenus()});
  root.addEventListener("keydown",event=>{if(event.key==="Escape"){if(openGroup){const b=root.querySelector('[data-group="'+openGroup+'"]');openGroup="";updateMenus();b?.focus()}else if(menuOpen){menuOpen=false;updateMenus();root.querySelector(".ml-menu-toggle")?.focus()}}});
  const breakpoint=window.matchMedia("(max-width: 960px)");
  breakpoint.addEventListener?.("change",closeMenus);
  document.addEventListener("focusin",event=>{if(!event.composedPath().includes(host)&&openGroup){openGroup="";updateMenus()}});
  function syncContent(){
    if(!original)return;
    const next=contentLanguage();
    // Existing educational tools keep their own language engine and event handlers.
    if(original.value!==next){original.value=next;original.dispatchEvent(new Event("change",{bubbles:true}));}
    save("mySiteLang",next);
  }
  function renderDirectory(){
    const target=document.getElementById("ml-home-directory");if(!target)return;
    document.documentElement.lang=language==="zh"?"zh-Hant":language;
    document.title=langText(i18n.home)+" | "+langText(i18n.site);
    target.innerHTML='<h1>'+e(langText(i18n.home))+'</h1><p class="ml-home-intro">'+e(langText(i18n.homeSubtitle))+'</p>'+categories.map(g=>'<section class="ml-home-section"><div class="ml-home-section-title"><h2>'+e(langText(g.names))+'</h2></div><div class="ml-home-grid">'+g.sections.flatMap(s=>s.items).map(x=>'<a class="ml-home-card" href="'+e(x.href)+'"><strong>'+e(langText(x.title))+'</strong><span class="ml-home-arrow" aria-hidden="true">›</span><p>'+e(langText(x.description))+'</p></a>').join("")+'</div></section>').join("");
  }
  // Initial preference survives pages that only support one or two content languages.
  save(preferenceKey,language);
  paint();renderDirectory();
  if(document.readyState==="complete"){syncContent()}else window.addEventListener("load",()=>{syncContent()},{once:true});
  // Hide the light DOM fallback once the shared menu is ready.
  const fallback=host.querySelector(".ml-fallback");if(fallback)fallback.hidden=true;
})();

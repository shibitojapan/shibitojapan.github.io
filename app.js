"use strict";
const SITE_URL="https://shibitojapan.com/";
const FREE_SHARE_API="https://shibitojapan-api.shibitojapan.workers.dev/api/free-share";
// シェア用カード／X／コピーから開かれた結果ページ（?s=）では、
// 生年月日・年齢・旧暦・四柱などを表示しない。保存はカード作成・
// シェアのボタンを押した時だけ行い、鑑定しただけでは保存しない。
let SHARED_VIEW=false,SHARED_ASOF="",SHARED_URL="",SHARED_DATA=null;
const STEMS=["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"];
const BRANCHES=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
const PALACES=["命宮","兄弟宮","夫妻宮","子女宮","財帛宮","疾厄宮","遷移宮","交友宮","官禄宮","田宅宮","福徳宮","父母宮"];

const PALACE_INFO={
"命宮":["minggong","その人の本質、性分、一生の土台を映す宮"],
"兄弟宮":["xiongdigong","兄弟姉妹や、身近な仲間との縁を映す宮"],
"夫妻宮":["fuqigong","恋愛、結婚、伴侶との縁を映す宮"],
"子女宮":["zinvgong","子ども、部下、後輩との縁を映す宮"],
"財帛宮":["caibogong","お金の入り方、稼ぎ方、財の巡りを映す宮"],
"疾厄宮":["jieegong","健康、体質、心身の弱りやすい所を映す宮"],
"遷移宮":["qianyigong","外出、移転、外の世界での姿を映す宮"],
"交友宮":["jiaoyougong","友人、部下、交友関係の縁を映す宮"],
"官禄宮":["guanlugong","仕事、社会的地位、人生の役目を映す宮"],
"田宅宮":["tianzhagong","住まい、不動産、家庭の基盤を映す宮"],
"福徳宮":["fudegong","心の豊かさ、趣味、晩年の福を映す宮"],
"父母宮":["fumugong","父母、目上の人、庇護の縁を映す宮"],
"身宮":["minggong","後天の生き方、人生後半の姿を映す宮"]
};
function palaceLink(name){
const info=PALACE_INFO[name];if(!info)return esc(name);
return `<a class="term" href="palaces.html#${info[0]}" target="_blank" rel="noopener" data-tip="${info[1]}">${name}</a>`;
}
function linkifyPalaces(html){
let out=html;
Object.keys(PALACE_INFO).sort((a,b)=>b.length-a.length).forEach(name=>{
out=out.split(name).join(palaceLink(name));
});
return out;
}
const ROKUYO=["大安","赤口","先勝","友引","先負","仏滅"];
const PREFECTURES=["日本","北海道","青森県","岩手県","宮城県","秋田県","山形県","福島県","茨城県","栃木県","群馬県","埼玉県","千葉県","東京都","神奈川県","新潟県","富山県","石川県","福井県","山梨県","長野県","岐阜県","静岡県","愛知県","三重県","滋賀県","京都府","大阪府","兵庫県","奈良県","和歌山県","鳥取県","島根県","岡山県","広島県","山口県","徳島県","香川県","愛媛県","高知県","福岡県","佐賀県","長崎県","熊本県","大分県","宮崎県","鹿児島県","沖縄県","その他（海外など）"];
const STAR_INFO={
"紫微":{el:"土",key:"帝王の星",talent:"人を束ね、場の格を引き上げる統率の才",love:"尊敬できる相手に心を寄せ、対等で品格ある縁を求めます",fate:"命宮に紫微星を戴くあなたは、生まれながらにして人の上に立つ器を授かっています。星辰の中心に座する帝王の星は、あなたの言葉に重みを与え、周囲は自然とあなたの判断を仰ぐようになるでしょう。若き日には、その器ゆえに物足りなさを覚えることもあります。しかし歳月を重ね、経験という冠を戴くほどに、人も財も情報も、あなたの周りへ集まってまいります。忘れてはならぬのは、帝王もまた一人では国を治められぬということ。心を許せる参謀を傍らに置いた時、あなたの宿命は最も大きく開きます。"},
"天機":{el:"木",key:"知恵の星",talent:"機転と企画の才、移りゆく時勢を読む眼",love:"言葉の応酬に心が弾む相手に惹かれ、知的な刺激を求めます",fate:"命宮に天機星を宿すあなたの頭脳は、常に星の巡りのように回転を止めません。変化こそがあなたの養分であり、同じ場所に長く留まれば、運気まで滞ってしまいます。転機のたびに環境を移すことを恐れてはなりません。それは逃げではなく、天機の星が示す正しい進路なのでございます。人の心の機微を読む力にも優れ、相談役として重宝されるでしょう。ただ、考え抜くあまり決断の刻を逃す癖があります。情報が七分まで集まったなら、残りは動きながら整えること。それが天機を味方につける術でございます。"},
"太陽":{el:"火",key:"光明の星",talent:"人を照らし、育て、世に発する光の才",love:"尽くすことで愛を表し、相手の成長を我がことのように喜びます",fate:"命宮に太陽星を戴くあなたは、周囲を照らすために生まれた人でございます。あなたが笑えば場が明るくなり、人のために動くほどに、運の扉は開かれていきます。表舞台に立つほど評価は高まり、頼られる存在として名を上げていく配置でございます。されど、太陽もまた沈む刻を必要とします。自分のことは後回しにして疲れを溜め込む癖が、あなたの唯一の影でございます。休むこと、受け取ることを己に許した時、あなたの光はより遠くまで届くようになります。"},
"武曲":{el:"金",key:"財の星",talent:"数字と実務を制し、決めた道をやり抜く才",love:"言葉よりも行いで愛を示し、共に生活を築ける相手を求めます",fate:"命宮に武曲星を宿すあなたは、夢を語るだけの人ではありません。現実の数字と行動に落とし込み、財の柱を己の手で築き上げる宿命を背負っています。成果が目に見える場所でこそ真価を発揮し、収入の流れは決して細くありません。大切なのは、入ってきた財をいかに守り、いかに育てるか。情に流された貸し借りと、勢いだけの勝負には、くれぐれも慎みなさい。孤独に耐えて積み上げる歳月を経た後、晩年ほどに安定と豊かさが増していく、大器晩成の命盤でございます。"},
"天同":{el:"水",key:"福の星",talent:"人を和ませ、人生の楽しみを見出す感性の才",love:"安らぎのある穏やかな縁を好み、甘え上手で愛されやすいのでございます",fate:"命宮に天同星を戴くあなたは、争いよりも和を選び、人生の楽しみを見つける天賦の才を持っています。あなたの傍らにいる者は心がほぐれ、その人柄が思わぬ助けと縁を運んでまいります。財の巡りも、楽しみながら入ってくる形が理想でございます。好きなことを仕事に近づけるほど、流れは良くなります。戒めるべきは、面倒な事柄から目を逸らして先送りにする癖。大きな決断ほど期限を定め、小さく分けて進めなさい。心の豊かさを土台に現実の基盤を固めた時、穏やかで満ち足りた一生が開けます。"},
"廉貞":{el:"火",key:"情熱の星",talent:"人を惹きつける魅力と、勝負の刻に燃える集中の才",love:"情熱的で駆け引きに長け、心を掴んだ相手には一途に燃えます",fate:"命宮に廉貞星を宿すあなたには、人を惹きつけてやまぬ独特の色香と、ここぞという場面で勝負に出る度胸が備わっています。平穏な日々に収まるよりも、刺激と手応えのある場所でこそ才能は花開きます。恋愛も仕事も、感情の振れ幅が大きい分、人生の物語は濃く刻まれていくでしょう。大切なのは、その炎の向け先を選ぶこと。衝動のままの対立は、後になって己の足を引っ張ります。冷静な助言者と、心を整える習慣を持ちなさい。あなたの魅力は、人を動かす大きな力へと変わります。"},
"天府":{el:"土",key:"蔵の星",talent:"守り、蓄え、信頼を積み上げる堅実の才",love:"安定した家庭を築くことを願い、誠実な相手に心を寄せます",fate:"命宮に天府星を戴くあなたは、蔵を守る者の宿命を背負っています。派手な勝負よりも、着実に積み上げて大きな土台を築くことに向いた人でございます。周囲からは信頼に足る者と見られ、組織や家庭の要となることが多いでしょう。財は守って増やす形が吉と出ています。貯蓄や住まいなど、形に残るものとの縁が深いのでございます。されど、変化を避けすぎれば機会は指の間をすり抜けます。土台が固まったなら、あえて新しい道へ一歩踏み出す勇気を持ちなさい。晩年に向けて豊かさと安心が増していく、恵まれた配置でございます。"},
"太陰":{el:"水",key:"月の星",talent:"繊細な感性と、静かに財を蓄える才",love:"月に寄せるような一途さで、相手の心の機微を深く察します",fate:"命宮に太陰星を宿すあなたは、月の光のように静かに物事を育てる人でございます。声高に主張せずとも、美しいものや心地よい空間への感度が高く、その感性が仕事と財に結びついていきます。金運は積み重ねの形が吉。時間を味方につける資産の築き方に向いています。心の波に運気が左右されやすいため、住まいと眠りを整えることが何よりの開運法となります。夜の静けさの中でこそ、あなたの直感は月明かりのように冴え渡るのでございます。"},
"貪狼":{el:"木",key:"欲望の星",talent:"多才で器用に、楽しみを仕事へ変える才",love:"恋愛の経験から学び、刺激とときめきを求めてやみません",fate:"命宮に貪狼星を戴くあなたの好奇心は、人一倍強く燃えています。興味を持った事柄への吸収力は驚くほどで、社交の場では自然と中心に立ち、楽しみや趣味がそのまま人脈と財に変わる運を持っています。恋愛でも仕事でも、経験の数だけ魅力が増していく人でございます。戒めるべきは、興味が移ろい、器用貧乏に終わること。『これだ』と定めた一つを三年続けた時、あなたの多才さは本物の武器となります。欲望を否定せず、乗りこなすこと。それがこの星の開運法でございます。"},
"巨門":{el:"水",key:"言葉の星",talent:"物事の裏側を見抜き、言葉で人を動かす才",love:"深い語らいで心が通う相手を求め、誤解を解く努力が縁の鍵となります",fate:"命宮に巨門星を宿すあなたは、物事の裏側を見抜く眼を持っています。誰も気づかぬ問題の核心を言葉にできる力は、専門の道、研究、相談、発信の分野で大きな武器となるでしょう。されど、言葉は刃にもなります。鋭さが過ぎれば誤解と口論を招き、運を遠ざけてしまいます。『正しいこと』と『伝わること』は別であると心に刻みなさい。若き日に感じた生きづらさは、専門性を磨くほどに評価へと変わります。言葉を味方につけた時、あなたの人生は大きく開けます。"},
"天相":{el:"水",key:"宰相の星",talent:"全体の調和を取り、信頼を集める調整の才",love:"誠実で安定した縁を好み、相手を支えることで愛を深めます",fate:"命宮に天相星を戴くあなたは、宰相の星の名のとおり、人と組織の調和を取りながら物事を前へ進める才に優れています。身だしなみと礼節への意識も高く、目上の者から引き立てられる縁に恵まれています。己が主役に立つよりも、信頼できる相手や理念を支えることで、結果として大きな地位と安定を得る配置でございます。戒めるべきは、人の期待に応えすぎて己の本音を後回しにすること。支える相手を選ぶ眼と、己の願いを言葉にする勇気が、運命をさらに大きくいたします。"},
"天梁":{el:"土",key:"寿の星",talent:"人を庇護し、問題を解きほぐす包容の才",love:"守り、守られる縁に恵まれ、その包容力が人を惹きつけます",fate:"命宮に天梁星を宿すあなたは、困っている者を見過ごせぬ人でございます。相談を受け、問題を解く役回りが自然と巡ってまいります。その徳の積み重ねは、人生の要所で思わぬ助けとなって返ってくるでしょう。医療、福祉、教育、相談など、人を支える道との縁が深く、健康にも恵まれて長く活躍できる配置でございます。されど、他者の重荷を抱え込みすぎれば、己が疲弊いたします。助ける範囲を定めること。それが長く人を支え続けるための知恵でございます。晩年ほど穏やかに、尊敬を集める一生となります。"},
"七殺":{el:"金",key:"将軍の星",talent:"逆境でこそ燃え、道を切り開く決断の才",love:"情熱的で率直に、束縛を嫌い、自立した相手に惹かれます",fate:"命宮に七殺星を戴くあなたの人生は、平坦な道ではありません。大きな転機と挑戦の連続となる配置でございます。されど、そのたびにあなたは前よりも強くなって戻ってまいります。組織の枠に収まるよりも、己の裁量で動ける場所、独立や新たな事業でこそ真価を発揮するでしょう。孤独を感じる時期は、次の飛躍に備えて刃を研ぐ刻でございます。感情に任せた衝突だけは避け、勝負は戦略的に挑みなさい。攻めの人生を選び続けた先に、誰にも真似できぬあなたの城が築かれます。"},
"破軍":{el:"水",key:"改革の星",talent:"古きを壊し、新しきを作り替える才",love:"刺激的で自由な縁を好み、人生の転機に恋愛が重なりやすいのでございます",fate:"命宮に破軍星を宿すあなたは、古い仕組みや常識に疑問を投げかけ、己の手で新しい形を作り出す宿命を持っています。人生には何度か、すべてを組み替えるような転機が訪れるでしょう。それは失敗ではなく、次の章への扉でございます。財の出入りも大きく、使うことで流れを作る人でございます。されど、衝動的な散財と、後先を考えぬ決断には慎みなさい。壊す前に、次に何を作るかを描いておくこと。それができれば、あなたの人生は常に新しく、誰よりも自由で力強いものとなります。"}
};
const BLOOD_TONE={A:"あなたの命の色には、几帳面さと細やかな気配りが宿り、運の土台を静かに固めています。",B:"あなたの命の色には、自由な発想と己のペースを守る強さが宿り、独自の突破口を開きます。",O:"あなたの命の色には、おおらかな包容力と行動力が宿り、人と運を引き寄せます。",AB:"あなたの命の色には、理性と感性の両面が宿り、その二面性こそが武器となります。","":"あなたの命の色は、星本来の輝きがそのまま表れやすい配置でございます。"};
const ROKUYO_TONE=["生まれた日の暦には、安定と始まりの気が満ち、物事を始める力に恵まれています。","生まれた日の暦には、言葉の行き違いを慎む教えが刻まれ、確認の丁寧さが運を守ります。","生まれた日の暦には、先手必勝の流れが刻まれ、迷うより先に動くことで結果を引き寄せます。","生まれた日の暦には、人との縁が広がる気が満ち、紹介と出会いが運を運びます。","生まれた日の暦には、焦らず後手に回ることで良き結果を引き寄せる流れが刻まれています。","生まれた日の暦には、静かに整える教えが刻まれ、無理な勝負を避けることが吉となります。"];
let lastChart=null,lastDailySeed="",rekiCtx=null;
// プレビューではページ遷移のたびに app.js が再実行されるため、
// document への委譲ハンドラは最初の1回だけ登録する（重複すると
// 開閉トグルが偶数回発火して「閉じる」が効かなくなる）。
const __delegated=(typeof window!=="undefined")?(window.__SHIBITO_DELEGATED__=window.__SHIBITO_DELEGATED__||{}):{};
function delegateOnce(key,target,type,handler,options){
  if(__delegated[key])return;
  __delegated[key]=true;
  target.addEventListener(type,handler,options);
}


// ===== 転換計測（GA4イベント） =====
// 公開サイトでは各HTMLの gtag タグが計測する。プレビューではタグを
// 外す仕組みのため gtag が無く、ここは無反応になる（計測しない）。
// イベントには個人情報（生年月日・名前・入力内容）を含めず、
// どのページのどの導線から進んだかだけを送る。
function gaEvent(name,params){
  try{if(typeof gtag==="function")gtag("event",name,params||{});}catch(e){}
}
function gaFromPage(){
  const r=document.body&&document.body.dataset?document.body.dataset.result:"";
  if(r)return "result-"+r;
  const p=document.body&&document.body.dataset?document.body.dataset.page:"";
  if(p)return p;
  const f=(location.pathname||"").split("/").pop()||"index.html";
  return f.replace(/\.html$/,"")||"index";
}
delegateOnce("ga-click",document,"click",e=>{
  const t=e.target;
  if(!t||!t.closest)return;
  const from=gaFromPage();
  if(t.closest(".copy-btn")){gaEvent("copy_click",{from_page:from});return;}
  const a=t.closest("a[href]");
  if(!a)return;
  const href=a.getAttribute("href")||"";
  if(a.classList.contains("save-mirror")){gaEvent("meiban_save_click",{from_page:from});return;}
  if(href.indexOf("x.com/shibitojapan")!==-1){gaEvent("x_follow_click",{from_page:from,cta_area:a.closest(".x-follow--large")?"profile":a.closest(".x-follow--small")?"top":"free_result"});return;}
  if(a.classList.contains("lucky-item-btn")){gaEvent("rakuten_item_click",{from_page:from,lucky_color:a.dataset.luckyColor||"",color_group:a.dataset.luckyGroup||"",item_kind:a.dataset.luckyKind||""});return;}
  if(href.indexOf("twitter.com/intent")!==-1){gaEvent("share_x_click",{from_page:from});return;}
  const file=href.split("#")[0].split("?")[0].replace(/^\.?\//,"");
  const hash=href.indexOf("#")!==-1?href.split("#")[1]:"";
  if(file==="paid.html"){
    const area=a.closest(".kaku-lock-box")?"lock_box":a.closest(".hook")?"result_hook":a.closest(".footer-map")?"footer":a.closest("nav")?"nav":a.closest(".card")?"card":"other";
    gaEvent("cta_paid_click",{from_page:from,to_product:(hash==="unmei"||hash==="reki")?hash:"general",cta_area:area});
  }else if(file==="sample.html"||file==="sample-unmei-web.html"||file==="sample-reki.html"||file==="sample-calendar.html"){
    gaEvent("sample_view_click",{from_page:from});
  }else if(file==="faq.html"){
    gaEvent("faq_click",{from_page:from});
  }
});

// ===== 文字サイズ切替（全ページ共通） =====
// ページ最上部に通常配置（スクロールで流れる）し、画面を塞がない。
// 選択は端末内に保存し、次回も同じ大きさで開く。
(function initFontSize(){
  const KEY="shibito:fontsize";
  let saved="";
  try{saved=localStorage.getItem(KEY)||"";}catch(e){}
  const apply=v=>{
    document.body.classList.toggle("fs-l",v==="l");
    document.body.classList.toggle("fs-xl",v==="xl");
    document.querySelectorAll(".fs-btn").forEach(b=>{
      b.setAttribute("aria-pressed",b.dataset.fs===v?"true":"false");
    });
  };
  apply(saved);
  if(document.getElementById("fs-bar"))return;
  const bar=document.createElement("div");
  bar.className="fs-bar";bar.id="fs-bar";
  bar.setAttribute("role","group");bar.setAttribute("aria-label","文字サイズの切り替え");
  bar.innerHTML='<span class="fs-bar-label">文字サイズ</span>'
    +'<button type="button" class="fs-btn" data-fs="" aria-pressed="false">標準</button>'
    +'<button type="button" class="fs-btn" data-fs="l" aria-pressed="false">大</button>'
    +'<button type="button" class="fs-btn" data-fs="xl" aria-pressed="false">特大</button>';
  let lastFsAt=0;
  const choose=b=>{
    const v=b.dataset.fs||"";
    apply(v);
    try{if(v)localStorage.setItem(KEY,v);else localStorage.removeItem(KEY);}catch(err){}
    gaEvent("font_size_change",{from_page:gaFromPage(),size:v||"standard"});
  };
  // スマホ実機ではスクロール直後のタップで click が抑止される場合があるため、
  // 指を離した時点（pointerup）でも切り替える。直後の click は二重実行しない。
  bar.addEventListener("pointerup",e=>{
    if(e.pointerType!=="touch"&&e.pointerType!=="pen")return;
    const b=e.target.closest(".fs-btn");if(!b)return;
    lastFsAt=Date.now();choose(b);
  });
  bar.addEventListener("click",e=>{
    if(Date.now()-lastFsAt<600)return;
    const b=e.target.closest(".fs-btn");if(!b)return;
    choose(b);
  });
  // ページの流れの中（headerの直前）に置く。画面外の固定表示にはならず、
  // スクロールすれば一緒に流れていく。
  const header=document.querySelector("header");
  if(header&&header.parentNode)header.parentNode.insertBefore(bar,header);
  else document.body.insertBefore(bar,document.body.firstChild);
  apply(saved);
})();

const $=id=>document.getElementById(id);
const mod=(n,m)=>((n%m)+m)%m;
function hashCode(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return Math.abs(h)}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
// 満年齢（誕生日を基準に数える）。現在年齢の表示は鑑定日現在を明記する。
function fullAge(dateStr,at){
  const [y,m,d]=String(dateStr).split("-").map(Number);
  const t=at||new Date();
  let age=t.getFullYear()-y;
  if(t.getMonth()+1<m||(t.getMonth()+1===m&&t.getDate()<d))age--;
  return Math.max(0,age);
}
function ageLabel(dateStr,at){
  const t=at||new Date();
  return `${t.getFullYear()}年${t.getMonth()+1}月${t.getDate()}日現在 ${fullAge(dateStr,t)}歳`;
}
const JP_NORMALIZE={
"贪狼":"貪狼","廉贞":"廉貞","巨门":"巨門","禄存":"禄存","化禄":"化禄",
"奴僕":"交友","仆役":"交友","财帛":"財帛","疾厄":"疾厄","迁移":"遷移",
"官禄":"官禄","田宅":"田宅","福德":"福徳","父母":"父母","兄弟":"兄弟",
"夫妻":"夫妻","子女":"子女","命宫":"命宮","身宫":"身宮",
"庙":"廟","旺":"旺","得":"得","利":"利","平":"平","不":"不","陷":"陥","陥":"陥",
"龙":"竜","凤":"鳳","龟":"亀","马":"馬","鸾":"鸞","喜":"喜","曲":"曲","昌":"昌",
"魁":"魁","钺":"鉞","羊":"羊","陀":"陀","禄":"禄","权":"権","科":"科","忌":"忌"
};
function jpName(name){
let out=String(name||"");
Object.keys(JP_NORMALIZE).sort((a,b)=>b.length-a.length).forEach(k=>{out=out.split(k).join(JP_NORMALIZE[k])});
return out;
}
function jpPalaceName(name){
const n=jpName(name);
if(n==="命宮")return n;
return n.endsWith("宮")?n:n+"宮";
}
function lunarOf(dateStr){
  // 六曜の判定など、暦の補助表示にのみ使用します（命盤計算はiztroが行います）。
  const dt=new Date(dateStr+"T12:00:00+09:00");
  try{
    const parts=new Intl.DateTimeFormat("en-u-ca-chinese",{year:"numeric",month:"numeric",day:"numeric"}).formatToParts(dt);
    const get=t=>parts.find(p=>p.type===t)?.value||"";
    const year=parseInt(get("relatedYear")||get("year"),10);
    const monthRaw=get("month");
    let month=parseInt(monthRaw,10);
    const day=parseInt(get("day"),10);
    const leap=/bis/i.test(monthRaw);
    if(leap&&day>15)month=month%12+1;
    if(year&&month&&day)return{year,month,day,leap};
  }catch(e){}
  return{year:dt.getFullYear(),month:dt.getMonth()+1,day:dt.getDate(),leap:false};
}
function buildChart(dateStr,hourVal,gender){
  if(typeof iztro==="undefined"||!iztro.astro||typeof iztro.astro.bySolar!=="function"){
    throw new Error("命盤計算の星辰がまだ届いておりません。通信の良い場所で、頁を読み直してください。");
  }
  const hourUnknown=hourVal===""||hourVal===null||hourVal===undefined;
  const timeIndex=hourUnknown?6:parseInt(hourVal,10);
  const genderJp=gender==="male"?"男":"女";
  const genderAssumed=gender!=="male"&&gender!=="female";
  const [y,m,d]=dateStr.split("-").map(Number);
  // 境界値ガード：平年の2月29日など実在しない日付は計算前に弾く。
  const probe=new Date(Date.UTC(y,m-1,d));
  if(!(y>=1900&&y<=2100)||probe.getUTCFullYear()!==y||probe.getUTCMonth()!==m-1||probe.getUTCDate()!==d)
    throw new Error("生年月日を正しくお入れください（例：1996年2月29日は閏年のため選べます）。");
  if(!(timeIndex>=0&&timeIndex<=12))throw new Error("生まれた時刻を選び直してください。");
  // 旧暦の閏月は伝統則で正規化する（iztro fixLeap=true：
  // 閏月1〜15日は当月扱い、16日以降は翌月扱い）。子時は
  // 早子時=0（0〜1時）／晩子時=12（23〜24時）で区別する。
  const astrolabe=iztro.astro.bySolar(`${y}-${m}-${d}`,timeIndex,genderJp,true,"ja-JP");
  const rawLunar=astrolabe.rawDates.lunarDate;
  const yearly=astrolabe.rawDates.chineseDate.yearly;
  const convertStar=(st,kind)=>({
    name:jpName(st.name),
    kind,
    brightness:jpName(st.brightness||""),
    sihua:st.mutagen?"化"+jpName(st.mutagen):""
  });
  const palaces=astrolabe.palaces.map(p=>{
    const major=(p.majorStars||[]).map(st=>convertStar(st,"main"));
    const minor=(p.minorStars||[]).map(st=>convertStar(st,"aux"));
    const adjective=(p.adjectiveStars||[]).map(st=>convertStar(st,"adj"));
    return{
      name:jpPalaceName(p.name),
      branch:BRANCHES.indexOf(p.earthlyBranch),
      stem:STEMS.indexOf(p.heavenlyStem),
      stars:[...major,...minor,...adjective],
      main:major.map(s=>s.name),
      minor:minor.map(s=>s.name),
      adjective:adjective.map(s=>s.name),
      ageStart:p.decadal.range[0],
      ageEnd:p.decadal.range[1],
      isShen:!!p.isBodyPalace,
      changsheng12:jpName(p.changsheng12||"")
    };
  }).sort((a,b)=>PALACES.indexOf(a.name)-PALACES.indexOf(b.name));
  const ming=palaces.find(p=>p.name==="命宮");
  const qianyi=palaces.find(p=>p.name==="遷移宮");
  const five=jpName(astrolabe.fiveElementsClass||"").replace("の","");
  const juMatch=five.match(/([水木金土火])([一二三四五六])局/);
  const ju=juMatch?["","一","二","三","四","五","六"].indexOf(juMatch[2]):0;
  const nayin=juMatch?juMatch[1]:"";
  const chart={
    raw:astrolabe,
    lunar:{year:rawLunar.lunarYear,month:rawLunar.lunarMonth,day:rawLunar.lunarDay,leap:!!rawLunar.isLeap},
    lunarDateText:jpName(astrolabe.lunarDate),
    chineseDate:jpName(astrolabe.chineseDate),
    timeText:jpName(astrolabe.time),timeRange:astrolabe.timeRange,
    soulStar:jpName(astrolabe.soul),bodyStar:jpName(astrolabe.body),
    hour:timeIndex,hourUnknown,genderAssumed,
    yearStem:STEMS.indexOf(yearly[0]),yearBranch:BRANCHES.indexOf(yearly[1]),
    mingBranch:ming.branch,
    shenBranch:BRANCHES.indexOf(astrolabe.earthlyBranchOfBodyPalace),
    nayin,ju,fiveElementsClass:five,
    palaces,ming,
    rokuyo:mod(rawLunar.lunarMonth+rawLunar.lunarDay,6),
    mainStars:ming.main.length?ming.main:(qianyi.main.length?qianyi.main:["紫微"]),
    borrowed:ming.main.length===0
  };
  chart.profile=chartProfile(chart);
  return chart;
}
function palaceByName(chart,name){return chart.palaces.find(p=>p.name===name)}
// 全12宮の空宮＋借星を統一管理する。pal.main は実際にその宮へ
// 座している主星配列、borrowedMain は空宮時に参照する対宮の
// 主星配列。解説文は必ず空宮表現（対宮の影響）で生成する。
function oppositePalace(chart,pal){return chart.palaces.find(p=>p.branch===(pal.branch+6)%12)}
function borrowedMain(chart,pal){return pal.main.length?pal.main:(oppositePalace(chart,pal)?.main||[])}
function emptyPalacePhrase(chart,pal){
  const opp=oppositePalace(chart,pal);
  return `主星を持たない空宮であり、対宮（${opp?opp.name:"向かいの宮"}）の『${(opp?.main||[]).join("・")||"星々"}』の影響を受けてお読みいたします`;
}
const HOUR_UNKNOWN_NOTE="※出生時間が不明な場合は標準時刻（午の刻）での算出となります。母子手帳などでお分かりになると、さらに精度が高まります。";
function hourUnknownNote(ch){return ch.hourUnknown?`<p class="center muted">${HOUR_UNKNOWN_NOTE}</p>`:""}
// 年間開運バイオリズム暦の特長バッジ（共通部品）。
// 鑑定書の特長バッジと同じ形式（横幅100%・絵文字左揃え・
// 縦並び4件）で出す（2026-12-29）。
// 無料鑑定結果の直下・有料案内・購入完了画面の相互案内で同じ
// 4点（2名様分・13ヶ月分・PDF保存印刷・専用URL）を強調する。
// 公開用 app.js と有料側 app.js の両方に同じ内容を置く。
function rekiMeritBadgesHtml(){
  return `<ul class="reki-merits paid-merits" aria-label="年間開運バイオリズム暦の特長"><li><img class="line-icon-img" src="line-icon.png" alt="" aria-hidden="true"><span>LINE &amp;WEBで<strong>お友達</strong>にプレゼント！</span></li><li><span class="reki-merit-icon" aria-hidden="true">🖨️</span><span><strong>A4横1枚／月</strong>のPDF保存・印刷</span></li><li><span class="reki-merit-icon" aria-hidden="true">📱</span><span><strong>専用URL</strong>でいつでもスマホ閲覧</span></li></ul>`;
}
// 年間暦の誘導ボックス頭部（共通部品・2026-12-28）。
// 黒地・横いっぱいの帯「13ヶ月分の美麗カレンダー」（ヶ月は小さく、
// 白文字）→実際のカレンダー見本画像→画像の下に「2名様分」
// （2は大きく、赤地に太い白の袋文字）→「家族やご友人と
// お楽しみください」。無料結果下の導線・購入後/購入完了の
// 相互案内・有料案内の年間暦節（静的コピー）で同じ形を使う。
// 片方だけ直さないこと。公開用 app.js と有料側 app.js の
// 両方に同じ内容を置く。
function rekiFunnelHeadHtml(){
  return `<div class="reki-funnel-head"><p class="reki-funnel-band">13<span class="rf-months">ヶ月</span>分の美麗カレンダー</p><figure class="reki-funnel-visual"><a class="sample-entry" href="sample-reki.html#sample-reki-web" target="_blank" rel="noopener" aria-label="年間開運バイオリズム暦のWEB見本を見る（別窓）"><img src="paid-reki-pages.webp" alt="年間開運バイオリズム暦の実際のカレンダー見本3枚（7月・4月・8月）を重ね、バイオリズムの波とリボンのギフトボックスを添えた見本" loading="lazy" decoding="async"><span class="sample-entry-tap">タップしてWEB見本を見る ›</span></a></figure><p class="reki-funnel-two"><span class="rf-two-num">2</span><span class="rf-two-unit">名様</span><span class="rf-two-bun">分</span></p><p class="reki-funnel-family">家族やご友人とお楽しみください</p></div>`;
}
// 有料導線ボックス（共通部品）。
// 無料鑑定結果の下から有料案内へ誘導する箱は、この部品だけを使う。
// 鑑定書と年間暦は同じ雰囲気の visual 型（見本ページを並べた画像＋
// 大きな文字＋商品名を大きく）。年間暦は見本PDFから切り抜いた
// 実際のカレンダー3枚（7月・4月・8月）を大きく重ね、
// バイオリズムの波（総合運=緑・金運=金・勝負運=桃）と
// ゴージャスなギフトボックスを添えた画像で、実物の良さと
// 黒帯「13ヶ月分の美麗カレンダー」＋画像の下の「2名様分」で示す。
// 架空のカレンダーは描かない。
// 相性完全版だけ compact 型。
// 枠は角丸＋金の二重枠。公開用 app.js と有料側 app.js の両方に
// 同じ内容を置く。
const PAID_FUNNEL={
  unmei:{kind:"visual",href:"paid.html#unmei",sampleHref:"sample-unmei-web.html#sample-unmei-web",pdfHref:"sample.html#sample-unmei-pdf",kicker:"超詳細・個別運命鑑定書",
    img:"paid-report-pages.webp",alt:"超詳細・個別運命鑑定書の表紙と本文ページを並べた見本",
    big:'<span class="pf-yellow">圧巻</span><span class="pf-red">1万文字</span><span class="pf-yellow">超え</span>',
    lead:"十二宮のすべてと十年運まで読み解く、一生傍らに置くべき鑑定書",
    title:"紫微斗数 全12宮＆10年転機リスト",product:"unmei",price:'<span data-price="unmei">3,580</span>円（売り切り）'},
  reki:{kind:"visual",href:"paid.html#reki",sampleHref:"sample-reki.html#sample-reki-web",pdfHref:"sample-calendar.html#sample-cal-pdf",kicker:"年間開運バイオリズム暦",funnelHead:true,
    lead:"日々の運勢と最強開運日を見渡す暦",
    title:"計13ヶ月分・勝負日カレンダー",product:"reki",price:'<span data-price="reki">2,580</span>円（売り切り）'},
  aisho:{kind:"compact",href:"paid.html#aisho",kicker:"あの人との相性完全版",
    lead:"あの人との夜の相性、心の奥に秘めた好み、今後の進展までを読み解く",
    title:"あの人との相性完全版（全8項目・恋愛徹底解剖）",price:"2,980円（売り切り）"}
};
function paidFunnelHtml(key,lead){
  const f=PAID_FUNNEL[key]; if(!f)return "";
  const note="";
  const btn=`<p class="paid-funnel-cta"><a class="btn" href="${f.href}">有料鑑定のご案内を見る</a></p>`;
  // 見本はリンク中心：ラベルは「WEB見本を見る」「PDF見本を見る」に統一。
  // PDF見本は直接ダウンロードせず、PDF見本ページへ進み、そこでダウンロードを
  // 試せる形にする。PDFリンクの頭にはPDF書類マークを付ける。
  const sampleLinks=f.pdfHref?`<p class="paid-funnel-sample-links"><a href="${f.pdfHref}"><span class="pdf-icon" aria-hidden="true">PDF</span>PDF見本を見る ›</a></p>`:"";
  const buyBox=f.product?`<div class="buy-box" data-funnel="1" data-product="${f.product}" data-name="${f.kicker}" data-price="${f.product==="unmei"?3580:2580}"><label>数量 <select class="buy-qty" aria-label="数量">${[1,2,3,4,5,6,7,8,9,10].map(n=>`<option value="${n}">${n}</option>`).join("")}</select></label> <button type="button" class="btn buy-btn">購入する</button><p class="buy-msg" hidden></p><p class="buy-qty-note">数量は、プレゼント用に複数お求めの際にお使いください（1点で1名様分／年間暦は2名様分まで作成できます）。</p></div>`:"";
  const merits=key==="reki"?rekiMeritBadgesHtml():"";
  const securityLink=`<p class="paid-funnel-security"><a href="payment-security.html">お支払いの安全性（Stripe・Apple Pay・Google Pay対応）</a></p>`;
  if(f.kind==="visual"){
    const visual=f.funnelHead?rekiFunnelHeadHtml():`<figure class="paid-funnel-visual"><a class="sample-entry" href="${f.sampleHref}" target="_blank" rel="noopener" aria-label="${f.kicker}のWEB見本を見る（別窓）"><img src="${f.img}" alt="${f.alt}" loading="lazy" decoding="async"><span class="sample-entry-tap">タップしてWEB見本を見る ›</span></a><figcaption class="paid-funnel-big">${f.big}</figcaption></figure>`;
    return `<aside class="paid-funnel paid-funnel--visual paid-funnel--${key}" aria-label="${f.kicker}のご案内">
${visual}
<div class="paid-funnel-body"><p class="paid-funnel-name">${f.kicker}</p><p class="paid-funnel-lead">${lead||f.lead}</p><p class="paid-funnel-title"><strong>${f.title}</strong></p>${merits}<p class="price">${f.price}</p>${note}${btn}${sampleLinks}${buyBox}${securityLink}</div></aside>`;
  }
  return `<aside class="paid-funnel paid-funnel--compact paid-funnel--${key}" aria-label="${f.kicker}のご案内">
<div class="paid-funnel-body"><p class="paid-funnel-name">${f.kicker}</p><p class="paid-funnel-lead">${lead||f.lead}</p><p class="paid-funnel-title"><strong>${f.title}</strong></p>${merits}<p class="price">${f.price}</p>${note}${btn}${securityLink}</div></aside>`;
}
// 年間開運カレンダー見本（sample-calendar.html）の各月のシート下に、
// 鑑定書・年間暦の販売促進ボックス2セットを置く（2026-12-31ユーザー指示）。
// 見本を見た人がその場ですぐ買えるようにするため。共通部品
// paidFunnelHtml をそのまま使い、見本の再生成でも消えないよう
// 表示時に差し込む。
function insertSampleCalendarPromoCards(){
  if(!document.getElementById("sample-cal-root"))return;
  document.querySelectorAll(".sample-cal-sheet").forEach(sheet=>{
    if(sheet.dataset.promoInserted)return;
    sheet.dataset.promoInserted="1";
    const wrap=document.createElement("div");
    wrap.className="sample-cal-promo";
    wrap.innerHTML=paidFunnelHtml("unmei")+paidFunnelHtml("reki");
    sheet.after(wrap);
  });
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",insertSampleCalendarPromoCards);
else insertSampleCalendarPromoCards();
// 鑑定書WEB見本（sample-unmei-web.html）のページ下に、販売促進
// ボックス2セットを置く（2026-12-31ユーザー指示）。そのページで
// 見ている鑑定書を上、年間暦を下にする。旧「有料鑑定のご案内・
// お申し込みへ」ボタンは置き場所ごと差し替え済み。
function insertSampleUnmeiPromoCards(){
  const wrap=document.getElementById("sample-unmei-promo");
  if(!wrap||wrap.dataset.promoInserted)return;
  wrap.dataset.promoInserted="1";
  wrap.innerHTML=paidFunnelHtml("unmei")+paidFunnelHtml("reki");
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",insertSampleUnmeiPromoCards);
else insertSampleUnmeiPromoCards();
// コラム記事の下部に、販売促進ボックス2セットを置く
// （2026-12-31ユーザー指示）。共通部品 paidFunnelHtml をそのまま使い、
// 本文の直後・関連コラムの前に表示時に差し込む。
function insertColumnPromoCards(){
  const article=document.querySelector(".column-article");
  if(!article||article.dataset.promoInserted)return;
  article.dataset.promoInserted="1";
  const wrap=document.createElement("div");
  wrap.className="column-promo";
  wrap.innerHTML=paidFunnelHtml("unmei")+paidFunnelHtml("reki");
  article.after(wrap);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",insertColumnPromoCards);
else insertColumnPromoCards();

function starLabel(p){
const list=p.stars.filter(st=>st.kind!=="adj");
if(!list.length)return "—";
return list.map(st=>{
const notes=[st.brightness,st.sihua].filter(Boolean).join("・");
const label=st.name+(notes?"（"+notes+"）":"");
if(STAR_INFO[st.name])return `<a class="term" href="palaces.html#star-${encodeURIComponent(st.name)}" data-tip="${STAR_INFO[st.name].key}">${label}</a>`;
return esc(label);
}).join("・");
}

// QRコード（https://shibitojapan.com/）のモジュール行列
const QR_MATRIX=[
"1111111011010010101111111",
"1000001010111010101000001",
"1011101001110100101011101",
"1011101010100111001011101",
"1011101000100011101011101",
"1000001000110100101000001",
"1111111010101010101111111",
"0000000010110001000000000",
"1011011100010011101001011",
"1001100010100100100100010",
"1010001110011100111100000",
"1010100110001101000101100",
"1001101000011100011110111",
"0010010011011111111110001",
"0100111011010010101010110",
"1000010100110001111110001",
"0010001000100100111111111",
"0000000011000101100010101",
"1111111011000100101010111",
"1000001011101001100010000",
"1011101000010010111111001",
"1011101011011100011011111",
"1011101011011100111010110",
"1000001000001110000010100",
"1111111011111110000111111"];
function qrSvgDataUri(){
const n=QR_MATRIX.length,cell=8,size=n*cell;
let rects="";
QR_MATRIX.forEach((row,y)=>{[...row].forEach((c,x)=>{if(c==="1")rects+=`<rect x="${x*cell}" y="${y*cell}" width="${cell}" height="${cell}"/>`})});
const svg=`<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 ${size} ${size}"><rect width="${size}" height="${size}" fill="#fff"/><g fill="#14102a">${rects}</g></svg>`;
return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
function encodeData(data){
try{return btoa(unescape(encodeURIComponent(JSON.stringify(data)))).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,"")}catch(e){return ""}
}
function decodeData(str){
try{const b=str.replace(/-/g,"+").replace(/_/g,"/");return JSON.parse(decodeURIComponent(escape(atob(b))))}catch(e){return null}
}
function resultUrl(data){
const d=encodeData(data);
return "https://shibitojapan.com/result-meiban.html"+(d?"?d="+d:"");
}
function drawQR(ctx,cx,cy,size,url){
let matrix=null;
try{
if(url&&typeof qrcode!=="undefined"){
const qr=qrcode(0,"M");qr.addData(url);qr.make();
const n=qr.getModuleCount();matrix=[];
for(let y=0;y<n;y++){let row="";for(let x=0;x<n;x++)row+=qr.isDark(y,x)?"1":"0";matrix.push(row)}
}
}catch(e){matrix=null}
const rows=matrix||QR_MATRIX;
const n=rows.length,cell=size/n,x0=cx-size/2,y0=cy-size/2;
ctx.fillStyle="#fff";ctx.fillRect(x0-cell*1.4,y0-cell*1.4,size+cell*2.8,size+cell*2.8);
ctx.fillStyle="#14102a";
rows.forEach((row,y)=>{[...row].forEach((c,x)=>{if(c==="1")ctx.fillRect(x0+x*cell,y0+y*cell,cell,cell)})});
}
function octagonPath(ctx,cx,cy,r,rot){
ctx.beginPath();
for(let i=0;i<8;i++){const a=rot+i*Math.PI/4;const x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);i?ctx.lineTo(x,y):ctx.moveTo(x,y)}
ctx.closePath();
}
function drawMirror(chart,data,canvasEl,bottomLabel,variant,topLabel){
// variant="crimson" は有料側の深紅×金・宮廷風（背景画＋金文字）。
// 既定は無料の紫紺。上下の文言は有料側が呼び出し側から渡す。
const crimson=variant==="crimson";
// 格局の帯: 盤の下に格局名を四角タグで並べる（見本・無料・有料・コラム解説で共通の形）。
// 多い場合は行を増やして図の縦を延ばす（切り捨て・重なりなし）。なしの場合も「なし」と出す。
const kakuNames=(typeof detectKakkyoku==="function")?detectKakkyoku(chart).map(k=>k.name):[];
const kakuItems=[{t:"格局",label:true},...(kakuNames.length?kakuNames.map(t=>({t,bad:typeof KAKU_BAD!=="undefined"&&KAKU_BAD.has(t)})):[{t:"なし"}])];
kakuItems.forEach(q=>q.w=q.t.length*31+44);
const kakuRows=[];let kakuRow=[],kakuRowW=0;
kakuItems.forEach(q=>{const add=(kakuRow.length?14:0)+q.w;if(kakuRow.length&&kakuRowW+add>1120){kakuRows.push(kakuRow);kakuRow=[];kakuRowW=0;kakuRow.push(q);kakuRowW=q.w}else{kakuRow.push(q);kakuRowW+=add}});
if(kakuRow.length)kakuRows.push(kakuRow);
const kakuBandH=kakuRows.length*64+30;
let cv=canvasEl||$("mirror-canvas");
if(!cv)cv=document.createElement("canvas");
cv.width=1800;cv.height=((crimson?1620:1500)+kakuBandH)*1.5; // meiban-marks＋格局の帯の分だけ縦を延ばす
const ctx=cv.getContext("2d");
// 幾何定数（論理座標1200x1500）。八角形は頂点半径646・回転22.5度で
// 横幅=2*646*cos(22.5度)=1194となり、左右余白は各3px（ほぼゼロ）。
const W=1200,baseH=crimson?1620:1500,H=baseH+kakuBandH,cx=600;
const R_OCT=646,OCT_HALF=R_OCT*Math.cos(Math.PI/8); // 597
const TITLE_AREA=198,cy=TITLE_AREA+OCT_HALF;         // 八角形上端=198、下端=1392
const R_OUT=566,R_IN=240;                            // 12宮リング外径・中央エリア半径
ctx.setTransform(1.5,0,0,1.5,0,0); // 1800x2250で書き出し
// 有料の背景は生成画像（龍鳳・紐飾りの額縁画。先読み済みの
// ものだけ使う。未読込時は深紅グラデーションで描く）。
// 以前の大きな丸い星雲は枠からはみ出して見えたため、有料では
// 丸い背景を一切使わず、画像は枠いっぱいに収める。
const bgImg=crimson&&typeof window!=="undefined"?window.__MIRROR_BG_IMG__:null;
const hasBgImg=!!(bgImg&&bgImg.complete&&bgImg.naturalWidth>0);
if(hasBgImg){
ctx.fillStyle="#18040c";ctx.fillRect(0,0,W,H);ctx.drawImage(bgImg,0,0,W,1500);
}else{
const bg=ctx.createRadialGradient(cx,cy,80,cx,cy,820);
bg.addColorStop(0,crimson?"#571126":"#33205f");bg.addColorStop(.55,crimson?"#340a18":"#1b1238");bg.addColorStop(1,crimson?"#18040c":"#0d0a1a");
ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
}
if(!hasBgImg){
// 神秘的な星空：星雲の淡い光（無料のみ）＋金色の星屑
if(!crimson)[["rgba(90,60,160,.20)",220,320,440],["rgba(30,80,140,.18)",980,560,480],["rgba(180,120,40,.10)",700,1240,540],["rgba(120,40,90,.12)",260,1160,400]].forEach(n=>{const g=ctx.createRadialGradient(n[1],n[2],0,n[1],n[2],n[3]);g.addColorStop(0,n[0]);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H)});
for(let i=0;i<460;i++){const x=(hashCode("star"+i)%W),y=(hashCode("stary"+i)%H),r=0.6+(hashCode("starr"+i)%10)/6,a=0.25+(hashCode("stara"+i)%70)/100;ctx.fillStyle=i%5?"rgba(255,240,200,"+a+")":"rgba(212,175,55,"+a+")";ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
}
// 上下テキストは余白スペースの縦軸センターに配置（textBaseline=middleで中心合わせ）
ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#f1d98a";
if(crimson){ctx.shadowColor="rgba(0,0,0,.7)";ctx.shadowBlur=10;ctx.shadowOffsetY=2}
ctx.font="36px 'Hiragino Mincho ProN','Yu Mincho',serif";
ctx.fillText("中 国 式 超 本 格 占 い",cx,TITLE_AREA/2-45);
ctx.font="bold 78px 'Hiragino Mincho ProN','Yu Mincho',serif";ctx.fillStyle="#ffffff";
ctx.fillText("紫微斗JAPAN",cx,TITLE_AREA/2+27);
ctx.font="30px 'Hiragino Mincho ProN','Yu Mincho',serif";ctx.fillStyle="#f1d98a";
ctx.fillText("shibitojapan.com",cx,crimson?1594:(cy+OCT_HALF+baseH)/2+24);
if(!crimson){const meiShenLeg=chart.palaces.some(q=>q.name==="命宮"&&q.isShen);ctx.font="bold 27px 'Hiragino Mincho ProN','Yu Mincho',serif";if(meiShenLeg){ctx.fillStyle="#ffe9a8";ctx.fillText("太い金枠=命宮",cx-150,cy+OCT_HALF+40);ctx.fillStyle="#c084fc";ctx.fillText("紫のマス=身宮",cx+150,cy+OCT_HALF+40);}else{ctx.fillStyle="#ff8fa3";ctx.fillText("太い赤枠=命宮",cx,cy+OCT_HALF+40);}}
if(crimson){ctx.font="bold 34px 'Hiragino Mincho ProN','Yu Mincho',serif";ctx.fillStyle="#86efac";ctx.fillText("緑の線は命宮の三方四正（対宮・遷移宮／三方・財帛宮・官禄宮）★の大きさは星の輝き",cx,1524,1120);ctx.font="bold 27px 'Hiragino Mincho ProN','Yu Mincho',serif";const legendParts=[["太い金枠=命宮","#ffe9a8"],["　","#f1d98a"],["化禄=緑","#4ade80"],["　","#f1d98a"],["化権=赤","#f87171"],["　","#f1d98a"],["化科=青","#60a5fa"],["　","#f1d98a"],["化忌=紫","#c084fc"],["　","#f1d98a"],["紫のマス=身宮","#c084fc"],["　","#f1d98a"],["金のマス=今の大限","#ffd76a"]];const legendW=legendParts.reduce((a,q)=>a+ctx.measureText(q[0]).width,0),legendScale=Math.min(1,1120/legendW);let legendX=cx-legendW*legendScale/2;ctx.textAlign="left";legendParts.forEach(q=>{ctx.fillStyle=q[1];ctx.fillText(q[0],legendX,1562,ctx.measureText(q[0]).width*legendScale);legendX+=ctx.measureText(q[0]).width*legendScale});ctx.textAlign="center";}
ctx.shadowBlur=0;ctx.shadowOffsetY=0;
ctx.textBaseline="alphabetic";
// 八角鏡フレーム（額縁）
octagonPath(ctx,cx,cy,R_OCT,Math.PI/8);
const og=ctx.createRadialGradient(cx,cy,120,cx,cy,640);
og.addColorStop(0,crimson?"#67182f":"#3a2568");og.addColorStop(.7,crimson?"#42101f":"#1e1444");og.addColorStop(1,crimson?"#260711":"#120d24");
ctx.fillStyle=og;ctx.fill();
ctx.lineWidth=crimson?12:9;ctx.strokeStyle="#d4af37";ctx.stroke();
octagonPath(ctx,cx,cy,620,Math.PI/8);ctx.lineWidth=1.6;ctx.strokeStyle="rgba(241,217,138,.7)";ctx.stroke();
// フレーム帯の各辺中央の菱飾り（八卦グリフは文字サイズで崩れるため使わない）
ctx.fillStyle="rgba(241,217,138,.9)";
for(let i=0;i<8;i++){
const a=i*Math.PI/4,x=cx+585*Math.cos(a),y=cy+585*Math.sin(a);
ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillRect(-7,-7,14,14);ctx.restore();
}
if(crimson){
// 八角形に合わせた鏡の装飾：二重の金線と、頂点の宝石飾り
// （頂点そのものは画面端に近いため、少し内側へ寄せて収める）
octagonPath(ctx,cx,cy,592,Math.PI/8);ctx.lineWidth=2.4;ctx.strokeStyle="rgba(212,175,55,.85)";ctx.stroke();
octagonPath(ctx,cx,cy,R_OCT-14,Math.PI/8);ctx.lineWidth=1.4;ctx.strokeStyle="rgba(241,217,138,.55)";ctx.stroke();
for(let i=0;i<8;i++){
const a=Math.PI/8+i*Math.PI/4,x=cx+632*Math.cos(a),y=cy+632*Math.sin(a);
ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
ctx.fillStyle="#d4af37";ctx.fillRect(-10,-10,20,20);
ctx.fillStyle="#8e1632";ctx.fillRect(-6,-6,12,12);
ctx.fillStyle="rgba(255,246,201,.95)";ctx.fillRect(-2.5,-2.5,5,5);
ctx.restore();
}
}
ctx.textBaseline="alphabetic";
// 12宮リング（真円・1宮30度）。扇形・境界・赤枠は同一パス。
// テキストは各行の配置半径における弧幅（2*r*sin15度）以内に収まるよう
// maxWidthで自動圧縮し、隣の宮の文字と絶対に接触しない。
const order=[5,6,7,8,9,10,11,0,1,2,3,4];
// 有料のみ: 身宮=紫のマス、今の大限=金のマス（文字印は被るため廃止）。
// 命宮=身宮はマス全体を紫＋太い金枠（半分色にしない）。今の大限も重なる三重の場合のみ紫・金に分割する。
const ageNowCell=crimson?((data&&typeof data.currentAge==="number")?data.currentAge:((data&&data.date)?fullAge(data.date):null)):null;
const nowPalCell=ageNowCell==null?null:chart.palaces.find(q=>ageNowCell>=q.ageStart&&ageNowCell<=q.ageEnd);
order.forEach((branch,idx)=>{
const p=chart.palaces.find(q=>q.branch===branch);
const a0=-Math.PI/2+(idx-0.5)*Math.PI/6,a1=-Math.PI/2+(idx+0.5)*Math.PI/6,mid=(a0+a1)/2;
const cellColors=[];
const meiShen=p.name==="命宮"&&p.isShen;
if(meiShen&&p!==nowPalCell)cellColors.push("rgba(124,58,237,.68)"); // 命宮=身宮はマス全体を紫（半分色にしない）
else{
if(p.name==="命宮"&&!meiShen)cellColors.push(crimson?"rgba(196,30,58,.78)":"rgba(142,22,50,.72)");
if((crimson||meiShen)&&p.isShen)cellColors.push("rgba(124,58,237,.68)");
if(crimson&&p===nowPalCell)cellColors.push("rgba(212,175,55,.48)");
}
if(!cellColors.length)cellColors.push(idx%2?(crimson?"rgba(255,214,150,.055)":"rgba(255,255,255,.045)"):(crimson?"rgba(0,0,0,.18)":"rgba(0,0,0,.16)"));
cellColors.forEach((col,k)=>{
const b0=a0+(a1-a0)*k/cellColors.length,b1=a0+(a1-a0)*(k+1)/cellColors.length;
ctx.beginPath();
ctx.arc(cx,cy,R_OUT,b0,b1);ctx.arc(cx,cy,R_IN,b1,b0,true);ctx.closePath();
ctx.fillStyle=col;ctx.fill();
});
ctx.beginPath();ctx.arc(cx,cy,R_OUT,a0,a1);ctx.arc(cx,cy,R_IN,a1,a0,true);ctx.closePath();
ctx.lineWidth=1.6;ctx.strokeStyle="rgba(212,175,55,.65)";ctx.stroke();
if(p.name==="命宮"||p.isShen||(crimson&&p===nowPalCell)){ctx.beginPath();ctx.arc(cx,cy,R_OUT,a0,a1);ctx.arc(cx,cy,R_IN,a1,a0,true);ctx.closePath();ctx.lineWidth=p.name==="命宮"?12:5;ctx.strokeStyle=p.name==="命宮"?((crimson||p.isShen)?"rgba(255,215,106,.95)":"rgba(220,40,70,.95)"):(crimson&&p===nowPalCell&&!p.isShen?"rgba(255,215,106,.95)":(crimson?"rgba(167,139,250,.95)":"rgba(255,120,90,.9)"));ctx.stroke();}
});
// 有料のみ: 命宮の三方四正の緑線は宮の文字の下のレイヤーに濃く描く（対宮+6／三方+4・+8）。
// 中央円より前に描くため対宮線は中央で隠れ、QRに重ならない。無料には入れない。
const sanpouPt=i=>{const a=-Math.PI/2+((i%12+12)%12)*Math.PI/6;return[cx+540*Math.cos(a),cy+540*Math.sin(a)]};
const sanpouMi=crimson?order.findIndex(b=>chart.palaces.find(q=>q.branch===b).name==="命宮"):-1;
if(crimson){
const seg=(i,j)=>{const[x0,y0]=sanpouPt(i),[x1,y1]=sanpouPt(j);ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()};
ctx.lineCap="round";
[[13,"rgba(20,83,45,.60)"],[7,"rgba(74,222,128,.88)"]].forEach(([w,c])=>{ctx.lineWidth=w;ctx.strokeStyle=c;seg(sanpouMi,sanpouMi+6);seg(sanpouMi,sanpouMi+4);seg(sanpouMi,sanpouMi+8);seg(sanpouMi+4,sanpouMi+8)});
}
order.forEach((branch,idx)=>{
const p=chart.palaces.find(q=>q.branch===branch);
const a0=-Math.PI/2+(idx-0.5)*Math.PI/6,a1=-Math.PI/2+(idx+0.5)*Math.PI/6,mid=(a0+a1)/2;
const flipped=Math.sin(mid)>0.35;
const RC=398; // テキスト塊の中心半径（外周から内側へ下げた位置）
ctx.save();
ctx.translate(cx+RC*Math.cos(mid),cy+RC*Math.sin(mid));
let rot=mid+Math.PI/2;
if(flipped)rot+=Math.PI;
ctx.rotate(rot);ctx.textAlign="center";
// 行の実半径：反転側（下半分）はローカル上方向が中心向きになる
const line=(text,dy)=>{const r=flipped?RC+dy:RC-dy,mw=2*r*Math.sin(Math.PI/12)-18;if(crimson){ctx.lineWidth=11;ctx.lineJoin="round";ctx.strokeStyle="rgba(24,4,12,.94)";ctx.strokeText(text,0,dy,mw)}ctx.fillText(text,0,dy,mw)}; // 線は文字レイヤーの下: 文字に濃い縁取りを敷き、緑線が文字に被らない
ctx.fillStyle="#f1d98a";ctx.font="bold 37px 'Hiragino Mincho ProN','Yu Mincho',serif";
line(p.name+((p.isShen&&!crimson&&p.name!=="命宮")?"(身)":""),-86); // 紫のマスで示す場合は(身)は書かない
ctx.fillStyle="#e3d5ae";ctx.font="bold 27px 'Hiragino Mincho ProN','Yu Mincho',serif";
line(STEMS[p.stem]+BRANCHES[p.branch]+"　"+p.ageStart+"〜"+p.ageEnd+"歳",-42);
ctx.fillStyle="#ffffff";ctx.font="bold 40px 'Hiragino Mincho ProN','Yu Mincho',serif";
const mains=p.main.length?p.main:["（空宮）"];
mains.slice(0,3).forEach((st,i)=>line(st,6+i*44));
const aux=p.stars.filter(st=>st.kind==="aux").map(st=>st.name).join(" ");
const auxDy=6+Math.min(mains.length,3)*44;
if(aux){ctx.fillStyle="#f5ecd2";ctx.font="bold 28px 'Hiragino Mincho ProN','Yu Mincho',serif";line(aux.slice(0,9),auxDy)}
if(crimson){const SIHUA_COLOR={"化禄":"#4ade80","化権":"#f87171","化科":"#60a5fa","化忌":"#c084fc"};const sh=p.stars.filter(st=>st.sihua);if(sh.length){const dy=aux?auxDy+38:auxDy;ctx.font="bold 27px 'Hiragino Mincho ProN','Yu Mincho',serif";const parts=sh.map(st=>({t:st.name+st.sihua,c:SIHUA_COLOR[st.sihua]||"#fff"}));const total=parts.reduce((a,q)=>a+ctx.measureText(q.t).width+14,0)-14;const r=flipped?RC+dy:RC-dy,mw=2*r*Math.sin(Math.PI/12)-18,scale=Math.min(1,mw/total);let x=-total*scale/2;ctx.textAlign="left";parts.forEach(q=>{ctx.lineWidth=9;ctx.lineJoin="round";ctx.strokeStyle="rgba(24,4,12,.94)";ctx.strokeText(q.t,x,dy,ctx.measureText(q.t).width*scale);ctx.fillStyle=q.c;ctx.fillText(q.t,x,dy,ctx.measureText(q.t).width*scale);x+=(ctx.measureText(q.t).width+14)*scale});ctx.textAlign="center"}}
ctx.restore();
});
// 有料のみ: 起点の命宮は大きい黄色★、対宮・三方の★は主星の輝度（廟〜陥）で大きさを変える。
// 空宮は小さい★。複数主星は最も強い輝度で代表する。
if(crimson){
const BR_LEVEL={"廟":7,"旺":6,"得":5,"利":4,"平":3,"不":2,"陥":1,"陷":1};
const star=(i,r)=>{const[x,y]=sanpouPt(i);ctx.beginPath();for(let k=0;k<10;k++){const rr=k%2?r*0.42:r,a=-Math.PI/2+k*Math.PI/5,px=x+rr*Math.cos(a),py=y+rr*Math.sin(a);k?ctx.lineTo(px,py):ctx.moveTo(px,py)}ctx.closePath();ctx.fillStyle="#ffd700";ctx.fill();ctx.lineWidth=2.5;ctx.strokeStyle="#7a5200";ctx.stroke()};
[sanpouMi+4,sanpouMi+6,sanpouMi+8].forEach(i=>{
const pal=chart.palaces.find(q=>q.branch===order[((i%12)+12)%12]);
const lv=Math.max(0,...pal.stars.filter(st=>st.kind==="main").map(st=>BR_LEVEL[st.brightness]||0));
star(i,lv?10+lv*2.6:12);
});
star(sanpouMi,36);
}
// 中央エリア：無料は淡いクリーム地、有料は深紅の暗い地に
// 金の二重円と四方の菱飾りで高級感を出す。
const cg=ctx.createRadialGradient(cx,cy,40,cx,cy,R_IN);
if(crimson){cg.addColorStop(0,"#571126");cg.addColorStop(.75,"#340a18");cg.addColorStop(1,"#20050f");}
else{cg.addColorStop(0,"#fbf3df");cg.addColorStop(.82,"#f6ead0");cg.addColorStop(1,"#ecd9ae");}
ctx.beginPath();ctx.arc(cx,cy,R_IN,0,Math.PI*2);
ctx.fillStyle=cg;ctx.fill();
ctx.lineWidth=crimson?3.5:1.5;ctx.strokeStyle=crimson?"#d4af37":"rgba(190,150,60,.85)";ctx.stroke();
ctx.beginPath();ctx.arc(cx,cy,R_IN-13,0,Math.PI*2);
ctx.lineWidth=crimson?1.6:1;ctx.strokeStyle=crimson?"rgba(241,217,138,.75)":"rgba(190,150,60,.30)";ctx.stroke();
if(crimson){
for(let i=0;i<4;i++){
const a=i*Math.PI/2,x=cx+R_IN*Math.cos(a),y=cy+R_IN*Math.sin(a);
ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);
ctx.fillStyle="#d4af37";ctx.fillRect(-8,-8,16,16);
ctx.fillStyle="#8e1632";ctx.fillRect(-4.5,-4.5,9,9);
ctx.restore();
}
}
// QRを挟む形で上下に文言を置く。無料は上「この占いの命盤」を
// 白文字＋黒の太い袋文字、下「▲結果はコチラ」は「▲結果は」を
// 黄色、「コチラ」を赤系にして目立たせ、どちらも黒の袋文字。
// 有料は呼び出し側が渡す文言を金グラデーション＋
// 濃い袋文字で高級感を出す。QRは中央に268（白地込み最大約
// 294）、上下の文字は中心から±176、幅上限272で円内に収める。
ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
const bagLabel=(text,y,size,fill,strokeW,maxW)=>{
ctx.font="bold "+size+"px 'Hiragino Mincho ProN','Yu Mincho',serif";
ctx.lineWidth=strokeW;ctx.strokeStyle=crimson?"#1a030a":"#000000";
ctx.strokeText(text,cx,y,maxW);
ctx.fillStyle=fill;ctx.fillText(text,cx,y,maxW);
};
const goldGrad=y=>{const g=ctx.createLinearGradient(0,y-20,0,y+20);g.addColorStop(0,"#fff6c9");g.addColorStop(.45,"#ffd76a");g.addColorStop(.72,"#d4af37");g.addColorStop(1,"#b8860b");return g};
if(crimson){ctx.shadowColor="rgba(212,175,55,.45)";ctx.shadowBlur=12;}
bagLabel(topLabel||"この占いの命盤",cy-176,crimson?38:34,crimson?goldGrad(cy-176):"#ffffff",crimson?6:10,272);
const bottomLabelText=bottomLabel||"▲結果はコチラ";
if(!crimson&&bottomLabelText.endsWith("コチラ")){
// 「コチラ」だけ赤系にして視線を集める。袋文字の縁が文字同士で
// 潰れないよう、縁取りを先に全部描いてから中身を重ねる。
const head=bottomLabelText.slice(0,-3),tail="コチラ",size=34;
ctx.font="bold "+size+"px 'Hiragino Mincho ProN','Yu Mincho',serif";
const headW=ctx.measureText(head).width,tailW=ctx.measureText(tail).width;
const scale=Math.min(1,272/(headW+tailW));
const x0=cx-(headW+tailW)*scale/2;
ctx.textAlign="left";ctx.lineWidth=10;ctx.strokeStyle="#000000";
ctx.strokeText(head,x0,cy+176,headW*scale);
ctx.strokeText(tail,x0+headW*scale,cy+176,tailW*scale);
ctx.fillStyle="#ffdf00";ctx.fillText(head,x0,cy+176,headW*scale);
ctx.fillStyle="#ff2020";ctx.fillText(tail,x0+headW*scale,cy+176,tailW*scale);
ctx.textAlign="center";
}else{
bagLabel(bottomLabelText,cy+176,crimson?30:(bottomLabelText.length>8?28:34),crimson?goldGrad(cy+176):"#ffdf00",crimson?6:10,272);
}
ctx.shadowBlur=0;
ctx.textBaseline="alphabetic";
// 格局の帯を盤・凡例・.com の下に描く（縦を延ばした分だけに収める）
ctx.textAlign="center";ctx.textBaseline="middle";
ctx.font="bold 30px 'Hiragino Mincho ProN','Yu Mincho',serif";
kakuRows.forEach((row,ri)=>{
const rowW=row.reduce((a,q)=>a+q.w,0)+(row.length-1)*14;
let x=cx-rowW/2;const y=baseH+18+ri*64;
row.forEach(q=>{
ctx.beginPath();
ctx.rect(x,y,q.w,52); // 四角タグ（角丸なし）
ctx.fillStyle=q.label?"#d4af37":(q.bad?"rgba(56,189,248,.38)":"rgba(196,30,58,.58)");ctx.fill();
ctx.lineWidth=2.5;ctx.strokeStyle=q.label?"#d4af37":(q.bad?"#7dd3fc":"#f87171");ctx.stroke();
ctx.fillStyle=q.label?"#2a0a18":(q.bad?"#e0f2fe":"#ffe4e6");ctx.fillText(q.t,x+q.w/2,y+27);
x+=q.w+14;
});
});
drawQR(ctx,cx,cy,268,SHARED_VIEW?(SHARED_URL||SITE_URL):((data&&data.date)?resultUrl(data):null));
return cv.toDataURL("image/png");
}

// ===== 画像ファイルの保存（シェアカード・八角鏡・PDF画像予備 共通） =====
// iPhoneのアプリ内ブラウザでは <a download href="data:..."> が黙って
// 失敗するため、保存は共有シート（写真に保存／ファイルに保存）を優先し、
// 使えない環境だけ blob URL のダウンロードへ落とす。共有シートは
// 押した瞬間（ユーザー操作の有効期限内）に開く必要があるため、
// File は事前に作っておき、クリック処理では await を挟まずに渡す。
function dataUrlToBlob(dataUrl){
  const [head,b64]=String(dataUrl).split(",");
  const mime=(head.match(/data:([^;]+)/)||[])[1]||"application/octet-stream";
  const bin=atob(b64||"");
  const bytes=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
  return new Blob([bytes],{type:mime});
}
function saveFileWithShare(file,btn,doneText){
  if(navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){
    navigator.share({files:[file]}) // titleを付けるとiPhoneで別途テキストファイルが保存されるため付けない
      .then(()=>{if(btn&&doneText)btn.textContent=doneText;})
      .catch(err=>{if((!err||err.name!=="AbortError")&&btn)btn.textContent="画像の長押しで保存できます";});
    return;
  }
  const url=URL.createObjectURL(file);
  const a=document.createElement("a");a.href=url;a.download=file.name;
  document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),120000);
  if(btn&&doneText)btn.textContent=doneText;
}
// 吉色の色見本: 白系（真珠ホワイト等）が淡い紙地に溶けて「色が
// 反映されていない」ように見えないよう、明暗の陰影を付け、
// 小さい色玉●には色より濃い縁を付ける。陰影はJSで計算した
// rgb指定にする（color-mixはPDF画像化で解釈できない環境がある）。
function shadeHex(hex,amt){
  const m=String(hex).match(/^#([0-9a-f]{6})$/i);if(!m)return hex;
  const n=parseInt(m[1],16);
  const mix=v=>Math.max(0,Math.min(255,Math.round(amt>=0?v+(255-v)*amt:v*(1+amt))));
  return `rgb(${mix(n>>16&255)},${mix(n>>8&255)},${mix(n&255)})`;
}
function swatchStyle(css){
  return `background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.45),rgba(255,255,255,0) 46%),linear-gradient(145deg,${shadeHex(css,.15)},${css} 52%,${shadeHex(css,-.45)})`;
}
function dotStyle(css){
  return `background:${css};border-color:${shadeHex(css,-.5)}`;
}

// ===== シェア用カード（無料結果の要約画像 1080x1350） =====
// 命盤鑑定・相性鑑定・本日の運勢・風水/開運の4ページ共通。
// カードに入れるのは無料結果の要約だけ（星・スコア・ラッキーカラー）。
// 生年月日・出生時間・出身地・血液型・名前はカード画像に入れない。
// QRはこの鑑定結果ページ（?s=）へ進み、開いた先でも生年月日は
// 表示しない。結果の保存（Worker→D1）はカード作成・Xシェア・
// コピーのボタンを押した時だけ行う。
// 有料本文・鑑定結果・購入後案内も入れない。
// 描画は canvas の固定px指定のみで、文字拡大ボタンにもPDF専用CSSにも
// 干渉しない。背景は占いごとに、各占いのバナー画像（無料4種）を
// そのまま使う。バナーとカードで意匠が揃い、どの占いの結果か
// 一目で分かる。横長画像は意匠のある右側を中心に縦長へ切り取る。
const SHARE_BG={
meiban:{src:"banner-meiban.webp",focal:.72,glow:"rgba(109,79,194,.40)"},
aisho:{src:"banner-aisho.webp",focal:.68,glow:"rgba(192,39,71,.42)"},
daily:{src:"banner-daily.webp",focal:.66,glow:"rgba(217,144,60,.40)"},
fengshui:{src:"banner-fengshui.webp",focal:.72,glow:"rgba(46,139,120,.40)"}
};
// プレビューではページ遷移のたびに app.js が再実行され、クリック処理は
// delegateOnce で初回だけ登録される。そのためカード一覧は window 側に
// 保持し、古い実行時の空配列を掴んで無反応になる事故を防ぐ。
const __shareCards=(typeof window!=="undefined")?(window.__SHIBITO_SHARE_CARDS__=window.__SHIBITO_SHARE_CARDS__||[]):[];
const __shareImgs={};
function preloadShareImages(kind){
  const bg=SHARE_BG[kind]||SHARE_BG.meiban;
  if(!__shareImgs[bg.src]){
    __shareImgs[bg.src]=new Promise(res=>{
      try{
        const img=new Image();
        img.onload=()=>res(img);
        img.onerror=()=>res(null);
        img.src=bg.src;
      }catch(e){res(null);}
    });
  }
  return __shareImgs[bg.src];
}
function registerShareCard(card){
  if(!card)return -1;
  if(SHARED_VIEW&&SHARED_URL)card.shareUrl=SHARED_URL; // 閲覧側では再保存しない
  const i=__shareCards.push(card)-1;
  preloadShareImages(card.kind);
  return i;
}
function shareCardButton(card,i){
  if(!card)return "";
  return `<button type="button" class="btn sub save-share-card" data-share-card="${i}">シェア用カードを保存</button>`;
}
// 結果ページURLを発行する（初回だけWorkerへ保存し、以後は使い回す）。
// 保存に失敗した場合はトップの該当アンカーへ落とし、カード自体は作れるようにする。
function ensureFreeShare(card){
  if(!card)return Promise.resolve(SITE_URL);
  if(card.shareUrl)return Promise.resolve(card.shareUrl);
  if(card.sharePromise)return card.sharePromise;
  const fallback=card.fallbackUrl||SITE_URL;
  if(!card.payload){card.shareUrl=fallback;return Promise.resolve(fallback);}
  card.sharePromise=fetch(FREE_SHARE_API,{method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({kind:card.kind,data:card.payload,asOf:todayKey()})})
    .then(r=>{if(!r.ok)throw new Error("share save "+r.status);return r.json();})
    .then(j=>{
      if(!j||!j.url)throw new Error("share save empty");
      card.shareUrl=j.url;card.url=j.url;
      if(card.shareTextBase)card.shareText=card.shareTextBase+" "+j.url;
      return j.url;
    })
    .catch(()=>{card.shareFailed=true;card.shareUrl=fallback;card.url=fallback;return fallback;});
  return card.sharePromise;
}
function drawShareCard(card,bgImg){
  const W=1080,H=1350,cx=W/2;
  const cv=document.createElement("canvas");cv.width=W;cv.height=H;
  const ctx=cv.getContext("2d");
  const SERIF="'Hiragino Mincho ProN','Yu Mincho','Noto Serif JP',serif";
  // 背景: 黒・紫紺の放射グラデーション（画像が読めない時の土台）
  const bg=ctx.createRadialGradient(cx,560,80,cx,560,900);
  bg.addColorStop(0,"#33205f");bg.addColorStop(.55,"#1b1238");bg.addColorStop(1,"#0d0a1a");
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  const theme=SHARE_BG[card.kind]||SHARE_BG.meiban;
  // 占いごとの背景画像: 横長バナーを、意匠のある位置（focal）を
  // 中心に縦長カード全面へ切り取って敷く（cover）。
  if(bgImg&&bgImg.naturalWidth){
    const iw=bgImg.naturalWidth,ih=bgImg.naturalHeight;
    const cw=Math.min(iw,ih*W/H);
    const sx=Math.max(0,Math.min(iw-cw,theme.focal*iw-cw/2));
    ctx.save();ctx.globalAlpha=.95;
    ctx.drawImage(bgImg,sx,0,cw,ih,0,0,W,H);
    ctx.restore();
  }
  const glow=ctx.createRadialGradient(cx,-60,0,cx,-60,640);
  glow.addColorStop(0,theme.glow);glow.addColorStop(1,"rgba(13,10,26,0)");
  ctx.fillStyle=glow;ctx.fillRect(0,0,W,H);
  for(let i=0;i<320;i++){
    const x=hashCode("sc-star"+i)%W,y=hashCode("sc-stary"+i)%H;
    const r=.7+(hashCode("sc-starr"+i)%10)/6,a=(.22+(hashCode("sc-stara"+i)%70)/100)*.55;
    ctx.fillStyle=i%5?"rgba(255,240,200,"+a+")":"rgba(212,175,55,"+a+")";
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill();
  }
  // 文字が読めるよう、上下と中央を沈める（意匠は周囲に残す）
  const shade=ctx.createLinearGradient(0,0,0,H);
  shade.addColorStop(0,"rgba(13,10,26,.66)");
  shade.addColorStop(.34,"rgba(13,10,26,.40)");
  shade.addColorStop(.62,"rgba(13,10,26,.52)");
  shade.addColorStop(1,"rgba(13,10,26,.80)");
  ctx.fillStyle=shade;ctx.fillRect(0,0,W,H);
  const veil=ctx.createRadialGradient(cx,640,120,cx,640,760);
  veil.addColorStop(0,"rgba(13,10,26,.42)");veil.addColorStop(1,"rgba(13,10,26,0)");
  ctx.fillStyle=veil;ctx.fillRect(0,0,W,H);
  // 金の二重枠
  ctx.strokeStyle="#d4af37";ctx.lineWidth=3;ctx.strokeRect(36,36,W-72,H-72);
  ctx.strokeStyle="rgba(241,217,138,.55)";ctx.lineWidth=1.2;ctx.strokeRect(52,52,W-104,H-104);
  ctx.textAlign="center";ctx.textBaseline="middle";
  const fit=(text,maxW,base,weight)=>{
    let s=base;
    ctx.font=(weight?weight+" ":"")+s+"px "+SERIF;
    while(s>28&&ctx.measureText(text).width>maxW){s-=4;ctx.font=(weight?weight+" ":"")+s+"px "+SERIF;}
    return s;
  };
  // サイト名
  ctx.fillStyle="#f1d98a";ctx.font="34px "+SERIF;
  ctx.fillText("中 国 式 超 本 格 占 い",cx,128);
  fit("紫微斗JAPAN",860,92,"bold");ctx.fillStyle="#ffffff";
  ctx.shadowColor="rgba(212,175,55,.55)";ctx.shadowBlur=26;
  ctx.fillText("紫微斗JAPAN",cx,212);
  ctx.shadowBlur=0;
  // 金の罫
  const rule=ctx.createLinearGradient(cx-260,0,cx+260,0);
  rule.addColorStop(0,"rgba(212,175,55,0)");rule.addColorStop(.5,"#d4af37");rule.addColorStop(1,"rgba(212,175,55,0)");
  ctx.fillStyle=rule;ctx.fillRect(cx-260,272,520,3);
  // 種別ラベル（朱のピル）
  fit(card.label,700,36,"bold");
  const lw=ctx.measureText(card.label).width+72;
  ctx.beginPath();
  if(ctx.roundRect)ctx.roundRect(cx-lw/2,306,lw,64,32);else ctx.rect(cx-lw/2,306,lw,64);
  ctx.fillStyle="rgba(142,22,50,.82)";ctx.fill();
  ctx.strokeStyle="rgba(241,217,138,.8)";ctx.lineWidth=1.6;ctx.stroke();
  ctx.fillStyle="#ffe9a8";ctx.fillText(card.label,cx,340);
  // 見せ場（命宮主星・二人の星・総合運など）
  fit(card.headline,900,104,"bold");ctx.fillStyle="#ffe9a8";
  ctx.shadowColor="rgba(0,0,0,.85)";ctx.shadowBlur=18;
  ctx.fillText(card.headline,cx,462);
  ctx.shadowBlur=0;
  let y=540;
  if(card.sub){
    fit(card.sub,900,44,"bold");ctx.fillStyle="#f7efdb";
    ctx.fillText(card.sub,cx,y);y+=76;
  }
  // スコア（ある結果だけ）
  if(typeof card.score==="number"){
    const sy=y+104;
    ctx.beginPath();ctx.arc(cx,sy,104,0,Math.PI*2);
    ctx.fillStyle="rgba(13,10,26,.72)";ctx.fill();
    ctx.lineWidth=5;ctx.strokeStyle="#d4af37";ctx.stroke();
    ctx.beginPath();ctx.arc(cx,sy,90,0,Math.PI*2);
    ctx.lineWidth=1.4;ctx.strokeStyle="rgba(241,217,138,.6)";ctx.stroke();
    ctx.fillStyle="#cbbf9f";fit(card.scoreLabel||"スコア",168,30);
    ctx.fillText(card.scoreLabel||"スコア",cx,sy-46);
    ctx.fillStyle="#ffffff";ctx.font="bold 92px "+SERIF;
    ctx.fillText(String(card.score),cx-16,sy+20);
    ctx.fillStyle="#f1d98a";ctx.font="34px "+SERIF;
    ctx.fillText("点",cx+72,sy+42);
    y=sy+150;
  }
  // 補足行（最大2行）
  (card.lines||[]).slice(0,2).forEach(line=>{
    fit(line,900,40);ctx.fillStyle="#e7dcbd";
    ctx.fillText(line,cx,y);y+=58;
  });
  // ラッキーカラー: 色玉の直径を、ラベル＋色名の2行ブロックの高さと
  // ぴったり同じにし、玉の上端＝ラベルの上端、玉の下端＝色名の下端に
  // 揃える。横位置も「玉＋文字」全体の幅で中央に置く。
  if(card.lucky){
    const ly=Math.max(y+24,typeof card.score==="number"?920:880);
    const label=card.luckyLabel||"今日のサブカラー";
    ctx.font="30px "+SERIF;
    const labelW=ctx.measureText(label).width;
    const colorSize=fit(card.lucky.color,560,52,"bold");
    const colorW=ctx.measureText(card.lucky.color).width;
    const blockH=30+16+colorSize; // ラベル高さ＋行間＋色名高さ
    const r=blockH/2,gap=22;
    const totalW=blockH+gap+Math.max(labelW,colorW);
    const left=cx-totalW/2,top=ly-blockH/2;
    ctx.beginPath();ctx.arc(left+r,ly,r,0,Math.PI*2);
    ctx.fillStyle=card.lucky.css;ctx.fill();
    ctx.lineWidth=3;ctx.strokeStyle="#d4af37";ctx.stroke();
    ctx.textAlign="left";
    ctx.fillStyle="#cbbf9f";ctx.font="30px "+SERIF;
    ctx.fillText(label,left+blockH+gap,top+15);
    fit(card.lucky.color,560,52,"bold");ctx.fillStyle="#ffe9a8";
    ctx.fillText(card.lucky.color,left+blockH+gap,top+30+16+colorSize/2);
    ctx.textAlign="center";
  }
  // QRは鑑定結果ページへ（生年月日は表示されない）
  drawQR(ctx,cx,1152,180,card.shareUrl||card.url||SITE_URL);
  ctx.fillStyle="#f1d98a";ctx.font="30px "+SERIF;
  ctx.fillText(card.shareFailed?"無料で占う ― shibitojapan.com":"鑑定結果はこちら ― shibitojapan.com",cx,1282);
  return cv;
}
delegateOnce("save-share-card",document,"click",async e=>{
  const b=e.target.closest&&e.target.closest(".save-share-card");if(!b)return;
  const cards=(typeof window!=="undefined"&&window.__SHIBITO_SHARE_CARDS__)||__shareCards;
  const card=cards[Number(b.dataset.shareCard)];
  const original=b.textContent;
  if(!card){b.textContent="カードを読み直してください";setTimeout(()=>{b.textContent=original;},2400);return;}
  gaEvent("share_card_save",{from_page:gaFromPage(),result_kind:card.kind||""});
  b.textContent="シェア用カードを生成しております…";
  try{
    await ensureFreeShare(card);
    const bgImg=await preloadShareImages(card.kind);
    const cv=drawShareCard(card,bgImg);
    const dataUrl=cv.toDataURL("image/png");
    const name="shibitojapan-share-"+(card.kind||"result")+".png";
    document.querySelector(".share-card-overlay")?.remove();
    const ov=document.createElement("div");
    ov.className="share-card-overlay";
    ov.setAttribute("role","dialog");
    ov.setAttribute("aria-label","シェア用カードの保存");
    const xText=card.shareText||("中国式超本格占い 紫微斗JAPAN "+SITE_URL);
    let shareFile=null;
    try{shareFile=new File([dataUrlToBlob(dataUrl)],name,{type:"image/png"});}catch(e){}
    ov.innerHTML=`<div class="share-card-sheet">
<p class="share-card-title">シェア用カード</p>
<img class="share-card-img" src="${dataUrl}" alt="シェア用カード画像">
<p class="share-card-guide">下のボタンで保存できます（iPhoneは共有シートの「写真に保存」／「ファイルに保存」）。画像の長押しでも保存できます。カードのQRコードを読み取ると、この鑑定結果のページが開きます（生年月日は表示されません）。Xへポストする場合は、保存した画像を添付してください。</p>
<div class="share-card-actions">
<a class="btn btn-x share-card-x" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(xText)}">𝕏にポストする</a>
<button type="button" class="btn share-card-share">画像を保存・送る</button>
<button type="button" class="btn sub share-card-close">閉じる</button>
</div></div>`;
    document.body.appendChild(ov);
    const close=()=>ov.remove();
    ov.querySelector(".share-card-close").addEventListener("click",close);
    ov.addEventListener("click",ev=>{if(ev.target===ov)close();});
    // 共有シートは押した瞬間に開く（awaitを挟むとiPhoneで操作の
    // 有効期限が切れて開けなくなる）。Fileは表示時に作成済み。
    const doSave=ev=>{
      const btn=ev.currentTarget;
      if(shareFile)saveFileWithShare(shareFile,btn,"保存・共有しました");
      else btn.textContent="画像の長押しで保存できます";
    };
    ov.querySelector(".share-card-share").addEventListener("click",doSave);
    ov.scrollIntoView({behavior:"smooth",block:"center"});
    b.textContent="シェア用カードを表示しました";
  }catch(err){
    b.textContent="保存できませんでした。頁を読み直してお試しください";
  }
  setTimeout(()=>{b.textContent=original;},3000);
});

delegateOnce("save-mirror",document,"click",e=>{
  const a=e.target.closest&&e.target.closest(".save-mirror");if(!a)return;
  const href=a.getAttribute("href")||"";
  if(!href.startsWith("data:"))return;
  e.preventDefault();
  try{
    const file=new File([dataUrlToBlob(href)],a.getAttribute("download")||"shibitojapan-meiban-hakkaku-kagami.png",{type:"image/png"});
    saveFileWithShare(file,null,null);
  }catch(err){/* 失敗時は画像の長押し保存に委ねる */}
});
// 「他の無料占い」横長バナーリンク（全ページ共通・ここ1か所で管理）。
// 無料鑑定の結果末尾と、コラム等のフッター前で同じ部品を使う。
// コラム側はフッター前に <div class="wrap" data-other-fortunes></div>
// を1行置くだけで、mountOtherFortunes が中身を入れる。
function otherFortunesHtml(currentKind){
return `<nav class="other-fortunes" aria-label="他の無料占い">
<p class="other-fortunes-label">他の無料占い</p>
<div class="other-fortunes-grid">${[
["meiban","鏡","命盤鑑定","八角鏡に映る<br>あなたの宿命"],
["aisho","縁","相性鑑定","宿命が交差する<br>あの人との縁"],
["daily","日","本日の運勢","今日の総合運と<br>勝負の刻"],
["fengshui","風","風水・開運","住まいの気<br>今日の吉色"]
].map(([kind,glyph,title,desc])=>`<a class="other-fortune-card other-fortune-card--${kind}${currentKind===kind?" is-current":""}" href="index.html#${kind}"><span class="other-fortune-glyph" aria-hidden="true">${glyph}</span><span class="other-fortune-text"><strong>${title}${currentKind===kind?'<span class="other-fortune-now">いまの占い</span>':""}</strong><small>${desc}</small></span><span class="other-fortune-arrow" aria-hidden="true">›</span></a>`).join("")}</div>
</nav>`;
}
function mountOtherFortunes(){
document.querySelectorAll("[data-other-fortunes]").forEach(el=>{
if(!el.querySelector(".other-fortunes"))el.innerHTML=otherFortunesHtml(null);
});
}
// コラム記事の末尾に置く「感想をつぶやく」ボタン（コラム共通・ここ1か所で管理）。
// 記事ページ（.column-article のある column-<slug>.html）では本文の直後へ
// 自動で差し込むため、記事ファイル側に何も書かなくてよい。投稿文は
// 記事リンクと #紫微斗数 だけを入れておき、感想は読者の言葉に任せる。
function mountColumnTweet(){
const article=document.querySelector(".column-article");
if(!article||document.querySelector(".column-tweet"))return;
const file=window.__SHIBITO_PAGE__||location.pathname.split("/").pop()||"";
if(!/^column-.+\.html$/.test(file))return;
const text=`${SITE_URL}${file}\n#紫微斗数`;
const box=document.createElement("div");
box.className="column-tweet";
box.innerHTML=`<p class="column-tweet-lead">このコラム、あなたの星にはどう響きましたか</p>
<p class="column-tweet-note">感想や、ご自身の命盤で思い当たったことを、𝕏で呟いてみませんか。祭紅蝶も拝見いたします🦋</p>
<p class="center"><a class="btn column-tweet-btn" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}"><span class="column-tweet-x" aria-hidden="true">𝕏</span>感想をつぶやく</a></p>`;
article.after(box);
}
// コラム一覧のタグ絞り込み。タグのリンク（column.html?tag=…）で
// 開いたとき、そのタグの記事カードだけを表示する。タグ別ページは
// 作らず、一覧ページの canonical は column.html のままにして、
// 薄い重複ページを増やさない（タグ一覧の内部リンクで辿れる形）。
// プレビューでは __SHIBITO_TAG__ でタグを受け取る。

// コラム一覧「タグから探す」の開閉。最初は3段だけ見せ、
// ボタンで全タグを開閉する。タグ絞り込みで開いたときは
// 選択中のタグが見えるよう最初から開いておく。
function mountColumnTagIndexToggle(){
const nav=document.querySelector(".column-tag-index");
const list=nav&&nav.querySelector(".column-tags--index");
if(!nav||!list)return;
const tags=list.querySelectorAll(".column-tag");
if(tags.length<=12)return;
const btn=document.createElement("button");
btn.type="button";
btn.className="column-tag-toggle";
const setOpen=open=>{
  list.classList.toggle("is-collapsed",!open);
  btn.setAttribute("aria-expanded",open?"true":"false");
  btn.textContent=open?"タグを閉じる":`タグをすべて見る（全${tags.length}件）`;
};
const tagParam=(typeof window.__SHIBITO_TAG__==="string"&&window.__SHIBITO_TAG__)
  ||new URLSearchParams(location.search).get("tag")||"";
setOpen(Boolean(tagParam));
btn.addEventListener("click",()=>setOpen(list.classList.contains("is-collapsed")));
nav.appendChild(btn);
}
function mountColumnTagFilter(){
const cards=[...document.querySelectorAll(".column-card[data-tags]")];
if(!cards.length)return;
const tag=(typeof window.__SHIBITO_TAG__==="string"&&window.__SHIBITO_TAG__)
  ||new URLSearchParams(location.search).get("tag")||"";
if(!tag)return;
const matched=cards.filter(c=>(c.dataset.tags||"").split(" ").includes(tag));
const status=document.getElementById("column-filter-status");
document.querySelectorAll(".column-tag-index .column-tag").forEach(a=>{
  const on=a.getAttribute("aria-label")===`タグ「${tag}」の記事一覧を見る`;
  a.classList.toggle("is-active",on);
  if(on)a.setAttribute("aria-current","true");else a.removeAttribute("aria-current");
});
if(!matched.length){
  if(status){
    status.hidden=false;
    status.innerHTML=`タグ「${esc(tag)}」の記事はまだありません。すべてのコラムを表示しています。`;
  }
  return;
}
cards.forEach(c=>{c.hidden=!matched.includes(c);});
// 表示できるカードが無いセクションは見出しごと隠す
document.querySelectorAll(".column-list").forEach(list=>{
  const any=[...list.querySelectorAll(".column-card")].some(c=>!c.hidden);
  list.hidden=!any;
  let el=list.previousElementSibling;
  while(el&&el.tagName!=="H2"){if(el.classList.contains("lead"))el.hidden=!any;el=el.previousElementSibling;}
  if(el)el.hidden=!any;
});
if(status){
  status.hidden=false;
  status.innerHTML=`タグ「${esc(tag)}」の記事 ${matched.length}本を表示しています。 <a href="column.html?tag=">すべてのコラムを見る</a>`;
}
document.title=`${tag}｜紫微斗数コラム｜紫微斗JAPAN`;
}
function shareButtons(text,card){
const i=registerShareCard(card);
if(card){card.shareTextBase=text;card.shareText=text+" "+(card.shareUrl||SITE_URL);}
const shareText=card?card.shareText:(text+" "+SITE_URL);
return `<div class="actions share-actions">
${shareCardButton(card,i)}
<a class="btn btn-x share-x-btn" data-share-card="${i}" target="_blank" rel="noopener" href="https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}">𝕏で鑑定結果を分かち合う</a>
<button type="button" class="btn sub copy-btn" data-share-card="${i}" data-copy="${esc(shareText)}">鑑定結果のページを写し取る</button>
</div>
<p class="share-card-note">シェア用カードのQRコードと、X・コピーのリンクは、この鑑定結果のページへ進みます。開いた先で生年月日は表示されません。結果は、カード作成・シェアのボタンを押した時にだけ保存されます。</p>
<div class="x-follow x-follow--result">
<p class="x-follow-text">星の戒めと開運の便りは、Xでもお届けしております🦋</p>
<a class="x-follow-btn" href="https://x.com/shibitojapan" target="_blank" rel="noopener noreferrer">𝕏で祭紅蝶をフォロー @shibitojapan</a>
</div>
${otherFortunesHtml(card&&card.kind)}`;
}
// Xシェア: 先に結果ページURLを発行してから、そのURL入りで投稿画面を開く。
// ポップアップ遮断を避けるため、空のタブは押した瞬間に開いておく。
delegateOnce("share-x",document,"click",async e=>{
  const a=e.target.closest&&e.target.closest(".share-x-btn");if(!a)return;
  const cards=(typeof window!=="undefined"&&window.__SHIBITO_SHARE_CARDS__)||__shareCards;
  const card=cards[Number(a.dataset.shareCard)];
  if(!card||card.shareUrl)return; // 発行済みなら通常のリンク動作
  e.preventDefault();
  const win=window.open("about:blank","_blank");
  const url=await ensureFreeShare(card);
  const text=(card.shareTextBase||"")+" "+url;
  const intent="https://twitter.com/intent/tweet?text="+encodeURIComponent(text);
  a.href=intent;
  if(win)win.location.href=intent;else window.open(intent,"_blank");
});
delegateOnce("toc-close",document,"click",e=>{const b=e.target.closest(".toc-close-btn");if(!b)return;const d=b.closest("details");if(d){d.open=false;d.scrollIntoView({behavior:"smooth",block:"start"});}});
// 見本頁のWEB日別カレンダー（2026-12-29j）：月カードのボタンで、その場に
// 縦軸バイオリズム付きの日別詳細カレンダーを開く（元の状態）。中身は見本頁に
// 静的に置いた template から移すだけで、計算はしない。最強開運日・要注意日の
// 日付ボタンも同じ月の日別を開く。
function openSampleDaily(card,scroll){
  if(!card)return;
  const detail=card.querySelector(".month-detail");if(!detail)return;
  const tpl=detail.querySelector("template.month-daily-template");
  if(tpl){detail.innerHTML=tpl.innerHTML;}
  detail.hidden=false;
  const btn=card.querySelector("[data-sample-daily]");
  if(btn){btn.textContent="日別詳細カレンダーを閉じる ∧";btn.setAttribute("aria-expanded","true");}
  if(scroll)detail.scrollIntoView({behavior:"smooth",block:"start"});
}
function closeSampleDaily(card){
  if(!card)return;
  const detail=card.querySelector(".month-detail");if(detail)detail.hidden=true;
  const btn=card.querySelector("[data-sample-daily]");
  if(btn){btn.textContent="タップして日別詳細カレンダーを開く ›";btn.setAttribute("aria-expanded","false");}
}
delegateOnce("sample-daily",document,"click",e=>{
  const openBtn=e.target.closest("[data-sample-daily]");
  if(openBtn){
    const card=openBtn.closest(".month-card");
    const detail=card&&card.querySelector(".month-detail");
    if(detail&&!detail.hidden)closeSampleDaily(card);else openSampleDaily(card,false);
    return;
  }
  const closeBtn=e.target.closest(".month-close-btn");
  if(closeBtn&&closeBtn.closest(".month-detail")){
    const card=closeBtn.closest(".month-card");closeSampleDaily(card);
    if(card)card.scrollIntoView({behavior:"smooth",block:"start"});
    return;
  }
  const dayBtn=e.target.closest("button.topday-link[data-y]");
  if(dayBtn){
    const card=document.querySelector(`.month-detail[data-y="${dayBtn.dataset.y}"][data-m="${dayBtn.dataset.m}"]`)?.closest(".month-card");
    openSampleDaily(card,true);
  }
});
// hash の指す要素が閉じた details の中にある場合（カレンダー見本の各月シート等）は、
// 開いてからその位置へ進む。開かないと頁の先頭に戻ったように見えるため。
// カレンダー見本で「この月のカレンダー」を押した時は、その月1枚だけを表示する。
// 全13ヶ月分が一気に開くと、押した月がどこか分からなくなるため。
function focusSampleCalMonth(id){
  if(!/^sample-cal-\d{4}-\d{2}$/.test(id||""))return false;
  const target=document.getElementById(id);
  const root=document.getElementById("sample-cal-root");
  const months=document.getElementById("sample-cal-months");
  if(!target||!root||!months)return false;
  root.style.display=root.contains(target)?"":"none";
  months.style.display=months.contains(target)?"":"none";
  months.querySelectorAll(".sample-cal-month").forEach(w=>{w.style.display=w.contains(target)?"":"none";});
  const details=months.querySelector("details.sample-cal-details");
  if(details){details.open=true;const s=details.querySelector("summary");if(s)s.style.display="none";}
  let bar=document.getElementById("sample-cal-focus-bar");
  if(!bar){
    bar=document.createElement("p");bar.id="sample-cal-focus-bar";bar.className="center";
    bar.innerHTML='<a class="btn sub" href="sample-calendar.html#sample-cal-pdf">全13ヶ月分のカレンダー見本を見る ›</a>';
    months.parentNode.insertBefore(bar,months.nextSibling);
  }
  bar.style.display="";
  setTimeout(()=>target.scrollIntoView({block:"start"}),60);
  return true;
}
function clearSampleCalFocus(){
  const root=document.getElementById("sample-cal-root");
  const months=document.getElementById("sample-cal-months");
  if(!root||!months)return;
  root.style.display="";months.style.display="";
  months.querySelectorAll(".sample-cal-month").forEach(w=>{w.style.display="";});
  const details=months.querySelector("details.sample-cal-details");
  if(details){details.open=false;const s=details.querySelector("summary");if(s)s.style.display="";}
  const bar=document.getElementById("sample-cal-focus-bar");
  if(bar)bar.style.display="none";
}
function revealHashTarget(){
  const id=location.hash&&decodeURIComponent(location.hash.slice(1));
  if(!id)return;
  if(focusSampleCalMonth(id))return;
  if(id==="sample-cal-pdf"||id==="sample-cal")clearSampleCalFocus();
  const el=document.getElementById(id);if(!el)return;
  let d=el.closest("details");let opened=false;
  while(d){if(!d.open){d.open=true;opened=true;}d=d.parentElement&&d.parentElement.closest("details");}
  if(opened)setTimeout(()=>el.scrollIntoView({block:"start"}),60);
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",revealHashTarget);else revealHashTarget();
addEventListener("hashchange",revealHashTarget);
delegateOnce("copy-btn",document,"click",async e=>{
const b=e.target.closest(".copy-btn");if(!b)return;
let text=b.dataset.copy;
const cards=(typeof window!=="undefined"&&window.__SHIBITO_SHARE_CARDS__)||__shareCards;
const card=b.dataset.shareCard!==undefined?cards[Number(b.dataset.shareCard)]:null;
if(card&&!card.shareUrl){
  const url=await ensureFreeShare(card);
  text=(card.shareTextBase||"")+" "+url;b.dataset.copy=text;
}
try{await navigator.clipboard.writeText(text);b.textContent="写し取りました"}
catch(_){const ta=document.createElement("textarea");ta.value=text;document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();b.textContent="写し取りました"}
});


// ===== 吉色の決まり方（全ページ共通・ここ1か所で管理） =====
// ・人生のテーマカラー: 命宮主星の五行と生年月日から決まる、
//   一生変わらないその人の色。無料・命盤鑑定と有料・個別運命
//   鑑定書で必ず同じ色になる（日付では変わらない）。
// ・今日のサブカラー: その日の巡りに合わせてテーマカラーに添える
//   日替わりの色。無料・命盤鑑定／本日の運勢／有料・年間暦の
//   日別カレンダーで、同じ日は必ず同じ色になる。
// 相性鑑定は「二人のテーマカラー／二人の今日のサブカラー」、
// 風水は住まい向けの「今日の吉色（サブカラー）」として同じ部品を使う。
const LUCKY_COLORS=[
{color:"緋色（赤）",css:"#c02747",el:"火",advice:"情熱と勝負運を呼び込む色でございます。大切な連絡や勝負の場面では、赤い小物を身につけなさい。"},
{color:"翡翠グリーン",css:"#1f7a5c",el:"木",advice:"成長と財の芽吹きを助ける色でございます。新しい学びや仕事の種まきに取り入れなさい。"},
{color:"山吹イエロー",css:"#e0a81c",el:"土",advice:"土台と信用を固める色でございます。約束や契約、貯蓄の手続きの日に寄せなさい。"},
{color:"金箔ゴールド",css:"#d4af37",el:"金",advice:"財と格を引き上げる色でございます。人前に立つ日や、金銭の判断をする日に身につけなさい。"},
{color:"月白（白）",css:"#f7efdb",el:"金",advice:"穢れを払い、流れを清める色でございます。迷いを断ち切りたい日に取り入れなさい。"},
{color:"紫紺",css:"#3a2568",el:"水",advice:"直感と知恵を深める色でございます。静かに考え、学ぶ時間に傍らへ置きなさい。"},
{color:"藍色",css:"#274b8f",el:"水",advice:"心を鎮め、判断を澄ませる色でございます。対人関係を穏やかに保ちたい日に寄せなさい。"},
{color:"桜色",css:"#e8a2b4",el:"火",advice:"縁と愛情を和らげる色でございます。大切な人と会う日に、そっと取り入れなさい。"},
{color:"若竹グリーン",css:"#5da75d",el:"木",advice:"若々しい伸びやかさを運ぶ色でございます。新しい挑戦の日に取り入れなさい。"},
{color:"琥珀ブラウン",css:"#9a5b23",el:"土",advice:"落ち着きと蓄えを育てる色でございます。財布や手帳など、毎日触れる物に寄せなさい。"},
{color:"真珠ホワイト",css:"#efe6d8",el:"金",advice:"品格と信頼を映す色でございます。大切な面会や挨拶の日に身につけなさい。"},
{color:"深海ネイビー",css:"#16294d",el:"水",advice:"静かな集中と洞察を深める色でございます。判断を迫られる日に傍らへ置きなさい。"}
];
function todayKey(){if(SHARED_ASOF)return SHARED_ASOF;const n=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Tokyo"}));return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`}
function colorPool(element){
  const pool=element?LUCKY_COLORS.filter(c=>c.el===element):LUCKY_COLORS;
  return pool.length?pool:LUCKY_COLORS;
}
function themeColorFor(starsKey,birth,element){
  const pool=colorPool(element);
  return pool[hashCode("theme|"+starsKey+"|"+(birth||""))%pool.length];
}
function subColorFor(starsKey,birth,element,dateKey,theme){
  const pool=colorPool(element);
  let i=hashCode("sub|"+(dateKey||todayKey())+"|"+starsKey+"|"+(birth||""))%pool.length;
  // テーマカラーと同じ色になった日は、添える色として隣の色へ寄せる
  if(theme&&pool.length>1&&pool[i].color===theme.color)i=(i+1)%pool.length;
  return pool[i];
}
const COLOR_ROLE_NOTE="テーマカラーは命盤から決まる、一生変わらないあなたの色。サブカラーは、その日の巡りに合わせてテーマカラーに添える日替わりの色でございます。装いの主役にテーマカラー、小物や差し色にサブカラーを取り入れなさい。";
// 無料結果の色カード共通部品。primary=大きく見せる色、
// secondary=添える色（テーマ／サブの組み合わせで出し分ける）。
function colorCardHtml(primary,secondary,basis){
  const sub=secondary?`<p class="lucky-sub-line"><span class="lucky-dot" style="${dotStyle(secondary.color.css)}" role="img" aria-label="${esc(secondary.label)} ${esc(secondary.color.color)} の色見本"></span><span><strong>${esc(secondary.label)}：${esc(secondary.color.color)}</strong></span></p>`:"";
  return `<div class="lucky-card"><div class="swatch" style="${swatchStyle(primary.color.css)}" role="img" aria-label="${esc(primary.label)} ${esc(primary.color.color)} の色見本"></div><div><h3>${esc(primary.label)}<br>${esc(primary.color.color)}</h3><p>${esc(basis)}${esc(primary.color.advice)}</p>${sub}<p class="lucky-role-note">${COLOR_ROLE_NOTE}</p></div></div>`;
}
// ===== 吉色に寄せた開運の品（#PR・楽天市場） =====
// 無料鑑定結果4つ（命盤・相性・本日の運勢・風水）のラッキーカラー
// カード直下にだけ出す共通部品。有料案内・購入後・年間暦日別には出さない。
// 全12色は6系統に集約する。表示は「その色の候補A」と「その色が
// 属する系統の候補B」の2候補から、「日付＋色」で決まる日替わり
// 固定で1つ（その日は開き直しても同じ品）。
// 候補Aは色ごとに1本の天然石ブレスレット（12色＝12本）。候補Bは
// 系統ごとに1本で、色の適性で変える（6系統＝6本。緑・黄／金・茶
// ＝金運財布、赤ピンク＝お守りストラップ、白＝浄化セット・盛り塩、
// 紫青＝お守りキーホルダー・八角ミラー）。合計18本。
//
// ★楽天アフィリエイトURLの設定表（ここに貼るだけで有効化）★
// 下の2表の "" の中に、楽天アフィリエイトで作成したリンクURLを
// 貼るだけで表示される。候補Aは色名キー（12色分）、候補Bは系統
// キー（6系統分）。どちらか一方だけ設定済みの色では設定済みの方
// だけを表示し、両方未設定の色では枠ごと非表示になるため、仮
// リンクが表示されることはない。
const RAKUTEN_BRACELET_URLS={ // 候補A: 天然石ブレスレット（色名キー・12色分）
  "緋色（赤）":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%AC%E3%83%BC%E3%83%8D%E3%83%83%E3%83%88%2B%E3%82%AB%E3%83%BC%E3%83%8D%E3%83%AA%E3%82%A2%E3%83%B3%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "桜色":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%83%AD%E3%83%BC%E3%82%BA%E3%82%AF%E3%82%A9%E3%83%BC%E3%83%84%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "翡翠グリーン":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E7%BF%A1%E7%BF%A0%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "若竹グリーン":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%A2%E3%83%99%E3%83%B3%E3%83%81%E3%83%A5%E3%83%AA%E3%83%B3%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "山吹イエロー":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%B7%E3%83%88%E3%83%AA%E3%83%B3%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "金箔ゴールド":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%83%AB%E3%83%81%E3%83%AB%E3%82%AF%E3%82%A9%E3%83%BC%E3%83%84%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "琥珀ブラウン":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%BF%E3%82%A4%E3%82%AC%E3%83%BC%E3%82%A2%E3%82%A4%2B%E7%90%A5%E7%8F%80%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "月白（白）":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E6%B0%B4%E6%99%B6%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "真珠ホワイト":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%83%A0%E3%83%BC%E3%83%B3%E3%82%B9%E3%83%88%E3%83%BC%E3%83%B3%2B%E3%83%91%E3%83%BC%E3%83%AB%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "紫紺":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%A2%E3%83%A1%E3%82%B8%E3%82%B9%E3%83%88%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "藍色":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%83%A9%E3%83%94%E3%82%B9%E3%83%A9%E3%82%BA%E3%83%AA%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",
  "深海ネイビー":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%BD%E3%83%BC%E3%83%80%E3%83%A9%E3%82%A4%E3%83%88%2B%E3%83%9B%E3%83%BC%E3%82%AF%E3%82%B9%E3%82%A2%E3%82%A4%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9"
};
const RAKUTEN_GROUP_ITEM_URLS={ // 候補B: 系統キー・6系統分
  "red-pink":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E8%B5%A4%2B%E3%81%8A%E5%AE%88%E3%82%8A%2B%E3%82%B9%E3%83%88%E3%83%A9%E3%83%83%E3%83%97%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",     // 赤・ピンク系（緋色（赤）・桜色）: お守りストラップ
  "green":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E7%B7%91%2B%E9%87%91%E9%81%8B%2B%E8%B2%A1%E5%B8%83%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",        // 緑系（翡翠グリーン・若竹グリーン）: 金運財布
  "yellow-gold":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E9%BB%84%E8%89%B2%2B%E9%87%91%E9%81%8B%2B%E8%B2%A1%E5%B8%83%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",  // 黄・金系（山吹イエロー・金箔ゴールド）: 金運財布
  "brown":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E8%8C%B6%E8%89%B2%2B%E9%9D%A9%2B%E8%B2%A1%E5%B8%83%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",        // 茶系（琥珀ブラウン）: 財布・革小物
  "white":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E6%B5%84%E5%8C%96%E3%82%BB%E3%83%83%E3%83%88%2B%E7%9B%9B%E3%82%8A%E5%A1%A9%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9",        // 白系（月白（白）・真珠ホワイト）: 浄化セット・盛り塩
  "purple-blue":"https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E5%85%AB%E8%A7%92%E3%83%9F%E3%83%A9%E3%83%BC%2B%E3%81%8A%E5%AE%88%E3%82%8A%2B%E3%82%AD%E3%83%BC%E3%83%9B%E3%83%AB%E3%83%80%E3%83%BC%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9"   // 紫・青系（紫紺・藍色・深海ネイビー）: お守りキーホルダー・八角ミラー
};
const LUCKY_ITEM_GROUP={
  "緋色（赤）":"red-pink","桜色":"red-pink",
  "翡翠グリーン":"green","若竹グリーン":"green",
  "山吹イエロー":"yellow-gold","金箔ゴールド":"yellow-gold",
  "琥珀ブラウン":"brown",
  "月白（白）":"white","真珠ホワイト":"white",
  "紫紺":"purple-blue","藍色":"purple-blue","深海ネイビー":"purple-blue"
};
const LUCKY_ITEMS={
  "red-pink":{label:"赤・ピンク系",candidates:[
    {kind:"bracelet",name:"ガーネット／ローズクォーツ ブレスレット",button:c=>`吉色『${c}』の天然石ブレスレットを見る`},
    {kind:"omamori_strap",name:"お守りストラップ",button:c=>`『${c}』のお守りストラップを見る`}]},
  "green":{label:"緑系",candidates:[
    {kind:"bracelet",name:"翡翠／アベンチュリン ブレスレット",button:c=>`吉色『${c}』の天然石ブレスレットを見る`},
    {kind:"wallet",name:"緑の金運財布",button:c=>`『${c}』を取り入れた金運財布を見る`}]},
  "yellow-gold":{label:"黄・金系",candidates:[
    {kind:"bracelet",name:"シトリン／ルチルクォーツ ブレスレット",button:c=>`吉色『${c}』の天然石ブレスレットを見る`},
    {kind:"wallet",name:"金・黄色の金運財布",button:c=>`『${c}』を取り入れた金運財布を見る`}]},
  "brown":{label:"茶系",candidates:[
    {kind:"bracelet",name:"タイガーアイ／琥珀 ブレスレット",button:c=>`吉色『${c}』の天然石ブレスレットを見る`},
    {kind:"wallet_leather",name:"茶色の財布・革小物",button:c=>`『${c}』を取り入れた財布・革小物を見る`}]},
  "white":{label:"白系",candidates:[
    {kind:"bracelet",name:"水晶／ムーンストーン ブレスレット",button:c=>`吉色『${c}』の天然石ブレスレットを見る`},
    {kind:"purification",name:"浄化セット・盛り塩",button:c=>`『${c}』の浄化セット・盛り塩を見る`}]},
  "purple-blue":{label:"紫・青系",candidates:[
    {kind:"bracelet",name:"アメジスト／ラピスラズリ ブレスレット",button:c=>`吉色『${c}』の天然石ブレスレットを見る`},
    {kind:"omamori_mirror",name:"お守りキーホルダー・八角ミラー",button:c=>`『${c}』のお守りキーホルダー・八角ミラーを見る`}]}
};
// 開運の品カードの石名／品名と一言。候補Aは色ごと（12色）、候補Bは系統ごと（6系統）。
// 色見本の形: 候補A=丸い色玉、候補B=角丸四角、候補Bの紫・青系（八角ミラー）だけ八角形。
const LUCKY_STONE_NOTES={
  "緋色（赤）":{name:"ガーネット ブレスレット",note:"情熱と勝負運を宿す、深紅の石"},
  "桜色":{name:"ローズクォーツ ブレスレット",note:"縁をやわらかく結ぶ、桜色の石"},
  "翡翠グリーン":{name:"翡翠 ブレスレット",note:"健康と繁栄を守り、災いを退ける石"},
  "若竹グリーン":{name:"アベンチュリン ブレスレット",note:"穏やかな成長と財運を育てる石"},
  "山吹イエロー":{name:"シトリン ブレスレット",note:"金運と明るさを招く、山吹色の石"},
  "琥珀ブラウン":{name:"タイガーアイ ブレスレット",note:"先を見通す力と金運の石"},
  "金箔ゴールド":{name:"ルチルクォーツ ブレスレット",note:"金の針が財運を射抜く石"},
  "月白（白）":{name:"水晶 ブレスレット",note:"浄化と、澄んだ判断を授ける石"},
  "真珠ホワイト":{name:"ムーンストーン ブレスレット",note:"月の巡りに寄り添う、女性の守り石"},
  "紫紺":{name:"アメジスト ブレスレット",note:"冷静さと品格を保つ、紫紺の石"},
  "藍色":{name:"ラピスラズリ ブレスレット",note:"幸運を招き、真実を見抜く藍の石"},
  "深海ネイビー":{name:"ソーダライト ブレスレット",note:"深い洞察と、揺るがぬ心の石"}
};
const LUCKY_GROUP_NOTES={
  "red-pink":{name:"赤のお守りストラップ",note:"身近に置く、朱の守り",button:c=>`『${c}』に寄せた赤のお守りストラップを見る`},
  "green":{name:"緑の金運財布",note:"お金の家を、育てる緑に",button:c=>`『${c}』に寄せた緑の金運財布を見る`},
  "yellow-gold":{name:"黄・金の金運財布",note:"財を招く色を、手元に",button:c=>`『${c}』に寄せた黄・金の金運財布を見る`},
  "brown":{name:"茶の革財布",note:"落ち着きと実りを蓄える色",button:c=>`『${c}』に寄せた茶の革財布を見る`},
  "white":{name:"浄化セット・盛り塩",note:"場を清め、運の通り道を開く",button:c=>`『${c}』に寄せた浄化セット・盛り塩を見る`},
  "purple-blue":{name:"八角ミラーのお守り",note:"八方を照らし、災いを跳ね返す",button:c=>`『${c}』に寄せた八角ミラーのお守りを見る`}
};
function luckyItemCard(lucky){
  const groupKey=lucky?LUCKY_ITEM_GROUP[lucky.color]:"";
  const group=groupKey?LUCKY_ITEMS[groupKey]:null;
  if(!group)return "";
  // 設定済みの候補だけを日替わり対象にする（candidates[0]=その色の
  // 候補A、[1]=系統の候補B。片方だけ設定済みなら常にそちらを表示し、
  // 両方未設定なら枠ごと非表示）。
  const urls=[RAKUTEN_BRACELET_URLS[lucky.color],RAKUTEN_GROUP_ITEM_URLS[groupKey]];
  const available=group.candidates
    .map((cand,i)=>({cand,url:String(urls[i]||"").trim()}))
    .filter(x=>x.url);
  if(!available.length)return "";
  const {cand,url}=available[hashCode(todayKey()+"|"+lucky.color)%available.length];
  const info=cand.kind==="bracelet"?LUCKY_STONE_NOTES[lucky.color]:LUCKY_GROUP_NOTES[groupKey];
  const itemName=(info&&info.name)||cand.name;
  const itemNote=(info&&info.note)||"";
  const buttonText=cand.kind==="bracelet"?`吉色『${lucky.color}』のブレスレットを見る`:((info&&info.button)?info.button(lucky.color):cand.button(lucky.color));
  const visual=cand.kind==="bracelet"
    ? `<div class="lucky-orb" style="--orb:${esc(lucky.css)}" role="img" aria-label="吉色 ${esc(lucky.color)} の色玉"></div>`
    : groupKey==="purple-blue"
    ? `<div class="lucky-octagon" style="--orb:${esc(lucky.css)}" role="img" aria-label="吉色 ${esc(lucky.color)} の八角形の色見本"><div class="lucky-octagon-inner"></div></div>`
    : `<div class="lucky-swatch" style="--orb:${esc(lucky.css)}" role="img" aria-label="吉色 ${esc(lucky.color)} の色見本"></div>`;
  return `<div class="lucky-item">
<h3 class="lucky-item-title">祭 紅蝶より ― 吉色『${esc(lucky.color)}』に寄せた開運の品 <span class="pr">#PR</span>（楽天市場）</h3>
<div class="lucky-item-body">
${visual}
<div class="lucky-item-text"><p class="lucky-item-name">${esc(itemName)}</p>${itemNote?`<p class="lucky-item-note">${esc(itemNote)}</p>`:""}</div>
</div>
<a class="btn lucky-item-btn" target="_blank" rel="sponsored nofollow noopener" href="${esc(url)}" data-lucky-color="${esc(lucky.color)}" data-lucky-group="${esc(groupKey)}" data-lucky-kind="${esc(cand.kind)}">${esc(buttonText)} ›</a>
</div>`;
}

// 鑑定本文を意味の区切りごとに段落分けする
function paragraphs(text){
const sentences=String(text).match(/[^。]+。?/g)||[String(text)];
const groups=[];
for(let i=0;i<sentences.length;i+=2)groups.push(sentences.slice(i,i+2).join(""));
return groups.map(g=>`<p class="reading">${linkifyPalaces(esc(g))}</p>`).join("");
}
// ビットコインアドレスのコピー（縁と運の循環ページ）
delegateOnce("btc-copy",document,"click",e=>{
  const b=e.target.closest?.(".btc-copy-btn");if(!b)return;
  const text=b.dataset.copy||"";const done=()=>{const o=b.textContent;b.textContent="コピーしました";setTimeout(()=>{b.textContent=o;},2000);};
  const fallback=()=>{try{const ta=document.createElement("textarea");ta.value=text;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove();done();}catch(err){}};
  if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(text).then(done).catch(fallback);}else fallback();
});
// 用語ツールチップを画面内に収める
(function(){
if(typeof document==="undefined")return;
if(typeof window!=="undefined"){if(window.__SHIBITO_TOOLTIP__)return;window.__SHIBITO_TOOLTIP__=true;}
document.body?.classList.add("has-term-tip");
let tip=null;
function hide(){if(tip){tip.remove();tip=null}}
function show(el){
hide();
const text=el.getAttribute("data-tip");if(!text)return;
tip=document.createElement("div");tip.className="term-tip";tip.textContent=text;
document.body.appendChild(tip);
const r=el.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight;
let x=r.left+r.width/2-tw/2;
x=Math.max(12,Math.min(x,window.innerWidth-tw-12));
let y=r.top-th-10;
if(y<12)y=r.bottom+10;
tip.style.left=x+"px";tip.style.top=y+"px";
}
document.addEventListener("click",e=>{
  const t=e.target.closest?.(".term[data-tip]");
  if(t){e.preventDefault();if(tip&&tip.dataset.for===t.textContent){hide()}else{show(t);if(tip)tip.dataset.for=t.textContent}}
  else if(!e.target.closest?.(".term-tip"))hide();
});
document.addEventListener("mouseover",e=>{const t=e.target.closest?.(".term[data-tip]");if(t)show(t)});
document.addEventListener("mouseout",e=>{if(e.target.closest?.(".term[data-tip]"))hide()});
document.addEventListener("focusin",e=>{const t=e.target.closest?.(".term[data-tip]");if(t)show(t)});
document.addEventListener("focusout",hide);
window.addEventListener("scroll",hide,{passive:true});
window.addEventListener("resize",hide);
})();

// 共通の小道具
function scoreRing(score,label){
return `<div class="score-ring" style="--score:${score}" role="img" aria-label="${esc(label)} ${score}点"><div><div><b>${score}</b><br><span>${esc(label)}</span></div></div></div>`;
}
function saveAndGo(key,data,url){
try{sessionStorage.setItem(key,JSON.stringify(data))}catch(e){}
location.href=url;
}
function loadData(key){
if(SHARED_VIEW&&SHARED_DATA)return SHARED_DATA;
try{const v=sessionStorage.getItem(key);if(v)return JSON.parse(v)}catch(e){}
try{const d=new URLSearchParams(location.search).get("d");if(d)return decodeData(d)}catch(e){}
return null;
}
function noDataHtml(){
return `<section class="frame"><h2>鑑定の頁は、まだ開かれておりません</h2>
<p class="center">出生情報は安全のため、この端末の中だけに留めております。トップページから、もう一度鑑定をお申し込みください。</p>
<div class="actions"><a class="btn" href="index.html">トップページへ戻る</a></div></section>`;
}
function elementBars(chart){
const counts={"木":0,"火":0,"土":0,"金":0,"水":0};
chart.palaces.forEach(p=>p.main.forEach(name=>{const el=STAR_INFO[name]?.el;if(el)counts[el]++}));
const max=Math.max(...Object.values(counts),1);
return `<h3>五行の巡り</h3><div class="bars">`+Object.entries(counts).map(([el,n])=>
`<div class="bar-row"><span>${el}の気</span><div class="bar-track"><div class="bar-fill" style="width:${Math.round(n/max*100)}%"></div></div><span>${n}星</span></div>`).join("")+`</div>`;
}
function decadeTimeline(chart,age){
const items=[...chart.palaces].sort((a,b)=>a.ageStart-b.ageStart);
return `<h3>大限の巡り（十年運）</h3><div class="timeline">`+items.map(p=>{
const now=age>=p.ageStart&&age<=p.ageEnd;
return `<div class="decade${now&&!SHARED_VIEW?" now":""}"><b>${palaceLink(p.name)}</b>${SHARED_VIEW?"":`<br>${p.ageStart}〜${p.ageEnd}歳`}<br><span class="muted">${esc(p.main.join("・")||"空宮")}</span>${now&&!SHARED_VIEW?"<br>◆ 現在の大限":""}</div>`;
}).join("")+`</div>`;
}
function sihuaChips(chart){
const found=[];
chart.palaces.forEach(p=>p.stars.forEach(st=>{if(st.sihua)found.push({p,st})}));
const order={"化禄":0,"化権":1,"化科":2,"化忌":3};
found.sort((a,b)=>order[a.st.sihua]-order[b.st.sihua]);
if(!found.length)return "";
return `<h3 class="sihua-title">四化の宿り</h3><div class="chips sihua-chips">`+found.map(({p,st})=>
`<span class="chip">${esc(st.name)} ${esc(st.sihua)}（${palaceLink(p.name)}）</span>`).join("")+`</div>`;
}
function firstSentences(text,n){
const parts=text.split("。").filter(Boolean);
return parts.slice(0,n).join("。")+"。";
}

// トップページのフォーム
["prefecture","a-pref","b-pref"].forEach(id=>{
if(!$(id))return;
$(id).innerHTML=PREFECTURES.map(p=>`<option${p==="日本"?" selected":""}>${p}</option>`).join("");
$(id).addEventListener("change",()=>{const w=$(id+"-other-wrap");if(w)w.hidden=$(id).value!=="その他（海外など）";});
});
const prefValue=id=>{const el=$(id);if(!el)return"";return el.value==="その他（海外など）"?(($(id+"-other")||{}).value||el.value):el.value;};
document.querySelectorAll(".star-select").forEach(sel=>{
sel.innerHTML='<option value="">分からぬ</option>'+Object.keys(STAR_INFO).map(s=>`<option>${s}</option>`).join("");
});
if($("meiban-form")){
$("meiban-form").addEventListener("submit",e=>{
e.preventDefault();
const prefSel=$("prefecture").value;const data={date:$("birth-date").value,hour:$("birth-hour").value,gender:$("gender").value,blood:$("blood").value,pref:prefSel==="その他（海外など）"?(($("prefecture-other")||{}).value||prefSel):prefSel};
if(!data.date)return;
saveAndGo("shibito:meiban",data,"result-meiban.html");
});
}
if($("aisho-form")){
$("aisho-form").addEventListener("submit",e=>{
e.preventDefault();
const data={aDate:$("a-date").value,aHour:$("a-hour")?$("a-hour").value:"",aStar:"",aBlood:$("a-blood").value,aGender:$("a-gender").value,aPref:prefValue("a-pref"),
bDate:$("b-date").value,bHour:$("b-hour")?$("b-hour").value:"",bStar:"",bBlood:$("b-blood").value,bGender:$("b-gender").value,bPref:prefValue("b-pref")};
if(!(data.aDate||data.aStar)||!(data.bDate||data.bStar)){
alert("二人の生年月日をお入れください。");return;
}
saveAndGo("shibito:aisho",data,"result-aisho.html");
});
}
if($("daily-form")){
$("daily-form").addEventListener("submit",e=>{
e.preventDefault();
const prev=loadData("shibito:meiban");
const data={date:$("daily-date").value||prev?.date||"",gender:$("daily-gender").value,hour:($("daily-hour")&&$("daily-hour").value)||prev?.hour||""};
saveAndGo("shibito:daily",data,"result-daily.html");
});
}
if($("fengshui-form")){
$("fengshui-form").addEventListener("submit",e=>{
e.preventDefault();
saveAndGo("shibito:fengshui",{room:$("room").value,dir:$("direction").value,air:$("air").value},"result-fengshui.html");
});
}

// 個人鑑定の結果ページ
function kakkyokuCardsHtml(ch,limit,offset,who){
  const ks=detectKakkyoku(ch);
  if(!ks.length)return "";
  const lim=limit||ks.length;
  const clear=ks.slice(0,lim).map(k=>kakuCardHtml(k)).join("");
  const rest=ks.slice(lim);
  const teaser=k=>`<article class="${kakuClass(k)} kaku-teaser"><h3><span class="special-kaku-badge">特殊格</span>${k.name}（${k.palace}）</h3><p>${esc(k.text.slice(0,18))}<span class="kaku-blur-text">${esc(k.text.slice(18,120))}</span></p></article>`;
  const lock=rest.length?`<a class="kaku-lock-box" href="paid.html#unmei">🔒 ${who?esc(who)+"の":"あなたの"}命盤には、ほかにも希少な特殊格があと${rest.length}つ眠っております。続きは有料ページにて、余す事なくお明かしいたします。</a>`:"";
  return `<h3>${who?esc(who)+"の":""}特別な星の組み合わせ</h3>`+kakuIntroHtml(ks,who)+clear+rest.map(teaser).join("")+lock;
}
const GOGYO_TEXT={"木":"木の気は、伸びていく成長と柔軟さの象徴でございます。学びと挑戦を重ねるほど運が育ち、人との縁が枝葉のように広がります。","火":"火の気は、情熱と表現の象徴でございます。表に立って輝くほど運が燃え上がり、熱意が人を惹きつけます。","土":"土の気は、安定と包容の象徴でございます。基盤を固め、人に信頼されることで財と地位が積み上がります。","金":"金の気は、決断と収穫の象徴でございます。磨かれるほど輝きを増し、勝負どころで実りを掴む力が際立ちます。","水":"水の気は、知恵と流動の象徴でございます。環境に合わせて姿を変え、流れを読むことで好機を掴みます。"};
const BRANCH_TEXT={"子":"子の宮は、始まりと蓄える力の場所でございます。","丑":"丑の宮は、忍耐と蓄積の場所でございます。","寅":"寅の宮は、勢いと開拓の場所でございます。","卯":"卯の宮は、成長と調和の場所でございます。","辰":"辰の宮は、変化と飛躍の場所でございます。","巳":"巳の宮は、知恵と探究の場所でございます。","午":"午の宮は、情熱と頂点の場所でございます。","未":"未の宮は、包容と実りの場所でございます。","申":"申の宮は、機転と移動の場所でございます。","酉":"酉の宮は、収穫と洗練の場所でございます。","戌":"戌の宮は、守りと忠誠の場所でございます。","亥":"亥の宮は、蓄えと次への準備の場所でございます。"};
const NAYIN60=["海中金","海中金","炉中火","炉中火","大林木","大林木","路傍土","路傍土","剣鋒金","剣鋒金","山頭火","山頭火","澗下水","澗下水","城頭土","城頭土","白蝋金","白蝋金","楊柳木","楊柳木","泉中水","泉中水","屋上土","屋上土","霹靂火","霹靂火","松柏木","松柏木","長流水","長流水","沙中金","沙中金","山下火","山下火","平地木","平地木","壁上土","壁上土","金箔金","金箔金","覆燈火","覆燈火","天河水","天河水","大駅土","大駅土","釵釧金","釵釧金","桑柘木","桑柘木","大渓水","大渓水","沙中土","沙中土","天上火","天上火","柘榴木","柘榴木","大海水","大海水"];
function nayinFormal(ch){
  const m=String(ch.chineseDate||"").match(/^([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])/);
  if(!m)return ch.nayin||"";
  const stem="甲乙丙丁戊己庚辛壬癸".indexOf(m[1]),branch="子丑寅卯辰巳午未申酉戌亥".indexOf(m[2]);
  for(let i=0;i<60;i++)if(i%10===stem&&i%12===branch)return NAYIN60[i];
  return ch.nayin||"";
}
function chartProfile(ch){return{gogyo:ch.fiveElementsClass,mingBranch:BRANCHES[ch.ming.branch],nayin:nayinFormal(ch),harmony:gogyoHarmony(ch).type};}
function gogyoText(ch){
  const el=(ch.fiveElementsClass||"").charAt(0);
  const branch=BRANCHES[ch.ming.branch];
  return `<p>五行の巡りは${esc(ch.fiveElementsClass)}でございます。${GOGYO_TEXT[el]||""}命宮は${branch}の宮に座し、${BRANCH_TEXT[branch]||""}${nayinFormal(ch)?`納音は${esc(nayinFormal(ch))}で、生まれ持った気質の色を示します。`:""}</p>`;
}
function renderMeiban(){
const root=$("result-root");const data=loadData("shibito:meiban");
if(!data){root.innerHTML=noDataHtml();return}
let chart;
try{chart=buildChart(data.date,data.hour,data.gender)}
catch(err){root.innerHTML=`<section class="frame"><h2>星辰の声が届きませんでした</h2><p class="center">${esc(err.message)}</p><div class="actions"><a class="btn" href="index.html#meiban">もう一度占う</a></div></section>`;return}
lastChart=chart;lastDailySeed=data.date;
const infos=chart.mainStars.map(s=>STAR_INFO[s]);
const zai=palaceByName(chart,"財帛宮"),kan=palaceByName(chart,"官禄宮"),fu=palaceByName(chart,"夫妻宮");
const age=fullAge(data.date);
const currentDecade=chart.palaces.find(p=>age>=p.ageStart&&age<=p.ageEnd)||chart.ming;
const findSihua=name=>{for(const p of chart.palaces){const st=p.stars.find(x=>x.sihua===name);if(st)return{p,st}}return null};
const hualu=findSihua("化禄"),huaji=findSihua("化忌");
// 無料鑑定は短く、読みやすく。命宮主星の核心と、今の大限だけを静かに示します。
const dedicatedMing=(typeof STAR_PALACE!=="undefined"&&(STAR_PALACE[chart.mainStars[0]]||{})["命宮"])||"";
const fateShort=((chart.borrowed?`命宮に主星を持たない空宮であり、対宮（遷移宮）の『${chart.mainStars.join("・")}』の影響を強く受ける命盤でございます。`:"")+(dedicatedMing||firstSentences(infos.map(i=>i.fate).join(""),3)).replace(/命宮に[^を]+を宿すあなた/g,"その星の影響を受けるあなた").replace(/が命宮に宿るあなた/g,"の影響を受けるあなた").replace(/が命宮にあるあなた/g,"の影響を受けるあなた"))+
`${zai.main.length?`財帛宮には${zai.main.join("・")}が宿ります`:`財帛宮は${emptyPalacePhrase(chart,zai)}`}。${kan.main.length?`官禄宮には${kan.main.join("・")}が宿ります`:`官禄宮は${emptyPalacePhrase(chart,kan)}`}。`+
(SHARED_VIEW?`現在は${currentDecade.name}の星々が人生の中心を照らしております。`:`現在は${currentDecade.ageStart}歳から${currentDecade.ageEnd}歳までの大限にあり、${currentDecade.name}の星々が人生の中心を照らしております。`)+
(hualu?`化禄は${hualu.p.name}の${hualu.st.name}に宿り、その分野に縁と実りが集まります。`:"")+
(huaji?`化忌は${huaji.p.name}の${huaji.st.name}にあり、その分野で執着に囚われることは厳禁です。迷わず手放すことが、開運の鍵となります。`:"")+
(BLOOD_TONE[data.blood]||BLOOD_TONE[""]);
const talentShort="あなたの命盤に刻まれた才は、"+infos.map(i=>i.talent).join("、そして、")+"でございます。周囲から頼られる場面こそ、才能が運へ変わる瞬間でございます。";
const loveShort=infos.map(i=>i.love).join("。また、")+`。${fu.main.length?`夫妻宮には${fu.main.join("・")}が宿ります`:`夫妻宮は${emptyPalacePhrase(chart,fu)}`}。焦って縁を定めることは厳禁です。流れの整った刻の出会いを大切になさい。`;
const imgUrl=drawMirror(chart,data);
const gridOrder=[5,6,7,8,4,null,9,3,null,10,2,1,0,11];
const cells=gridOrder.map(b=>{
if(b===null)return "";
const p=chart.palaces.find(q=>q.branch===b);
return `<div class="palace"><b>${palaceLink(p.name)}</b>${p.isShen?"（身宮）":""} <span class="gz">${STEMS[p.stem]}${BRANCHES[p.branch]}${SHARED_VIEW?"":`・${p.ageStart}〜${p.ageEnd}歳`}</span><br>${starLabel(p)}</div>`;
});
const gridHtml=`<div class="palaces" role="table" aria-label="十二宮の命盤">
${cells.slice(0,5).join("")}
<div class="palace center"><span class="center-label">${chart.borrowed?"命宮は空宮 ― 対宮（遷移宮）の主星":"命宮主星"}</span><span class="center-stars">${esc(chart.mainStars.join("・"))}</span><span class="center-key">${esc(infos.map(i=>i.key).join("・"))}</span><span class="center-meta">${esc(chart.fiveElementsClass)} ／ 命主 ${esc(chart.soulStar)} ／ 身主 ${esc(chart.bodyStar)}</span></div>
${cells.slice(6,8).join("")}${cells.slice(9).join("")}
</div>`;
const adjList=chart.palaces.map(p=>p.adjective.length?
`<p><b>${palaceLink(p.name)}</b>：${esc(p.adjective.join("・"))}</p>`:"").join("");
const themeColor=themeColorFor(chart.mainStars.join(""),data.date,infos[0]?.el);
const subColor=subColorFor(chart.mainStars.join(""),data.date,infos[0]?.el,todayKey(),themeColor);
const shareText=`${chart.borrowed?`私の命宮は空宮で、対宮の主星は「${chart.mainStars.join("・")}」`:`私の命宮主星は「${chart.mainStars.join("・")}」`}、人生のテーマカラーは「${themeColor.color}」、今日のサブカラーは「${subColor.color}」でした。紫微斗数・無料命盤鑑定｜中国式超本格占い紫微斗JAPAN`;
root.innerHTML=`
<section class="frame">
<h2>八角鏡に映る、あなたの命盤</h2>
<p class="center muted">${SHARED_VIEW?"":`${esc(chart.lunarDateText)}生まれ／四柱 ${esc(chart.chineseDate)}／`}${palaceLink("命宮")} ${STEMS[chart.ming.stem]}${BRANCHES[chart.ming.branch]}${chart.borrowed?"（空宮のため"+palaceLink("遷移宮")+"の主星を読みます）":""}${chart.hourUnknown?"／"+HOUR_UNKNOWN_NOTE:""}${chart.genderAssumed?"／大限の巡りは女性として計算":""}</p>
<p class="center"><span class="chip">命主 ${esc(chart.soulStar)}</span> <span class="chip">身主 ${esc(chart.bodyStar)}</span> <span class="chip">${esc(chart.fiveElementsClass)} ／ 命宮：${BRANCHES[chart.ming.branch]} ／ 納音：${esc(nayinFormal(chart))}</span>${SHARED_VIEW?"":` <span class="chip">${ageLabel(data.date)}（満年齢）</span>`}</p>
<p class="center">これは、中国占星術の帝王・紫微斗数により、50万通り以上の組み合わせの中から導き出された、あなただけの命盤でございます。<br><a href="about.html">紫微斗数とは ›</a></p>
<p>数ある占術の中から、帝王学・秘伝の占術として受け継がれてきた紫微斗数に辿り着かれたあなたは、星の理（ことわり）を読み解く高い知性と審美眼をお持ちの特別な方でございます。ここからは、あなたの命盤に刻まれた星々の巡りの核心を、お伝えいたします。</p><img class="mirror" src="${imgUrl}" alt="中国式超本格占い紫微斗JAPANの八角鏡の命盤画像。十二宮の主星と、鑑定結果ページへアクセスできるQRコードを中央に配置">
<div class="actions"><a class="btn save-mirror" href="${imgUrl}" download="shibitojapan-meiban-hakkaku-kagami.png">八角鏡の命盤を保存する</a></div>
${gridHtml}
${sihuaChips(chart)}
${elementBars(chart)}
${decadeTimeline(chart,age)}
<h3>宿命の核心</h3>${paragraphs(fateShort)}${gogyoText(chart)}${genderBloodText(chart,{gender:data.gender,blood:data.blood})}${kakkyokuCardsHtml(chart,1)}
${colorCardHtml({label:"人生のテーマカラー",color:themeColor},{label:"今日のサブカラー",color:subColor},`${chart.borrowed?"対宮（遷移宮）の主星":"命宮主星"}「${chart.mainStars.join("・")}」の五行から導いた、あなただけの色でございます。`)}
${luckyItemCard(themeColor)}
<div class="cards">
<article class="card"><h3>秘められた才能</h3>${paragraphs(talentShort)}</article>
<article class="card"><h3>恋愛に現れる星の色</h3>${paragraphs(loveShort)}</article>
</div>
<details><summary>十二宮に宿る輔星・雑星を見る</summary>${adjList}</details>
<p class="center"><a href="glossary.html">詳しい紫微斗数の用語集はこちら</a></p>
${shareButtons(shareText,{kind:"meiban",label:"無料・命盤鑑定",
headline:chart.borrowed?"命宮は空宮":"命宮主星「"+chart.mainStars.join("・")+"」",
sub:chart.borrowed?"対宮主星「"+chart.mainStars.join("・")+"」":infos.map(i=>i.key).join("・"),
lines:["命主 "+chart.soulStar+" ／ 身主 "+chart.bodyStar,chart.fiveElementsClass+" ／ 納音 "+nayinFormal(chart)],
lucky:themeColor,luckyLabel:"人生のテーマカラー",payload:data,fallbackUrl:SITE_URL+"#meiban"})}
${paidFunnelHtml("unmei")}
${paidFunnelHtml("reki")}
</section>`;
}

const PARTNER_PERSONALITY={
"紫微":"品格があり、落ち着いた方でございます。周囲から自然と頼られる存在でありながら、甘えることは少し苦手です。あなたから優しく声をおかけなさい。距離は一気に縮まります。実は褒め言葉に弱い一面もございますので、素直な一言が何より効くのでございます。",
"天機":"頭の回転が速く、好奇心に満ちた方でございます。語らいに飽きることはありませんが、考えすぎて迷うこともございます。新しい話題や楽しい計画を共に考えることが、仲を深める近道です。退屈を嫌う分、共に過ごす時間に小さな変化があるほど、縁は長く続きます。",
"太陽":"明るく情熱的で、周囲を照らすような方でございます。裏表がなく面倒見も良い一方、頑張りすぎて疲れることもございます。感謝の言葉をお伝えなさい。まことに喜ばれるでございましょう。弱音を吐くことが苦手ですので、疲れた顔を見たら、先に気づいて差し上げなさい。",
"武曲":"真面目で頼りがいのある、現実的な方でございます。約束を丁寧に守る誠実さが魅力です。言葉は率直でも心は温かいのでございます。行動で示す愛情を、どうか受け取って差し上げなさい。浮気とは無縁の一途さも、この星の大きな魅力でございます。",
"天同":"穏やかで優しく、共にいて心がほどける方でございます。美味しいものや楽しい時間を心から愛しておられます。面倒なことから逃げがちな面もございますので、優しく背中を押して差し上げなさい。共にのんびりと過ごす時間そのものが、この方にとって最高の愛情表現となるのでございます。",
"廉貞":"情熱的で魅力的、少し神秘的な方でございます。好き嫌いがはっきりしており、感情も豊かです。熱くなりすぎた時は、少し距離を置いて冷静になる時間も大切です。一度心を開けば驚くほど一途ですので、信頼を裏切ることは厳禁です。",
"天府":"落ち着いて包容力のある、頼れる方でございます。慎重で変化は苦手ですが、守る力は抜群です。安心感のある関係を、じっくり育てていけるお相手でございます。贈り物は実用的なものほど喜ばれる、堅実な方でもあります。",
"太陰":"繊細で優しく、感受性の豊かな方でございます。人の気持ちを細やかに察してくれます。不安になりやすい面もございますので、安心できる言葉をおかけなさい。記念日や何気ない日付を覚えていてくれる、細やかな愛情の持ち主でございます。",
"貪狼":"多才で社交的、共にいて楽しい方でございます。好奇心が旺盛で、人に惹かれる華やかさをお持ちです。刺激を愛する分、新しい体験を共に楽しむほど関係はいつも新鮮に保たれます。束縛を嫌いますので、適度な距離感が長続きの秘訣でございます。",
"巨門":"頭が良く観察力のある、知的な方でございます。言葉に力がある分、言い方で誤解されることもございます。心は誠実ですので、じっくり話を聞いて差し上げなさい。信頼は深まります。皮肉っぽく聞こえる言葉も、実は照れ隠しであることが多いのでございます。",
"天相":"誠実で面倒見が良く、協調性のある方でございます。人との間を取り持つことが上手で、周囲から信頼されています。合わせすぎて疲れぬよう、気遣って差し上げなさい。あなたの味方でいることが、この方の何よりの喜びとなるのでございます。",
"天梁":"温厚で慈愛に満ちた、落ち着いた方でございます。困っている人を放っておけない優しさが魅力です。少し説教くさいところも、愛情の裏返しとお受け取りなさい。困った時に真っ先に頼れる、安心感のある存在でございます。",
"七殺":"決断力と行動力のある、頼もしい方でございます。裏表がなく真っ直ぐで、己の力で道を切り開く方です。束縛を嫌いますので、自由を尊重し合える関係が長続きいたします。いざという時の頼もしさは、十四主星の中でも随一でございます。",
"破軍":"自由奔放で活力に満ちた、改革者の方でございます。新しいものを心から愛し、人生の変化も多めです。その大胆さに振り回されすぎず、基盤を支えて差し上げなさい。輝きは増します。退屈な日常を共に面白く変えていけるお相手でございます。"};

// 相性鑑定の結果ページ
function personStar(date,star,gender,hour){
if(star)return star;
if(date)return buildChart(date,hour||"",gender||"other").mainStars[0];
return null;
}
const EL_REL={"木火":1,"火土":1,"土金":1,"金水":1,"水木":1,"木土":-1,"土水":-1,"水火":-1,"火金":-1,"金木":-1};
const BLOOD_PAIR={"AA":6,"AB":2,"AO":7,"AAB":4,"BB":5,"BO":3,"BAB":8,"OO":7,"OAB":3,"ABAB":6};
function renderAisho(){
const root=$("result-root");const data=loadData("shibito:aisho");
if(!data){root.innerHTML=noDataHtml();return}
let aStar,bStar;
try{
aStar=personStar(data.aDate,data.aStar,data.aGender,data.aHour);
bStar=personStar(data.bDate,data.bStar,data.bGender,data.bHour);
}catch(err){root.innerHTML=`<section class="frame"><h2>星辰の声が届きませんでした</h2><p class="center">${esc(err.message)}</p><div class="actions"><a class="btn" href="index.html#aisho">もう一度占う</a></div></section>`;return}
const a=STAR_INFO[aStar],b=STAR_INFO[bStar];
const rel=a.el===b.el?0:(EL_REL[a.el+b.el]||EL_REL[b.el+a.el]||0);
const bloodKey=[data.aBlood,data.bBlood].filter(Boolean).sort().join("");
const seed=hashCode(aStar+bStar+data.aDate+data.bDate+bloodKey+(data.aGender||"")+(data.bGender||""));
let score=72+rel*9+(BLOOD_PAIR[bloodKey]||0)+(seed%13)-6;
score=Math.max(52,Math.min(98,score));
const relText=rel>0?"二人の星の五行は、一方が他方を生かす相生の巡りにあります。共にいることで、互いの運気が底上げされる、恵まれた組み合わせでございます。":
rel<0?"二人の星の五行には、ぶつかり合う相剋の気が含まれています。されど相剋とは、刺激し合って成長する縁でもあります。主導権を奪い合うことは厳禁です。それぞれの役目を定めることが鍵となります。":
"二人の星は同じ五行の色を帯び、価値観の根が似ています。安らぎのある関係になりやすい一方、似た者同士の意地の張り合いは厳禁です。";
const partnerCall=data.bGender==="male"?"彼":data.bGender==="female"?"彼女":"お相手";
const genderText=(data.aGender&&data.bGender&&data.aGender!=="other"&&data.bGender!=="other")?(data.aGender!==data.bGender?"陰と陽、二つの巡りが交わる縁でございます。":"同じ巡りの気が重なり、共鳴し合う縁でございます。"):"";
const text=`${aStar}をもつあなたと、${bStar}のある${partnerCall}が結ばれる、あなただけの縁でございます。星の理に目を向けられたあなたの知性と審美眼に敬意を表し、二つの命盤に刻まれた縁の形を読み解いてまいります。${genderText}${relText}${aStar}を宿すあなたは${a.love}。${bStar}を宿す${partnerCall}は${b.love}。最初の惹かれ合いは、互いに己にない色を持っていることから生まれます。縁が長く続くかどうかは、日常の小さな約束を守れるか、相手の心の波を責めずに待てるかにかかっています。争いが起きた時ほど、急いで結論を出すことは厳禁です。一晩置いて星の巡りを待ちなさい。それだけで、二人の縁は一段と安定いたします。`;
const pairEl=rel>0?b.el:a.el;
const themeColor=themeColorFor(aStar+bStar,(data.aDate||"")+"|"+(data.bDate||""),pairEl);
const subColor=subColorFor(aStar+bStar,(data.aDate||"")+"|"+(data.bDate||""),pairEl,todayKey(),themeColor);
let mirrorsHtml="";
try{
const mkMirror=(date,gender,blood,label,pref="",hour="")=>{
if(!date)return `<figure class="mirror-fig"><figcaption>${label}</figcaption><p class="muted center">生年月日をお入れいただくと、八角鏡の命盤が映ります。</p></figure>`;
const ch=buildChart(date,hour||"",gender||"other");
const img=drawMirror(ch,{date,hour:hour||"",gender:gender||"female",blood:blood||"",pref:pref||""},document.createElement("canvas"));
const dp=date.split("-").map(Number);
const dateJp=dp.length===3?`${dp[0]}年${dp[1]}月${dp[2]}日`:"";
return `<figure class="mirror-fig"><figcaption>${label}<span class="mirror-caption-date">${SHARED_VIEW?"":dateJp}（${ch.borrowed?"命宮は空宮・対宮主星":"命宮主星"} ${esc(ch.mainStars.join("・"))}）</span></figcaption><img class="mirror" src="${img}" alt="${label}の八角鏡・命盤画像"><p class="center"><a class="btn sub save-mirror" href="${img}" download="shibitojapan-meiban-${label==="あなたの命盤"?"you":"partner"}.png">命盤画像を保存する</a></p></figure>`;
};
const personalityHtml="<h3>"+partnerCall+"の性格</h3><p>"+esc(PARTNER_PERSONALITY[bStar]||"")+"</p>";
let fuHtmlA="",fuHtmlB="",kakuHtmlA="",kakuHtmlB="";
try{
const ca=data.aDate?buildChart(data.aDate,data.aHour||"",data.aGender||"other"):null;
const cb=data.bDate?buildChart(data.bDate,data.bHour||"",data.bGender||"other"):null;
const dedOf=ch=>{if(!ch)return "";const fu=ch.palaces.find(p=>p.name==="夫妻宮");return (fu&&fu.main[0]&&(STAR_PALACE[fu.main[0]]||{})["夫妻宮"])||"";};
const dedA=dedOf(ca),dedB=dedOf(cb);
if(dedA)fuHtmlA=`<h3>あなたの夫妻宮が語る縁</h3><p>${dedA}</p>`;
if(dedB)fuHtmlB=dedB===dedA?`<h3>${partnerCall}の夫妻宮が語る縁</h3><p>${partnerCall}の夫妻宮にも、あなたと同じ星の巡りが刻まれております。同じ色を持つ者同士、互いの気持ちが手に取るように分かる縁でございます。</p>`:`<h3>${partnerCall}の夫妻宮が語る縁</h3><p>${dedB}</p>`;
if(ca)kakuHtmlA=kakkyokuCardsHtml(ca,1,0,"あなた");
if(cb){const kakA=ca?detectKakkyoku(ca):[],kakB=detectKakkyoku(cb);
kakuHtmlB=(kakB.length>0&&kakA.some(k=>k.name===kakB[0].name))?`<h3>${partnerCall}の特別な星の組み合わせ</h3><p>${partnerCall}の命盤にも、あなたと同じ特殊格「${esc(kakB[0].name)}」が刻まれております。同じ星の組み合わせを持つ者同士、才能の在り処が響き合う縁でございます。</p>`:kakkyokuCardsHtml(cb,1,2,partnerCall);}
}catch(e){}
mirrorsHtml=personalityHtml
+`<h3>二人の八角鏡・命盤</h3>`
+mkMirror(data.aDate,data.aGender,data.aBlood,"あなたの命盤",data.aPref,data.aHour)+fuHtmlA
+mkMirror(data.bDate,data.bGender,data.bBlood,partnerCall+"の命盤",data.bPref,data.bHour)+fuHtmlB
+kakuHtmlA+kakuHtmlB;
}catch(e){mirrorsHtml=""}
const shareText=`命宮主星「${aStar}」×「${bStar}」の縁の深さは${score}点、二人のテーマカラーは「${themeColor.color}」、今日のサブカラーは「${subColor.color}」でした。紫微斗数・二人の命盤相性鑑定｜紫微斗JAPAN`;
const orbit=`<div class="aisho-hero" role="img" aria-label="${esc(aStar)}と${esc(bStar)}、二つの星が陰陽の周りを巡る運命の図"><span class="aisho-star aisho-star-a">${esc(aStar)}</span><span class="aisho-star aisho-star-b">${esc(bStar)}</span><span class="aisho-pair">${esc(aStar)} × ${esc(bStar)}</span></div>`;
root.innerHTML=`
<section class="frame">
<h2>二人の縁の読み解き</h2>
${(data.aDate&&!data.aHour)||(data.bDate&&!data.bHour)?`<p class="center muted">${HOUR_UNKNOWN_NOTE}</p>`:""}
${orbit}
${scoreRing(score,"縁の深さ")}
${paragraphs(text)}
${mirrorsHtml}
${colorCardHtml({label:"二人のテーマカラー",color:themeColor},{label:"今日のサブカラー",color:subColor},`二人の命宮主星「${aStar}」と「${bStar}」の五行から導いた、二人だけの色でございます。`)}
${luckyItemCard(themeColor)}
<h3>占い師より一言</h3>
<p>${score>=85?"宿命的な惹かれ合いでございます。素直な心を言葉にすれば、縁は一気に深まります。":score>=70?"育てるほどに良くなる縁でございます。相手の歩みを尊重することが、開運の鍵となります。":"刺激の強い組み合わせでございます。距離の取り方を誤ることは厳禁です。心得れば、長く続く縁となります。"}</p>
<p class="center"><a href="glossary.html">詳しい紫微斗数の用語集はこちら</a></p>
${shareButtons(shareText,{kind:"aisho",label:"無料・相性鑑定",
headline:aStar+" × "+bStar,sub:"二人の命宮主星",
score:score,scoreLabel:"縁の深さ",lines:[],lucky:themeColor,luckyLabel:"二人のテーマカラー",payload:data,fallbackUrl:SITE_URL+"#aisho"})}
<h3>二人の命盤が重なる時</h3>
<p>夫妻宮に宿る星、三方四正の巡り、大限と流年の交わり、そして化禄と化忌の重なり――二人の宿命が強く交わる時期は、すでに二つの命盤に刻まれております。その時期がいつ訪れ、どう動けば縁が実りへ変わるのか。ここから先は、相性完全版にて余すところなくお明かしいたします。</p>
${paidFunnelHtml("aisho")}
${paidFunnelHtml("unmei")}
${paidFunnelHtml("reki")}
</section>`;
}

// 本日の運勢の結果ページ
function renderDaily(){
const root=$("result-root");const data=loadData("shibito:daily")||{date:"",gender:"female",hour:""};
const now=SHARED_ASOF?new Date(SHARED_ASOF+"T12:00:00+09:00"):new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Tokyo"}));
const todayStr=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
const lunar=lunarOf(todayStr);
const rokuyo=mod(lunar.month+lunar.day,6);
let chart=null,horoscope=null;
if(data.date){
try{
chart=buildChart(data.date,data.hour,data.gender);
horoscope=chart.raw.horoscope(todayStr);
}catch(e){chart=null;horoscope=null}
}
const seed=hashCode(todayStr+(data.date||"")+(chart?chart.mainStars.join(""):""));
let score=55+(seed%44);
let ryuText="";
if(horoscope){
const daily=horoscope.daily;
const dailyMingIndex=daily.palaceNames.findIndex(n=>jpPalaceName(n)==="命宮");
const originalPalace=chart.palaces.find(p=>p.branch===BRANCHES.indexOf(chart.raw.palaces[dailyMingIndex]?.earthlyBranch))||chart.ming;
const mutagen=daily.mutagen.map(jpName);
ryuText=`本日の流日命宮は、あなたの${originalPalace.name}に重なります。流日の化禄は${mutagen[0]}、化忌は${mutagen[3]}に宿り、${mutagen[0]}の働きが今日の追い風となります。ただし、${mutagen[3]}の分野で焦って決断することは厳禁です。迷わず手を引き、整える日に充てなさい。大限の巡りでは、あなたの${jpPalaceName(chart.raw.palaces[horoscope.decadal.index]?.name||"命宮")}が中心にあります。`;
if(originalPalace.name==="命宮"||originalPalace.name==="官禄宮"||originalPalace.name==="財帛宮")score=Math.min(98,score+5);
}
const hours=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
const luckyIdx=seed%12;
const caution=["言葉の行き違い","勢いに任せた買い物","約束の刻","体からの小さな知らせ","SNSでの言葉","身近な人への甘え"][seed%6];
const rokuyoText=["安定と始まりの気が満ち、物事を始めるのに向いた一日でございます。","言葉の行き違いを慎み、確認を丁寧にすることで運が守られる一日でございます。","先手必勝の流れが満ち、迷うより先に動くことで結果を引き寄せる一日でございます。","人との縁が広がりやすく、紹介や出会いが運を運ぶ一日でございます。","焦らず後手に回ることで、かえって良き結果を引き寄せる一日でございます。","静かに整えることが吉となり、無理な勝負を避けるべき一日でございます。"][rokuyo];
const text=`星の理を読み解く知性と審美眼をお持ちのあなたへ、本日、あなたの命盤に刻まれた巡りをお伝えいたします。本日は${ROKUYO[rokuyo]}。${rokuyoText}${ryuText}本日の総合運は${score>=85?"大きな追い風を受ける":score>=70?"穏やかに上向く":score>=60?"静かに整っていく":"慎重に守りを固める"}流れでございます。勝負の刻は${hours[luckyIdx]}の刻（${["23〜1","1〜3","3〜5","5〜7","7〜9","9〜11","11〜13","13〜15","15〜17","17〜19","19〜21","21〜23"][luckyIdx]}時）前後でございます。大切な連絡や決断は、その刻に寄せることで流れに乗りやすくなります。慎むべきは${caution}でございます。本日、ここを疎かにすることは厳禁です。無理に結果を取りに行くよりも、明日の己が喜ぶ小さな支度を一つ仕込むことが、運を味方につける近道となります。`;
const themeColor=chart?themeColorFor(chart.mainStars.join(""),data.date,STAR_INFO[chart.mainStars[0]]?.el):null;
const subColor=chart?subColorFor(chart.mainStars.join(""),data.date,STAR_INFO[chart.mainStars[0]]?.el,todayStr,themeColor):subColorFor("daily","",null,todayStr,null);
const shareText=`${chart?(chart.borrowed?`私の命宮は空宮で、対宮の主星は「${chart.mainStars.join("・")}」、`:`私の命宮主星は「${chart.mainStars.join("・")}」、`):""}今日（${ROKUYO[rokuyo]}）の運勢は${score}点、今日のサブカラーは「${subColor.color}」でした。本日の命盤運勢｜紫微斗JAPAN`;
const hourLine=`<h3>勝負の刻</h3><div class="hour-line">`+hours.map((h,i)=>
`<div class="hour-cell${i===luckyIdx?" now":""}">${h}時</div>`).join("")+`</div>`;
root.innerHTML=`
<section class="frame">
<h2>本日の命盤運勢</h2>
<p class="center muted">${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日／${ROKUYO[rokuyo]}</p>
${chart?hourUnknownNote(chart):""}
${scoreRing(score,"本日の総合運")}
${hourLine}
<h3>本日の総合運・勝負の刻・慎むべきこと</h3>
${paragraphs(text)}
${colorCardHtml({label:"今日のサブカラー",color:subColor},themeColor?{label:"あなたの人生のテーマカラー",color:themeColor}:null,chart?`${chart.borrowed?"対宮（遷移宮）の主星":"命宮主星"}「${chart.mainStars.join("・")}」と、本日の流日の巡りから導いた、今日だけの添え色でございます。`:"本日の暦の巡りから導いた、今日だけの添え色でございます。生年月日をお入れいただくと、あなたのテーマカラーに寄せたサブカラーをお伝えいたします。")}
${luckyItemCard(subColor)}
${chart?"":'<p class="center muted">生年月日をお入れいただくと、流日まで重ねた鑑定をお伝えいたします。</p>'}
<p class="center"><a href="glossary.html">詳しい紫微斗数の用語集はこちら</a></p>
${shareButtons(shareText,{kind:"daily",label:"無料・本日の運勢",
headline:"本日の総合運",
sub:(now.getMonth()+1)+"月"+now.getDate()+"日・"+ROKUYO[rokuyo]+" ／ 勝負の刻 "+hours[luckyIdx]+"の刻",
score:score,scoreLabel:"本日の総合運",
lines:chart?[(chart.borrowed?"対宮主星「":"命宮主星「")+chart.mainStars.join("・")+"」"]:[],
lucky:subColor,luckyLabel:"今日のサブカラー",payload:data,fallbackUrl:SITE_URL+"#daily"})}
${paidFunnelHtml("reki","明日より先、一年分（365日）の吉凶、勝負の日、恋に追い風の日、運気の波の暦はこちら")}
${paidFunnelHtml("unmei")}
</section>`;
}

// 風水の結果ページ（色は住まい向けの「今日の吉色＝サブカラー」）
function renderFengshui(){
const root=$("result-root");const data=loadData("shibito:fengshui");
if(!data){root.innerHTML=noDataHtml();return}
const{room,dir,air}=data;
const now=SHARED_ASOF?new Date(SHARED_ASOF+"T12:00:00+09:00"):new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Tokyo"}));
const todayStr=`${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;
const lucky=subColorFor("fengshui|"+room+"|"+dir,"",null,todayStr,null);
const goodDir={"玄関":["北","東","南東"],"寝室":["北","西","北西"],"リビング":["南","南東","東"],"仕事部屋":["北西","西","北"],"台所":["東","南東","北"]}[room]||[];
const dirGood=goodDir.includes(dir);
let score=68+(dirGood?16:-6)+(air==="good"?12:air==="dark"?-14:0);
score=Math.max(38,Math.min(98,score));
const advice="住まいに目を向けられたあなたの知性と審美眼に敬意を表し、あなたの住まいに刻まれた気の巡りをお伝えいたします。"+(air==="dark"?"まずは滞った物を減らし、光と風を通すことが最優先でございます。暗く淀んだ場所に物を溜め込むことは厳禁です。迷わず手放し、光と風を通しなさい。運は、淀んだ場所に長く留まることができません。":
dirGood?`${room}が${dir}に座する配置は、気の巡りと相性の良い組み合わせでございます。清らかさと明るさを保てば、良き気はさらに巡ります。`:
`${room}の${dir}という配置は、工夫次第で運を整えられます。鏡や植物、色の力を借りて、気の巡りを補いなさい。`);
const dirs=["北","北東","東","南東","南","南西","西","北西"];
const angle=dirs.indexOf(dir)*45;
const compass=`<svg class="compass" viewBox="0 0 320 320" role="img" aria-label="${esc(room)}の方位 ${esc(dir)} を示す羅盤">
<circle cx="160" cy="160" r="150" fill="#17102e" stroke="#d4af37" stroke-width="3"/>
<circle cx="160" cy="160" r="122" fill="none" stroke="#8e1632" stroke-width="2"/>
<circle cx="160" cy="160" r="92" fill="none" stroke="rgba(212,175,55,.6)" stroke-dasharray="4 6"/>
${dirs.map((d,i)=>{const a=(i*45-90)*Math.PI/180;const x=160+132*Math.cos(a),y=160+132*Math.sin(a);
return `<text x="${x}" y="${y+6}" text-anchor="middle" fill="${d===dir?"#ffe9a8":"#cbbf9f"}" font-size="${d.length>1?17:20}" font-weight="${d===dir?"bold":"normal"}">${d}</text>`}).join("")}
<g transform="rotate(${angle} 160 160)"><polygon points="160,52 176,160 144,160" fill="#c02747" stroke="#d4af37"/><polygon points="160,268 176,160 144,160" fill="#3a2568" stroke="#d4af37"/></g>
<circle cx="160" cy="160" r="30" fill="#0d0a1a" stroke="#d4af37" stroke-width="2"/>
<text x="160" y="170" text-anchor="middle" fill="#f1d98a" font-size="24">☯</text></svg>`;
const shareText=`今日の吉色（サブカラー）は「${lucky.color}」、${room}の住まいの気は${score}点でした。風水・家相占い｜紫微斗JAPAN`;
root.innerHTML=`
<section class="frame">
<h2>住まいの気の読み解き</h2>
${compass}
<p class="center muted">${esc(room)}（${esc(dir)}）</p>
${scoreRing(score,"住まいの気")}
${paragraphs(advice)}
${colorCardHtml({label:"今日の吉色（サブカラー）",color:lucky},null,"住まいの方位と本日の巡りから導いた、今日の添え色でございます。玄関や部屋の小物、身につけるものに取り入れれば、気の巡りは整いやすくなります。")}
${luckyItemCard(lucky)}
${shareButtons(shareText,{kind:"fengshui",label:"無料・風水／開運",
headline:"住まいの気",sub:room+"・"+dir,
score:score,scoreLabel:"住まいの気",lines:[],lucky:lucky,luckyLabel:"今日の吉色（サブカラー）",payload:data,fallbackUrl:SITE_URL+"#fengshui"})}
${paidFunnelHtml("reki","住まいの気とあわせて、日々の運勢と最強開運日を13ヶ月先まで見渡す暦はこちら")}
${paidFunnelHtml("unmei")}
</section>`;
}


// 本日の星の巡り（日替わり枠）とお気に入り
(function(){
if(typeof document==="undefined")return;
const el=document.getElementById("today-fortune");
if(el){
try{
const now=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Tokyo"}));
const ds=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
const lunar=lunarOf(ds);const rokuyo=ROKUYO[mod(lunar.month+lunar.day,6)];
const ROKUYO_TEXT={"大安":"何事にも吉とされる大安。新しい一歩を踏み出すのにふさわしい日でございます。","友引":"友を引く日とされ、朝夕は吉、昼は慎みが吉とされます。人との縁を大切にお過ごしなさい。","先勝":"先んずれば勝つ先勝。午前中に動くことで運が開けます。","先負":"先んずれば負ける先負。焦らず、午後からゆっくり動くのが吉でございます。","赤口":"赤口は、昼のひとときだけが吉とされる日。言葉を慎み、穏やかにお過ごしなさい。","仏滅":"仏滅は、物事を始めるには慎みの日。静かに整え、次の一歩に備えなさい。"};
const rokuyoText=ROKUYO_TEXT[rokuyo]||"";
const dateEl=document.getElementById("today-date");
if(dateEl)dateEl.textContent=`${now.getFullYear()}年${now.getMonth()+1}月${now.getDate()}日・${rokuyo}――今日の運勢を、星辰の巡りから読み解きます。`;
const renderToday=(anniv)=>{
el.innerHTML=`本日は<strong>${rokuyo}</strong>。${esc(rokuyoText)}${anniv?` また今日は<strong>${esc(anniv)}</strong>でもあります（出典：Wikipedia）。星の巡りと重ねて、今日という一日をお味わいなさい。`:""} あなたの命盤に刻まれた総合運・勝負の刻・慎むべきことは、本日の命盤・デイリー運勢にて無料でお伝えいたします。`;
};
renderToday("");
try{
// 今日の記念日はWikipediaの日付ページ「記念日・年中行事」から取得します。
// 取得できない場合は、上の六曜の文章のみを表示します。
const title=`${now.getMonth()+1}月${now.getDate()}日`;
const wikiApi=`https://ja.wikipedia.org/w/api.php?action=parse&format=json&origin=*&page=${encodeURIComponent(title)}`;
fetch(`${wikiApi}&prop=sections`).then(r=>r.json()).then(j=>{
const sections=j&&j.parse&&j.parse.sections;if(!sections)return null;
const sec=sections.find(s=>s.line==="記念日・年中行事");if(!sec)return null;
return fetch(`${wikiApi}&prop=text&disableeditsection=1&section=${encodeURIComponent(sec.index)}`).then(r=>r.json());
}).then(j=>{
const html=j&&j.parse&&j.parse.text&&j.parse.text["*"];if(!html)return;
const doc=new DOMParser().parseFromString(html,"text/html");
const items=Array.from(doc.querySelectorAll(".mw-parser-output>ul>li")).map(li=>{
const clone=li.cloneNode(true);
clone.querySelectorAll("dl,ul,ol,sup,.reference").forEach(n=>n.remove());
return clone.textContent.replace(/（\s+/g,"（").replace(/\s+）/g,"）").replace(/\s+/g," ").trim();
}).filter(x=>x&&x.length<=30&&!x.startsWith("以下")&&!x.includes("。"));
if(items.length)renderToday(items.slice(0,2).join("・"));
}).catch(()=>{});
}catch(e){}
}catch(e){}
}
const fav=document.getElementById("fav-btn");
if(fav)fav.addEventListener("click",async()=>{
const note=document.getElementById("fav-note");
try{
if(navigator.share){await navigator.share({title:document.title,url:location.href});return}
throw new Error("no share");
}catch(e){
if(note)note.textContent="iPhoneのSafariでは、画面下の共有ボタンから「お気に入りに追加」または「ホーム画面に追加」をお選びください。毎朝の星の巡りをすぐ開けます。";
}
});
})();

// ===== 生年月日の引き継ぎ（無料鑑定共通） =====
function saveProfile(p){try{localStorage.setItem("shibito:profile",JSON.stringify(p));}catch(e){}}
function loadProfile(){try{return JSON.parse(localStorage.getItem("shibito:profile")||"null");}catch(e){return null;}}
delegateOnce("profile-submit",document,"submit",e=>{
  const v=id=>{const el=document.getElementById(id);return el?el.value:"";};
  if(v("birth-date"))saveProfile({date:v("birth-date"),hour:v("birth-hour"),gender:v("gender"),blood:v("blood"),pref:v("prefecture")==="その他（海外など）"?(v("prefecture-other")||v("prefecture")):v("prefecture")});
  else if(v("a-date"))saveProfile({date:v("a-date"),hour:v("a-hour"),gender:v("a-gender"),blood:v("a-blood"),pref:v("a-pref")==="その他（海外など）"?(v("a-pref-other")||v("a-pref")):v("a-pref")});
  else if(v("daily-date"))saveProfile({date:v("daily-date"),hour:v("daily-hour"),gender:v("daily-gender"),blood:"",pref:""});
},true);
document.addEventListener("DOMContentLoaded",()=>{
  const p=loadProfile();if(!p)return;
  const set=(id,val)=>{const el=document.getElementById(id);if(el&&val&&!el.value)el.value=val;};
  set("birth-date",p.date);set("birth-hour",p.hour);set("gender",p.gender);set("blood",p.blood);
  if(p.pref&&!PREFECTURES.includes(p.pref)){const sel=document.getElementById("prefecture");if(sel){sel.value="その他（海外など）";const w=document.getElementById("prefecture-other-wrap");if(w)w.hidden=false;const o=document.getElementById("prefecture-other");if(o)o.value=p.pref;}}
  else set("prefecture",p.pref);
  set("a-date",p.date);set("a-hour",p.hour);set("a-gender",p.gender);set("a-blood",p.blood);
  if(p.pref&&!PREFECTURES.includes(p.pref)){const sel=document.getElementById("a-pref");if(sel){sel.value="その他（海外など）";const w=document.getElementById("a-pref-other-wrap");if(w)w.hidden=false;const o=document.getElementById("a-pref-other");if(o)o.value=p.pref;}}
  else set("a-pref",p.pref);
  set("daily-date",p.date);set("daily-hour",p.hour);set("daily-gender",p.gender);
});

// ===== 宮の読み（無料鑑定で使用） =====
const PALACE_THEME={
"命宮":"生まれ持った宿命と性分","兄弟宮":"兄弟姉妹・身近な仲間との縁","夫妻宮":"恋愛・結婚・パートナー像",
"子女宮":"子ども・後進・楽しみとの縁","財帛宮":"金運・財を築くルート","疾厄宮":"健康・心身の整え方",
"遷移宮":"外の世界・移動・出会いの運","交友宮":"友人・部下・人脈の巡り","官禄宮":"仕事・天職・成功の法則",
"田宅宮":"住まい・家庭の基盤・不動産運","福徳宮":"心の豊かさ・趣味・精神の安らぎ","父母宮":"目上・親・学びとの縁"};

const AUX_STAR={
"左輔":"周囲の助けに恵まれ、支えられながら力を発揮します",
"右弼":"陰で支えてくれる存在が現れやすく、縁に助けられます",
"文昌":"学びと文書の才能が光り、資格や知識が武器になります",
"文曲":"芸術的感性と表現力に恵まれ、言葉で人を動かします",
"天魁":"目上や年長者からの引き立てに恵まれます",
"天鉞":"困った時に助け舟が現れる、貴人の縁があります",
"禄存":"財を守る力が強く、蓄えが着実に増えていきます",
"天馬":"移動や変化の中で運が開け、動くほど好機が訪れます",
"擎羊":"勢いと勝負強さがありますが、衝突には慎みが求められます",
"陀羅":"粘り強さがある反面、物事が長引きやすい面もあります",
"火星":"情熱的で瞬発力がありますが、熱くなりすぎには慎みが求められます",
"鈴星":"内に秘めた情熱があり、ここぞという時に力を出します",
"地空":"発想が自由で独創的ですが、形に残す工夫が鍵です",
"地劫":"波乱を乗り越える力があり、逆境で真価を発揮します"};
const PALACE_INTROS=[
(p,s)=>`🔸 ${p}には${s}が宿ります。`,
(p,s)=>`🔸 ${p}を映す星は${s}。この配置が、あなたの巡りの色を決めるのでございます。`,
(p,s)=>`🔸 あなたの命盤の中で${p}に位置するのは${s}でございます。`,
(p,s)=>`🔸 ${p}の星辰は${s}。ここから読み解けることがございます。`,
(p,s)=>`🔸 ${s}が${p}に宿る命盤でございます。その意味を、ここにお明かしいたします。`,
(p,s)=>`🔸 ${p}に座するのは${s}でございます。`,
(p,s)=>`🔸 ${s}の光が${p}を照らしております。`,
(p,s)=>`🔸 ${p}の巡りは${s}が司っております。`,
(p,s)=>`🔸 あなたの命盤では、${p}に${s}が刻まれております。`,
(p,s)=>`🔸 ${p}を見れば、${s}の姿が浮かび上がります。`,
(p,s)=>`🔸 ${s}は${p}に宿り、静かに力を蓄えております。`,
(p,s)=>`🔸 ${p}の星辰を司るのは${s}でございます。`];
const PALACE_CLOSINGS=[
"星の力を活かす鍵は、無理に抗わず、巡りの良い時期に一歩を踏み出すことです。",
"この配置は、焦らず育てるほどに実を結ぶ巡りです。",
"巡りの波を味方につけることが、この宮の開運の要となります。",
"星の示す方向へ素直に進むことで、運気は静かに開けていきます。",
"この宮の力は、日常の小さな選択の積み重ねで大きく育ちます。"];
let variantSeed="";
const usedVariants=new Set();
function pickVariant(list,key){
  let h=0;const str=variantSeed+"|"+key;
  for(let i=0;i<str.length;i++)h=(h*31+str.charCodeAt(i))>>>0;
  let idx=h%list.length;
  const tag=list===PALACE_INTROS?"intro":"close";
  // 同じ鑑定書の中で同じ言い回しが重ならないよう、使った型は避ける
  for(let n=0;n<list.length&&usedVariants.has(tag+idx);n++)idx=(idx+1)%list.length;
  usedVariants.add(tag+idx);
  return list[idx];
}
const SIHUA_MEANING={"化禄":"恵みと財の巡りが集まります","化権":"力と主導権が強まります","化科":"名声と学びの縁が開きます","化忌":"課題と向き合うことで大きく育ちます"};
const BRANCH_ELEMENT=["水","土","木","木","土","火","火","土","金","金","土","水"];
const ELEMENT_TONE={"木":"伸びやかに育つ","火":"明るく広がる","土":"着実に積み重なる","金":"磨かれて形になる","水":"しなやかに巡る"};
const BRIGHTNESS_TONE={"廟":"輝きが最も強く、その力が存分に発揮されます","旺":"輝きが強く、力強く働きます","得":"力を得て、安定して働きます","利":"流れに乗り、利を得やすい位置でございます","平":"穏やかに均され、静かに働きます","不":"力を蓄える時期で、経験とともに育ちます","陥":"力を抑えられていますが、経験を重ねるほどに輝きを取り戻します"};
const STAR_PALACE={"紫微": {"命宮": "帝王の星・紫微が命宮に宿るあなたは、生まれながらの品格と統率力を持つ人でございます。周囲から自然と頼られ、責任ある立場でこそ輝きます。プライドを守りつつ、人の意見にも耳を傾けると運がさらに開けます。", "兄弟宮": "紫微が兄弟宮にあると、兄弟姉妹や身近な仲間の中に、頼れる格の高い存在がいます。あなた自身も仲間内ではまとめ役になりがちです。対等な関係を心がけると、長く良い縁が続きます。", "夫妻宮": "紫微が夫妻宮にあると、品格があり頼りがいのあるパートナーに惹かれます。相手は仕事でも家庭でも主導権を持ちたがる方でございます。互いの立場を尊重し合えば、格の高い夫婦関係を築けます。", "子女宮": "紫微が子女宮にあると、子どもや後進は自立心が強く、将来、長として育つ素質を持ちます。あなたも教育には熱心です。押しつけず見守る姿勢が、子どもの才能を大きく伸ばします。", "財帛宮": "紫微が財帛宮にあると、地位や肩書きに伴って財が入ってくる巡りでございます。大きな組織や公的な仕事と相性が良く、信用がそのまま収入になります。見栄のための出費だけは控えめにしなさい。", "疾厄宮": "紫微が疾厄宮にあると、体力は比較的安定していますが、責任感の強さから無理をしがちです。頭や目、血圧まわりのケアを意識してなさい。休むことも仕事のうちと割り切ることが大切です。", "遷移宮": "紫微が遷移宮にあると、外の世界で評価されやすく、移動や転居が運を開きます。知らない土地でも堂々と振る舞える強さがあります。礼儀正しい態度が、貴人の助けを引き寄せます。", "交友宮": "紫微が交友宮にあると、友人や部下の中に実力者が多く、人脈が財産になります。あなたも面倒見の良い長として慕われます。上下関係を意識しすぎず、対等に接すると縁が深まります。", "官禄宮": "紫微が官禄宮にあると、管理職や経営など人を率いる仕事で大成しやすい命盤でございます。組織の中で出世する力があり、公的な分野とも相性が良いでしょう。決断力を磨くことが成功の鍵です。", "田宅宮": "紫微が田宅宮にあると、住まいや不動産に恵まれ、格のある家に住む縁があります。家庭内ではあなたが中心となりやすいでしょう。住環境を整えることが、家族全体の運気を上げます。", "福徳宮": "紫微が福徳宮にあると、心の豊かさや品格のある趣味を楽しめる人でございます。精神的な満足を大切にし、良いものに触れることで運が整います。孤独な時間も、あなたには必要な充電です。", "父母宮": "紫微が父母宮にあると、親や目上は威厳があり、社会的に立派な存在であることが多いでしょう。引き立てにも恵まれます。素直に教えを受ける姿勢が、あなたの格をさらに高めます。"}, "天機": {"命宮": "知恵の星・天機が命宮に宿るあなたは、頭の回転が速く好奇心旺盛な人でございます。変化に強く、計画を立てるのが得意です。考えすぎて迷う時は、まず小さく動いてみることが開運の鍵になります。", "兄弟宮": "天機が兄弟宮にあると、兄弟姉妹や仲間との会話が刺激的で、情報交換が活発です。相談相手として頼られることも多いでしょう。意見がぶつかる時は、少し距離を置くと関係が保てます。", "夫妻宮": "天機が夫妻宮にあると、知的で会話の合うパートナーに惹かれます。変化のある関係を楽しめる一方、気持ちが移ろいやすい面もあります。共通の趣味や学びが、二人の絆を強くします。", "子女宮": "天機が子女宮にあると、子どもや後進は好奇心旺盛で、学ぶことを心から愛しておられます。あなたも一緒に楽しみながら育てる方でございます。飽きっぽさを責めず、興味の芽を摘まないことが大切です。", "財帛宮": "天機が財帛宮にあると、知恵や技術、情報で財を生む巡りでございます。副業や複数の収入源とも相性が良いでしょう。ただし投機的な動きは波が大きいので、計画的な運用を心がけなさい。", "疾厄宮": "天機が疾厄宮にあると、神経が繊細で、考えすぎから疲れやすい傾向があります。睡眠と休息を意識的に取ることが大切です。手足や関節まわりのケアも、日常に取り入れると良いでしょう。", "遷移宮": "天機が遷移宮にあると、移動や変化の中で運が開けます。新しい環境への適応が早く、旅や出張が好機を運びます。計画を立てて動くことで、外の世界での評価が高まっていきます。", "交友宮": "天機が交友宮にあると、友人関係は幅広く、情報通の仲間に恵まれます。相談役として頼られることも多いでしょう。約束の管理を丁寧にすると、人脈がさらに財産になります。", "官禄宮": "天機が官禄宮にあると、企画・IT・教育・研究など、知恵を活かす仕事で輝きます。変化の多い業界ほど力を発揮できるでしょう。専門性を深めることが、キャリアアップの近道です。", "田宅宮": "天機が田宅宮にあると、住まいや引っ越しに変化が多く、環境を変えることで運が動きます。家の中の模様替えも開運につながります。不動産の契約は、条件をよく確認してから進めなさい。", "福徳宮": "天機が福徳宮にあると、知的な趣味や学びが心の栄養になります。考えることが好きで、精神世界にも興味を持ちやすいでしょう。時には頭を休め、ぼんやりする時間も大切にしてなさい。", "父母宮": "天機が父母宮にあると、親や目上は知的で、学びの機会を与えてくれる存在でございます。相談にも乗ってもらいやすいでしょう。意見が合わない時は、理屈でなく気持ちを伝えることが鍵です。"}, "太陽": {"命宮": "太陽が命宮に宿るあなたは、明るく情熱的で、周りを照らす存在でございます。裏表がなく面倒見も良いため、人望が集まります。頑張りすぎて疲れる前に、自分の休息も大切にしてなさい。", "兄弟宮": "太陽が兄弟宮にあると、兄弟姉妹や仲間は明るく活動的で、あなたを引っ張ってくれる存在でございます。あなたも世話焼きになりがちです。感謝を言葉にすると、関係がさらに温かくなります。", "夫妻宮": "太陽が夫妻宮にあると、明るく情熱的なパートナーに惹かれます。相手は社交的で、家庭の太陽のような存在です。互いの活動を応援し合える関係が、長続きの秘訣になります。", "子女宮": "太陽が子女宮にあると、子どもや後進は元気で明るく、周囲を照らす存在に育ちます。あなたも教育に情熱を注ぐ方でございます。子どもの自主性を尊重すると、才能が大きく伸びます。", "財帛宮": "太陽が財帛宮にあると、人脈と評判がそのまま収入につながる巡りでございます。発信や営業など、人前に出る仕事で財が動きます。お金の出入りも大きいので、蓄えの習慣が鍵になります。", "疾厄宮": "太陽が疾厄宮にあると、活力に満ちていますが、無理をすると目や心臓まわりに負担が出やすい傾向です。強い日差しや睡眠不足には注意しなさい。定期的な休息が健康を守ります。", "遷移宮": "太陽が遷移宮にあると、外の世界で輝き、知らない土地でも人気者になれます。移動や海外との縁も運を開きます。明るい挨拶と笑顔が、どこへ行っても味方を作ります。旅先での出会いも大切に。", "交友宮": "太陽が交友宮にあると、友人は明るく面倒見の良い人が多く、交友関係が活発です。あなたも中心的存在になりやすいでしょう。約束を守る誠実さが、信頼をさらに高めます。楽しい時間も増えます。", "官禄宮": "太陽が官禄宮にあると、人前に立つ仕事や社会に貢献する分野で成功しやすい命盤でございます。営業・広報・医療・福祉などと相性が良いでしょう。情熱を注げる目標が原動力になります。", "田宅宮": "太陽が田宅宮にあると、日当たりの良い住まいや、明るい家庭に恵まれる縁があります。家に人を招くことで運が巡ります。住環境を明るく保つことが、家族の運気を上げます。", "福徳宮": "太陽が福徳宮にあると、心が明るく、楽しみを見つけるのが上手な人でございます。趣味やレジャーが精神の栄養になります。時には静かな時間を持ち、心の調和を整えなさい。", "父母宮": "太陽が父母宮にあると、親や目上は明るく活動的で、あなたを応援してくれる存在でございます。特に父親的な存在との縁が強いでしょう。素直に感謝を伝えることで、引き立てが増えます。"}, "武曲": {"命宮": "財と実行力の星・武曲が命宮に宿るあなたは、真面目で頼りがいのある人でございます。約束を守り、結果で示す誠実さが魅力です。言葉が率直な分、柔らかい言い方を意識すると運が開けます。", "兄弟宮": "武曲が兄弟宮にあると、兄弟姉妹や仲間は堅実で、困った時に力になってくれる存在でございます。金銭面の貸し借りは、関係を守るためにも慎重に。互いの自立を尊重すると長く続きます。", "夫妻宮": "武曲が夫妻宮にあると、誠実で頼りがいのあるパートナーに惹かれます。相手は言葉よりも行動で愛を示す方でございます。生活を共に築く意識が、二人の絆を強くしていきます。安心感のある関係です。", "子女宮": "武曲が子女宮にあると、子どもや後進は真面目で努力家に育ちます。あなたも実践的な教育を大切にするでしょう。結果だけでなく過程を褒めることが、子どもの自信につながります。", "財帛宮": "武曲が財帛宮にあると、財を築く力に恵まれた巡りでございます。専門技術や堅実な積み立てで、着実に資産を増やせます。大きな勝負よりも、計画的な運用があなたには向いています。", "疾厄宮": "武曲が疾厄宮にあると、体は丈夫な方ですが、無理を重ねると呼吸器や歯、骨まわりに負担が出やすい傾向です。定期検診を欠かさず、休息も予定に入れることが大切です。無理は厳禁です。", "遷移宮": "武曲が遷移宮にあると、外の世界で実力を認められ、仕事の移動が運を開きます。知らない土地でも地道に信頼を積み上げられます。約束を守る姿勢が、どこでも評価されます。", "交友宮": "武曲が交友宮にあると、友人は堅実で信頼できる人が多く、仕事の縁にも恵まれます。数は多くなくても深い関係を築けます。金銭の貸し借りだけは避けるのが賢明です。長く続く縁です。", "官禄宮": "武曲が官禄宮にあると、金融・技術・専門職など、実務能力が評価される仕事で大成します。資格や技術を磨くほど収入に直結します。地道な努力が、確実な出世につながります。", "田宅宮": "武曲が田宅宮にあると、不動産や住まいの基盤を堅実に築ける縁があります。マイホーム取得にも向いた巡りです。大きな買い物は計画的に進めると、資産として残ります。家族も安心できます。", "福徳宮": "武曲が福徳宮にあると、心の安定は「形に残るもの」から得られます。貯蓄やコレクションなど、積み上がる楽しみが向いています。時には損得を離れて楽しむ時間も大切です。", "父母宮": "武曲が父母宮にあると、親や目上は厳しくも誠実で、実践的な教えを与えてくれる存在でございます。反発したくなる時もありますが、その教えが後で役立ちます。感謝を忘れないことが鍵です。"}, "天同": {"命宮": "天同が命宮にあるあなたは、穏やかで人当たりが良く、一緒にいて心がほどける空気を持つ人でございます。美味しいものや楽しい時間を心から愛し、無理のない生き方を選びます。面倒なことから逃げがちな面もありますが、背中を押してくれる人がいると力を発揮します。", "兄弟宮": "兄弟宮の天同は、兄弟姉妹や身近な仲間との関係が和やかであることを示します。争いごとを好まず、場を和ませる役割を自然に担います。頼られると断れないところがあるので、自分の時間も大切にすると、関係はさらに長続きします。", "夫妻宮": "夫妻宮の天同は、穏やかで優しいパートナーに縁がある配置でございます。日常の小さな幸せを一緒に味わえる関係が長続きし、甘え上手な相手に心を開きます。刺激は少なめでも、安心感のある家庭を築ける組み合わせです。", "子女宮": "子女宮の天同は、子どもや後輩との縁が温かいことを示します。面倒見が良く、若い世代から慕われやすいでしょう。楽しみごとや趣味を通じた出会いも多く、遊び心を忘れないことが、縁を広げる鍵になります。", "財帛宮": "財帛宮の天同は、好きなことを仕事にすると財の巡りが良くなる配置でございます。大きな勝負よりも、楽しみながら続けることで収入が安定します。美味しいものや趣味への出費は多めなので、楽しみと蓄えの両立を心がけなさい。", "疾厄宮": "疾厄宮の天同は、心身ともに穏やかで、大きな病気の心配が比較的少ない配置でございます。ただし、食べ過ぎや運動不足による体重の増加には慎みが求められます。美味しいものを楽しみながら、軽い運動を習慣にすると健康が保てます。", "遷移宮": "遷移宮の天同は、外の世界で人に好かれ、行く先々で和やかな縁に恵まれる配置でございます。旅行や外出が運気を上げ、新しい場所でもすぐに馴染めます。誘いを受けたら、気軽に一歩を踏み出すと良い出会いが待っています。", "交友宮": "交友宮の天同は、友人や部下との関係が穏やかで、争いの少ない人脈に恵まれる配置でございます。誰とでも分け隔てなく付き合えるため、自然と人が集まります。ただし、流されやすい面もあるので、付き合う相手は選ぶことも大切です。", "官禄宮": "官禄宮の天同は、飲食・美容・保育・サービス業など、人を和ませる仕事に向く配置でございます。競争の激しい環境よりも、楽しみながら続けられる職場で輝きます。周囲との調和を大切にする姿勢が、信頼と評価につながります。", "田宅宮": "田宅宮の天同は、住まいや家庭の基盤が穏やかに整う配置でございます。居心地の良い家づくりが得意で、家族が集まる温かい空間を作れます。不動産運も安定しており、無理のない計画で住まいを手に入れる巡りです。", "福徳宮": "福徳宮の天同は、心の豊かさに恵まれ、趣味や楽しみで人生を彩れる配置でございます。精神的な安らぎを得やすく、ストレスを上手に流せます。好きなことに没頭する時間が、そのまま開運の時間になります。", "父母宮": "父母宮の天同は、親や目上の人との縁が穏やかで、優しく見守られる配置でございます。年長者から可愛がられやすく、困った時に助けが入ります。感謝を言葉にすることで、その縁はさらに深まっていきます。"}, "廉貞": {"命宮": "廉貞が命宮にあるあなたは、情熱的で魅力的、少し神秘的な雰囲気を持つ人でございます。好き嫌いがはっきりしていて、感情も豊かです。熱くなりすぎたときは、少し距離を置いて冷静になる時間を取ることが大切です。", "兄弟宮": "兄弟宮の廉貞は、兄弟姉妹や身近な仲間との関係に情の深さが表れる配置でございます。仲が良い時はまことに親密ですが、感情がぶつかると激しくなることもあります。冷静な話し合いを心がけると、絆はより強くなります。", "夫妻宮": "夫妻宮の廉貞は、情熱的で色気のある恋愛に縁がある配置でございます。惹かれ合う力は強い反面、嫉妬や感情の波で関係が揺れることもあります。刺激と安心の均衡を取ることが、長続きの秘訣です。", "子女宮": "子女宮の廉貞は、子どもや後輩に対して情熱的に向き合う配置でございます。教育熱心で、相手の才能を引き出す力があります。ただし、期待が強すぎると圧力になることもあるので、見守る余裕も大切です。", "財帛宮": "財帛宮の廉貞は、勝負どころで大きく財を掴む力がある配置でございます。営業や専門技術など、情熱を注げる仕事で収入が伸びます。波の大きい金運なので、好調な時期に蓄えを作っておくことが安定の鍵です。", "疾厄宮": "疾厄宮の廉貞は、感情の波が体調に表れやすい配置でございます。ストレスが溜まると、肌や血圧などに影響が出ることもあります。情熱を発散できる趣味を持ち、睡眠を十分に取ることが健康維持につながります。", "遷移宮": "遷移宮の廉貞は、外の世界で存在感を放ち、注目を集めやすい配置でございます。新しい環境でも物怖じせず、自分の色を出していけます。人間関係のトラブルには注意しつつ、情熱を武器に進むと道が開けます。", "交友宮": "交友宮の廉貞は、友人や部下との関係が濃密で、情の深い付き合いになる配置でございます。頼りになる仲間に恵まれる反面、感情的なすれ違いも起きやすいでしょう。距離感を保つことで、良い関係が長続きします。", "官禄宮": "官禄宮の廉貞は、芸能・美容・営業・法律・ITなど、情熱と専門性を活かす仕事に向く配置でございます。一つの分野を徹底的に磨くことで、替えのきかない存在になれます。感情のコントロールが成功の分かれ目です。", "田宅宮": "田宅宮の廉貞は、住まいや家庭にこだわりが強く表れる配置でございます。自分の城を築く意欲が高く、インテリアや住環境への投資も惜しみません。家族との感情的な衝突には注意し、家庭を安らぎの場にしなさい。", "福徳宮": "福徳宮の廉貞は、趣味や楽しみに情熱を注ぎ、心を満たす配置でございます。没頭できる対象があると精神が安定し、人生が豊かになります。のめり込みすぎて生活の均衡を崩さないよう、ほどほども大切です。", "父母宮": "父母宮の廉貞は、親や目上の人との関係に情の深さと葛藤の両方が表れる配置でございます。期待に応えようと頑張る反面、反発心も生まれやすいでしょう。大人同士の対等な関係を築くことで、縁は穏やかになります。"}, "天府": {"命宮": "天府が命宮にあるあなたは、落ち着いていて包容力があり、周囲から頼られる存在でございます。慎重で変化は苦手ですが、守る力は抜群です。安心感のある生き方を選び、着実に基盤を築いていく方でございます。", "兄弟宮": "兄弟宮の天府は、兄弟姉妹や身近な仲間との関係が安定している配置でございます。頼りがいのある存在として慕われ、困った時には互いに助け合えます。面倒見の良さが、長く続く良い関係を育てます。", "夫妻宮": "夫妻宮の天府は、安定感のあるパートナーに縁がある配置でございます。じっくりと信頼を育てる関係が長続きし、家庭を大切にする相手と結ばれやすいでしょう。変化は少なくても、安心して暮らせる結婚運です。", "子女宮": "子女宮の天府は、子どもや後輩を丁寧に育てる力がある配置でございます。面倒見が良く、相手に安心感を与えます。教育や資産の面でも計画的に備えるため、次世代への基盤づくりが得意です。", "財帛宮": "財帛宮の天府は、貯蓄と資産形成に強い金運の配置でございます。守りながら増やすのが得意で、大きな損失を避ける堅実さがあります。計画的な積み立てや不動産など、形に残る資産と相性が良いでしょう。", "疾厄宮": "疾厄宮の天府は、体力に恵まれ、比較的健康に過ごせる配置でございます。ただし、食べ過ぎや運動不足で体重が増えやすい面があります。規則正しい生活と適度な運動で、丈夫な体を維持できます。", "遷移宮": "遷移宮の天府は、外の世界でも安定した評価を得やすく、信頼される配置でございます。急な変化よりも、着実に地盤を固める進み方が合っています。新しい土地でも、時間をかけて良い縁を築いていけます。", "交友宮": "交友宮の天府は、友人や部下との関係が安定し、信頼できる人脈に恵まれる配置でございます。面倒見が良いため、周囲から頼りにされます。長く付き合える相手を見極める目も、あなたの強みです。", "官禄宮": "官禄宮の天府は、管理職・金融・不動産・公務員など、基盤を守る仕事に向く配置でございます。組織の中で信頼を積み重ね、要の立場を任されやすいでしょう。着実な仕事ぶりが、安定した出世につながります。", "田宅宮": "田宅宮の天府は、不動産運に恵まれ、住まいや家庭の基盤が着実に整う配置でございます。家を持つ運が強く、資産としての住まいにも縁があります。家族が安心して暮らせる環境づくりが得意です。", "福徳宮": "福徳宮の天府は、心の安定に恵まれ、穏やかな精神状態を保ちやすい配置でございます。物質的にも精神的にも満たされやすく、晩年は特に安らかな巡りです。趣味を楽しむ余裕が、人生を豊かにします。", "父母宮": "父母宮の天府は、親や目上の人からの支援に恵まれる配置でございます。家庭環境が安定しており、年長者から信頼されます。受け継いだ基盤を大切にしながら、自分の力でさらに育てていく巡りです。"}, "太陰": {"命宮": "太陰が命宮にあるあなたは、繊細で優しく、感受性の豊かな人でございます。人の気持ちを細やかに察することができ、静かな美しさを持っています。不安になりやすい面もあるので、安心できる環境づくりが大切です。", "兄弟宮": "兄弟宮の太陰は、兄弟姉妹や身近な仲間との関係が静かで穏やかな配置でございます。特に女性の身近な存在との縁が深く、支え合える関係を築けます。言葉少なでも心が通じ合う、温かい絆に恵まれます。", "夫妻宮": "夫妻宮の太陰は、繊細で優しいパートナーに縁がある配置でございます。静かに深く愛し合う関係が長続きし、心の通い合いを何より大切にします。相手の不安に寄り添う姿勢が、絆をより深くします。", "子女宮": "子女宮の太陰は、子どもや後輩に対して細やかな愛情を注ぐ配置でございます。相手の気持ちを察する力が強く、優しく見守ることができます。芸術や美しいものを通じた縁も多く、感性を育てる関わりが得意です。", "財帛宮": "財帛宮の太陰は、コツコツ型の蓄財に向く金運の配置でございます。不動産など形に残る資産との相性が良く、静かに財を育てていけます。女性向けの仕事や、美しさに関わる分野でも収入の縁があります。", "疾厄宮": "疾厄宮の太陰は、感受性が強く、ストレスが体調に表れやすい配置でございます。特に目の疲れや冷え、ホルモンの巡りには慎みが求められます。睡眠と休息を大切にし、心を落ち着ける時間を確保しなさい。", "遷移宮": "遷移宮の太陰は、外の世界では控えめながら、静かな存在感を放つ配置でございます。新しい環境には時間をかけて馴染む方で、無理のない進み方が合っています。夜や水辺など、静かな場所で運気が整います。", "交友宮": "交友宮の太陰は、友人や部下との関係が穏やかで、女性の仲間との縁が深い配置でございます。大人数よりも、少数の信頼できる相手との付き合いが心地よいでしょう。細やかな気配りが、静かな信頼を集めます。", "官禄宮": "官禄宮の太陰は、医療・介護・教育・美容・デザインなど、繊細さを活かす仕事に向く配置でございます。人の気持ちに寄り添う姿勢が評価され、静かに信頼を積み重ねます。夜の時間帯に集中力が増す傾向もあります。", "田宅宮": "田宅宮の太陰は、不動産運に恵まれ、住まいに安らぎを求める配置でございます。静かで落ち着いた住環境が運気を上げ、家を持つ縁も強いでしょう。母親や女性の家族との関係も、住まいの運に影響します。", "福徳宮": "福徳宮の太陰は、内面の豊かさに恵まれ、静かな時間を楽しめる配置でございます。音楽や読書など、感性を満たす趣味が精神の安らぎになります。晩年は心穏やかに過ごせる巡りが強まります。", "父母宮": "父母宮の太陰は、母親や女性の目上の人との縁が深い配置でございます。優しく見守られる環境で育ちやすく、年長女性からの引き立てもあります。感謝と気遣いを忘れないことで、縁はさらに深まります。"}, "貪狼": {"命宮": "多才で好奇心旺盛、人生を楽しむ力にあふれた人でございます。人を惹きつける華やかさがあり、恋愛でも仕事でも刺激を求めます。あれこれ手を広げすぎず、一つを極めると大きく花開きます。", "兄弟宮": "兄弟姉妹や身近な仲間とは、楽しく賑やかな関係になりやすい配置でございます。一緒に遊びや食事を楽しむ縁が深まります。お金の貸し借りだけは、明確に線引きしておくと安心です。", "夫妻宮": "恋愛に情熱的で、ときめきのある相手に惹かれます。パートナーは社交的で魅力的な人が多く、刺激的な関係になりがちです。目移りせず一途に育てることで、深い絆に変わります。", "子女宮": "子どもは明るく多才で、自分の世界を楽しむ子に育ちます。趣味や創作の楽しみにも恵まれ、人生に彩りが増えます。子どもの自由を尊重しつつ、約束事だけは守らせなさい。", "財帛宮": "人脈と多才さが収入源になる金運でございます。営業や接客、副業など、動くほど財が巡ります。交際費や趣味への出費が膨らみやすいので、楽しみと蓄えの均衡が鍵となります。お金の流れを見える化すると安定します。", "疾厄宮": "食生活や夜更かしなど、生活の乱れから体調を崩しやすい配置でございます。肝臓や胃腸のケアを心がけなさい。楽しみを我慢するより、節度を持って楽しむことが健康の秘訣です。無理のない習慣が何よりの薬です。", "遷移宮": "外の世界でこそ輝く星でございます。旅行や出張、新しい環境で良い出会いに恵まれます。人当たりの良さが評価され、遠方との縁が仕事や恋愛の好機を運んできます。一歩外へ出る勇気が運を開きます。", "交友宮": "友人が多く、交友関係が華やかになる配置でございます。部下や後輩にも慕われ、楽しい集まりの中心になります。ただし深入りしすぎる相手とは、適度な距離感を保ちなさい。良い縁は紹介から広がっていきます。", "官禄宮": "営業、芸能、飲食、美容など、人と関わり華やかさが活きる仕事で成功します。多才さを活かして副業や独立も向いています。一つの専門を磨くと、評価が一気に高まります。続けることで実力が認められます。", "田宅宮": "住まいには楽しみと彩りを求め、居心地の良い空間づくりが得意です。不動産運は動きの中で掴む方でございます。家計の管理を怠ると出費がかさむので、計画性が大切です。住まいを整えると運気も整います。", "福徳宮": "人生を楽しむ心が豊かで、趣味や美食、旅行など精神的な満足に恵まれます。心の切り替えも上手です。欲望に振り回されず、満足を知ることで幸福感が長続きします。心の余裕が幸福を呼び込みます。", "父母宮": "親とは明るく開かれた関係になりやすい配置でございます。目上からも可愛がられ、引き立てを受ける縁があります。甘えすぎず、自立した姿を見せることで信頼が深まります。感謝の言葉が縁を強くします。"}, "巨門": {"命宮": "頭が良く観察力があり、物事の本質を見抜く人でございます。言葉に力がある分、言い方で誤解されることもあります。誠実な心を言葉に乗せれば、信頼される存在になります。自分の色を大切にしてなさい。", "兄弟宮": "兄弟姉妹とは意見がぶつかりやすく、言葉の行き違いに注意が必要な配置でございます。ただし困った時には率直に助け合える関係です。感謝を言葉にすると、絆が大きく深まります。身近な縁ほど丁寧に育てなさい。", "夫妻宮": "言葉のやり取りで心を通わせる恋愛です。パートナーは知的な人が多く、会話の相性が大切になります。疑いや詮索が過ぎると溝になるので、素直な言葉を心がけなさい。二人の時間を意識して作ることが大切です。", "子女宮": "子どもは頭が良く、言葉が達者な子に育ちます。親子の会話が多く、知的な刺激に恵まれます。言い合いになった時は、感情的にならずじっくり話を聞いてあげなさい。楽しみながら見守る姿勢が合っています。", "財帛宮": "専門知識や言葉の仕事で財を築く金運でございます。資格や技術を磨くほど収入が安定します。契約や約束事のトラブルには注意し、書面で確認する習慣が財を守ります。お金の流れを見える化すると安定します。", "疾厄宮": "ストレスが胃腸や喉、口腔に現れやすい配置でございます。考えすぎて眠れなくなることもあります。言葉で発散する場を持ち、規則正しい食事と睡眠を心がけなさい。無理のない習慣が何よりの薬です。", "遷移宮": "外に出ることで言葉の才能が評価される配置でございます。遠方での仕事や学びに縁があります。口論やトラブルに巻き込まれないよう、言葉選びには慎重さが求められます。一歩外へ出る勇気が運を開きます。", "交友宮": "友人とは深い話ができる反面、言葉の行き違いで誤解が生じやすい配置でございます。部下や後輩の指導は得意です。陰口には加わらず、誠実な態度が人脈を守ります。良い縁は紹介から広がっていきます。", "官禄宮": "弁護士、教師、評論、営業など、言葉と分析力を活かす仕事で力を発揮します。専門性を深めるほど評価が高まります。言い方のきつさを和らげると、出世運が開けます。続けることで実力が認められます。", "田宅宮": "住まいについては慎重に検討する方で、契約面の確認が大切です。家族との会話が多い家庭になります。家のことで意見が割れた時は、冷静な話し合いが解決の鍵です。住まいを整えると運気も整います。", "福徳宮": "内面は思索的で、物事を深く考える心の持ち主でございます。読書や学びが精神的な満足につながります。考えすぎて心が疲れたら、自然の中で頭を休める時間を持ちなさい。心の余裕が幸福を呼び込みます。", "父母宮": "親や目上とは意見の相違が起きやすい配置ですが、知的な刺激を与え合う関係でございます。反発するより、話し合いで理解を深める姿勢が、引き立て運を呼びます。感謝の言葉が縁を強くします。"}, "天相": {"命宮": "誠実で面倒見が良く、協調性に富んだ人でございます。人との間を取り持つのが上手で、周囲から信頼されます。合わせすぎて疲れないよう、自分の気持ちも大切にしなさい。自分の色を大切にしてなさい。", "兄弟宮": "兄弟姉妹とは穏やかで助け合える関係でございます。身近な仲間の中でも調整役を担い、場を和ませます。頼まれごとを引き受けすぎないよう、線引きも必要です。身近な縁ほど丁寧に育てなさい。", "夫妻宮": "穏やかで支え合える恋愛・結婚の配置でございます。パートナーは誠実で家庭的な人が多く、安定した関係を築けます。相手に合わせるだけでなく、自分の希望も伝えなさい。二人の時間を意識して作ることが大切です。", "子女宮": "子どもは素直で協調性のある子に育ちます。親子の関係も穏やかで、家庭に和やかな空気が流れます。子どもの自主性を尊重すると、さらに伸びていきます。楽しみながら見守る姿勢が合っています。", "財帛宮": "信頼が仕事を呼び、安定した収入につながる金運でございます。人のために動くことが巡り巡って財となります。保証人や連帯責任など、人のお金の責任は慎重に。お金の流れを見える化すると安定します。", "疾厄宮": "大きな病気には縁が薄く、比較的安定した健康運でございます。ただし気遣い疲れから体調を崩すことがあります。休息を意識的に取り、心身の調和を整えなさい。無理のない習慣が何よりの薬です。", "遷移宮": "外の世界でも人柄が評価され、良い出会いに恵まれる配置でございます。旅行や移動先で助けられる縁があります。誠実な態度が、どこへ行っても味方を作ります。一歩外へ出る勇気が運を開きます。", "交友宮": "友人や部下から信頼され、人脈に恵まれる配置でございます。調整役として重宝されます。人の問題を抱え込みすぎず、適度な距離感を保つことが長続きの秘訣です。良い縁は紹介から広がっていきます。", "官禄宮": "秘書、調整役、医療、福祉など、人を支える仕事で力を発揮します。誠実さと協調性が評価され、着実に出世します。自分の意見を持つことで、さらに信頼が高まります。続けることで実力が認められます。", "田宅宮": "住まいは落ち着いた環境を好み、家庭の基盤が安定する配置でございます。不動産運も穏やかに恵まれます。家族の和を大切にすることで、家運がさらに良くなります。住まいを整えると運気も整います。", "福徳宮": "心が穏やかで、精神的な安定に恵まれた配置でございます。人との和や穏やかな日常に幸福を感じます。趣味や奉仕の活動が、心の豊かさをさらに深めてくれます。心の余裕が幸福を呼び込みます。", "父母宮": "親や目上から信頼され、引き立てを受ける縁に恵まれます。素直な態度が評価されます。期待に応えようと無理をせず、自分の歩幅を守ることも大切です。感謝の言葉が縁を強くします。"}, "七殺": {"交友宮": "友人や部下には、実力派で頼もしい人が集まります。上下関係ははっきりしていますが、信頼で結ばれた強い絆が育ちます。敵を作りやすい面もあるので、言葉の強さには配慮を。味方につければ心強い仲間です。", "兄弟宮": "兄弟姉妹とは、互いに自立した関係になりやすい配置でございます。干渉し合わず、それぞれの道を進むことでうまくいきます。身近な仲間の中ではまとめ役を任されることが多く、頼りがいのある存在として一目置かれます。", "命宮": "七殺が命宮にあるあなたは、決断力と行動力にあふれ、自分の力で道を切り開く人でございます。裏表がなく真っ直ぐで、逆境ほど燃える方でございます。若い頃は波乱も経験しますが、年齢とともに実力と地位を確立していく、強い運命の持ち主です。", "夫妻宮": "恋愛は情熱的で一途、惹かれたら一直線に進む配置でございます。束縛を嫌い、対等に歩める相手を求めます。結婚は焦らず、自分の基盤が整ってからが吉。相手の自由を尊重し合える関係なら、長く熱い絆を育てられます。", "子女宮": "子どもや後進には、自立心の強い子が育ちやすい配置でございます。厳しさの中に愛情のある関わり方が合っています。趣味や楽しみでは、勝負事や体を動かす活動で活力を発散すると、運気の調和が整います。", "官禄宮": "仕事では、起業・営業・技術職・スポーツなど、切り開く分野で輝きます。組織の中でも改革者として力を発揮し、責任ある立場を任されます。若い頃の苦労が後の成功の土台になる、大器晩成型のキャリアです。", "父母宮": "親や目上とは、反発しながらも最終的には認め合う関係になりやすい配置でございます。厳しい環境で育つことが、あなたの強さの源になっています。師匠や上司には実力派が現れ、鍛えられることで大きく成長できます。", "田宅宮": "住まいは変化が多く、転居を繰り返しながら理想の場所に辿り着く配置でございます。不動産は勢いで買わず、じっくり選ぶことが大切です。自分の城を持つことで運気が安定し、仕事にも良い影響が出てきます。", "疾厄宮": "体力があり無理が利く反面、怪我や事故には注意したい配置でございます。スポーツや運転では慎重さを忘れてはなりません。ストレスを運動で発散する習慣が、健康維持の鍵になります。定期検診も欠かさず受けなさい。", "福徳宮": "心の中は常に挑戦心で燃えていて、退屈が苦手な配置でございます。趣味や目標を持つことで精神が安定します。晩年は若い頃の努力が実り、達成感のある人生を送れます。時には休む勇気も持ちなさい。", "財帛宮": "金運は勝負強く、挑戦の中で大きく掴む配置でございます。起業や営業、専門技術で稼ぐ力があります。ただし波も大きいので、好調な時に蓄えを作ることが大切です。リスク管理を覚えれば、財は大きく育ちます。", "遷移宮": "外の世界でこそ力を発揮する配置でございます。転居や転職、海外など環境の変化が飛躍のきっかけになります。知らない土地でも物怖じせず、自分の居場所を作れる強さがあります。動くほど運が開ける方でございます。"}, "天梁": {"交友宮": "友人や部下には、誠実で頼りがいのある人が集まりやすい配置でございます。相談役として頼られることが多く、人脈が財産になります。ただし、お人好しで損を引き受けすぎないよう、線引きも大切です。長く付き合える友人が残ります。", "兄弟宮": "兄弟姉妹や身近な仲間とは、助け合いの関係になりやすい配置でございます。年上の人から可愛がられ、困った時に手を差し伸べてもらえる縁があります。あなた自身も面倒見が良いので、頼られる場面が多いでしょう。感謝を言葉にすると絆が深まります。", "命宮": "天梁が命宮にあるあなたは、温厚で面倒見が良く、困っている人を放っておけない人でございます。人生の節目では不思議と助けが入り、逆境から立ち直る力にも恵まれています。長生きの星とも言われ、年齢を重ねるほど人望と安定感が増していく命盤です。", "夫妻宮": "パートナーには、包容力があって落ち着いた人を選びやすい配置でございます。年上や精神的に成熟した相手と縁が深く、穏やかで長続きする関係を築けます。説教くさくなりすぎないよう、相手の話を聞く姿勢を大切にすると、さらに仲が深まります。", "子女宮": "子どもや後進とは、温かく見守る関係になりやすい配置でございます。教え育てることに向いていて、若い世代から慕われます。趣味や楽しみも、誰かと分かち合うことで喜びが倍増します。干渉しすぎず、そっと背中を押す関わり方が合っています。", "官禄宮": "仕事では、医療・介護・教育・相談業など、人を支える分野で力を発揮します。経験と知恵が評価され、年齢を重ねるほど信頼が増す方でございます。組織の中では調整役や指導者として重宝され、安定したキャリアを築けます。", "父母宮": "親や目上の人との縁が深く、教えや助言に恵まれる配置でございます。学問や資格の取得にも向いていて、師と呼べる存在に出会えます。親孝行を心がけることで運気がさらに良くなり、受け継いだものを活かせる人生になります。", "田宅宮": "住まい運は安定していて、落ち着ける家に恵まれやすい配置でございます。実家や家族との縁も深く、不動産を持つことで安心感が増します。古い家や歴史のある土地とも相性が良く、住環境を整えることが運気アップにつながります。", "疾厄宮": "健康運は比較的安定していますが、胃腸や消化器系には気を配りたい配置でございます。無理をため込まず、定期的な検診と休養を心がけなさい。病気になっても良い医師や治療法に巡り合いやすく、回復力にも恵まれています。", "福徳宮": "心の豊かさに恵まれ、穏やかな晩年を送りやすい配置でございます。精神的な学びや信仰、ボランティアなどに喜びを見出します。物質的な贅沢より、心の平安を大切にする生き方が合っていて、周囲にも安らぎを与えます。", "財帛宮": "金運は堅実で、困った時に助けが入る守りの配置でございます。大きく稼ぐより、着実に蓄えを増やす方が向いています。医療や福祉、教育など人の役に立つ仕事が収入につながりやすく、無駄遣いを避ければ老後の安心も得られます。", "遷移宮": "外の世界では、年長者や目上の人から引き立てられやすい配置でございます。旅行や転居がきっかけで良い縁に恵まれることもあります。知らない土地でも人に助けられ、穏やかに過ごせる運を持っています。礼儀正しさが開運の鍵です。"}, "破軍": {"交友宮": "友人関係は幅広く、個性的な人たちが集まる配置でございます。付き合う人は時期によって入れ替わりますが、そのたびに新しい刺激を受けます。深く狭いより、広く自由な人間関係が合っています。", "兄弟宮": "兄弟姉妹とは、距離感のある自由な関係になりやすい配置でございます。互いの生き方を尊重することでうまくいきます。身近な仲間とは、刺激し合える関係が長続きします。束縛し合わない付き合い方が合っています。", "命宮": "破軍が命宮にあるあなたは、自由奔放で活力に満ちた改革者でございます。古い枠にとらわれず、新しいものを生み出す力があります。人生の変化は多めですが、そのたびに大きく成長します。波乱を味方につける、ダイナミックな運命です。", "夫妻宮": "恋愛は刺激と変化を求め、退屈な関係には満足できない配置でございます。惹かれる相手も個性的な人が多めです。結婚は価値観の合う相手と、自由を認め合える形が理想。変化を一緒に楽しめるパートナーが長続きの鍵です。", "子女宮": "子どもや後進には、個性的で自由な子が育ちやすい配置でございます。型にはめず、個性を伸ばす関わり方が合っています。趣味は新しいものに次々挑戦するスタイルで、人生を彩ります。楽しみへの投資は惜しまない方でございます。", "官禄宮": "仕事では、起業・IT・芸術・改革を伴う分野で力を発揮します。既存の仕組みを壊して新しく作ることが得意で、変化の激しい業界ほど輝きます。転職や独立も、好機を掴めば飛躍につながります。", "父母宮": "親や目上とは、価値観の違いを感じやすい配置でございます。反発を経て、自分の道を確立していく人生になります。型破りな師匠や先輩との出会いが、大きな転機をもたらします。感謝の気持ちを持つことで縁が円やかになります。", "田宅宮": "住まいは変化が多く、引っ越しのたびに人生が動く配置でございます。家を持つなら、売買しやすい物件が向いています。住環境を変えることが運気転換のスイッチになるので、模様替えも開運アクションになります。", "疾厄宮": "活力に満ちて回復力もありますが、不規則な生活で体調を崩しやすい配置でございます。睡眠と食事のリズムを整えることが健康の鍵です。怪我にも注意し、無茶な挑戦はほどほどに。体を労わる習慣を持ちなさい。", "福徳宮": "心は常に新しい刺激を求め、現状維持が苦手な配置でございます。趣味や学びを絶やさないことで精神が安定します。晩年も若々しく、挑戦を続ける人生になります。時には静かに自分と向き合う時間も大切です。", "財帛宮": "金運は波が大きいものの、転機に大きく掴む力がある配置でございます。新しいビジネスや流行に乗る嗅覚が鋭く、起業にも向いています。出入りが激しいので、好調な時に形に残る資産へ変える工夫が大切です。", "遷移宮": "外の世界への適応力が抜群で、環境の変化を楽しめる配置でございます。転居や海外移住など、大きな移動が人生の転機になります。どこへ行っても自分の居場所を作れる、たくましい運を持っています。"}};
function palaceText(pal,long,chart){
  const isEmpty=pal.main.length===0;
  const readStars=chart?borrowedMain(chart,pal):pal.main;
  const stars=readStars.join("・");
  const info=STAR_INFO[readStars[0]]||{fate:"星の巡りが静かに力を持ちます",talent:"",love:"",key:"巡り"};
  // 14星×12宮＝168通りの専用解説を核にする。双星の宮は両主星を
  // 読み、空宮は対宮の借星（両主星）の専用文を空宮表現へ直して読む。
  const dedicated=readStars.map(star=>STAR_PALACE[star]?.[pal.name]).filter(Boolean)
    .map(t=>isEmpty?t.replace(new RegExp(pal.name+"に[^を]+を宿すあなた","g"),"その星の影響を受けるあなた")
      .replace(new RegExp("が"+pal.name+"に宿るあなた","g"),"の影響を受けるあなた")
      .replace(new RegExp("が"+pal.name+"にあるあなた","g"),"の影響を受けるあなた")
      .replace(new RegExp("が"+pal.name+"にあると","g"),"の影響を受けると")
      .replace(new RegExp(pal.name+"の([一-龥]{2})は","g"),"$1の影響は"):t);
  const fate=String(info.fate).replace(/^命宮に/,pal.name+"に");
  const coreText=dedicated.length?dedicated.join(""):(long?fate:firstSentences(fate,2));
  const intro=isEmpty&&chart?`🔸 ${pal.name}は${emptyPalacePhrase(chart,pal)}。`
    :pickVariant(PALACE_INTROS,pal.name+"intro")(pal.name,stars);
  let t=`${intro}${PALACE_THEME[pal.name]}の領域では、${coreText.replace(/。$/,"")}。`;
  const sihuaText=pal.stars.filter(st=>st.sihua).map(st=>`${st.name}が${st.sihua}を受け、${SIHUA_MEANING[st.sihua]||"特別な意味を持ちます"}`).join("。また、");
  if(long){
    t+=`この宮のキーワードは「${readStars.map(st=>(STAR_INFO[st]||{}).key||"巡り").join("と")}」。${info.talent?String(info.talent).replace(/。$/,"")+"。":""}`;
    if(pal.stem>=0&&pal.branch>=0){
      const el=BRANCH_ELEMENT[pal.branch];
      t+=`宮の干支は${STEMS[pal.stem]}${BRANCHES[pal.branch]}で、${el}の気が星の力に${ELEMENT_TONE[el]}色を与えます。`;
    }
    const aux=pal.minor.filter(n=>AUX_STAR[n]).slice(0,2);
    if(aux.length)t+=`副星として${aux.join("と")}も同宮し、${aux.map(n=>AUX_STAR[n]).join("。また、")}。`;
    pal.stars.filter(st=>st.kind==="main"&&BRIGHTNESS_TONE[st.brightness]).forEach(st=>{
      t+=`${st.name}は輝度「${st.brightness}」で、${BRIGHTNESS_TONE[st.brightness]}。`;
    });
    if(sihuaText)t+=`四化の巡りでは、${sihuaText}。`;
    t+=pickVariant(PALACE_CLOSINGS,pal.name+"close");
  }else{
    const aux=pal.minor.filter(n=>AUX_STAR[n])[0];
    if(aux)t+=`副星の${aux}により、${AUX_STAR[aux]}。`;
    if(sihuaText)t+=`四化の巡りでは、${sihuaText}。`;
    t+=`鍵となる星の色は「${info.key}」です。`;
  }
  return t;
}
const BRANCH_EL_MAP={"子":"水","丑":"土","寅":"木","卯":"木","辰":"土","巳":"火","午":"火","未":"土","申":"金","酉":"金","戌":"土","亥":"水"};
const SEI={"木":"火","火":"土","土":"金","金":"水","水":"木"};
const KOKU={"木":"土","土":"水","水":"火","火":"金","金":"木"};
function gogyoHarmony(ch){
  const el=(ch.fiveElementsClass||"").charAt(0);
  const bel=BRANCH_EL_MAP[BRANCHES[ch.ming.branch]];
  if(!el||!bel)return{type:"",base:0,stretch:15};
  if(el===bel)return{type:"比和",base:5,stretch:17};
  if(SEI[el]===bel||SEI[bel]===el)return{type:"相生",base:4,stretch:17};
  if(KOKU[el]===bel||KOKU[bel]===el)return{type:"相剋",base:-3,stretch:24};
  return{type:"",base:0,stretch:15};
}

function detectKakkyoku(ch){
  const found=[];
  const palaceOf=star=>ch.palaces.find(p=>p.main.includes(star));
  const samePalace=(a,b)=>{const pa=palaceOf(a);return pa&&pa.main.includes(b)?pa:null;};
  const ming=ch.palaces.find(p=>p.name==="命宮");
  const checks=[
    ["紫府同宮",samePalace("紫微","天府"),"皇帝の星・紫微と、蔵の星・天府が同じ宮に宿る、紫微斗数でも屈指の吉格でございます。地位と財の両方に恵まれ、組織の長として大成する配置とされます。人生の岐路に立つたび、あなたは不思議と「選ばれる側」に回ります。組織が揺らぐ局面ほど周囲の視線が集まり、その一言が流れを決めるのでございます。皇帝と蔵守が同席するこの配置は、若さよりも年月を重ねるほど威光を増し、晩年にこそ真の王座が用意される星回りでございます。"],
    ["日月同宮",samePalace("太陽","太陰"),"太陽と太陰、陰陽の両星が同じ宮に宿る配置でございます。昼と夜の両方の力を持ち、公私ともに調和よく輝く命盤とされます。昼は人前で輝き、夜は静かに心を整えるのでございます。その両輪が噛み合うとき、あなたの人生は大きく動き出します。公の成功と私の安らぎ、どちらか一方では物足りないあなたへ、星は両方を手にする道を用意しました。転機は、表と裏の顔が一つに重なる瞬間に訪れます。"],
    ["紫殺格",samePalace("紫微","七殺"),"皇帝の星・紫微と将軍の星・七殺が同宮する、非常に強い配置でございます。古来「武后格」とも呼ばれ、中国史上唯一の女帝・則天武后（武則天、624〜705年。唐（618〜907年）の高宗の皇后を経て自ら皇帝に即位し、武周（690〜705年）を建てた人物）の命盤に刻まれたと伝えられる配置でございます。権威と決断力を併せ持ち、組織を率いる力は格別です。その分、周囲との衝突は厳禁です。平穏な日々では、その力は眠ったままかもしれません。けれど危機や混乱の只中に放り込まれたとき、あなたは誰よりも速く決断し、誰よりも強く人を率います。則天武后がそうであったように、逆境こそが玉座への階段となる、劇的な運命の持ち主でございます。"],
    ["武殺格",samePalace("武曲","七殺"),"財の星・武曲と将軍の星・七殺の組み合わせでございます。勝負強さと実行力で財を掴む配置ですが、勢い余っての衝突や浪費は厳禁です。勝負の場面で、あなたの目は鋭く光ります。周囲が躊躇する一瞬に踏み込む勇気が、財と地位を一気に引き寄せるのでございます。ただしその刃は、振り回せば自らをも傷つけます。力を蓄え、ここぞという一点に集中したとき、人生は音を立てて好転します。"],
    ["廉殺格",samePalace("廉貞","七殺"),"情熱の星・廉貞と将軍の星・七殺の組み合わせでございます。強い意志と行動力を持ちますが、感情の波が激しくなりやすい配置でございます。冷静さを保つことが開運の鍵です。あなたの人生は、情熱の炎とともに燃え上がります。恋にも仕事にも全力でぶつかるからこそ、周囲には真似できない高みへ届くのでございます。感情の波に飲まれそうな夜を越えた先に、あなただけの伝説が待っています。熱を制御できたとき、炎は光へと変わります。"],
    ["同陰格",samePalace("天同","太陰"),"福の星・天同と月の星・太陰が同宮する、穏やかで恵まれた配置でございます。人に愛され、家庭や日常の幸せに恵まれる命盤とされます。派手な成功譚とは無縁に見えて、あなたの人生には静かな幸福が満ちていきます。誰かの優しさに救われ、家庭や日常の温もりが運気を育てるのでございます。月明かりのように穏やかなその輝きは、年月とともに周囲の人々をも照らし、かけがえのない縁を結びます。"],
    ["機月同梁格",null,""],
    ["殺破狼格",null,""],
  ];
  checks.forEach(([name,pal,text])=>{if(pal)found.push({name,palace:pal.name,text});});
  const mingStars=ming.main;
  const sanpo=[ming,...ch.palaces.filter(p=>["官禄宮","財帛宮","遷移宮"].includes(p.name))];
  const sanpoStars=sanpo.flatMap(p=>p.main);
  if(["七殺","破軍","貪狼"].every(s=>sanpoStars.includes(s))||["七殺","破軍","貪狼"].some(s=>mingStars.includes(s))){
    if(["七殺","破軍","貪狼"].every(s=>sanpoStars.includes(s)))
      found.push({name:"殺破狼格",palace:"命宮の三方四正",text:"七殺・破軍・貪狼の三将星が命宮の三方四正に揃う、紫微斗数で最もダイナミックな配置の一つです。人生に大きな変化と転機が多く、自分の力で道を切り開く開拓者の命盤でございます。安定よりも挑戦の中で輝きます。あなたの人生は、凪の海ではなく荒波の航海です。住まいも仕事も人間関係も、幾度となく大きく姿を変えるでしょう。けれどそのたび、あなたは前より強く、大きくなるのでございます。安定を捨てて挑戦を選ぶ勇気こそが、この星回りに刻まれた開運の鍵なのでございます。"});
  }
  if(["天機","太陰","天同","天梁"].every(s=>sanpoStars.includes(s)))
    found.push({name:"機月同梁格",palace:"命宮の三方四正",text:"天機・太陰・天同・天梁が命宮の三方四正に揃う配置でございます。知性と優しさに恵まれ、公務員や専門職など、安定した場で力を発揮する命盤とされます。あなたの才能は、静かな場所でこそ冴え渡ります。人の話を聞き、物事の筋道を整え、信頼を積み重ねるのでございます。その地道な歩みが、ある日大きな評価となって返ってくるのでございます。専門性と誠実さを武器に、長く愛され続ける人生を築いていく星回りでございます。"});
  const allStars=ch.palaces.flatMap(p=>p.stars.map(s=>s.name));
  const tanrou=palaceOf("貪狼");
  if(tanrou&&tanrou.minor.includes("火星"))
    found.push({name:"火貪格",palace:tanrou.name,text:"貪狼に火星が同宮する「火貪格」は、思わぬ幸運や一攫千金の縁があるとされる吉格でございます。勝負どころで大きな実りを得やすい配置でございます。何気ない日常の中で、突然、運命の扉が開きます。思いがけない出会い、予想外の収入、偶然のひらめきが、次々と訪れます。その一瞬を逃さず掴めるかどうかが、人生の景色を一変させます。火花のような好機は、情熱を持って生きるあなたの元へ真っ先に飛んでくるのでございます。"});
  if(tanrou&&tanrou.minor.includes("鈴星"))
    found.push({name:"鈴貪格",palace:tanrou.name,text:"貪狼に鈴星が同宮する「鈴貪格」も、火貪格と並ぶ幸運の配置でございます。内に秘めた情熱が、ある時期に大きく花開くとされます。あなたの内側では、静かに、しかし確実に何かが育っています。表に出ない努力や秘めた情熱が、ある時期を境に一気に花開くのでございます。その開花の瞬間、周囲は驚き、あなた自身も新しい自分に出会うでしょう。焦らず温め続けた夢こそが、最大の実りとなります。"});
  const roku=ch.palaces.find(p=>p.minor.includes("禄存"));
  const uma=ch.palaces.find(p=>p.minor.includes("天馬"));
  if(roku&&uma&&roku.name===uma.name)
    found.push({name:"禄馬交馳格",palace:roku.name,text:"祿存と天馬が同宮する「禄馬交馳格」は、動きの中で財が巡る吉格でございます。移動や変化、遠方との縁が金運を押し上げます。一つの場所に留まるほど、運気は淀んでいきます。旅に出ること、環境を変えること、新しい人と出会うこと。その「動き」の一つひとつが財の巡りを呼び起こすのでございます。遠方との縁や変化の波に身を任せたとき、あなたの人生は風に乗って大きく前へ進みます。"});
  const kii=ch.palaces.find(p=>p.stars.some(s=>s.sihua==="化忌"));
  if(kii){
    const byBranch=b=>ch.palaces.find(p=>p.branch===((b%12)+12)%12);
    const prev=byBranch(kii.branch-1),next=byBranch(kii.branch+1);
    const sandwiched=prev&&next&&
      ((prev.minor.includes("擎羊")&&next.minor.includes("陀羅"))||
       (prev.minor.includes("陀羅")&&next.minor.includes("擎羊")));
    if(sandwiched)
      found.push({name:"羊陀夾忌",palace:kii.name,text:"化忌の宮を擎羊と陀羅が両隣から挟む配置で、その宮の領域では試練が重なりやすいとされます。ただし、乗り越えた経験がそのまま人生の財産になる配置でもあります。人生のどこかで、避けて通れない試練と向き合う時期が訪れます。けれどその苦難を越えたあなたは、以前とは比べものにならない強さと深さを手にしているでしょう。傷ついた経験こそが人を救う力となり、やがて周囲から頼られる存在へと育ちます。"});
  }
  const sanpoNames=["命宮","財帛宮","官禄宮","遷移宮"];
  const sanpoPals=ch.palaces.filter(p=>sanpoNames.includes(p.name));
  const sanpoMain=sanpoPals.flatMap(p=>p.main);
  const sanpoMinor=sanpoPals.flatMap(p=>p.minor);
  const sanpoSihua=sanpoPals.flatMap(p=>p.stars.map(s=>s.sihua).filter(Boolean));
  const mingPal=ch.palaces.find(p=>p.name==="命宮");
  const branchName=p=>BRANCHES[p.branch];
  if(mingPal.main.includes("紫微")&&["左輔","右弼","文昌","文曲","天魁","天鉞"].some(s=>sanpoMinor.includes(s)))
    found.push({name:"君臣慶会格",palace:"命宮",text:"帝王の星・紫微に、優秀な補佐役の吉星が集まる最高峰の吉格でございます。周囲の人望と助力に恵まれ、組織の長として大きなことを成し遂げる、人を惹きつける力を持ちます。人を活かすほど運が開けます。歴史に名を残す名君の傍らには、必ず優れた家臣が集まっていました。あなたが志を掲げたとき、思いがけない助け手や協力者が現れ、独りでは届かなかった場所まで押し上げてくれるでしょう。人を信じて任せる勇気が、運命を大きく開く鍵となります。"});
  if(["化禄","化権","化科"].every(s=>sanpoSihua.includes(s)))
    found.push({name:"三奇嘉会格",palace:"命宮の三方四正",text:"財運の化禄、実行力と権威の化権、知性と名誉の化科、三つの吉化がすべて揃う強運の配置でございます。チャンスを掴む力に優れ、社会的な成功と名声を手にする大吉格とされます。禄と権と科が揃う巡りは、人生の要所で三つの追い風が同時に吹く配置でございます。仕事の成果が評価に変わり、評価が新たな縁と財を呼び込む好循環が生まれます。好機の波は一度ならず訪れるので、遠慮せずに掴みにいく姿勢が未来を変えます。"});
  const zaibaku=ch.palaces.find(p=>p.name==="財帛宮"),kanroku=ch.palaces.find(p=>p.name==="官禄宮");
  if(branchName(mingPal)==="未"&&mingPal.main.length===0&&zaibaku.main.includes("太陽")&&kanroku.main.includes("太陰"))
    found.push({name:"明珠出海格",palace:"命宮",text:"海から真珠が昇るように、若いうちは経験や下積みを重ねても、中盤から一気に才能と富が輝き出す大器晩成の吉格でございます。焦らず磨き続けたものが、大きな実りへ変わります。海底で静かに育った真珠は、ある日水面に昇って眩しく輝きます。あなたの才能も、積み重ねた経験が実を結ぶ時期に一気に開花するでしょう。若さの苦労は無駄ではなく、晩年まで続く豊かさの土台として、確かに命盤に刻まれています。"});
  const taiyou=palaceOf("太陽"),taiin=palaceOf("太陰");
  if(taiyou&&taiin&&["寅","卯","辰","巳","午"].includes(branchName(taiyou))&&["酉","戌","亥","子"].includes(branchName(taiin))&&(sanpoNames.includes(taiyou.name)||sanpoNames.includes(taiin.name)))
    found.push({name:"日月並明格",palace:"命宮の三方四正",text:"昼の太陽と夜の月がどちらも明るく照らすように、公私ともに調和よく発展する配置でございます。誠実さと人望で、安定した地位と幸せを築いていく命盤でございます。太陽と月がともに明るい空では、昼の営みも夜の安らぎも等しく恵まれます。仕事で認められながら、家庭や私生活でも穏やかな幸せを守れるのがこの星回りの強みです。誠実な歩みが、年月とともに揺るがない信頼と地位を築いていきます。"});
  if(sanpoMain.includes("天府")&&sanpoMain.includes("天相"))
    found.push({name:"府相朝垣格",palace:"命宮の三方四正",text:"蔵の星・天府と宰相の星・天相が揃う、王道・安定の吉格でございます。衣食住や経済基盤に恵まれ、周囲からの厚い信頼を集めて、着実に財産と地位を築いていきます。蔵を守る天府と、政を整える天相が揃う姿は、堅固な城に優秀な宰相が仕える光景そのものです。あなたの人生は、着実な蓄えと周囲の信頼によって守られます。派手さはなくとも、危機のときにこそ真価を発揮する、王道の強さを持っています。"});
  if(mingPal.main.includes("七殺")&&["寅","申","子","午"].includes(branchName(mingPal)))
    found.push({name:"七殺朝斗格",palace:"命宮",text:"抜群の行動力と突破力で困難を跳ね返し、自らの実力で新しい時代や分野を切り開く、不屈のパイオニアの配置でございます。逆境ほど力を発揮する命盤でございます。北斗を仰ぐ将軍のように、あなたの闘志は困難の中でこそ燃え上がります。誰もが諦める局面で突破口を開き、新しい分野の先駆者となる場面が訪れるでしょう。その勇気は、後に続く人々の道しるべとして語り継がれる力を持っています。"});
  if(mingPal.main.includes("破軍")&&["子","午"].includes(branchName(mingPal)))
    found.push({name:"英星入廟格",palace:"命宮",text:"既存の常識や枠組みを打ち破り、ゼロから新しい価値を生み出す革新的な長の配置でございます。変化の激しい現代でこそ、大きな武器になる星回りでございます。古い神殿に新しい英雄の星が入るように、あなたは既存の仕組みに風穴を開ける存在です。常識に縛られない発想が、停滞した場を一変させる転機を生みます。変化を恐れず飛び込むたびに、人生は大きく飛躍していく星回りでございます。"});
  if(mingPal.main.includes("巨門")&&["子","午"].includes(branchName(mingPal))&&(["左輔","右弼","文昌","文曲","天魁","天鉞","祿存"].some(s=>sanpoMinor.includes(s))||sanpoSihua.includes("化禄")||sanpoSihua.includes("化権")))
    found.push({name:"石中隠玉格",palace:"命宮",text:"原石の中に隠された宝石のように、時間をかけて専門知識やスキルを磨くことで大きく花開く配置でございます。研究・専門職・発信の分野で、独自の輝きを放ちます。原石の中の宝石は、磨かれるほどに内なる輝きを放ちます。あなたの専門知識や技術も、時間をかけて深めるほどに唯一無二の価値へ育ちます。地道な研鑽の先に、専門家として名を知られる日が、静かに確実に近づいているのでございます。"});
  if(sanpoMain.includes("太陽")&&sanpoMain.includes("天梁")&&sanpoMinor.includes("文昌")&&(sanpoMinor.includes("祿存")||sanpoSihua.includes("化禄")))
    found.push({name:"陽梁昌禄格",palace:"命宮の三方四正",text:"優れた知性と分析力を持ち、学問・資格・専門研究・指導者の分野で抜群の才能を発揮する頭脳派の吉格でございます。学び続けることで信頼と実績が積み上がります。太陽の知恵と文昌の学びが結びつくこの配置は、学問で身を立てる賢者の星回りでございます。資格や研究、教える立場で才能が開花し、知識がそのまま財と名誉に変わります。学び続ける姿勢こそが、人生最大の武器となるでしょう。"});
  const kyojitsu=samePalace("太陽","巨門");
  if(kyojitsu&&["寅","申"].includes(branchName(kyojitsu))&&sanpoNames.includes(kyojitsu.name))
    found.push({name:"巨日同宮格",palace:kyojitsu.name,text:"太陽の明るさが巨門の探究心を照らし、人を惹きつける説得力・語学力・発信力を持つ配置でございます。国内外を問わず、言葉の力で広く活躍できる命盤でございます。太陽に照らされた巨門は、言葉に光を宿す星となります。あなたの語りや発信は、遠く離れた人々の心にも届く力を持っています。語学や国際的な場面で評価される転機も多く、言葉を磨くほどに世界が広がっていく運命です。"});
  if(mingPal.main.length===0)
    found.push({name:"命無正曜格",palace:"命宮",text:"命宮に主星が入らない空宮の配置でございます。自分の色に固執せず、環境や相手の求めに合わせて自在に変化できる、高い柔軟性と適応力の持ち主でございます。対宮・遷移宮の星の力を引き出して活躍する方でございます。主星を持たない命宮は、空の器のように何にでもなれる可能性を秘めています。環境や出会う相手によって姿を変え、どんな場でも自分の居場所を作れる柔軟さが武器です。その自由さこそが、型にはまらない人生の物語を紡ぎます。"});
  const umaPal=ch.palaces.find(p=>branchName(p)==="午"&&p.minor.includes("擎羊"));
  if(umaPal&&sanpoNames.includes(umaPal.name))
    found.push({name:"馬頭帯箭格",palace:umaPal.name,text:"戦場を駆ける将軍のような強い勝負強さを持つ配置でございます。競争の激しい環境や、海外・新天地での挑戦によって、大きな成果を勝ち取っていきます。矢を帯びて戦場を駆ける将軍のごとく、あなたは競争の場でこそ真価を発揮します。海外や新天地への挑戦が大きな成果を呼び、逆境を跳ね返す勝負強さが運命を切り開きます。恐れずに一歩を踏み出すたび、道は開けていくでしょう。"});
  const rank=k=>(typeof KAKU_BAD!=="undefined"&&KAKU_BAD.has(k.name)?1:0)*100+((typeof KAKU_ORDER!=="undefined"?KAKU_ORDER.indexOf(k.name):0)+1);
  return found.sort((a,b)=>rank(a)-rank(b));
}
// 特殊格局の冒頭文・追加解説（WEB・PDF共通）。
// 冒頭に「特別格の才能・能力」の一文を置き、各格局には
// 才能の活かし方と開運の心得を添えて、鑑定書2枚目の余白を埋める。
const KAKU_EXTRA={
"紫府同宮":"この格の才能は、場を統べる器と、財を守る堅実さが同居するところにございます。開運の心得は、任された責任から逃げぬことと、蓄えの仕組みを早く作ることでございます。地位と財は、年齢を重ねるほど厚みを増してまいります。",
"日月同宮":"この格の才能は、表の顔と裏の顔、仕事と私生活の両方を豊かにできる均衡感覚でございます。開運の心得は、昼の活動と夜の休息、どちらも疎かにせぬことでございます。公私の両輪が揃った時、運気は静かに、しかし確実に伸びてまいります。",
"紫殺格":"この格の才能は、混乱の中でこそ冴える決断力と、人を率いる威厳でございます。開運の心得は、力を振るう場面を選ぶことでございます。日常の小さな争いに力を使わず、人生の要所に温存しなさい。その一点突破が、玉座への道を開きます。",
"武殺格":"この格の才能は、勝負どころを見極める眼と、財を掴む実行力でございます。開運の心得は、好調な時期にこそ蓄えを作り、勢い任せの出費を慎むことでございます。刃を研いで鞘に収める静けさが、大きな実りを呼んでまいります。",
"廉殺格":"この格の才能は、情熱を集中力へ変える力でございます。開運の心得は、熱くなった時ほど一晩置いて決めることでございます。感情の炎を仕事や創作へ向けた時、周囲には真似のできぬ高みへ届く星回りでございます。",
"同陰格":"この格の才能は、人を和ませ、日常の中に幸せを見つける感性でございます。開運の心得は、住まいと食卓を整え、身近な縁を大切にすることでございます。穏やかな日々の積み重ねが、やがて大きな福となって返ってまいります。",
"殺破狼格":"この格の才能は、変化の中でこそ発揮される開拓の力でございます。開運の心得は、転機を恐れず、住まいも仕事も「次に何を作るか」を描いてから動くことでございます。荒波を渡るたび、あなたは前より大きくなる命盤でございます。",
"機月同梁格":"この格の才能は、知性と優しさで人の信頼を積み重ねる力でございます。開運の心得は、資格や専門性を磨き続け、安定した場で長く力を発揮することでございます。地道な歩みが、ある日大きな評価となって返ってまいります。",
"火貪格":"この格の才能は、思いがけない好機を瞬時に掴む反射神経でございます。開運の心得は、日常の中で人と会い、動き続けることでございます。火花のような幸運は、情熱を持って生きるあなたの元へ真っ先に飛んでまいります。",
"鈴貪格":"この格の才能は、内に秘めた情熱を、時が来るまで温め続ける持続力でございます。開運の心得は、焦らず準備を重ね、開花の時期に一気に表へ出ることでございます。秘めた夢こそが、最大の実りとなります。",
"禄馬交馳格":"この格の才能は、動きと変化の中で財の巡りを作る力でございます。開運の心得は、旅や転居、新しい人との出会いを避けぬことでございます。一つの場所に留まるほど運気は淀み、動くほどに風が吹いてまいります。",
"羊陀夾忌":"この格の才能は、試練を乗り越えた経験を、人の役に立つ力へ変える深さでございます。開運の心得は、苦しい時期ほど無理な勝負を避け、整える日に充てることでございます。越えた山の高さが、そのまま人生の財産となります。",
"君臣慶会格":"この格の才能は、志を掲げた時に優れた協力者が集まる、人を惹きつける力でございます。開運の心得は、人を信じて任せる勇気を持つことでございます。独りで抱え込むことは厳禁です。任せるほどに、運命は大きく開けてまいります。",
"三奇嘉会格":"この格の才能は、財・力・名誉の三つの追い風を同時に受ける強運でございます。開運の心得は、好機に遠慮せず手を伸ばすことでございます。仕事の成果が評価に変わり、評価が新たな縁と財を呼ぶ好循環が生まれます。",
"明珠出海格":"この格の才能は、下積みの歳月を実力へ変える、大器晩成の底力でございます。開運の心得は、若い頃の苦労を腐らせず、磨き続けることでございます。海から昇る真珠のように、中盤から一気に輝き出す命盤でございます。",
"日月並明格":"この格の才能は、公の成功と私の安らぎを両立させる均衡の力でございます。開運の心得は、誠実な歩みを崩さぬことでございます。太陽と月がともに明るい空のように、仕事も家庭も等しく恵まれてまいります。",
"府相朝垣格":"この格の才能は、蓄えと信頼で人生の城を築く、王道の堅実さでございます。開運の心得は、形に残る資産と、長く付き合える人間関係を育てることでございます。危機の時にこそ真価を発揮する、揺るがぬ強さでございます。",
"七殺朝斗格":"この格の才能は、困難の中でこそ燃える突破力でございます。開運の心得は、逆境を嘆かず、先駆者として一歩を踏み出すことでございます。あなたの勇気は、後に続く人々の道しるべとして語り継がれる力を持っています。",
"英星入廟格":"この格の才能は、古い仕組みに風穴を開ける革新の力でございます。開運の心得は、壊す前に「次に何を作るか」を描くことでございます。変化を恐れず飛び込むたび、人生は大きく飛躍していく星回りでございます。",
"石中隠玉格":"この格の才能は、原石の中の宝石のように、磨くほどに輝く専門性でございます。開運の心得は、一つの分野を深く掘り続けることでございます。地道な研鑽の先に、専門家として名を知られる日が近づいております。",
"陽梁昌禄格":"この格の才能は、学問と分析で身を立てる頭脳の力でございます。開運の心得は、資格や研究、教える立場へ進むことでございます。知識がそのまま財と名誉に変わる、学び続ける者への追い風でございます。",
"巨日同宮格":"この格の才能は、言葉に光を宿す発信力と説得力でございます。開運の心得は、語学や発信の場を広げ、言葉を磨き続けることでございます。あなたの語りは、遠く離れた人々の心にも届く力を持っています。",
"命無正曜格":"この格の才能は、空の器のように何にでもなれる柔軟さと適応力でございます。開運の心得は、環境や出会う相手の力を素直に借りることでございます。型にはまらぬ自由さこそが、あなただけの物語を紡いでまいります。",
"馬頭帯箭格":"この格の才能は、競争の場でこそ真価を発揮する勝負強さでございます。開運の心得は、海外や新天地への挑戦を恐れぬことでございます。恐れずに一歩を踏み出すたび、道は開けていくでしょう。"};
function kakuIntroHtml(ks,who){
  const subj=who||"あなた";
  return `<p class="kaku-intro"><strong>特別格が現れた${esc(subj)}には、特殊な才能や能力など、通常の人物には現れない力を秘めております。</strong>格局とは、星々が偶然ではなく必然の形を成した証でございます。50万通り以上の星配置の中でも、古典が名を付けて語り継いできた組み合わせは、ごく限られた命盤にだけ現れます。${esc(subj)}の命盤には、その特別な星の組み合わせが${ks.length}件刻まれておりました。一つひとつが、${esc(subj)}の才能の在り処と、人生の要所で力を発揮する場面を教えてくれます。${who&&who!=="あなた"?"星は、その方にしかできない役目を用意しております。":"どうか、ご自身の力を疑わずにお読みください。星は、あなたにしかできない役目を用意しております。"}</p>`;
}
const KAKU_ORDER=["紫府同宮","日月同宮","紫殺格","武殺格","廉殺格","同陰格","殺破狼格","機月同梁格","火貪格","鈴貪格","禄馬交馳格","羊陀夾忌","君臣慶会格","三奇嘉会格","明珠出海格","日月並明格","府相朝垣格","七殺朝斗格","英星入廟格","石中隠玉格","陽梁昌禄格","巨日同宮格","命無正曜格","馬頭帯箭格"];
const KAKU_BAD=new Set(["武殺格","廉殺格","殺破狼格","羊陀夾忌","英星入廟格","命無正曜格","馬頭帯箭格"]);
function kakuClass(k){
  const i=KAKU_ORDER.indexOf(k.name);
  return `special-kaku-card ${KAKU_BAD.has(k.name)?"kaku-bad":"kaku-good"}${i>=0?` kaku-img-${String(i+1).padStart(2,"0")}`:""}`;
}
function kakuCardHtml(k,opts){
  const extra=KAKU_EXTRA[k.name]?`<p>${KAKU_EXTRA[k.name]}</p>`:"";
  const link=opts&&opts.link===false?"":`<p><a href="kakukyoku.html">特殊格局一覧を見る ›</a></p>`;
  return `<article class="${kakuClass(k)}"><h3><span class="special-kaku-badge">特殊格</span>${k.name}（${k.palace}）</h3><p>${k.text}</p>${extra}${link}</article>`;
}
function kakuNoneHtml(){
  return `<p class="kaku-intro">あなたの命盤には、古典が名を付けた特殊格は現れておりません。されど、それは決して物足りなさではございません。特殊格のない命盤は、星々が偏りなく調和し、穏やかな人生を送る配置とされております。劇的な起伏や、運命に振り回されるような波に遭いにくく、日々の積み重ねがそのまま実りとなる、安定した巡りでございます。</p><p>型にはまらない分、人生の舵はあなたご自身の手にございます。特別な格に縛られず、仕事も恋愛も住まいも、ご自身の選択で描いていける自由な命盤でございます。穏やかさとは、弱さではございません。嵐の日にも平常心を保ち、長く幸せを守り抜く力こそ、静かな星回りが授けてくれた才能なのでございます。</p><p>開運の心得は、日常を整えることに尽きます。住まいを清め、約束を守り、身近な人への感謝を忘れぬこと。その平凡に見える積み重ねが、やがて誰にも真似のできぬ豊かな人生となって実を結びます。星々は、静かに、しかし確かに、あなたの歩みを照らし続けております。</p>`;
}

const BLOOD_TEXT={
"A":"A型の几帳面さと気配りが、星の巡りを安定させる力になります。計画的に進めることで運気が整います。",
"B":"B型の自由な発想と行動力が、星の変化の波を味方につけます。型にはまらない選択が好機を呼びます。",
"O":"O型のおおらかさと推進力が、星の力を大きく発揮させます。人を巻き込むことで運気が広がります。",
"AB":"AB型の二面性と柔軟さが、陰陽の巡りと響き合います。場面ごとに顔を使い分けることが開運の鍵です。"};
function genderBloodText(ch,profile){
  if(!profile)return"";
  const main=ch.mainStars[0];
  const stars=ch.mainStars.join("・");
  const subj=ch.borrowed?`命宮に主星を持たない空宮であり、対宮（遷移宮）の『${stars}』の影響を強く受ける`:`命宮に${main}を宿す`;
  const strong=["七殺","破軍","廉貞","紫微","武曲"];
  const hasStrong=ch.mainStars.some(st=>strong.includes(st));
  const hasSoft=ch.mainStars.some(st=>["天同","太陰","天梁"].includes(st));
  let t="";
  if(profile.gender==="female"&&hasStrong)
    t+=`<p>${subj}女性は、古い読み方では「強すぎる」と言われた配置でございます。しかし現代では、仕事や人生を自分の力で切り開く女性の星として、むしろ大きな強みとお読みいたします。対等に歩める相手を選ぶことで、その強さは魅力として輝きます。</p>`;
  else if(profile.gender==="female")
    t+=`<p>${subj}女性は、その星の柔らかさや品格が魅力として表れやすい配置でございます。人に頼ることと自分の意志を通すことの均衡を取ると、運の巡りが安定します。</p>`;
  if(profile.gender==="male"&&hasSoft&&!hasStrong)
    t+=`<p>${subj}男性は、優しさと包容力が際立つ配置でございます。古い読み方では柔らかすぎると言われましたが、現代では人を惹きつけ、家庭や組織を和ませる力として高く評価されます。</p>`;
  else if(profile.gender==="male"&&hasStrong)
    t+=`<p>${subj}男性は、推進力と勝負強さが際立つ配置でございます。その強さを周囲への配慮と組み合わせると、頼れる存在として運が大きく開けます。</p>`;
  else if(profile.gender==="male")
    t+=`<p>${subj}男性は、「${(STAR_INFO[main]||{}).key||"巡り"}」の性質が仕事と対人の両面で活きる配置でございます。得意な型を磨くほど、周囲からの信頼が運を押し上げます。</p>`;
  else if(profile.gender==="other")
    t+=`<p>${subj}あなたは、性別の枠にとらわれず「${(STAR_INFO[main]||{}).key||"巡り"}」の性質を自由に活かせる配置でございます。自分らしい型を選ぶことが開運の鍵です。</p>`;
  if(profile.blood&&BLOOD_TEXT[profile.blood])
    t+=`<p>${BLOOD_TEXT[profile.blood]}</p>`;
  return t;
}

// ===== コンビニ印刷リンク・お問い合わせフォーム（共通部品） =====
// 見本頁・有料案内・特商法・プライバシーポリシーと、PDF保存画面で
// 同じ部品を使い回す。公開用 app.js と有料側 app.js の両方に同じ
// 内容を置く（片方だけ直さない）。
// 送信先: プレビューでは window.__SHIBITO_INQUIRY__（Spaceの
// サーバーアクション）、販売開始後は購入者用サーバーの受付先
// （フォームの data-endpoint）へ送る。どちらも無い環境では
// 送信できたふりをせず、その旨を表示する。
const CONVENI_PRINT_LINKS=[
  {stores:"セブン-イレブン",service:"ネットプリント（富士フイルム）",note:"アプリ・LINE・WebからPDFを登録し、プリント予約番号でマルチコピー機から印刷",url:"https://www.fujifilm.com/fb/ja/solutions/wide-variety/multicopy/howto-multicopy-document"},
  {stores:"ローソン・ファミリーマート・ミニストップ・ポプラ",service:"ネットワークプリント（シャープ）",note:"Web・アプリからPDFを登録し、ユーザー番号／QRコードでマルチコピー機から印刷",url:"https://networkprint.ne.jp/"}
];
function conveniPrintHtml(orientation){
  const dir=orientation==="landscape"?"A4・横向き":"A4・縦向き";
  const links=CONVENI_PRINT_LINKS.map(l=>`<a class="print-link" href="${l.url}" target="_blank" rel="noopener noreferrer"><strong>${l.stores}</strong><span>${l.service}（別窓で開きます）</span><span>${l.note}</span></a>`).join("");
  return `<div class="print-help"><h3>コンビニのマルチコピー機で印刷できます</h3><p>保存したPDFを、各コンビニの印刷サービスへ登録すると、店頭のマルチコピー機から印刷できます。用紙は${dir}、カラー印刷がおすすめです。端まで描かれた仕上がりのため、印刷設定で「用紙に合わせて印刷（拡大・縮小）」を選ぶと、端が欠けずに収まります。鑑定書・暦にはあなただけの内容が入っておりますので、登録先の保存期間をご確認のうえ、印刷後は登録ファイルを削除してくださいませ。料金・保存期間・対応店舗は各サービスの案内をご確認ください。</p><div class="print-links">${links}</div></div>`;
}
// 相互リンク申込のタグ選択（共通部品）。掲載時に相手サイトの
// ジャンルが分かるよう、最大10個まで選べる。候補は募集頁の
// 対象ジャンルに合わせる。公開用・有料側 app.js 両方に同じ内容。
const LINK_TAG_OPTIONS=["紫微斗数","四柱推命","西洋占星術","タロット","占い全般","風水・家相","開運","スピリチュアル","暦・吉日","恋愛・結婚","金運","仕事運","健康・美容","子育て・家庭","自己啓発","女性向け","その他"];
const LINK_TAG_MAX=10;
function linkTagFieldHtml(){
  const boxes=LINK_TAG_OPTIONS.map(t=>`<label class="link-tag-choice"><input type="checkbox" name="siteTags" value="${t}" aria-label="タグ ${t}"><span>${t}</span></label>`).join("");
  return `<fieldset class="link-tag-field"><legend>貴サイトのタグ（任意・最大${LINK_TAG_MAX}個まで）</legend><p class="field-note">掲載の際の分類に使います。当てはまるものを${LINK_TAG_MAX}個までお選びください。</p><div class="link-tag-choices">${boxes}</div><p class="field-note" data-link-tag-count aria-live="polite">選択中 0／${LINK_TAG_MAX}個</p></fieldset>`;
}
// タグは相互リンク申込のときだけ送る（他の種類では空）。
function payloadCategoryTags(category,tags){return category==="link"?tags:[];}
const INQUIRY_CATEGORIES=[
  {value:"media",label:"取材・掲載などのお問い合わせ"},
  {value:"link",label:"相互リンクのご希望"},
  {group:"購入者様向け",items:[
    {value:"pdf",label:"PDF・jpgが開けず、各占いの鑑定書データが入手できない"},
    {value:"fix",label:"入力内容を間違えたので、記入しなおしたい"}
  ]},
  {value:"other",label:"その他"}
];
// template は種類を選んだ時に本文へ自動で入る文例（追記・書き換え自由）。
// 送信データの category（media/link/pdf/fix/other）で種類が機械的に分かるため、
// 受付側の仕分け・自動化にそのまま使える。本文も文例の定型文で始まる。
const INQUIRY_GUIDES={
  media:{
    note:"取材・掲載のご相談は、媒体名、内容、ご希望の時期などを本文にご記入ください。内容を確認のうえ、順にご返信いたします。",
    placeholder:"媒体名、取材・掲載の内容、ご希望の時期などをご記入ください。",
    template:"取材・掲載のご相談です。\n媒体名：\n内容：\nご希望の時期：\nその他・追記：",
    purchase:false,product:false
  },
  pdf:{
    note:"PDF・jpgが開けず鑑定書データが入手できない場合は、購入者番号と専用URLを添えてご連絡ください。確認のうえ、PDFファイルをメールにてお送りいたします。メールはinfo@shibitojapan.comから送ります。迷惑メールのボックスに振り分けられていないか、アドレスの打ち間違えがないかなどご確認ください。※サーバー全体が落ちている場合は、復旧次第お送りいたします。",
    placeholder:"開けない鑑定書の種類と、お使いの端末・ブラウザ、どの画面で止まるかをご記入ください。",
    template:"PDF・jpgが開けず、鑑定書データが入手できません。PDFファイルをメールで送ってください。\nお使いの端末・ブラウザ（任意）：\nその他・追記：",
    purchase:true,product:true,
    purchaseLabel:"購入者番号もしくはURL（必須）",
    purchasePlaceholder:"例：購入者番号／メールに記載されたURL"
  },
  fix:{
    note:"購入番号もしくは専用URLをご記入ください。記入を修正した後のページURLを、ご入力のメールアドレス宛にメールにて送信いたします。",
    placeholder:"間違えた入力内容と、正しい内容（生年月日・出生時間など）をご記入ください。",
    template:"入力内容を間違えて入力しました。正しい内容は次のとおりです。\n購入日（年間暦の場合）：\nカレンダーの名前（年間暦の場合）：\n生年月日：\n出生時間：\n性別：\n血液型：\n出身地：\nその他・追記：",
    templateByProduct:{
      unmei:"超詳細・個別運命鑑定書の入力内容を間違えて入力しました。正しい内容は次のとおりです。\n生年月日：\n出生時間：\n性別：\n血液型：\n出身地：\nその他・追記：",
      reki:"年間開運バイオリズム暦の入力内容を間違えて入力しました。正しい内容は次のとおりです。\n購入日：\nカレンダーの名前：\n生年月日：\n出生時間：\n性別：\n血液型：\n出身地：\nその他・追記："
    },
    purchase:true,product:true,
    purchaseLabel:"購入番号もしくは専用URL（必須）",
    purchasePlaceholder:"例：購入番号／専用URL"
  },
  link:{
    note:"相互リンクのご希望ありがとうございます。サイト名・サイトURL・紹介文・当サイトへのリンク設置頁URLをご記入ください。タグは最大10個までお選びいただけます。内容を確認のうえ、順にご返信いたします。掲載は相互リンク頁の「相互リンク先一覧」に行います。",
    placeholder:"貴サイトの内容や、相互リンクについてのご希望をご記入ください。",
    template:"相互リンクを希望します。よろしくお願いいたします。\nその他・追記：",
    purchase:false,product:false,link:true
  },
  other:{
    note:"内容を確認のうえ、順にご返信いたします。購入者様は、対象の鑑定もお選びください。",
    placeholder:"お問い合わせの内容をご記入ください。",
    template:"",
    purchase:false,product:true
  }
};
function inquiryGuide(cat){
  return INQUIRY_GUIDES[cat]||INQUIRY_GUIDES.other;
}
// 文例は対象の鑑定でも切り替える（誤記入は鑑定書／年間暦で
// 項目が違うため、選んだ商品の項目を全部入れる）。
function inquiryTemplate(cat,product){
  const guide=inquiryGuide(cat);
  return (guide.templateByProduct&&guide.templateByProduct[product])||guide.template||"";
}
function inquiryTemplates(cat){
  const guide=inquiryGuide(cat);
  return [guide.template||"",...Object.values(guide.templateByProduct||{})].filter(Boolean);
}
function inquiryFormHtml(context,defaultCategory){
  const flat=INQUIRY_CATEGORIES.flatMap(c=>c.items||[c]);
  const cat=flat.some(c=>c.value===defaultCategory)?defaultCategory:"other";
  const guide=inquiryGuide(cat);
  const option=c=>`<option value="${c.value}"${c.value===cat?" selected":""}>${c.label}</option>`;
  const options=INQUIRY_CATEGORIES.map(c=>c.items
    ?`<optgroup label="${c.group}">${c.items.map(option).join("")}</optgroup>`
    :option(c)).join("");
  return `<form class="inquiry-form" data-inquiry-form data-context="${esc(context||"")}" data-inquiry-category="${cat}" novalidate>
<label>お問い合わせの種類（選択してください）<select name="category" required aria-label="お問い合わせの種類">${options}</select></label>
<label data-inquiry-product${guide.product?"":" hidden"}>対象の鑑定<select name="product" aria-label="対象の鑑定"><option value="">選択してください（任意）</option><option value="unmei">超詳細・個別運命鑑定書（3,580円）</option><option value="reki">年間開運バイオリズム暦（2,580円）</option><option value="sample">見本について</option><option value="none">まだ購入していない</option></select></label>
<div data-inquiry-purchase${guide.purchase?"":" hidden"}><label><span data-inquiry-purchase-label>${guide.purchaseLabel||"購入者番号もしくはURL"}</span><input type="text" name="purchaseInfo" maxlength="300" placeholder="${guide.purchasePlaceholder||""}" aria-label="購入者番号もしくはURL"><span class="field-note">購入者様の確認に使います。カード番号は入力しないでください。</span></label></div>
<div data-inquiry-link${guide.link?"":" hidden"}>
<label>サイト名（必須）<input type="text" name="siteName" maxlength="80" placeholder="例：開運！風水生活.life" aria-label="サイト名"></label>
<label>サイトURL（必須）<input type="url" name="siteUrl" maxlength="300" placeholder="例：https://example.com/" aria-label="サイトURL"></label>
<label>紹介文（掲載を希望する紹介文・任意）<textarea name="siteIntro" rows="2" maxlength="500" placeholder="相互リンク先一覧に載せる紹介文のご希望があればご記入ください（100文字程度まで）" aria-label="紹介文"></textarea></label>
<label>当サイトへのリンク設置頁URL（必須）<input type="url" name="linkPageUrl" maxlength="300" placeholder="例：https://example.com/links.html" aria-label="当サイトへのリンク設置頁URL"><span class="field-note">当サイトへのリンクを設置してくださった頁のURLをご記入ください。設置がこれからの場合は、設置予定の頁URLで構いません。</span></label>
${linkTagFieldHtml()}
</div>
<label>お名前（任意）<input type="text" name="name" maxlength="80" autocomplete="name" aria-label="お名前"></label>
<label>返信先メールアドレス（必須）<input type="email" name="email" maxlength="200" autocomplete="email" required aria-label="返信先メールアドレス"></label>
<label>お問い合わせ本文（必須）<textarea name="body" rows="6" maxlength="4000" required aria-label="お問い合わせ本文" placeholder="${guide.placeholder}">${esc(guide.template||"")}</textarea><span class="field-note">種類を選ぶと文例が自動で入ります。そのまま送信しても、追記・書き換えも自由です。</span></label>
<p class="inquiry-note" data-inquiry-note>${guide.note}</p>
<button type="submit" class="btn">お問い合わせを送信する</button>
<p class="inquiry-status" role="status" aria-live="polite"></p>
</form>`;
}
function applyInquiryGuide(form,cat){
  const guide=inquiryGuide(cat);
  const purchaseBox=form.querySelector("[data-inquiry-purchase]");
  if(purchaseBox)purchaseBox.hidden=!guide.purchase;
  const purchaseLabel=form.querySelector("[data-inquiry-purchase-label]");
  if(purchaseLabel&&guide.purchaseLabel)purchaseLabel.textContent=guide.purchaseLabel;
  const purchaseInput=form.elements.purchaseInfo;
  if(purchaseInput&&guide.purchasePlaceholder)purchaseInput.placeholder=guide.purchasePlaceholder;
  const productBox=form.querySelector("[data-inquiry-product]");
  if(productBox)productBox.hidden=!guide.product;
  const linkBox=form.querySelector("[data-inquiry-link]");
  if(linkBox)linkBox.hidden=!guide.link;
  const note=form.querySelector("[data-inquiry-note]");
  if(note)note.textContent=guide.note;
  const body=form.elements.body;
  if(body){
    body.placeholder=guide.placeholder;
    // 文例の自動入力。未入力・文例そのまま・文例＋追記の時だけ
    // 新しい種類の文例へ差し替え、追記分は残す。自分で書き換えた
    // 本文は消さない。
    const productSel=form.elements.product;
    const product=productSel?productSel.value:"";
    const prevCat=form.dataset.inquiryCategory||"";
    const prevTemplates=prevCat?inquiryTemplates(prevCat):[];
    const nextTemplate=inquiryTemplate(cat,product);
    const exactPrev=prevTemplates.find(t=>body.value===t);
    const prefixPrev=prevTemplates.find(t=>body.value.startsWith(t));
    if(!body.value||exactPrev){
      body.value=nextTemplate;
    }else if(prefixPrev){
      body.value=nextTemplate+body.value.slice(prefixPrev.length);
    }
    form.dataset.inquiryProduct=product;
  }
  form.dataset.inquiryCategory=cat;
}
// ===== ご購入者様からの声（有料鑑定のご案内ページ・共通部品） =====
// 掲載同意のあるご感想だけを、鑑定の種類別に分けて見せる。
// 初めはランダムに5件、「もっと見る」で今までの累積（新しい順）
// をすべて開く。星の高いものだけを選ばず、件数と平均評価も
// 添える（都合のよい声だけを並べないため）。
// 取得先: プレビューでは window.__SHIBITO_VOICES__（Spaceの
// サーバーアクション。同意ありだけを返す）、販売開始後は購入者用
// サーバーの公開取得先（差し込み口の data-endpoint、GETで
// {reviews:[...]} を返す）へつなぐ。どちらも無い・まだ無い環境
// では、声があるふりをせず、その旨を表示する。
const VOICES_TABS=[
  {key:"all",label:"すべて"},
  {key:"unmei",label:"運命鑑定書"},
  {key:"reki",label:"年間開運バイオリズム暦"},
];
const VOICES_PRODUCT_LABELS={
  unmei:"運命鑑定書",
  reki:"年間開運暦",
};
const voicesStore=(typeof window!=="undefined")?(window.__SHIBITO_VOICES_STORE__=window.__SHIBITO_VOICES_STORE__||{state:null}):{state:null};
function voicesShuffle(list){
  const a=list.slice();
  for(let i=a.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    const t=a[i];a[i]=a[j];a[j]=t;
  }
  return a;
}
function voicesCardHtml(rev){
  const rating=Math.max(1,Math.min(5,Math.round(Number(rev.rating)||5)));
  const stars="★".repeat(rating)+"☆".repeat(5-rating);
  const product=VOICES_PRODUCT_LABELS[rev.product]||"有料鑑定";
  const when=new Date(rev.createdAt);
  const dateLabel=isNaN(when.getTime())?"":`${when.getFullYear()}年${when.getMonth()+1}月`;
  // 写真がない・選ばなかった感想は、サイトの意匠のシルエット画像で出す（掲載同意なしはそもそも出さない）。
  const img=typeof rev.imageUrl==="string"&&/^(https?:|blob:|data:image\/|\/|\.\/)/.test(rev.imageUrl)
    ?`<img src="${esc(rev.imageUrl)}" alt="${esc(rev.name)}様の写真" loading="lazy" decoding="async">`
    :`<img class="voices-avatar-silhouette" src="review-silhouette.webp" alt="" aria-hidden="true" loading="lazy" decoding="async">`;
  const long=String(rev.body||"").length>220;
  return `<article class="voices-card">
    <div class="voices-card-head">
      <span class="voices-avatar">${img}</span>
      <span class="voices-card-meta">
        <span class="voices-card-name">${esc(rev.name)} 様</span>
        <span class="voices-card-stars" role="img" aria-label="星${rating}つ">${stars}</span>
      </span>
      <span class="voices-card-tag">${esc(product)}${dateLabel?`<span class="voices-card-date">${dateLabel}</span>`:""}</span>
    </div>
    <p class="voices-card-body${long?" is-clamped":""}">${esc(rev.body)}</p>
    ${long?`<button type="button" class="voices-read-more" data-voices-read-more aria-expanded="false">続きを読む</button>`:""}
  </article>`;
}
function renderVoices(slot){
  const st=voicesStore.state;
  if(!st)return;
  if(st.status==="loading"){
    slot.innerHTML=`<p class="voices-note" role="status">ご購入者様からの声を読み込んでおります…</p>`;
    return;
  }
  if(st.status!=="ready"||st.reviews.length===0){
    slot.innerHTML=`<p class="voices-note">掲載にご同意いただいた実際のご購入者様のご感想が届きましたら、こちらでご紹介いたします。</p>`;
    return;
  }
  const filtered=st.tab==="all"
    ?st.reviews
    :st.reviews.filter(r=>r.product===st.tab);
  const tabs=VOICES_TABS.map(t=>{
    const n=t.key==="all"?st.reviews.length:st.reviews.filter(r=>r.product===t.key).length;
    const active=st.tab===t.key;
    return `<button type="button" class="voices-tab${active?" is-active":""}" data-voices-tab="${t.key}" aria-pressed="${active}">${t.label}<span class="voices-tab-count">${n}件</span></button>`;
  }).join("");
  let summary="";
  if(filtered.length>0){
    const avg=filtered.reduce((s,r)=>s+(Number(r.rating)||0),0)/filtered.length;
    summary=`<p class="voices-summary">掲載同意をいただいたご感想 全${filtered.length}件・平均 <span class="voices-summary-stars" aria-hidden="true">★</span>${avg.toFixed(1)}</p>`;
  }
  let listHtml="";
  if(filtered.length===0){
    listHtml=`<p class="voices-note">こちらの鑑定のお声は、まだ届いておりません。</p>`;
  }else if(st.expanded){
    // 累積は新しい順（取得時の並び）で全件開く。
    listHtml=filtered.map(voicesCardHtml).join("");
  }else{
    // 初めはランダム5件（開くたびに顔ぶれが変わる）。
    const picked=st.shuffled.filter(r=>st.tab==="all"||r.product===st.tab).slice(0,5);
    listHtml=picked.map(voicesCardHtml).join("");
  }
  const more=filtered.length>5
    ?`<p class="center voices-more"><button type="button" class="btn sub" data-voices-more aria-expanded="${st.expanded}">${st.expanded?"閉じる":`もっと見る（全${filtered.length}件）`}</button></p>`
    :"";
  slot.innerHTML=`<div class="voices-tabs" role="group" aria-label="鑑定の種類で分ける">${tabs}</div>${summary}<div class="voices-list">${listHtml}</div>${more}`;
}
async function mountVoicesSlots(){
  const slots=document.querySelectorAll("[data-voices-slot]");
  if(slots.length===0)return;
  voicesStore.state={status:"loading",reviews:[],shuffled:[],tab:"all",expanded:false};
  slots.forEach(slot=>renderVoices(slot));
  let reviews=[];
  try{
    if(typeof window.__SHIBITO_VOICES__==="function"){
      const res=await window.__SHIBITO_VOICES__();
      reviews=res&&Array.isArray(res.reviews)?res.reviews:[];
    }else{
      const endpoint=slots[0].dataset.endpoint;
      if(endpoint){
        const res=await fetch(endpoint,{headers:{"Accept":"application/json"}});
        if(!res.ok)throw new Error("voices endpoint "+res.status);
        const data=await res.json();
        reviews=Array.isArray(data)?data:(data&&Array.isArray(data.reviews)?data.reviews:[]);
      }
    }
  }catch(err){
    console.error("ご購入者様からの声の取得に失敗しました",err);
    reviews=[];
  }
  // 名前と本文のあるものだけを掲載する（欠けたデータは出さない）。
  reviews=reviews.filter(r=>r&&String(r.name||"").trim()&&String(r.body||"").trim());
  voicesStore.state={
    status:"ready",
    reviews,
    shuffled:voicesShuffle(reviews),
    tab:"all",
    expanded:false,
  };
  document.querySelectorAll("[data-voices-slot]").forEach(slot=>renderVoices(slot));
}
delegateOnce("voices-click",document,"click",e=>{
  const tabBtn=e.target.closest&&e.target.closest("[data-voices-tab]");
  const moreBtn=e.target.closest&&e.target.closest("[data-voices-more]");
  const readBtn=e.target.closest&&e.target.closest("[data-voices-read-more]");
  if(readBtn){
    const card=readBtn.closest(".voices-card");
    const body=card?card.querySelector(".voices-card-body"):null;
    if(body){
      const open=body.classList.toggle("is-open");
      readBtn.textContent=open?"閉じる":"続きを読む";
      readBtn.setAttribute("aria-expanded",String(open));
    }
    return;
  }
  if(!voicesStore.state)return;
  const slot=document.querySelector("[data-voices-slot]");
  if(!slot)return;
  if(tabBtn){
    voicesStore.state.tab=tabBtn.dataset.voicesTab||"all";
    voicesStore.state.expanded=false;
    renderVoices(slot);
  }else if(moreBtn){
    voicesStore.state.expanded=!voicesStore.state.expanded;
    renderVoices(slot);
    if(!voicesStore.state.expanded){
      const section=document.getElementById("voices");
      if(section)section.scrollIntoView({behavior:"smooth",block:"start"});
    }
  }
});
function mountHelpSlots(){
  document.querySelectorAll("[data-print-help-slot]").forEach(el=>{
    if(el.dataset.mounted)return;el.dataset.mounted="1";
    el.innerHTML=conveniPrintHtml(el.dataset.orientation||"portrait");
  });
  document.querySelectorAll("[data-inquiry-slot]").forEach(el=>{
    if(el.dataset.mounted)return;el.dataset.mounted="1";
    el.innerHTML=inquiryFormHtml(el.dataset.context||"",el.dataset.defaultCategory||"other");
  });
  mountVoicesSlots();
}
delegateOnce("inquiry-change",document,"change",e=>{
  const form=e.target.closest&&e.target.closest("[data-inquiry-form]");
  if(!form)return;
  const sel=e.target.closest("select[name=category]");
  if(sel){applyInquiryGuide(form,sel.value);return;}
  if(e.target.closest("select[name=product]")){
    const catSel=form.elements.category;
    if(catSel)applyInquiryGuide(form,catSel.value);
    return;
  }
  if(e.target.matches&&e.target.matches('input[name="siteTags"]')){
    const boxes=Array.from(form.querySelectorAll('input[name="siteTags"]'));
    const checked=boxes.filter(el=>el.checked);
    if(checked.length>LINK_TAG_MAX){e.target.checked=false;}
    const count=boxes.filter(el=>el.checked).length;
    boxes.forEach(el=>{el.disabled=!el.checked&&count>=LINK_TAG_MAX;});
    const label=form.querySelector("[data-link-tag-count]");
    if(label)label.textContent=`選択中 ${count}／${LINK_TAG_MAX}個`+(count>=LINK_TAG_MAX?"（上限です。変更する場合は選んだタグを外してください）":"");
  }
});
delegateOnce("inquiry-submit",document,"submit",async e=>{
  const form=e.target.closest&&e.target.closest("[data-inquiry-form]");
  if(!form)return;
  e.preventDefault();
  const status=form.querySelector(".inquiry-status");
  const btn=form.querySelector("button[type=submit]");
  const value=n=>{const el=form.elements[n];return el?String(el.value||"").trim():"";};
  const siteTags=Array.from(form.querySelectorAll('input[name="siteTags"]:checked')).map(el=>el.value).slice(0,LINK_TAG_MAX);
  const payload={category:value("category"),product:value("product"),purchaseInfo:value("purchaseInfo"),siteName:value("siteName"),siteUrl:value("siteUrl"),siteIntro:value("siteIntro"),linkPageUrl:value("linkPageUrl"),siteTags:payloadCategoryTags(value("category"),siteTags),name:value("name"),email:value("email"),body:value("body"),context:form.dataset.context||"",page:gaFromPage()};
  const fail=msg=>{if(status)status.textContent=msg;};
  if(!payload.category){fail("お問い合わせの種類をお選びください。");return;}
  if(payload.category==="link"){
    if(!payload.siteName){fail("サイト名をご記入ください。");return;}
    if(!/^https?:\/\/[^\s]+$/.test(payload.siteUrl)){fail("サイトURLをご確認ください（https:// から始まるURL）。");return;}
    if(!/^https?:\/\/[^\s]+$/.test(payload.linkPageUrl)){fail("当サイトへのリンク設置頁URLをご確認ください（https:// から始まるURL）。");return;}
  }
  if((payload.category==="pdf"||payload.category==="fix")&&!payload.purchaseInfo){
    fail(payload.category==="pdf"
      ?"メールに記載された購入者番号もしくはURLをご記入ください。"
      :"購入番号もしくは専用URLをご記入ください。");
    return;
  }
  if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(payload.email)){fail("返信先メールアドレスをご確認ください。");return;}
  if(!payload.body){fail("お問い合わせ本文をご記入ください。");return;}
  if(btn)btn.disabled=true;
  if(status)status.textContent="送信しております…";
  try{
    if(typeof window.__SHIBITO_INQUIRY__==="function"){
      await window.__SHIBITO_INQUIRY__(payload);
    }else if(form.dataset.endpoint){
      const res=await fetch(form.dataset.endpoint,{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify(payload)});
      if(!res.ok)throw new Error("inquiry endpoint "+res.status);
    }else{
      fail("ただいま受付先への接続を整えております。この画面からはまだ送信できませんので、お手数ですが特定商取引法に基づく表記のメールアドレスへお送りください。");
      return;
    }
    form.reset();
    form.querySelectorAll('input[name="siteTags"]').forEach(el=>{el.disabled=false;});
    const tagCount=form.querySelector("[data-link-tag-count]");
    if(tagCount)tagCount.textContent=`選択中 0／${LINK_TAG_MAX}個`;
    const sel=form.elements.category;
    if(sel)applyInquiryGuide(form,sel.value);
    if(status)status.textContent=payload.category==="pdf"
      ?"お問い合わせを受け付けました。確認のうえ、PDFファイルをメールにてお送りいたします。メールはinfo@shibitojapan.comから送ります。届かない場合は、迷惑メールのボックスに振り分けられていないか、アドレスの打ち間違えがないかなどご確認ください。サーバー全体が落ちている場合は、復旧次第お送りいたします。"
      :payload.category==="fix"
      ?"お問い合わせを受け付けました。記入を修正した後のページURLを、ご入力のメールアドレス宛にメールにて送信いたします。"
      :payload.category==="link"
      ?"相互リンクのお申し込みを受け付けました。内容を確認のうえ、ご入力のメールアドレスへ順にご返信いたします。"
      :"お問い合わせを受け付けました。ご入力のメールアドレスへ、順にご返信いたします。";
    gaEvent("inquiry_submit",{from_page:payload.page,category:payload.category});
  }catch(err){
    console.error("お問い合わせ送信に失敗しました",err);
    fail("送信できませんでした。通信環境をご確認のうえ、少し時間を置いてもう一度お試しください。それでも送れない場合は、特定商取引法に基づく表記のメールアドレスへお送りください。");
  }finally{
    if(btn)btn.disabled=false;
  }
});
// 相互リンク頁のコピペボタン。対象要素の文面（textareaは値、それ以外は
// テキスト）をコピーし、ボタンの隣に結果を表示する。クリップボードが
// 使えない環境では選択状態にして、手動コピーを案内する。
delegateOnce("copy-text",document,"click",async e=>{
  const btn=e.target.closest&&e.target.closest("[data-copy-target]");
  if(!btn)return;
  const target=document.getElementById(btn.dataset.copyTarget||"");
  if(!target)return;
  const wrap=btn.closest(".link-copy-actions");
  const status=wrap?wrap.querySelector(".link-copy-status"):null;
  const text=("value" in target?target.value:target.textContent||"").trim();
  let ok=false;
  try{
    if(navigator.clipboard&&navigator.clipboard.writeText){
      await navigator.clipboard.writeText(text);
      ok=true;
    }
  }catch(_){ok=false;}
  if(!ok){
    try{
      const ta=document.createElement("textarea");
      ta.value=text;
      ta.style.position="fixed";
      ta.style.opacity="0";
      document.body.appendChild(ta);
      ta.select();
      ok=document.execCommand("copy");
      ta.remove();
    }catch(_){ok=false;}
  }
  if(status)status.textContent=ok?"コピーしました":"コピーできませんでした。文面を長押しで選択してコピーしてください";
  if(!ok&&"select" in target)target.select();
  gaEvent("copy_text",{target:btn.dataset.copyTarget||"",ok:ok?1:0});
});
// 相互リンク先へのクリック計測（GA4）。週1回のアクセス解析で
// 掲載順を決める材料にする。相手サイト名の識別子だけを送る。
delegateOnce("outbound-link",document,"click",e=>{
  const a=e.target.closest&&e.target.closest(".link-partners a[href]");
  if(!a)return;
  const li=a.closest("[data-partner]");
  gaEvent("outbound_link",{partner:li?li.dataset.partner:"",from_page:gaFromPage()});
});
mountHelpSlots();
mountOtherFortunes();
mountColumnTweet();
mountColumnTagIndexToggle();
mountColumnTagFilter();

// 結果ページの描画開始はファイル末尾で行う（無料鑑定・相性鑑定が
// STAR_PALACE / BLOOD_TEXT / detectKakkyoku など後方の定義を使うため。
// 途中で呼ぶと const の TDZ で ReferenceError になる）。
const resultPage=document.body?.dataset?.result;
const renderResultPage=()=>{
  if(resultPage==="meiban")renderMeiban();
  else if(resultPage==="aisho")renderAisho();
  else if(resultPage==="daily")renderDaily();
  else if(resultPage==="fengshui")renderFengshui();
};
const __shareId=(()=>{try{return new URLSearchParams(location.search).get("s")||"";}catch(e){return "";}})();
const __legacyD=(()=>{try{return new URLSearchParams(location.search).get("d")||"";}catch(e){return "";}})();
if(resultPage&&__shareId){
  // シェアされた結果ページ: 保存済み結果を取得して、生年月日を伏せて表示する
  SHARED_VIEW=true;
  SHARED_URL=SITE_URL+"result-"+resultPage+".html?s="+encodeURIComponent(__shareId);
  fetch(FREE_SHARE_API+"?id="+encodeURIComponent(__shareId))
    .then(r=>{if(!r.ok)throw new Error("share "+r.status);return r.json();})
    .then(j=>{
      if(!j||j.kind!==resultPage||!j.data)throw new Error("share kind");
      SHARED_DATA=j.data;SHARED_ASOF=j.asOf||"";
      renderResultPage();
    })
    .catch(()=>{
      const root=$("result-root");
      if(root)root.innerHTML=`<section class="frame"><h2>鑑定の頁が見つかりませんでした</h2><p class="center">シェアされた鑑定結果の保存が見つかりませんでした。トップページから、無料鑑定をお試しください。</p><div class="actions"><a class="btn" href="index.html#${resultPage}">無料で占う</a></div></section>`;
    });
}else{
  if(resultPage&&__legacyD){SHARED_VIEW=true;SHARED_URL=location.href;}
  renderResultPage();
}

// 命盤画像の保存。iPhoneでは共有シート（写真に保存）、不可ならダウンロード。
// 既定動作の停止とBlob化は同期的に行い、ユーザー操作の有効期限を切らさない。
delegateOnce("save-mirror",document,"click",e=>{
  const a=e.target.closest&&e.target.closest(".save-mirror");if(!a)return;
  e.preventDefault();
  let blob=null;
  try{
    const parts=a.href.split(","),bin=atob(parts[1]),bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    blob=new Blob([bytes],{type:"image/png"});
  }catch(_){blob=null}
  if(!blob){window.open(a.href,"_blank");return}
  const name=a.getAttribute("download")||"shibitojapan-meiban-hakkaku-kagami.png";
  const file=new File([blob],name,{type:"image/png"});
  const fallback=()=>{
    const url=URL.createObjectURL(blob);
    const t=document.createElement("a");t.href=url;t.download=name;
    document.body.appendChild(t);t.click();t.remove();
    setTimeout(()=>URL.revokeObjectURL(url),4000);
  };
  if(navigator.canShare&&navigator.canShare({files:[file]})){
    navigator.share({files:[file]}).catch(err=>{
      if(!err||err.name!=="AbortError")fallback();
    });
  }else fallback();
});

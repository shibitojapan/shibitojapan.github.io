"use strict";
/* Free Natal Chart Reading (English) — Shibito JAPAN.
   Chart calculation reuses the same iztro engine as the Japanese
   free reading. Birth time is entered in local time at the place
   of birth; no conversion to Japan time. Everything is calculated
   on this device only; nothing is sent or saved.
   Terminology follows the English glossary (English + kanji). */
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const STEMS=["甲","乙","丙","丁","戊","己","庚","辛","壬","癸"];
const STEM_EN={甲:"Jia",乙:"Yi",丙:"Bing",丁:"Ding",戊:"Wu",己:"Ji",庚:"Geng",辛:"Xin",壬:"Ren",癸:"Gui"};
const BRANCHES=["子","丑","寅","卯","辰","巳","午","未","申","酉","戌","亥"];
const BRANCH_EN={子:"Zi (Rat)",丑:"Chou (Ox)",寅:"Yin (Tiger)",卯:"Mao (Rabbit)",辰:"Chen (Dragon)",巳:"Si (Snake)",午:"Wu (Horse)",未:"Wei (Goat)",申:"Shen (Monkey)",酉:"You (Rooster)",戌:"Xu (Dog)",亥:"Hai (Pig)"};
const PALACE_EN={"命宮":"Life Palace","兄弟宮":"Siblings Palace","夫妻宮":"Marriage Palace","子女宮":"Children Palace","財帛宮":"Wealth Palace","疾厄宮":"Health Palace","遷移宮":"Travel Palace","交友宮":"Friends Palace","官禄宮":"Career Palace","田宅宮":"Property Palace","福徳宮":"Fortune Palace","父母宮":"Parents Palace","身宮":"Body Palace"};
const STAR_EN={
"紫微":["Zi Wei","Emperor Star"],"天機":["Tian Ji","Strategist Star"],"太陽":["Tai Yang","Sun Star"],
"武曲":["Wu Qu","Finance Star"],"天同":["Tian Tong","Fortunate Child"],"廉貞":["Lian Zhen","Charm Star"],
"天府":["Tian Fu","Treasury Star"],"太陰":["Tai Yin","Moon Star"],"貪狼":["Tan Lang","Desire Star"],
"巨門":["Ju Men","Giant Gate"],"天相":["Tian Xiang","Minister Star"],"天梁":["Tian Liang","Mentor Star"],
"七殺":["Qi Sha","Seven Killings"],"破軍":["Po Jun","Army Breaker"],
"左輔":["Zuo Fu","Left Assistant"],"右弼":["You Bi","Right Assistant"],
"文昌":["Wen Chang","Literary Prosperity"],"文曲":["Wen Qu","Literary Arts"],
"天魁":["Tian Kui","Heavenly Noble"],"天鉞":["Tian Yue","Heavenly Halberd"],
"擎羊":["Qing Yang","Blade Star"],"陀羅":["Tuo Luo","Turbulence Star"],
"火星":["Huo Xing","Fire Star"],"鈴星":["Ling Xing","Bell Star"],
"禄存":["Lu Cun","Wealth Preserver"],"天馬":["Tian Ma","Sky Horse"],
"地空":["Di Kong","Earthly Void"],"地劫":["Di Jie","Earthly Robbery"],
"紅鸞":["Hong Luan","Red Phoenix"],"天喜":["Tian Xi","Sky Happiness"]};
const SIHUA_EN={"化禄":"Hua Lu (Prosperity)","化権":"Hua Quan (Power)","化科":"Hua Ke (Fame)","化忌":"Hua Ji (Obstacle)"};
const BRIGHT_EN={"廟":"Bright","旺":"Prosperous","得":"Well-Placed","利":"Beneficial","平":"Neutral","不":"Unfavorable","陥":"Fallen"};
const BUREAU_EN={"水二局":"Water 2nd Bureau","木三局":"Wood 3rd Bureau","金四局":"Metal 4th Bureau","土五局":"Earth 5th Bureau","火六局":"Fire 6th Bureau"};
const JP_NORMALIZE={"贪狼":"貪狼","廉贞":"廉貞","巨门":"巨門","奴僕":"交友","仆役":"交友","财帛":"財帛","迁移":"遷移","福德":"福徳","命宫":"命宮","身宫":"身宮","庙":"廟","陷":"陥","龙":"竜","凤":"鳳","鸾":"鸞","钺":"鉞","禄":"禄","权":"権"};
function jpName(n){let o=String(n||"");Object.keys(JP_NORMALIZE).sort((a,b)=>b.length-a.length).forEach(k=>{o=o.split(k).join(JP_NORMALIZE[k])});return o}
function palaceName(n){const x=jpName(n);return x==="命宮"||x.endsWith("宮")?x:x+"宮"}
function starLabelEn(name){const e=STAR_EN[name];return e?`${e[0]} (${name}) — ${e[1]}`:name}
function starShortEn(name){const e=STAR_EN[name];return e?`${e[0]} (${name})`:name}
const STAR_READING={
"紫微":{key:"Leadership, Authority, Nobility",talent:"the gift of gathering people together and raising the standing of any place you lead",love:"You are drawn to a partner you can respect, and you seek a bond of equals, with dignity on both sides.",
fate:"You were born with the bearing of one who stands above others. The Emperor Star, seated at the centre of the heavens, gives weight to your words, and those around you will naturally turn to your judgement. In your younger years that very stature may leave you restless, feeling the stage too small. Yet as the years crown you with experience, people, wealth and information gather around you. Remember: even an emperor cannot govern alone. When you keep a trusted counsellor by your side, your destiny opens at its widest."},
"天機":{key:"Intelligence, Planning, Agility",talent:"quick wit, planning, and an eye that reads the changing times",love:"Your heart quickens in lively conversation; you seek a partner who stimulates your mind.",
fate:"Your mind never rests, turning like the stars themselves. Change is your nourishment — stay too long in one place and even your fortune stagnates. Do not fear moving on at each turning point; it is not escape, but the true course the Strategist Star shows you. You read people's hearts with rare sensitivity, and others will treasure you as an adviser. Your one habit to watch: thinking so deeply that the moment to decide slips by. When seven parts of the information are gathered, move, and arrange the rest as you go."},
"太陽":{key:"Visibility, Giving, Outward Drive",talent:"the gift of illuminating, nurturing and bringing others into the light",love:"You show love by giving, and rejoice in your partner's growth as if it were your own.",
fate:"You were born to light the way for others. When you smile, the room brightens; the more you act for other people, the more the doors of fortune open. The more visible your stage, the higher your reputation rises, until you are the one everyone relies on. Yet even the sun must set. Putting yourself last and quietly accumulating fatigue is your only shadow. When you allow yourself to rest, and to receive, your light reaches farther than ever."},
"武曲":{key:"Money, Discipline, Decisive Action",talent:"mastery of numbers and practical work, and the resolve to see a chosen road through",love:"You show love through deeds rather than words, and seek a partner with whom to build a life.",
fate:"You are no mere dreamer. You translate vision into figures and action, and build the pillar of your wealth with your own hands. Where results can be seen, your true worth shines, and your stream of income will never run thin. What matters is how you guard and grow what flows in: beware lending from sentiment, and contests entered on impulse. After years of patient building, stability and abundance increase into your later life — a chart of greatness that ripens late."},
"天同":{key:"Ease, Goodwill, Enjoyment",talent:"the sensibility to harmonise people and to find the pleasures of life",love:"You favour a calm, restful bond, and your gentle openness makes you easy to love.",
fate:"You choose harmony over conflict, and you were given a natural gift for discovering life's enjoyments. Beside you, people's hearts soften — and that nature of yours carries unexpected help and fortunate encounters. Wealth, too, flows best to you through enjoyment: the closer your work comes to what you love, the better the current runs. Guard against one habit — looking away from troublesome matters and postponing them. Set a deadline for great decisions, divide them small, and proceed. On a foundation of inner richness, a peaceful and fulfilled life opens before you."},
"廉貞":{key:"Social Magnetism, Passion, Boundaries",talent:"a magnetism that draws people in, and concentration that burns at the decisive moment",love:"Passionate and adept in the dance of attraction, you burn with single-minded devotion once your heart is caught.",
fate:"You carry a distinctive allure that draws people to you, and the courage to stake everything at the crucial moment. Your talent flowers not in quiet routine but where there is stimulation and response. In love and work alike, the wide swing of your feelings inscribes your life story deeply. What matters is choosing where to direct that flame: confrontation on impulse will trip you later. Keep a calm adviser near, and a habit that settles your heart — then your charm becomes a force that moves people."},
"天府":{key:"Stability, Stewardship, Conservation",talent:"the steady gift of guarding, storing and building trust",love:"You wish to build a stable home, and your heart inclines to a sincere partner.",
fate:"You bear the destiny of the keeper of the treasury. Rather than showy gambles, you are made to accumulate steadily and raise a great foundation. Others see you as one who can be trusted, and you often become the keystone of an organisation or a family. Wealth favours the form of guarding and growing: savings, a home — things that remain — have a deep affinity with you. Yet avoid change too much, and opportunity slips between your fingers. Once the foundation is firm, find the courage to step onto a new road. Toward later life, abundance and peace only increase."},
"太陰":{key:"Intuition, Aesthetics, Steady Wealth",talent:"delicate sensibility, and the gift of quietly accumulating wealth",love:"With a devotion like the moon's, you perceive the fine movements of your partner's heart.",
fate:"Like moonlight, you nurture things quietly. Without raising your voice, your sensitivity to beauty and to comfortable spaces is high, and that sensibility connects to both work and wealth. Money favours accumulation; you are suited to building assets with time as your ally. Because your fortune rides the waves of your heart, ordering your home and your sleep is your greatest fortune-opening practice. In the stillness of night, your intuition shines clear as moonlight."},
"貪狼":{key:"Versatility, Romance, Networking",talent:"versatility, and the gift of turning enjoyment into work",love:"You learn from each romance, and never cease to seek stimulation and a quickened heart.",
fate:"Your curiosity burns stronger than most. What captures your interest you absorb at astonishing speed; in company you naturally stand at the centre, and your pleasures and hobbies turn directly into connections and wealth. In love and work alike, every experience adds to your allure. Guard against drifting interests that leave you a jack of all trades. Choose the one thing — 'this is it' — and continue it for three years, and your versatility becomes a true weapon. Do not deny desire; ride it. That is this star's way to fortune."},
"巨門":{key:"Eloquence, Research, Communication",talent:"an eye that sees behind things, and words that move people",love:"You seek a partner with whom deep conversation joins hearts; dissolving misunderstanding is the key to your bond.",
fate:"You see behind the surface of things. The power to put into words the core of a problem no one else has noticed is a great weapon in specialised work, research, counsel and expression. Yet words can also be a blade: too much sharpness invites misunderstanding and quarrels, and drives fortune away. Engrave this on your heart — 'being right' and 'being understood' are different things. The difficulty you felt in youth turns to esteem as you polish your speciality. When words become your ally, your life opens wide."},
"天相":{key:"Diplomacy, Support, Grace",talent:"the gift of harmonising the whole and gathering trust",love:"You favour a sincere, stable bond, and deepen love by supporting your partner.",
fate:"True to its name, the Minister Star, you excel at moving things forward while keeping people and organisations in harmony. Conscious of appearance and courtesy, you are blessed with patrons who lift you up. Rather than standing as the lead yourself, you support a trusted person or a worthy cause — and thereby gain, in the end, great standing and stability. Guard against answering everyone's expectations while postponing your own true feelings. An eye for whom to support, and the courage to voice your own wishes, will make your destiny greater still."},
"天梁":{key:"Protection, Wisdom, Blessing",talent:"the breadth to shelter people and untangle their problems",love:"You are blessed with bonds of protecting and being protected, and your breadth of heart draws people to you.",
fate:"You cannot pass by someone in trouble. The role of counsellor, of solving problems, comes to you naturally — and that accumulation of virtue returns, at life's crucial points, as unexpected help. Your affinity is deep with paths that support people — medicine, welfare, education, counsel — and you are blessed with health to remain active long. Yet carry others' burdens too far and you yourself will be spent. Define the range of your helping; that is the wisdom that lets you support people for a lifetime. Toward later years, yours becomes a calm life, gathering respect."},
"七殺":{key:"Courage, Pioneering, Independence",talent:"the decisiveness to burn brightest in adversity and cut open a road",love:"Passionate and direct, you dislike restraint and are drawn to an independent partner.",
fate:"Your life is no level road; it is a succession of great turnings and challenges. Yet each time, you return stronger than before. Rather than fitting inside an organisation's frame, your true worth shows where you hold your own discretion — in independence, in new ventures. Seasons of loneliness are the hour to sharpen your blade for the next leap. Avoid clashes driven by emotion alone, and enter your contests strategically. At the end of a life that keeps choosing the offensive, a castle no one can imitate will stand."},
"破軍":{key:"Breakthrough, Transformation, Change",talent:"the gift of breaking the old and remaking it anew",love:"You favour stimulating, free bonds, and romance often overlaps with life's turning points.",
fate:"You question old systems and common sense, and build new forms with your own hands. Several times in life, a turning will come that rearranges everything. That is not failure — it is the door to the next chapter. Money, too, moves in large currents for you; you create flow by using it. Yet beware impulsive spending and decisions that never look ahead. Before you break, sketch what you will build next. Do that, and your life remains ever new — freer and stronger than anyone's."}};
function buildChartEn(dateStr,hourVal,gender){
  if(typeof iztro==="undefined"||!iztro.astro||typeof iztro.astro.bySolar!=="function")
    throw new Error("The stars have not yet arrived. Please reload this page where your connection is good.");
  const hourUnknown=hourVal===""||hourVal===null||hourVal===undefined;
  const timeIndex=hourUnknown?6:parseInt(hourVal,10);
  const genderJp=gender==="male"?"男":"女";
  const genderAssumed=gender!=="male"&&gender!=="female";
  const [y,m,d]=dateStr.split("-").map(Number);
  const probe=new Date(Date.UTC(y,m-1,d));
  if(!(y>=1900&&y<=2100)||probe.getUTCFullYear()!==y||probe.getUTCMonth()!==m-1||probe.getUTCDate()!==d)
    throw new Error("Please enter a valid date of birth.");
  if(!(timeIndex>=0&&timeIndex<=12))throw new Error("Please choose your birth time again.");
  const a=iztro.astro.bySolar(`${y}-${m}-${d}`,timeIndex,genderJp,true,"ja-JP");
  const conv=(st,kind)=>({name:jpName(st.name),kind,brightness:jpName(st.brightness||""),
    sihua:st.mutagen?"化"+jpName(st.mutagen):""});
  const palaces=a.palaces.map(p=>{
    const major=(p.majorStars||[]).map(st=>conv(st,"main"));
    const minor=(p.minorStars||[]).map(st=>conv(st,"aux"));
    const adj=(p.adjectiveStars||[]).map(st=>conv(st,"adj"));
    return{name:palaceName(p.name),branch:BRANCHES.indexOf(p.earthlyBranch),stem:p.heavenlyStem,
      stars:[...major,...minor,...adj],main:major.map(s=>s.name),minor:minor.map(s=>s.name),
      adj:adj.map(s=>s.name),ageStart:p.decadal.range[0],ageEnd:p.decadal.range[1],isBody:!!p.isBodyPalace};
  });
  const ming=palaces.find(p=>p.name==="命宮");
  const travel=palaces.find(p=>p.name==="遷移宮");
  const five=jpName(a.fiveElementsClass||"").replace("の","");
  const lunar=a.rawDates.lunarDate;
  return{palaces,ming,travel,hourUnknown,genderAssumed,five,
    lunarText:`Lunar calendar: year ${lunar.lunarYear}, month ${lunar.lunarMonth}${lunar.isLeap?" (leap month)":""}, day ${lunar.lunarDay}`,
    soulStar:jpName(a.soul),bodyStar:jpName(a.body),timeRange:a.timeRange,chineseDate:String(a.chineseDate||""),
    borrowed:ming.main.length===0,
    mainStars:ming.main.length?ming.main:(travel.main.length?travel.main:["紫微"])};
}
function fullAge(dateStr){const[y,m,d]=dateStr.split("-").map(Number);const t=new Date();
  let age=t.getFullYear()-y;if(t.getMonth()+1<m||(t.getMonth()+1===m&&t.getDate()<d))age--;return Math.max(0,age)}
function palaceEn(p){return `${PALACE_EN[p.name]||p.name} (${p.name})`}
function starLine(p){
  const list=p.stars.filter(s=>s.kind!=="adj");
  if(!list.length)return "—";
  return list.map(s=>{
    const notes=[BRIGHT_EN[s.brightness]||"",SIHUA_EN[s.sihua]||""].filter(Boolean).join(" · ");
    return esc(starShortEn(s.name))+(notes?` <span class="muted small">(${esc(notes)})</span>`:"");
  }).join("<br>");
}
/* Octagonal mirror (八角鏡) — same geometry, colours, content and
   layout as the Japanese chart (drawMirror in app.js), Plan A design:
   big palace kanji as background, English names over it. Free and
   explain variants; centre QR leads to the English top page only,
   no birth details are encoded in it. */
function hashCodeEn(s){let h=2166136261;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return Math.abs(h)}
function octagonPathEn(ctx,cx,cy,r,rot){ctx.beginPath();
  for(let i=0;i<8;i++){const a=rot+i*Math.PI/4,x=cx+r*Math.cos(a),y=cy+r*Math.sin(a);
    i?ctx.lineTo(x,y):ctx.moveTo(x,y)}ctx.closePath()}
function drawQrEn(ctx,cx,cy,size,url){
  let rows=null;
  try{if(typeof qrcode!=="undefined"){const qr=qrcode(0,"M");qr.addData(url);qr.make();
    const n=qr.getModuleCount();rows=[];
    for(let y=0;y<n;y++){let row="";for(let x=0;x<n;x++)row+=qr.isDark(y,x)?"1":"0";rows.push(row)}}}catch(e){rows=null}
  if(!rows)return;
  const n=rows.length,cell=size/n,x0=cx-size/2,y0=cy-size/2;
  ctx.fillStyle="#fff";ctx.fillRect(x0-cell*1.4,y0-cell*1.4,size+cell*2.8,size+cell*2.8);
  ctx.fillStyle="#14102a";
  rows.forEach((row,y)=>{[...row].forEach((c,x)=>{if(c==="1")ctx.fillRect(x0+x*cell,y0+y*cell,cell,cell)})});
}
const PALACE_SHORT_EN={"命宮":"Life","兄弟宮":"Siblings","夫妻宮":"Marriage","子女宮":"Children",
"財帛宮":"Wealth","疾厄宮":"Health","遷移宮":"Travel","交友宮":"Friends","官禄宮":"Career",
"田宅宮":"Property","福徳宮":"Fortune","父母宮":"Parents"};
/* Plan A (adopted 2027-01-02): the palace's first kanji is drawn large
   as the sector background, clipped to the sector, with the English
   palace/star names over it. Content and layout mirror the Japanese
   chart: free = no green lines, thick red Life frame (gold + purple
   when Life = Body); explain = green Three-Harmonies lines under the
   text, brightness-sized stars, sihua colours, Body purple, current
   Decade gold, thick gold Life frame. Formation tags below in both.
   The centre QR leads to the English top page; no birth details. */
function drawMirrorEn(chart,opts){
  opts=opts||{};
  const explain=opts.variant==="explain";
  const focusName=opts.focusPalace||"命宮";
  const SERIF="'Hiragino Mincho ProN','Yu Mincho','Noto Serif CJK JP','Songti SC',serif";
  const kaku=(typeof detectFormationsEn==="function")?detectFormationsEn(chart):[];
  const kakuItems=[{t:"Formations",label:true},
    ...(kaku.length?kaku.map(k=>({t:(FORMATION_EN[k.name]?FORMATION_EN[k.name][0]:k.name)+" ("+k.name+")",bad:FORMATION_BAD.has(k.name)})):[{t:"None"}])];
  const cv=document.createElement("canvas");
  const baseH=explain?1620:1500;
  const W=1200,cx=600,R_OCT=646,OCT_HALF=R_OCT*Math.cos(Math.PI/8);
  const TITLE_AREA=198,cy=TITLE_AREA+OCT_HALF,R_OUT=566,R_IN=240;
  const ctx=cv.getContext("2d");
  ctx.font="bold 34px "+SERIF;
  kakuItems.forEach(q=>q.w=Math.ceil(ctx.measureText(q.t).width)+44);
  const kakuRows=[];let kakuRow=[],kakuRowW=0;
  kakuItems.forEach(q=>{const add=(kakuRow.length?14:0)+q.w;
    if(kakuRow.length&&kakuRowW+add>1120){kakuRows.push(kakuRow);kakuRow=[q];kakuRowW=q.w}
    else{kakuRow.push(q);kakuRowW+=add}});
  if(kakuRow.length)kakuRows.push(kakuRow);
  const kakuBandH=kakuRows.length*72+30,H=baseH+kakuBandH;
  cv.width=1800;cv.height=H*1.5;
  ctx.setTransform(1.5,0,0,1.5,0,0);
  const bg=ctx.createRadialGradient(cx,cy,80,cx,cy,820);
  bg.addColorStop(0,"#33205f");bg.addColorStop(.55,"#1b1238");bg.addColorStop(1,"#0d0a1a");
  ctx.fillStyle=bg;ctx.fillRect(0,0,W,H);
  [["rgba(90,60,160,.20)",220,320,440],["rgba(30,80,140,.18)",980,560,480],
   ["rgba(180,120,40,.10)",700,1240,540],["rgba(120,40,90,.12)",260,1160,400]].forEach(n=>{
    const g=ctx.createRadialGradient(n[1],n[2],0,n[1],n[2],n[3]);
    g.addColorStop(0,n[0]);g.addColorStop(1,"rgba(0,0,0,0)");ctx.fillStyle=g;ctx.fillRect(0,0,W,H)});
  for(let i=0;i<460;i++){const x=hashCodeEn("star"+i)%W,y=hashCodeEn("stary"+i)%H,
    r=0.6+(hashCodeEn("starr"+i)%10)/6,a=0.25+(hashCodeEn("stara"+i)%70)/100;
    ctx.fillStyle=i%5?"rgba(255,240,200,"+a+")":"rgba(212,175,55,"+a+")";
    ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fill()}
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.fillStyle="#f1d98a";
  ctx.font="36px "+SERIF;ctx.fillText("中 国 式 超 本 格 占 い",cx,TITLE_AREA/2-45);
  ctx.font="bold 78px "+SERIF;ctx.fillStyle="#ffffff";
  ctx.fillText("紫微斗JAPAN",cx,TITLE_AREA/2+27);
  ctx.font="30px "+SERIF;ctx.fillStyle="#f1d98a";
  ctx.fillText("shibitojapan.com",cx,explain?1594:(cy+OCT_HALF+baseH)/2+24);
  const meiShen=chart.palaces.some(q=>q.name==="命宮"&&q.isBody);
  if(!explain){ctx.font="bold 31px "+SERIF;
    if(meiShen){ctx.fillStyle="#ffe9a8";ctx.fillText("Thick gold frame = Life Palace",cx-280,cy+OCT_HALF+40);
      ctx.fillStyle="#c084fc";ctx.fillText("Purple cell = Body Palace",cx+280,cy+OCT_HALF+40)}
    else{ctx.fillStyle="#ff8fa3";ctx.fillText("Thick red frame = Life Palace",cx,cy+OCT_HALF+40)}}
  if(explain){
    const focus=chart.palaces.find(q=>q.name===focusName)||chart.ming;
    const byBranch=b=>chart.palaces.find(q=>q.branch===((b%12)+12)%12);
    const opp=byBranch(focus.branch+6),t1=byBranch(focus.branch+4),t2=byBranch(focus.branch+8);
    ctx.font="bold 32px "+SERIF;ctx.fillStyle="#86efac";
    ctx.fillText("Green lines = Three Harmonies of the "+(PALACE_SHORT_EN[focus.name]||focus.name)+
      " Palace (opposite "+(PALACE_SHORT_EN[opp.name]||opp.name)+" / trine "+
      (PALACE_SHORT_EN[t1.name]||t1.name)+", "+(PALACE_SHORT_EN[t2.name]||t2.name)+
      ")  ★ size = star brightness",cx,1464,1120);
    const legendParts=[["Thick gold frame = Life","#ffe9a8"],["Hua Lu = green","#4ade80"],
      ["Hua Quan = red","#f87171"],["Hua Ke = blue","#60a5fa"],["Hua Ji = purple","#c084fc"],
      ["Purple cell = Body","#c084fc"],["Gold cell = current Decade","#ffd76a"]];
    ctx.font="bold 30px "+SERIF;
    const legendRows=[legendParts.slice(0,4),legendParts.slice(4)];
    legendRows.forEach((row,ri)=>{
      const sepW=ctx.measureText("   ").width;
      const legendW=row.reduce((a,q)=>a+ctx.measureText(q[0]).width,0)+sepW*(row.length-1);
      const legendScale=Math.min(1,1120/legendW);
      let legendX=cx-legendW*legendScale/2;ctx.textAlign="left";
      row.forEach((q,i)=>{ctx.fillStyle=q[1];
        ctx.fillText(q[0],legendX,1506+ri*38,ctx.measureText(q[0]).width*legendScale);
        legendX+=(ctx.measureText(q[0]).width+(i<row.length-1?sepW:0))*legendScale})});
    ctx.textAlign="center";
  }
  ctx.textBaseline="alphabetic";
  octagonPathEn(ctx,cx,cy,R_OCT,Math.PI/8);
  const og=ctx.createRadialGradient(cx,cy,120,cx,cy,640);
  og.addColorStop(0,"#3a2568");og.addColorStop(.7,"#1e1444");og.addColorStop(1,"#120d24");
  ctx.fillStyle=og;ctx.fill();ctx.lineWidth=9;ctx.strokeStyle="#d4af37";ctx.stroke();
  octagonPathEn(ctx,cx,cy,620,Math.PI/8);ctx.lineWidth=1.6;
  ctx.strokeStyle="rgba(241,217,138,.7)";ctx.stroke();
  ctx.fillStyle="rgba(241,217,138,.9)";
  for(let i=0;i<8;i++){const a=i*Math.PI/4,x=cx+585*Math.cos(a),y=cy+585*Math.sin(a);
    ctx.save();ctx.translate(x,y);ctx.rotate(Math.PI/4);ctx.fillRect(-7,-7,14,14);ctx.restore()}
  const order=[5,6,7,8,9,10,11,0,1,2,3,4];
  const ageNow=explain?(typeof opts.age==="number"?opts.age:null):null;
  const nowPal=ageNow==null?null:chart.palaces.find(q=>ageNow>=q.ageStart&&ageNow<=q.ageEnd);
  const sector=(a0,a1)=>{ctx.beginPath();ctx.arc(cx,cy,R_OUT,a0,a1);
    ctx.arc(cx,cy,R_IN,a1,a0,true);ctx.closePath()};
  order.forEach((branch,idx)=>{
    const p=chart.palaces.find(q=>q.branch===branch);
    const a0=-Math.PI/2+(idx-0.5)*Math.PI/6,a1=-Math.PI/2+(idx+0.5)*Math.PI/6,mid=(a0+a1)/2;
    const cellColors=[],ms=p.name==="命宮"&&p.isBody;
    if(ms&&p!==nowPal)cellColors.push("rgba(124,58,237,.68)");
    else{
      if(p.name==="命宮"&&!ms)cellColors.push("rgba(142,22,50,.72)");
      if((explain||ms)&&p.isBody)cellColors.push("rgba(124,58,237,.68)");
      if(explain&&p===nowPal)cellColors.push("rgba(212,175,55,.48)");
    }
    if(!cellColors.length)cellColors.push(idx%2?"rgba(255,255,255,.045)":"rgba(0,0,0,.16)");
    cellColors.forEach((col,k)=>{
      const b0=a0+(a1-a0)*k/cellColors.length,b1=a0+(a1-a0)*(k+1)/cellColors.length;
      sector(b0,b1);ctx.fillStyle=col;ctx.fill()});
    sector(a0,a1);ctx.lineWidth=1.6;ctx.strokeStyle="rgba(212,175,55,.65)";ctx.stroke();
    /* Plan A: big kanji background, clipped to this sector */
    ctx.save();sector(a0,a1);ctx.clip();
    const flippedK=Math.sin(mid)>0.35,RCk=403;
    ctx.translate(cx+RCk*Math.cos(mid),cy+RCk*Math.sin(mid));
    let rotK=mid+Math.PI/2;if(flippedK)rotK+=Math.PI;
    ctx.rotate(rotK);ctx.textAlign="center";ctx.textBaseline="middle";
    ctx.font="bold 196px "+SERIF;
    ctx.fillStyle="rgba(232,200,122,.24)";
    ctx.fillText(p.name.charAt(0),0,6);
    ctx.restore();
    if(p.name==="命宮"||p.isBody||(explain&&p===nowPal)){
      sector(a0,a1);
      ctx.lineWidth=p.name==="命宮"?12:5;
      ctx.strokeStyle=p.name==="命宮"?((explain||p.isBody)?"rgba(255,215,106,.95)":"rgba(220,40,70,.95)")
        :(explain&&p===nowPal&&!p.isBody?"rgba(255,215,106,.95)":(explain?"rgba(167,139,250,.95)":"rgba(255,120,90,.9)"));
      ctx.stroke()}
  });
  const sanpouPt=i=>{const a=-Math.PI/2+((i%12+12)%12)*Math.PI/6;
    return[cx+540*Math.cos(a),cy+540*Math.sin(a)]};
  const focusIdx=explain?order.findIndex(b=>chart.palaces.find(q=>q.branch===b).name===focusName):-1;
  if(explain&&focusIdx>=0){
    const seg=(i,j)=>{const[x0,y0]=sanpouPt(i),[x1,y1]=sanpouPt(j);
      ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y1);ctx.stroke()};
    ctx.lineCap="round";
    [[13,"rgba(20,83,45,.60)"],[7,"rgba(74,222,128,.88)"]].forEach(([w,c])=>{
      ctx.lineWidth=w;ctx.strokeStyle=c;
      seg(focusIdx,focusIdx+6);seg(focusIdx,focusIdx+4);
      seg(focusIdx,focusIdx+8);seg(focusIdx+4,focusIdx+8)});
  }
  order.forEach((branch,idx)=>{
    const p=chart.palaces.find(q=>q.branch===branch);
    const mid=-Math.PI/2+idx*Math.PI/6;
    const flipped=Math.sin(mid)>0.35,RC=398;
    ctx.save();ctx.translate(cx+RC*Math.cos(mid),cy+RC*Math.sin(mid));
    let rot=mid+Math.PI/2;if(flipped)rot+=Math.PI;
    ctx.rotate(rot);ctx.textAlign="center";ctx.textBaseline="alphabetic";
    const line=(text,dy)=>{const r=flipped?RC+dy:RC-dy,mw=2*r*Math.sin(Math.PI/12)-18;
      ctx.lineWidth=10;ctx.lineJoin="round";ctx.strokeStyle="rgba(13,10,26,.92)";
      ctx.strokeText(text,0,dy,mw);ctx.fillText(text,0,dy,mw)};
    ctx.fillStyle="#f1d98a";ctx.font="bold 40px "+SERIF;
    line((PALACE_SHORT_EN[p.name]||p.name)+((p.isBody&&!explain&&p.name!=="命宮")?" (Body)":""),-86);
    ctx.fillStyle="#fff3d6";ctx.font="bold 31px "+SERIF;
    line((STEM_EN[p.stem]||p.stem)+" "+(BRANCH_EN[BRANCHES[p.branch]]||"").split(" ")[0]+
      " "+p.stem+BRANCHES[p.branch]+" · "+p.ageStart+"–"+p.ageEnd,-44);
    ctx.fillStyle="#ffffff";ctx.font="bold 42px "+SERIF;
    const mains=p.main.length?p.main.map(st=>(STAR_EN[st]?STAR_EN[st][0]:st)):["(Empty)"];
    mains.slice(0,3).forEach((st,i)=>line(st,4+i*44));
    const auxNames=p.stars.filter(st=>st.kind==="aux")
      .map(st=>STAR_EN[st.name]?STAR_EN[st.name][0]:st.name);
    const auxLines=[];let auxCur="";
    auxNames.forEach(n=>{const cand=auxCur?auxCur+" · "+n:n;
      if(auxCur&&cand.length>20){auxLines.push(auxCur);auxCur=n}else auxCur=cand});
    if(auxCur)auxLines.push(auxCur);
    const auxDy=4+Math.min(mains.length,3)*44;
    ctx.fillStyle="#fff8e6";ctx.font="bold 31px "+SERIF;
    auxLines.slice(0,2).forEach((t,i)=>line(t,auxDy+i*36));
    const auxEndDy=auxDy+Math.min(auxLines.length,2)*36;
    if(explain){
      const SIHUA_COLOR={"化禄":"#4ade80","化権":"#f87171","化科":"#60a5fa","化忌":"#c084fc"};
      const sh=p.stars.filter(st=>st.sihua);
      if(sh.length){const dy=auxLines.length?auxEndDy+6:auxDy;
        ctx.font="bold 31px "+SERIF;
        const parts=sh.map(st=>({t:(STAR_EN[st.name]?STAR_EN[st.name][0]:st.name)+" "+
          (SIHUA_EN[st.sihua]||st.sihua).split(" (")[0],c:SIHUA_COLOR[st.sihua]||"#fff"}));
        const total=parts.reduce((a,q)=>a+ctx.measureText(q.t).width+14,0)-14;
        const r=flipped?RC+dy:RC-dy,mw=2*r*Math.sin(Math.PI/12)-18;
        const scale=Math.min(1,mw/total);let x=-total*scale/2;ctx.textAlign="left";
        parts.forEach(q=>{ctx.lineWidth=9;ctx.lineJoin="round";
          ctx.strokeStyle="rgba(13,10,26,.92)";
          ctx.strokeText(q.t,x,dy,ctx.measureText(q.t).width*scale);
          ctx.fillStyle=q.c;ctx.fillText(q.t,x,dy,ctx.measureText(q.t).width*scale);
          x+=(ctx.measureText(q.t).width+14)*scale});
        ctx.textAlign="center"}
    }
    ctx.restore();
  });
  if(explain&&focusIdx>=0){
    const BR_LEVEL={"廟":7,"旺":6,"得":5,"利":4,"平":3,"不":2,"陥":1};
    const star=(i,r)=>{const[x,y]=sanpouPt(i);ctx.beginPath();
      for(let k=0;k<10;k++){const rr=k%2?r*0.42:r,a=-Math.PI/2+k*Math.PI/5,
        px=x+rr*Math.cos(a),py=y+rr*Math.sin(a);k?ctx.lineTo(px,py):ctx.moveTo(px,py)}
      ctx.closePath();ctx.fillStyle="#ffd700";ctx.fill();
      ctx.lineWidth=2.5;ctx.strokeStyle="#7a5200";ctx.stroke()};
    [focusIdx+4,focusIdx+6,focusIdx+8].forEach(i=>{
      const pal=chart.palaces.find(q=>q.branch===order[((i%12)+12)%12]);
      const lv=Math.max(0,...pal.stars.filter(st=>st.kind==="main")
        .map(st=>BR_LEVEL[st.brightness]||0));
      star(i,lv?10+lv*2.6:12)});
    star(focusIdx,36);
  }
  const cg=ctx.createRadialGradient(cx,cy,40,cx,cy,R_IN);
  cg.addColorStop(0,"#fbf3df");cg.addColorStop(.82,"#f6ead0");cg.addColorStop(1,"#ecd9ae");
  ctx.beginPath();ctx.arc(cx,cy,R_IN,0,Math.PI*2);ctx.fillStyle=cg;ctx.fill();
  ctx.lineWidth=1.5;ctx.strokeStyle="rgba(190,150,60,.85)";ctx.stroke();
  ctx.beginPath();ctx.arc(cx,cy,R_IN-13,0,Math.PI*2);
  ctx.lineWidth=1;ctx.strokeStyle="rgba(190,150,60,.30)";ctx.stroke();
  ctx.textAlign="center";ctx.textBaseline="middle";ctx.lineJoin="round";
  const bag=(text,y,size,fill)=>{ctx.font="bold "+size+"px "+SERIF;
    ctx.lineWidth=10;ctx.strokeStyle="#000000";ctx.strokeText(text,cx,y,272);
    ctx.fillStyle=fill;ctx.fillText(text,cx,y,272)};
  bag("Your Natal Chart",cy-176,34,"#ffffff");
  bag("▲ English top page",cy+176,30,"#ffdf00");
  ctx.textBaseline="alphabetic";
  ctx.textAlign="center";ctx.textBaseline="middle";
  ctx.font="bold 34px "+SERIF;
  kakuRows.forEach((row,ri)=>{
    const rowW=row.reduce((a,q)=>a+q.w,0)+(row.length-1)*14;
    let x=cx-rowW/2;const y=baseH+18+ri*72;
    row.forEach(q=>{
      ctx.beginPath();ctx.rect(x,y,q.w,60);
      ctx.fillStyle=q.label?"#d4af37":(q.bad?"rgba(56,189,248,.38)":"rgba(196,30,58,.58)");
      ctx.fill();ctx.lineWidth=2.5;
      ctx.strokeStyle=q.label?"#d4af37":(q.bad?"#7dd3fc":"#f87171");ctx.stroke();
      ctx.fillStyle=q.label?"#2a0a18":(q.bad?"#e0f2fe":"#ffe4e6");
      ctx.fillText(q.t,x+q.w/2,y+31);
      x+=q.w+14})});
  drawQrEn(ctx,cx,cy,268,"https://shibitojapan.com/en.html");
  return cv.toDataURL("image/png");
}
/* Components mirroring the Japanese free Natal Chart reading
   (element bars, decade timeline, formations, theme colour,
   lucky item, share, paid boxes), in English with kanji kept.
   Terminology follows the English glossary page. */
const STAR_ELEMENT={"紫微":"土","天機":"木","太陽":"火","武曲":"金","天同":"水","廉貞":"火",
"天府":"土","太陰":"水","貪狼":"木","巨門":"水","天相":"水","天梁":"土","七殺":"金","破軍":"水"};
const ELEMENT_EN={"木":"Wood","火":"Fire","土":"Earth","金":"Metal","水":"Water"};
const NAYIN60_EN=["海中金","海中金","炉中火","炉中火","大林木","大林木","路傍土","路傍土","剣鋒金","剣鋒金","山頭火","山頭火","澗下水","澗下水","城頭土","城頭土","白蝋金","白蝋金","楊柳木","楊柳木","泉中水","泉中水","屋上土","屋上土","霹靂火","霹靂火","松柏木","松柏木","長流水","長流水","沙中金","沙中金","山下火","山下火","平地木","平地木","壁上土","壁上土","金箔金","金箔金","覆燈火","覆燈火","天河水","天河水","大駅土","大駅土","釵釧金","釵釧金","桑柘木","桑柘木","大渓水","大渓水","沙中土","沙中土","天上火","天上火","柘榴木","柘榴木","大海水","大海水"];
function nayinEn(ch){const m=String(ch.chineseDate||"").match(/^([甲乙丙丁戊己庚辛壬癸])([子丑寅卯辰巳午未申酉戌亥])/);
  if(!m)return "";const stem=STEMS.indexOf(m[1]),branch=BRANCHES.indexOf(m[2]);
  for(let i=0;i<60;i++)if(i%10===stem&&i%12===branch)return NAYIN60_EN[i];return ""}
function sihuaChipsEn(ch){const found=[];
  ch.palaces.forEach(p=>p.stars.forEach(st=>{if(st.sihua)found.push({p,st})}));
  const order={"化禄":0,"化権":1,"化科":2,"化忌":3};
  found.sort((a,b)=>order[a.st.sihua]-order[b.st.sihua]);
  if(!found.length)return "";
  return `<h3 class="sihua-title">Where the Four Transformations Rest (四化の宿り)</h3><div class="chips sihua-chips">`+
    found.map(({p,st})=>`<span class="chip">${esc(starShortEn(st.name))} ${esc(SIHUA_EN[st.sihua])} (${esc(PALACE_EN[p.name]||p.name)})</span>`).join("")+`</div>`}
function elementBarsEn(ch){const counts={"木":0,"火":0,"土":0,"金":0,"水":0};
  ch.palaces.forEach(p=>p.main.forEach(n=>{const el=STAR_ELEMENT[n];if(el)counts[el]++}));
  const max=Math.max(...Object.values(counts),1);
  return `<h3>The Flow of the Five Elements (五行の巡り)</h3><div class="bars">`+
    Object.entries(counts).map(([el,n])=>
    `<div class="bar-row"><span>${ELEMENT_EN[el]} (${el})</span><div class="bar-track"><div class="bar-fill" style="width:${Math.round(n/max*100)}%"></div></div><span>${n} star${n===1?"":"s"}</span></div>`).join("")+`</div>`}
function decadeTimelineEn(ch,age){const items=[...ch.palaces].sort((a,b)=>a.ageStart-b.ageStart);
  return `<h3>The Decade Palaces — 10-Year Luck Cycles (大限の巡り)</h3><div class="timeline">`+
    items.map(p=>{const now=age>=p.ageStart&&age<=p.ageEnd;
      return `<div class="decade${now?" now":""}"><b>${esc(PALACE_EN[p.name]||p.name)} (${esc(p.name)})</b><br>ages ${p.ageStart}–⁠${p.ageEnd}<br><span class="muted">${esc(p.main.map(starShortEn).join(" · ")||"Empty Palace (空宮)")}</span>${now?"<br>◆ Your present Decade Palace":""}</div>`}).join("")+`</div>`}
const GOGYO_EN={"木":"the qi of Wood is growth and flexibility; the more you learn and take on challenges, the more fortune grows and connections spread like branches.",
"火":"the qi of Fire is passion and expression; the more you stand in the light, the more fortune flares and your ardour draws people in.",
"土":"the qi of Earth is stability and embrace; by firming your foundation and earning trust, wealth and standing accumulate.",
"金":"the qi of Metal is decision and harvest; the more you are polished, the brighter you shine, and your power to seize the fruit at the decisive moment stands out.",
"水":"the qi of Water is wisdom and flow; by changing shape with the environment and reading the current, you catch your opportunities."};
const BRANCH_EN_TEXT={"子":"a place of beginnings and storing strength","丑":"a place of patience and accumulation",
"寅":"a place of momentum and pioneering","卯":"a place of growth and harmony","辰":"a place of change and leaping forward",
"巳":"a place of wisdom and inquiry","午":"a place of passion and the summit","未":"a place of embrace and fruitfulness",
"申":"a place of quick wit and movement","酉":"a place of harvest and refinement","戌":"a place of guarding and loyalty",
"亥":"a place of storing and preparing for what is next"};
function gogyoTextEn(ch){const el=(ch.five||"").charAt(0),branch=BRANCHES[ch.ming.branch],nayin=nayinEn(ch);
  return `<p>Your Five Element Bureau (五行局) is ${esc(BUREAU_EN[ch.five]||ch.five)} (${esc(ch.five)}): ${GOGYO_EN[el]||""} Your Life Palace (命宮) rests in the branch ${esc(BRANCH_EN[branch]||branch)} (${esc(branch)}), ${BRANCH_EN_TEXT[branch]||""}.${nayin?` Your Na Yin (納音) is ${esc(nayin)}, showing the innate tone of your temperament.`:""}</p>`}
function genderBloodTextEn(ch,data){
  const strong=["七殺","破軍","廉貞","紫微","武曲"],soft=["天同","太陰","天梁"];
  const hasStrong=ch.mainStars.some(s=>strong.includes(s)),hasSoft=ch.mainStars.some(s=>soft.includes(s));
  const stars=ch.mainStars.map(starShortEn).join(" and ");
  let t="";
  if(data.gender==="female"&&hasStrong)t+=`<p>With ${esc(stars)} in your chart, older readings called such a woman “too strong”. Today we read it as the star of a woman who carves out work and life by her own power — a great strength. Choose a partner who can walk as your equal, and that strength shines as charm.</p>`;
  else if(data.gender==="female")t+=`<p>With ${esc(stars)} in your chart, the softness and dignity of the star appear readily as charm. Balance relying on others with holding your own will, and the flow of fortune steadies.</p>`;
  else if(data.gender==="male"&&hasSoft&&!hasStrong)t+=`<p>With ${esc(stars)} in your chart, gentleness and embrace stand out. Older readings called it too soft; today it is valued as the power to draw people in and harmonise home and organisation.</p>`;
  else if(data.gender==="male"&&hasStrong)t+=`<p>With ${esc(stars)} in your chart, drive and strength in contests stand out. Combine that strength with care for those around you, and fortune opens wide as one who can be relied upon.</p>`;
  else if(data.gender==="male")t+=`<p>With ${esc(stars)} in your chart, its nature serves you in both work and relationships. The more you polish your own style, the more trust from others lifts your fortune.</p>`;
  else t+=`<p>With ${esc(stars)} in your chart, you can use its nature freely, unbound by the frame of gender. Choosing a style that is truly yours is the key to fortune.</p>`;
  const blood={"A":"The orderliness and care of type A steady the flow of your stars; proceeding by plan sets fortune in order.",
  "B":"The free ideas and energy of type B turn the waves of change into allies; choices outside the mould call in opportunity.",
  "O":"The openness and drive of type O let the stars show their full power; drawing people in widens fortune.",
  "AB":"The two-sided flexibility of type AB resonates with the cycle of yin and yang; using each face in its scene is the key."};
  if(data.blood&&blood[data.blood])t+=`<p>${blood[data.blood]}</p>`;
  return t}
const FORMATION_EN={
"紫府同宮":["Emperor & Treasury Co-Palace","The Emperor Star Zi Wei (紫微) and the Treasury Star Tian Fu (天府) share one palace — among the finest formations in Zi Wei Dou Shu, blessed with both standing and wealth."],
"日月同宮":["Sun & Moon Co-Palace","Tai Yang (太陽) and Tai Yin (太陰), yin and yang together in one palace; a chart that shines in harmony, public and private."],
"紫殺格":["Emperor & Seven Killings","Zi Wei (紫微) with Qi Sha (七殺) — a very strong formation, once called the formation of an empress."],
"武殺格":["Finance & Seven Killings","Wu Qu (武曲) with Qi Sha (七殺): seizing wealth by strength in contests and execution, with care against collisions and waste."],
"廉殺格":["Charm & Seven Killings","Lian Zhen (廉貞) with Qi Sha (七殺): strong will and energy, with waves of feeling to be mastered."],
"同陰格":["Unity & Moon","Tian Tong (天同) with Tai Yin (太陰): a gentle, blessed formation, loved by others and favoured in home and daily happiness."],
"殺破狼格":["Seven Killings, Army Breaker & Desire","Qi Sha (七殺), Po Jun (破軍) and Tan Lang (貪狼) gathered around the Life Palace — one of the most dynamic formations, a life of great turnings."],
"機月同梁格":["Strategist, Moon, Unity & Mentor","Tian Ji (天機), Tai Yin (太陰), Tian Tong (天同) and Tian Liang (天梁) around the Life Palace: intelligence and kindness, suited to public service and specialisms."],
"火貪格":["Fire & Desire","Tan Lang (貪狼) with Huo Xing (火星): unexpected fortune and a windfall bond — a lucky formation for the decisive moment."],
"鈴貪格":["Bell & Desire","Tan Lang (貪狼) with Ling Xing (鈴星): like Fire & Desire, a fortunate formation whose hidden passion blooms in its season."],
"禄馬交馳格":["Wealth Preserver & Sky Horse","Lu Cun (禄存) with Tian Ma (天馬): wealth circulates through movement, change and distant connections."],
"羊陀夾忌":["Blade & Turbulence Flanking Obstacle","Hua Ji's (化忌) palace flanked by Qing Yang (擎羊) and Tuo Luo (陀羅); trials may gather there, and what is overcome becomes depth."],
"君臣慶会格":["Ruler & Minister Assembly","The Emperor Star Zi Wei (紫微) attended by excellent supporting stars — a supreme formation of popularity and assistance."],
"三奇嘉会格":["Three Wonders Assembly","Hua Lu (化禄), Hua Quan (化権) and Hua Ke (化科) all gathered: wealth, power and honour as three tailwinds."],
"明珠出海格":["Bright Pearl Rising from the Sea","Like a pearl rising from the sea, talent and wealth shine from mid-life — a great vessel, late to mature."],
"日月並明格":["Sun & Moon Both Bright","Day's Sun and night's Moon both shining: public success and private peace developing together."],
"府相朝垣格":["Treasury & Minister Facing the Court","Tian Fu (天府) and Tian Xiang (天相) together: the royal road of stability, clothing, food, home and economic foundation."],
"七殺朝斗格":["Seven Killings Facing the Dipper","Breakthrough power that repels adversity and opens a new age or field by one's own strength."],
"英星入廟格":["Hero Star in the Temple","Breaking old common sense and creating new value from zero — an innovator's formation."],
"石中隠玉格":["Jade Hidden in Stone","Like jade in rough stone, expertise polished over time blooms greatly."],
"陽梁昌禄格":["Sun, Mentor, Literary & Wealth","Superior intellect and analysis; a brain-led formation for scholarship, qualifications, research and teaching."],
"巨日同宮格":["Giant Gate & Sun Co-Palace","The Sun's brightness lighting Ju Men's (巨門) inquiry: persuasion, language and the power to send words far."],
"命無正曜格":["Empty Life Palace Formation","No Major Star in the Life Palace (命宮); unbound by one colour, you change freely with environment and partner."],
"馬頭帯箭格":["Horse Head with Arrow","A general galloping across the battlefield: strength in competitive environments and new frontiers abroad."]};
const FORMATION_ORDER=Object.keys(FORMATION_EN);
const FORMATION_BAD=new Set(["武殺格","廉殺格","殺破狼格","羊陀夾忌","英星入廟格","命無正曜格","馬頭帯箭格"]);
function detectFormationsEn(ch){
  const found=[],palaceOf=s=>ch.palaces.find(p=>p.main.includes(s));
  const same=(a,b)=>{const p=palaceOf(a);return p&&p.main.includes(b)?p:null};
  const ming=ch.palaces.find(p=>p.name==="命宮");
  [["紫府同宮",same("紫微","天府")],["日月同宮",same("太陽","太陰")],["紫殺格",same("紫微","七殺")],
   ["武殺格",same("武曲","七殺")],["廉殺格",same("廉貞","七殺")],["同陰格",same("天同","太陰")]]
   .forEach(([n,p])=>{if(p)found.push({name:n,palace:p.name})});
  const sanpo=[ming,...ch.palaces.filter(p=>["官禄宮","財帛宮","遷移宮"].includes(p.name))];
  const sanpoStars=sanpo.flatMap(p=>p.main);
  if(["七殺","破軍","貪狼"].every(s=>sanpoStars.includes(s)))found.push({name:"殺破狼格",palace:"命宮の三方四正"});
  if(["天機","太陰","天同","天梁"].every(s=>sanpoStars.includes(s)))found.push({name:"機月同梁格",palace:"命宮の三方四正"});
  const tan=palaceOf("貪狼");
  if(tan&&tan.minor.includes("火星"))found.push({name:"火貪格",palace:tan.name});
  if(tan&&tan.minor.includes("鈴星"))found.push({name:"鈴貪格",palace:tan.name});
  const roku=ch.palaces.find(p=>p.minor.includes("禄存")),uma=ch.palaces.find(p=>p.minor.includes("天馬"));
  if(roku&&uma&&roku.name===uma.name)found.push({name:"禄馬交馳格",palace:roku.name});
  const kii=ch.palaces.find(p=>p.stars.some(s=>s.sihua==="化忌"));
  if(kii){const byB=b=>ch.palaces.find(p=>p.branch===((b%12)+12)%12);
    const prev=byB(kii.branch-1),next=byB(kii.branch+1);
    if(prev&&next&&((prev.minor.includes("擎羊")&&next.minor.includes("陀羅"))||
      (prev.minor.includes("陀羅")&&next.minor.includes("擎羊"))))
      found.push({name:"羊陀夾忌",palace:kii.name})}
  const sanpoPals=ch.palaces.filter(p=>["命宮","財帛宮","官禄宮","遷移宮"].includes(p.name));
  const sanpoMain=sanpoPals.flatMap(p=>p.main),sanpoMinor=sanpoPals.flatMap(p=>p.minor);
  const sanpoSihua=sanpoPals.flatMap(p=>p.stars.map(s=>s.sihua).filter(Boolean));
  const branchName=p=>BRANCHES[p.branch];
  if(ming.main.includes("紫微")&&["左輔","右弼","文昌","文曲","天魁","天鉞"].some(s=>sanpoMinor.includes(s)))
    found.push({name:"君臣慶会格",palace:"命宮"});
  if(["化禄","化権","化科"].every(s=>sanpoSihua.includes(s)))found.push({name:"三奇嘉会格",palace:"命宮の三方四正"});
  const wealth=ch.palaces.find(p=>p.name==="財帛宮"),career=ch.palaces.find(p=>p.name==="官禄宮");
  if(branchName(ming)==="未"&&ming.main.length===0&&wealth.main.includes("太陽")&&career.main.includes("太陰"))
    found.push({name:"明珠出海格",palace:"命宮"});
  const taiyou=palaceOf("太陽"),taiin=palaceOf("太陰");
  if(taiyou&&taiin&&["寅","卯","辰","巳","午"].includes(branchName(taiyou))&&
     ["酉","戌","亥","子"].includes(branchName(taiin))&&
     (["命宮","財帛宮","官禄宮","遷移宮"].includes(taiyou.name)||["命宮","財帛宮","官禄宮","遷移宮"].includes(taiin.name)))
    found.push({name:"日月並明格",palace:"命宮の三方四正"});
  if(sanpoMain.includes("天府")&&sanpoMain.includes("天相"))found.push({name:"府相朝垣格",palace:"命宮の三方四正"});
  if(ming.main.includes("七殺")&&["寅","申","子","午"].includes(branchName(ming)))found.push({name:"七殺朝斗格",palace:"命宮"});
  if(ming.main.includes("破軍")&&["子","午"].includes(branchName(ming)))found.push({name:"英星入廟格",palace:"命宮"});
  if(ming.main.includes("巨門")&&["子","午"].includes(branchName(ming))&&
     (["左輔","右弼","文昌","文曲","天魁","天鉞","禄存"].some(s=>sanpoMinor.includes(s))||sanpoSihua.includes("化禄")))
    found.push({name:"石中隠玉格",palace:"命宮"});
  if(sanpoMain.includes("太陽")&&sanpoMain.includes("天梁")&&sanpoMinor.includes("文昌")&&
     (sanpoMinor.includes("禄存")||sanpoSihua.includes("化禄")))found.push({name:"陽梁昌禄格",palace:"命宮の三方四正"});
  const kyojitsu=same("太陽","巨門");
  if(kyojitsu&&["寅","申"].includes(branchName(kyojitsu))&&["命宮","財帛宮","官禄宮","遷移宮"].includes(kyojitsu.name))
    found.push({name:"巨日同宮格",palace:kyojitsu.name});
  if(ming.main.length===0)found.push({name:"命無正曜格",palace:"命宮"});
  const umaPal=ch.palaces.find(p=>branchName(p)==="午"&&p.minor.includes("擎羊"));
  if(umaPal&&["命宮","財帛宮","官禄宮","遷移宮"].includes(umaPal.name))found.push({name:"馬頭帯箭格",palace:umaPal.name});
  const rank=k=>(FORMATION_BAD.has(k.name)?100:0)+FORMATION_ORDER.indexOf(k.name)+1;
  return found.sort((a,b)=>rank(a)-rank(b));
}
function formationsHtmlEn(ch){
  const ks=detectFormationsEn(ch);
  if(!ks.length)return `<h3>Special Star Formations (特別な星の組み合わせ)</h3><p class="kaku-intro">No named classical formation appears in your chart. That is no lack: a chart without a special formation is read through the steady interplay of its Twelve Palaces.</p>`;
  const card=k=>{const[en,text]=FORMATION_EN[k.name];
    const pal=k.palace==="命宮の三方四正"?"Three Harmonies of the Life Palace (命宮の三方四正)":
      `${PALACE_EN[k.palace]||k.palace} (${k.palace})`;
    const i=FORMATION_ORDER.indexOf(k.name);
    return `<article class="special-kaku-card ${FORMATION_BAD.has(k.name)?"kaku-bad":"kaku-good"} kaku-img-${String(i+1).padStart(2,"0")}"><h3><span class="special-kaku-badge">Formation (特殊格)</span>${esc(en)} (${esc(k.name)}) — ${esc(pal)}</h3><p>${esc(text)}</p><p><a href="glossary-en.html">See the glossary of formations ›</a></p></article>`};
  const rest=ks.slice(1);
  const teaser=k=>`<article class="special-kaku-card ${FORMATION_BAD.has(k.name)?"kaku-bad":"kaku-good"} kaku-teaser"><h3><span class="special-kaku-badge">Formation (特殊格)</span>${esc(FORMATION_EN[k.name][0])} (${esc(k.name)})</h3><p>${esc(FORMATION_EN[k.name][1].slice(0,40))}<span class="kaku-blur-text">${esc(FORMATION_EN[k.name][1].slice(40,140))}</span></p></article>`;
  return `<h3>Special Star Formations (特別な星の組み合わせ)</h3>
<p class="kaku-intro"><strong>Where a special formation appears, a rare talent sleeps that ordinary charts do not show.</strong> A formation (格局) is a named pattern the stars form by chance alignment.</p>`
    +card(ks[0])+rest.map(teaser).join("")
    +(rest.length?`<a class="kaku-lock-box" href="paid-en.html">🔒 ${rest.length} more rare formation${rest.length===1?"":"s"} sleep in your chart. The paid Destiny Report reveals them all.</a>`:"");
}
const LUCKY_COLORS_EN=[
{color:"Crimson Red",kanji:"緋色(赤)",css:"#c02747",el:"火",advice:"the colour that calls in passion and fortune in contests. Wear a red accessory for important messages and decisive scenes."},
{color:"Jade Green",kanji:"翡翠グリーン",css:"#1f7a5c",el:"木",advice:"the colour that helps growth and the sprouting of wealth. Take it in when sowing seeds of new learning or work."},
{color:"Yamabuki Yellow",kanji:"山吹イエロー",css:"#e0a81c",el:"土",advice:"the colour that firms foundation and trust. Bring it close on days of promises, contracts and saving."},
{color:"Gold Leaf",kanji:"金箔ゴールド",css:"#d4af37",el:"金",advice:"the colour that raises wealth and standing. Wear it when standing before people or deciding money matters."},
{color:"Moon White",kanji:"月白(白)",css:"#f7efdb",el:"金",advice:"the colour that sweeps away impurity and clears the flow. Take it in on days you wish to cut through hesitation."},
{color:"Purple Navy",kanji:"紫紺",css:"#3a2568",el:"水",advice:"the colour that deepens intuition and wisdom. Keep it beside you in quiet thinking and study."},
{color:"Indigo",kanji:"藍色",css:"#274b8f",el:"水",advice:"the colour that calms the heart and clears judgement. Bring it close to keep relationships peaceful."},
{color:"Sakura Pink",kanji:"桜色",css:"#e8a2b4",el:"火",advice:"the colour that softens bonds and affection. Take it in quietly when meeting someone dear."},
{color:"Young Bamboo Green",kanji:"若竹グリーン",css:"#5da75d",el:"木",advice:"the colour that carries youthful stretch. Take it in on days of new challenge."},
{color:"Amber Brown",kanji:"琥珀ブラウン",css:"#9a5b23",el:"土",advice:"the colour that nurtures calm and storing. Bring it to wallet, notebook and things touched daily."},
{color:"Pearl White",kanji:"真珠ホワイト",css:"#efe6d8",el:"金",advice:"the colour that reflects dignity and trust. Wear it for important meetings and greetings."},
{color:"Deep Sea Navy",kanji:"深海ネイビー",css:"#16294d",el:"水",advice:"the colour that deepens quiet focus and insight. Keep it beside you when judgement is pressed."}];
function shadeHexEn(hex,amt){const m=String(hex).match(/^#([0-9a-f]{6})$/i);if(!m)return hex;
  const n=parseInt(m[1],16),mix=v=>Math.max(0,Math.min(255,Math.round(amt>=0?v+(255-v)*amt:v*(1+amt))));
  return `rgb(${mix(n>>16&255)},${mix(n>>8&255)},${mix(n&255)})`}
function swatchStyleEn(css){return `background:radial-gradient(circle at 32% 26%,rgba(255,255,255,.45),rgba(255,255,255,0) 46%),linear-gradient(145deg,${shadeHexEn(css,.15)},${css} 52%,${shadeHexEn(css,-.45)})`}
function dotStyleEn(css){return `background:${css};border-color:${shadeHexEn(css,-.5)}`}
function todayKeyEn(){const n=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Tokyo"}));
  return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,"0")}-${String(n.getDate()).padStart(2,"0")}`}
function colorPoolEn(element){const pool=element?LUCKY_COLORS_EN.filter(c=>c.el===element):LUCKY_COLORS_EN;
  return pool.length?pool:LUCKY_COLORS_EN}
function themeColorEn(starsKey,birth,element){const pool=colorPoolEn(element);
  return pool[hashCodeEn("theme|"+starsKey+"|"+(birth||""))%pool.length]}
function subColorEn(starsKey,birth,element,theme){const pool=colorPoolEn(element);
  let i=hashCodeEn("sub|"+todayKeyEn()+"|"+starsKey+"|"+(birth||""))%pool.length;
  if(theme&&pool.length>1&&pool[i].kanji===theme.kanji)i=(i+1)%pool.length;return pool[i]}
function colorCardEn(theme,sub,basis){
  return `<div class="lucky-card"><div class="swatch" style="${swatchStyleEn(theme.css)}" role="img" aria-label="Your theme colour ${esc(theme.color)} (${esc(theme.kanji)}) swatch"></div><div><h3>Your Theme Colour for Life<br>${esc(theme.color)} (${esc(theme.kanji)})</h3><p>${esc(basis)}It is ${esc(theme.advice)}</p><p class="lucky-sub-line"><span class="lucky-dot" style="${dotStyleEn(sub.css)}" role="img" aria-label="Today's sub colour ${esc(sub.color)} (${esc(sub.kanji)}) swatch"></span><span><strong>Today's Sub Colour: ${esc(sub.color)} (${esc(sub.kanji)})</strong></span></p><p class="lucky-role-note">The theme colour is decided by your chart and never changes through life. The sub colour changes daily, accompanying the theme colour with the day's flow. Make the theme colour the lead of your dress, and the sub colour an accent in small items.</p></div></div>`}

const RAKUTEN_BRACELET_URLS_EN={"緋色(赤)": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%AC%E3%83%BC%E3%83%8D%E3%83%83%E3%83%88%2B%E3%82%AB%E3%83%BC%E3%83%8D%E3%83%AA%E3%82%A2%E3%83%B3%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "桜色": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%83%AD%E3%83%BC%E3%82%BA%E3%82%AF%E3%82%A9%E3%83%BC%E3%83%84%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "翡翠グリーン": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E7%BF%A1%E7%BF%A0%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "若竹グリーン": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%A2%E3%83%99%E3%83%B3%E3%83%81%E3%83%A5%E3%83%AA%E3%83%B3%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "山吹イエロー": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%B7%E3%83%88%E3%83%AA%E3%83%B3%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "金箔ゴールド": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%83%AB%E3%83%81%E3%83%AB%E3%82%AF%E3%82%A9%E3%83%BC%E3%83%84%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "琥珀ブラウン": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%BF%E3%82%A4%E3%82%AC%E3%83%BC%E3%82%A2%E3%82%A4%2B%E7%90%A5%E7%8F%80%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "月白(白)": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E6%B0%B4%E6%99%B6%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "真珠ホワイト": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%83%A0%E3%83%BC%E3%83%B3%E3%82%B9%E3%83%88%E3%83%BC%E3%83%B3%2B%E3%83%91%E3%83%BC%E3%83%AB%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "紫紺": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%A2%E3%83%A1%E3%82%B8%E3%82%B9%E3%83%88%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "藍色": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%83%A9%E3%83%94%E3%82%B9%E3%83%A9%E3%82%BA%E3%83%AA%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "深海ネイビー": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E3%82%BD%E3%83%BC%E3%83%80%E3%83%A9%E3%82%A4%E3%83%88%2B%E3%83%9B%E3%83%BC%E3%82%AF%E3%82%B9%E3%82%A2%E3%82%A4%2B%E3%83%96%E3%83%AC%E3%82%B9%E3%83%AC%E3%83%83%E3%83%88%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9"};
const RAKUTEN_GROUP_URLS_EN={"red-pink": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E8%B5%A4%2B%E3%81%8A%E5%AE%88%E3%82%8A%2B%E3%82%B9%E3%83%88%E3%83%A9%E3%83%83%E3%83%97%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "green": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E7%B7%91%2B%E9%87%91%E9%81%8B%2B%E8%B2%A1%E5%B8%83%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "yellow-gold": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E9%BB%84%E8%89%B2%2B%E9%87%91%E9%81%8B%2B%E8%B2%A1%E5%B8%83%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "brown": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E8%8C%B6%E8%89%B2%2B%E9%9D%A9%2B%E8%B2%A1%E5%B8%83%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "white": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E6%B5%84%E5%8C%96%E3%82%BB%E3%83%83%E3%83%88%2B%E7%9B%9B%E3%82%8A%E5%A1%A9%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9", "purple-blue": "https://hb.afl.rakuten.co.jp/hgc/09fc5c12.6da0521b.09fc5c13.f6f675ea/?pc=https%3A%2F%2Fsearch.rakuten.co.jp%2Fsearch%2Fmall%2F%E5%85%AB%E8%A7%92%E3%83%9F%E3%83%A9%E3%83%BC%2B%E3%81%8A%E5%AE%88%E3%82%8A%2B%E3%82%AD%E3%83%BC%E3%83%9B%E3%83%AB%E3%83%80%E3%83%BC%2F&link_type=hybrid_url&ut=eyJwYWdlIjoidXJsIiwidHlwZSI6Imh5YnJpZF91cmwiLCJjb2wiOjF9"};
const LUCKY_GROUP_EN={"緋色(赤)":"red-pink","桜色":"red-pink","翡翠グリーン":"green","若竹グリーン":"green",
"山吹イエロー":"yellow-gold","金箔ゴールド":"yellow-gold","琥珀ブラウン":"brown",
"月白(白)":"white","真珠ホワイト":"white","紫紺":"purple-blue","藍色":"purple-blue","深海ネイビー":"purple-blue"};
const LUCKY_STONE_EN={
"緋色(赤)":["Garnet Bracelet","a deep-red stone of passion and fortune in contests"],
"桜色":["Rose Quartz Bracelet","a sakura-pink stone that gently ties bonds"],
"翡翠グリーン":["Jade Bracelet","a stone guarding health and prosperity, turning away misfortune"],
"若竹グリーン":["Aventurine Bracelet","a stone nurturing calm growth and wealth"],
"山吹イエロー":["Citrine Bracelet","a yamabuki stone inviting wealth and brightness"],
"琥珀ブラウン":["Tiger's Eye Bracelet","a stone of foresight and wealth"],
"金箔ゴールド":["Rutilated Quartz Bracelet","golden needles piercing through to wealth"],
"月白(白)":["Crystal Bracelet","a stone of purification and clear judgement"],
"真珠ホワイト":["Moonstone Bracelet","a guardian stone keeping with the moon's cycle"],
"紫紺":["Amethyst Bracelet","a purple-navy stone keeping calm and dignity"],
"藍色":["Lapis Lazuli Bracelet","an indigo stone inviting luck and seeing truth"],
"深海ネイビー":["Sodalite Bracelet","a stone of deep insight and an unshaken heart"]};
const LUCKY_GROUP_ITEM_EN={
"red-pink":["Red Omamori Strap","a vermilion guard kept close at hand"],
"green":["Green Wealth Wallet","the house of money, in growing green"],
"yellow-gold":["Yellow & Gold Wealth Wallet","the colour that invites wealth, at hand"],
"brown":["Brown Leather Wallet","the colour of calm and stored fruit"],
"white":["Purification Set & Mori-shio Salt","clearing the place and opening fortune's path"],
"purple-blue":["Octagonal Mirror Omamori","lighting the eight directions, reflecting misfortune"]};
function luckyItemEn(theme){
  const groupKey=LUCKY_GROUP_EN[theme.kanji];if(!groupKey)return "";
  const urls=[RAKUTEN_BRACELET_URLS_EN[theme.kanji],RAKUTEN_GROUP_URLS_EN[groupKey]];
  const kinds=["bracelet","group"];
  const available=kinds.map((kind,i)=>({kind,url:String(urls[i]||"").trim()})).filter(x=>x.url);
  if(!available.length)return "";
  const pick=available[hashCodeEn(todayKeyEn()+"|"+theme.kanji)%available.length];
  const info=pick.kind==="bracelet"?LUCKY_STONE_EN[theme.kanji]:LUCKY_GROUP_ITEM_EN[groupKey];
  const visual=pick.kind==="bracelet"
    ?`<div class="lucky-orb" style="--orb:${esc(theme.css)}" role="img" aria-label="Theme colour ${esc(theme.color)} orb"></div>`
    :groupKey==="purple-blue"
    ?`<div class="lucky-octagon" style="--orb:${esc(theme.css)}" role="img" aria-label="Theme colour ${esc(theme.color)} octagon swatch"><div class="lucky-octagon-inner"></div></div>`
    :`<div class="lucky-swatch" style="--orb:${esc(theme.css)}" role="img" aria-label="Theme colour ${esc(theme.color)} swatch"></div>`;
  const btn=pick.kind==="bracelet"
    ?`See the ${esc(info[0])} in your theme colour ${esc(theme.color)} (${esc(theme.kanji)})`
    :`See the ${esc(info[0])} matched to ${esc(theme.color)} (${esc(theme.kanji)})`;
  return `<div class="lucky-item">
<h3 class="lucky-item-title">From Sai Kōchō (祭 紅蝶) — a fortune item matched to your theme colour “${esc(theme.color)} (${esc(theme.kanji)})” <span class="pr">#PR</span> (Rakuten Market)</h3>
<div class="lucky-item-body">${visual}<div class="lucky-item-text"><p class="lucky-item-name">${esc(info[0])}</p><p class="lucky-item-note">${esc(info[1])}</p></div></div>
<a class="btn lucky-item-btn" target="_blank" rel="sponsored nofollow noopener" href="${esc(pick.url)}">${btn} ›</a>
</div>`;
}
function shareHtmlEn(ch,theme){
  const text=`My Life Palace Major Star is ${ch.mainStars.map(starShortEn).join(" and ")}, and my theme colour for life is ${theme.color} (${theme.kanji}). Free Zi Wei Dou Shu Natal Chart Reading | Shibito JAPAN`;
  const url="https://shibitojapan.com/en-chart.html";
  const x=`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  return `<div class="share-box"><h3>Share Your Chart</h3>
<p class="center muted">Only the summary above is shared — your birth details are never sent or saved.</p>
<div class="actions"><a class="btn sub" target="_blank" rel="noopener" href="${esc(x)}">Share on X</a>
<button class="btn sub copy-share-en" type="button" data-share-text="${esc(text+" "+url)}">Copy the text</button></div></div>`;
}
function paidBoxesEn(){
  return `<aside class="paid-funnel paid-funnel--compact" aria-label="Destiny Report guide">
<div class="paid-funnel-body"><p class="paid-funnel-name">Destiny Report (運命鑑定書)</p>
<p class="paid-funnel-lead">All Twelve Palaces and your Decade Palace turning points, read in over 10,000 characters.</p>
<p class="paid-funnel-title"><strong>¥<span data-price="unmei">3,580</span> (JPY)</strong></p>
<p class="small muted">The paid report PDF is currently provided in Japanese only. Browser automatic translation is welcome.</p>
<p class="paid-funnel-cta"><a class="btn" href="paid-en.html">See the paid readings guide</a></p>
<p class="paid-funnel-security"><a href="payment-security.html">Payment security (Stripe, Apple Pay, Google Pay)</a></p>
</div></aside>
<aside class="paid-funnel paid-funnel--compact" aria-label="Annual Fortune Calendar guide">
<div class="paid-funnel-body"><p class="paid-funnel-name">Annual Fortune Calendar (年間開運暦)</p>
<p class="paid-funnel-lead">Thirteen months of daily fortune, for 2 people — and it can be gifted without asking their birthday.</p>
<p class="paid-funnel-title"><strong>¥<span data-price="reki">2,580</span> (JPY)</strong></p>
<p class="small muted">The paid calendar PDF is currently provided in Japanese only. Browser automatic translation is welcome.</p>
<p class="paid-funnel-cta"><a class="btn" href="paid-en.html">See the paid readings guide</a></p>
<p class="paid-funnel-security"><a href="payment-security.html">Payment security (Stripe, Apple Pay, Google Pay)</a></p>
</div></aside>`;
}

function renderEnChart(data){
  const root=$("en-result");
  let ch;
  try{ch=buildChartEn(data.date,data.hour,data.gender)}
  catch(err){root.innerHTML=`<section class="frame"><h2>The voice of the stars did not reach us</h2><p class="center">${esc(err.message)}</p></section>`;return}
  const infos=ch.mainStars.map(s=>STAR_READING[s]).filter(Boolean);
  const byName=n=>ch.palaces.find(p=>p.name===n);
  const wealth=byName("財帛宮"),career=byName("官禄宮"),marriage=byName("夫妻宮");
  const age=fullAge(data.date);
  const decade=ch.palaces.find(p=>age>=p.ageStart&&age<=p.ageEnd)||ch.ming;
  const themeColor=themeColorEn(ch.mainStars.join(""),data.date,STAR_ELEMENT[ch.mainStars[0]]);
  const subColor=subColorEn(ch.mainStars.join(""),data.date,STAR_ELEMENT[ch.mainStars[0]],themeColor);
  const findSihua=n=>{for(const p of ch.palaces){const st=p.stars.find(x=>x.sihua===n);if(st)return{p,st}}return null};
  const hualu=findSihua("化禄"),huaquan=findSihua("化権"),huake=findSihua("化科"),huaji=findSihua("化忌");
  const emptyPhrase=p=>{const opp=ch.palaces.find(q=>q.branch===(p.branch+6)%12);
    return `it is an Empty Palace (空宮) with no Major Star, read through the influence of the opposite palace, the ${esc(palaceEn(opp))}, and its ${(opp.main||[]).map(starShortEn).join(" and ")||"stars"}`};
  const fate=(ch.borrowed?`<p>Your Life Palace (命宮) holds no Major Star — an Empty Palace Formation (命無正曜格). Your chart is read through the stars of the opposite Travel Palace (遷移宮): ${ch.mainStars.map(starLabelEn).join(" and ")}.</p>`:"")
    +infos.map(i=>`<p>${esc(i.fate)}</p>`).join("")
    +`<p>${wealth.main.length?`In your Wealth Palace (財帛宮) reside ${wealth.main.map(starLabelEn).join(" and ")}`:`Your Wealth Palace (財帛宮): ${emptyPhrase(wealth)}`}. ${career.main.length?`In your Career Palace (官禄宮) reside ${career.main.map(starLabelEn).join(" and ")}`:`Your Career Palace (官禄宮): ${emptyPhrase(career)}`}.</p>`
    +`<p>You are now in the Decade Palace (大限, 10-Year Luck Cycle) of ages ${decade.ageStart}–\u2060${decade.ageEnd}, and the stars of your ${esc(palaceEn(decade))} light the centre of your life.</p>`
    +(hualu?`<p>Hua Lu (化禄, Prosperity) rests on ${esc(starLabelEn(hualu.st.name))} in your ${esc(palaceEn(hualu.p))} — to that field, fortunate encounters and fruitfulness gather.</p>`:"")
    +(huaji?`<p>Hua Ji (化忌, Obstacle) rests on ${esc(starLabelEn(huaji.st.name))} in your ${esc(palaceEn(huaji.p))}. In that field, clinging is strictly forbidden; letting go without hesitation is the key that opens your fortune.</p>`:"");
  const talent=`<p>The talent inscribed in your chart is ${infos.map(i=>esc(i.talent)).join(", and ")}. The moments when others turn to you for help are precisely when talent becomes fortune.</p>`;
  const love=infos.map(i=>`<p>${esc(i.love)}</p>`).join("")
    +`<p>${marriage.main.length?`In your Marriage Palace (夫妻宮) reside ${marriage.main.map(starLabelEn).join(" and ")}`:`Your Marriage Palace (夫妻宮): ${emptyPhrase(marriage)}`}. Never force a bond into shape in haste — that is strictly forbidden. Treasure the encounter that arrives when the current has settled.</p>`;
  const gridOrder=[5,6,7,8,4,null,9,3,null,10,2,1,0,11];
  const cells=gridOrder.map(b=>{
    if(b===null)return "";
    const p=ch.palaces.find(q=>q.branch===b);
    return `<div class="palace"><b>${esc(PALACE_EN[p.name]||p.name)}</b> <span class="muted small">(${esc(p.name)})</span>${p.isBody?' <span class="muted small">· Body Palace (身宮)</span>':""}<br><span class="muted small">${esc(STEM_EN[p.stem]||"")} ${esc(BRANCH_EN[BRANCHES[p.branch]]||"")} (${esc(p.stem)}${esc(BRANCHES[p.branch])}) · ages ${p.ageStart}–\u2060${p.ageEnd}</span><br>${starLine(p)}</div>`;
  });
  const gridHtml=`<div class="palaces" role="table" aria-label="Natal Chart — the Twelve Palaces">
${cells.slice(0,5).join("")}
<div class="palace center"><span class="muted small">${ch.borrowed?"Life Palace is empty — Major Star(s) of the opposite Travel Palace":"Major Star(s) of your Life Palace (命宮)"}</span><span style="font-size:1.35em;font-weight:700">${esc(ch.mainStars.map(starShortEn).join(" · "))}</span><span class="muted">${esc(infos.map(i=>i.key).join(" · "))}</span><span class="muted small">${esc(BUREAU_EN[ch.five]||ch.five)} (${esc(ch.five)}) ／ Life Star (命主) ${esc(starShortEn(ch.soulStar))} ／ Body Star (身主) ${esc(starShortEn(ch.bodyStar))}</span></div>
${cells.slice(6,8).join("")}${cells.slice(9).join("")}
</div>`;
  const sihuaChip=x=>x?`<span class="chip">${esc(SIHUA_EN[x.st.sihua])}: ${esc(starShortEn(x.st.name))} in ${esc(PALACE_EN[x.p.name]||x.p.name)}</span>`:"";
  const adjList=ch.palaces.map(p=>p.adj.length?
    `<p><b>${esc(palaceEn(p))}</b>: ${esc(p.adj.map(starShortEn).join(" · "))}</p>`:"").join("");
  root.innerHTML=`
<section class="frame">
<h2>Your Natal Chart, reflected in the octagonal mirror</h2>
<p class="center muted">${esc(ch.lunarText)}${ch.chineseDate?` ／ Four Pillars (四柱) ${esc(ch.chineseDate)}`:""} ／ Life Palace (命宮): ${esc(STEM_EN[ch.ming.stem]||"")} ${esc(BRANCH_EN[BRANCHES[ch.ming.branch]]||"")} (${esc(ch.ming.stem)}${esc(BRANCHES[ch.ming.branch])})${ch.borrowed?" — empty, so the Major Star(s) of the Travel Palace (遷移宮) are read":""}${data.place?` ／ Place of birth: ${esc(data.place)}`:""}</p>
${ch.hourUnknown?`<p class="center muted">※ As your birth time is unknown, this chart is calculated with the standard midday hour (午の刻, 11:00–13:00). If you can confirm your birth time from a birth certificate or similar record, the reading becomes more precise.</p>`:""}
${ch.genderAssumed?`<p class="center muted">※ The Decade Palace cycle is calculated as for a woman.</p>`:""}
<p class="center"><span class="chip">Life Star (命主) ${esc(starShortEn(ch.soulStar))}</span> <span class="chip">Body Star (身主) ${esc(starShortEn(ch.bodyStar))}</span> <span class="chip">${esc(BUREAU_EN[ch.five]||ch.five)} (${esc(ch.five)}) ／ Life Palace: ${esc(BRANCHES[ch.ming.branch])} ／ Na Yin (納音): ${esc(nayinEn(ch))}</span> <span class="chip">Age ${age} today</span></p>
<p class="center">Drawn by Zi Wei Dou Shu, the emperor of Chinese astrology, from more than 500,000 possible star configurations — a Natal Chart (命盤) that is yours alone.<br><a href="en.html">About Zi Wei Dou Shu at Shibito JAPAN ›</a></p>
<p>That you have found your way to Zi Wei Dou Shu — handed down as a secret imperial art — speaks of a rare intelligence and a discerning eye. From here, we shall convey the heart of the stars inscribed in your chart.</p>
<img class="mirror" src="${drawMirrorEn(ch,{variant:"free",age})}" alt="Your Natal Chart in the octagonal mirror of Shibito JAPAN — the Major Stars of the Twelve Palaces, with a QR code to the English top page in the centre">
<div class="actions"><a class="btn save-mirror-en" href="#" download="shibitojapan-natal-chart-octagonal-mirror.png">Save the octagonal mirror chart</a></div>
${gridHtml}
${sihuaChipsEn(ch)}
${elementBarsEn(ch)}
${decadeTimelineEn(ch,age)}
<h3>The core of your destiny (宿命の核心)</h3>
${fate}
${gogyoTextEn(ch)}
${genderBloodTextEn(ch,data)}
${formationsHtmlEn(ch)}
${colorCardEn(themeColor,subColor,`Drawn from the Five Element of your Life Palace Major Star ${ch.mainStars.map(starShortEn).join(" and ")} — a colour that is yours alone. `)}
${luckyItemEn(themeColor)}
<div class="cards">
<article class="card"><h3>Your hidden talent</h3>${talent}</article>
<article class="card"><h3>The colour of your stars in love</h3>${love}</article>
</div>
<details><summary>See the auxiliary stars in each of the Twelve Palaces (十二宮に宿る輔星・雑星を見る)</summary>${adjList}</details>
<p class="center"><a href="glossary-en.html">Zi Wei Dou Shu glossary in English &amp; kanji ›</a></p>
${shareHtmlEn(ch,themeColor)}
${paidBoxesEn()}
</section>`;
  if(window.__enChartProducts)window.__enChartProducts();
  root.scrollIntoView({behavior:"smooth",block:"start"});
}
if($("en-chart-form")){
  $("en-chart-form").addEventListener("submit",e=>{
    e.preventDefault();
    const data={date:$("en-birth-date").value,hour:$("en-birth-hour").value,
      gender:$("en-gender").value,blood:($("en-blood")||{}).value||"",place:$("en-place").value.trim()};
    if(!data.date)return;
    renderEnChart(data);
  });
}

document.addEventListener("click",e=>{
  const a=e.target.closest&&e.target.closest(".save-mirror-en");if(!a)return;
  e.preventDefault();
  const img=a.closest("section").querySelector("img.mirror");if(!img)return;
  try{
    const bin=atob(img.src.split(",")[1]);const bytes=new Uint8Array(bin.length);
    for(let i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
    const file=new File([bytes],"shibitojapan-natal-chart-octagonal-mirror.png",{type:"image/png"});
    if(navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){
      navigator.share({files:[file]}).catch(err=>{
        if(!err||err.name!=="AbortError")a.textContent="Long-press the image to save it";});
      return;
    }
  }catch(err){}
  const url=img.src;const dl=document.createElement("a");
  dl.href=url;dl.download="shibitojapan-natal-chart-octagonal-mirror.png";
  document.body.appendChild(dl);dl.click();dl.remove();
});
document.addEventListener("click",e=>{
  const b=e.target.closest&&e.target.closest(".copy-share-en");if(!b)return;
  const text=b.dataset.shareText||"";
  const done=()=>{const o=b.textContent;b.textContent="Copied";setTimeout(()=>{b.textContent=o},2000)};
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(text).then(done).catch(()=>{});
});

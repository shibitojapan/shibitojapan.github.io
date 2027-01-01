"use strict";
/* Free Compatibility / Daily Fortune / Feng Shui readings (English)
   — Shibito JAPAN.
   Same content and same calculation formulas as the Japanese free
   readings (renderAisho / renderDaily / renderFengshui in app.js):
   identical score seeds, Five-Element relation, blood-pair bonus,
   Rokuyo, Daily Palace (流日) overlay, lucky-colour seeds and
   feng-shui direction scoring, so the same input gives the same
   score and colours in Japanese and English.
   Chart calculation, star readings, octagonal mirror, formations,
   lucky colours/items come from the shared English engine
   en-chart.js (loaded before this file) on the same iztro engine.
   Birth time is entered in local time at the place of birth; no
   conversion to Japan time. Everything is calculated on this
   device only; nothing is sent or saved.
   Terminology follows english-glossary.md (English + kanji).
   Free/paid separation: paid products appear only as name, price,
   contents outline and a link to paid-en.html — never paid text. */
const modEn=(n,m)=>((n%m)+m)%m;
const HOUR_UNKNOWN_NOTE_EN="※ As the birth time is unknown, this chart is calculated with the standard midday hour (午の刻, 11:00–13:00). If you can confirm the birth time from a birth certificate or similar record, the reading becomes more precise.";
function scoreRingEn(score,label){
  return `<div class="score-ring" style="--score:${score}" role="img" aria-label="${esc(label)}: ${score} points"><div><div><b>${score}</b><br><span>${esc(label)}</span></div></div></div>`;
}
function paragraphsEn(paras){
  return paras.filter(Boolean).map(p=>`<p class="reading">${p}</p>`).join("");
}
function shareFreeEn(text,url,heading){
  const x=`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
  return `<div class="share-box"><h3>${esc(heading)}</h3>
<p class="center muted">Only the summary above is shared — birth details are never sent or saved.</p>
<div class="actions"><a class="btn sub" target="_blank" rel="noopener" href="${esc(x)}">Share on X</a>
<button class="btn sub copy-share-en" type="button" data-share-text="${esc(text+" "+url)}">Copy the text</button></div></div>`;
}
/* Paid guide boxes: same markup as paidBoxesEn() in en-chart.js,
   with the per-reading lead lines and order of the Japanese free
   results, plus the Compatibility Complete Edition box. */
function paidBoxFreeEn(kind,lead){
  const box={
    unmei:{name:"Destiny Report (運命鑑定書)",
      lead:"All Twelve Palaces and your Decade Palace turning points, read in over 10,000 characters.",
      price:`¥<span data-price="unmei">3,580</span> (JPY)`},
    reki:{name:"Annual Fortune Calendar (年間開運暦)",
      lead:"Thirteen months of daily fortune, for 2 people — and it can be gifted without asking their birthday.",
      price:`¥<span data-price="reki">2,580</span> (JPY)`},
    aisho:{name:"Compatibility Complete Edition (相性完全版)",
      lead:"Intimacy, the preferences hidden deep in the heart, and how things will unfold — love dissected across eight items. Coming soon.",
      price:`¥<span data-price="aisho">2,980</span> (JPY)`}
  }[kind];
  if(!box)return "";
  return `<aside class="paid-funnel paid-funnel--compact" aria-label="${esc(box.name)} guide">
<div class="paid-funnel-body"><p class="paid-funnel-name">${esc(box.name)}</p>
<p class="paid-funnel-lead">${esc(lead||box.lead)}</p>
<p class="paid-funnel-title"><strong>${box.price}</strong></p>
<p class="small muted">The paid PDFs are currently provided in Japanese only. Browser automatic translation is welcome.</p>
<p class="paid-funnel-cta"><a class="btn" href="paid-en.html">See the paid readings guide</a></p>
<p class="paid-funnel-security"><a href="payment-security.html">Payment security (Stripe, Apple Pay, Google Pay)</a></p>
</div></aside>`;
}
function paidBoxesFreeEn(list){
  return list.map(([kind,lead])=>paidBoxFreeEn(kind,lead)).join("");
}
/* Lucky-colour card, generic primary/secondary form of
   colorCardHtml() in app.js, using the English colours of
   en-chart.js. Basis must end with ". " (the colour advice follows
   as "It is ...", as in colorCardEn). */
const COLOR_ROLE_NOTE_EN="The theme colour is decided by your chart and never changes through life. The sub colour changes daily, accompanying the theme colour with the day's flow. Make the theme colour the lead of your dress, and the sub colour an accent in small items.";
function colorCardFreeEn(primary,secondary,basis){
  const sub=secondary?`<p class="lucky-sub-line"><span class="lucky-dot" style="${dotStyleEn(secondary.color.css)}" role="img" aria-label="${esc(secondary.label)} ${esc(secondary.color.color)} (${esc(secondary.color.kanji)}) swatch"></span><span><strong>${esc(secondary.label)}: ${esc(secondary.color.color)} (${esc(secondary.color.kanji)})</strong></span></p>`:"";
  return `<div class="lucky-card"><div class="swatch" style="${swatchStyleEn(primary.color.css)}" role="img" aria-label="${esc(primary.label)} ${esc(primary.color.color)} (${esc(primary.color.kanji)}) swatch"></div><div><h3>${esc(primary.label)}<br>${esc(primary.color.color)} (${esc(primary.color.kanji)})</h3><p>${esc(basis)}It is ${esc(primary.color.advice)}</p>${sub}<p class="lucky-role-note">${COLOR_ROLE_NOTE_EN}</p></div></div>`;
}
/* Sub colour with an explicit date key, mirroring subColorFor() in
   app.js (the feng-shui seed date is not zero-padded there, and
   that is preserved so the colour matches the Japanese reading). */
function subColorDateEn(starsKey,birth,element,dateKey,theme){
  const pool=colorPoolEn(element);
  let i=hashCodeEn("sub|"+(dateKey||todayKeyEn())+"|"+starsKey+"|"+(birth||""))%pool.length;
  if(theme&&pool.length>1&&pool[i].kanji===theme.kanji)i=(i+1)%pool.length;
  return pool[i];
}
function errorHtmlEn(message,backHref,backLabel){
  return `<section class="frame"><h2>The voice of the stars did not reach us</h2><p class="center">${esc(message)}</p><div class="actions"><a class="btn" href="${esc(backHref)}">${esc(backLabel)}</a></div></section>`;
}
function refreshPricesEn(){
  if(window.__enChartProducts)window.__enChartProducts();
}

/* ============ Compatibility (相性鑑定) ============ */
const PARTNER_PERSONALITY_EN={
"紫微":"A person of dignity and composure. Others naturally rely on them, yet they are a little unaccustomed to leaning on anyone. Speak to them gently yourself, and the distance will close at once. In truth they are weak to words of praise, so a sincere word works better than anything.",
"天機":"Quick-witted and full of curiosity. Conversation with them never grows dull, though they may think so deeply that they hesitate. Thinking together about new topics and enjoyable plans is the shortcut to a deeper bond. They dislike boredom, so the more small changes your time together holds, the longer the bond lasts.",
"太陽":"Bright and passionate, a person who lights up those around them. Open-hearted and caring, though they may push themselves too hard and tire. Tell them your thanks — it will truly gladden them. They are poor at showing weakness, so if you see a tired face, notice it before they must say so.",
"武曲":"Serious, dependable and realistic. Their charm is the sincerity with which they keep promises. Their words may be blunt, but their heart is warm. Please receive the love they show through deeds. A single-minded devotion, untouched by wandering eyes, is also a great charm of this star.",
"天同":"Gentle and kind, a person beside whom the heart unwinds. They truly love good food and enjoyable hours. They may shy away from troublesome matters, so gently push their back. Simply spending unhurried time together is, for them, the finest expression of love.",
"廉貞":"Passionate and alluring, a slightly mysterious person. Their likes and dislikes are clear, and their feelings rich. When they grow too heated, a little distance and time to cool down also matter. Once they open their heart they are surprisingly devoted, so betraying their trust is strictly forbidden.",
"天府":"Calm and embracing, a person to rely on. Cautious and not fond of change, but their power to protect is outstanding. With them you can slowly nurture a relationship full of security. Practical gifts please them most — a steadfast soul.",
"太陰":"Delicate and kind, rich in sensitivity. They perceive others' feelings in fine detail. They may grow anxious easily, so speak words that let them feel safe. They remember anniversaries and unremarkable dates alike — a holder of fine-grained affection.",
"貪狼":"Versatile and sociable, a person it is fun to be with. Their curiosity is strong, and they carry a radiance that draws people in. They love stimulation, so the more new experiences you enjoy together, the fresher the relationship stays. They dislike being bound, so a fitting distance is the secret to lasting.",
"巨門":"Intelligent and observant, an intellectual person. Their words carry power, so their phrasing may invite misunderstanding. Their heart is sincere, so listen to them at leisure. Trust will deepen. Words that sound sarcastic are often, in truth, a way of hiding shyness.",
"天相":"Sincere, caring and cooperative. Skilled at bringing people together, they are trusted by those around them. Take care that they do not tire from accommodating everyone. Being on your side is, for them, a joy beyond all else.",
"天梁":"Warm-hearted and full of compassion, a composed person. Their charm is a kindness that cannot leave someone in trouble alone. Take even a slightly preachy side as the reverse of affection. Someone to turn to first in difficulty — a presence full of security.",
"七殺":"Decisive and full of drive, a dependable person. Open and straightforward, they carve their road by their own power. They dislike restraint, so a relationship that respects each other's freedom lasts. Their reliability at the crucial moment is second to none among the 14 Major Stars.",
"破軍":"Free-spirited and full of vitality, a reformer. They truly love new things, and their life holds many changes. Do not be swept about too much by that boldness; support the foundation for them, and their radiance grows. A partner with whom dull daily life can be turned, together, into something interesting."};
/* Marriage Palace (夫妻宮) texts: translation of the 夫妻宮 entries
   of STAR_PALACE in app.js, as shown in the Japanese free reading. */
const MARRIAGE_PALACE_EN={
"紫微":"With Zi Wei (紫微) in the Marriage Palace (夫妻宮), you are drawn to a partner of dignity whom you can rely on. They wish to hold the initiative both at work and at home. Respect each other's standing, and you can build a marriage of high calibre.",
"天機":"With Tian Ji (天機) in the Marriage Palace (夫妻宮), you are drawn to an intellectual partner with whom conversation flows. You can enjoy a relationship with change in it, though feelings may also shift easily. Shared hobbies and learning strengthen the bond between you.",
"太陽":"With Tai Yang (太陽) in the Marriage Palace (夫妻宮), you are drawn to a bright, passionate partner. They are sociable, like the sun of the household. A relationship in which you cheer on each other's activities is the secret to lasting.",
"武曲":"With Wu Qu (武曲) in the Marriage Palace (夫妻宮), you are drawn to a sincere, dependable partner. They show love through deeds rather than words. The resolve to build a life together strengthens your bond. A relationship full of security.",
"天同":"Tian Tong (天同) in the Marriage Palace (夫妻宮) is a placement blessed with a gentle, kind partner. A relationship savouring life's small happinesses together lasts, and you open your heart to a partner sweetly at ease with being cherished. Stimulation may be modest, but it is a pairing that can build a home full of security.",
"廉貞":"Lian Zhen (廉貞) in the Marriage Palace (夫妻宮) is a placement blessed with passionate, alluring romance. The pull toward each other is strong, though jealousy and waves of feeling may shake the relationship. Balancing stimulation and security is the secret to lasting.",
"天府":"Tian Fu (天府) in the Marriage Palace (夫妻宮) is a placement blessed with a partner full of stability. A relationship that slowly nurtures trust lasts, and you are likely to be joined with someone who treasures the home. Change may be few, but it is a marriage fortune in which you can live at ease.",
"太陰":"Tai Yin (太陰) in the Marriage Palace (夫妻宮) is a placement blessed with a delicate, kind partner. A relationship of quiet, deep love lasts, treasuring the communion of hearts above all. Standing close to your partner's anxiety deepens the bond further.",
"貪狼":"You are passionate in romance, drawn to a partner who makes your heart quicken. Your partners are often sociable, alluring people, and the relationship tends to be stimulating. Rather than letting your eyes wander, nurture it single-mindedly, and it turns into a deep bond.",
"巨門":"A romance in which hearts commune through the exchange of words. Your partners are often intellectual, and the fit of conversation matters. If suspicion and prying go too far it becomes a rift, so keep your words sincere. Deliberately making time for the two of you matters.",
"天相":"A placement of romance and marriage in which you support each other calmly. Your partners are often sincere and domestic, and a stable relationship can be built. Do not only accommodate your partner; convey your own wishes as well. Deliberately making time for the two of you matters.",
"七殺":"Romance is passionate and single-minded, a placement that advances straight ahead once drawn. You dislike restraint and seek a partner who can walk as your equal. For marriage, do not hurry; after your own foundation is in order is auspicious. A relationship that respects each other's freedom can nurture a long, ardent bond.",
"天梁":"A placement in which you tend to choose a partner of embracing heart and composure. Your bond runs deep with someone older, or spiritually mature, and a calm, lasting relationship can be built. Take care not to grow too preachy, and treasure listening to your partner; the bond deepens further.",
"破軍":"In romance you seek stimulation and change, a placement that cannot be satisfied with a dull relationship. Those you are drawn to are often distinctive people. For marriage, a form that recognises each other's freedom, with a partner whose values fit yours, is ideal. A partner who can enjoy change together is the key to lasting."};
const EL_REL_EN={"木火":1,"火土":1,"土金":1,"金水":1,"水木":1,"木土":-1,"土水":-1,"水火":-1,"火金":-1,"金木":-1};
const BLOOD_PAIR_EN={"AA":6,"AB":2,"AO":7,"AAB":4,"BB":5,"BO":3,"BAB":8,"OO":7,"OAB":3,"ABAB":6};
function formationsWhoEn(ch,who,possessive){
  const ks=detectFormationsEn(ch);
  if(!ks.length)return "";
  const card=k=>{const[en,text]=FORMATION_EN[k.name];
    const pal=k.palace==="命宮の三方四正"?"Three Harmonies of the Life Palace (命宮の三方四正)":
      `${PALACE_EN[k.palace]||k.palace} (${k.palace})`;
    const i=FORMATION_ORDER.indexOf(k.name);
    return `<article class="special-kaku-card ${FORMATION_BAD.has(k.name)?"kaku-bad":"kaku-good"} kaku-img-${String(i+1).padStart(2,"0")}"><h3><span class="special-kaku-badge">Formation (特殊格)</span>${esc(en)} (${esc(k.name)}) — ${esc(pal)}</h3><p>${esc(text)}</p><p><a href="glossary-en.html">See the glossary of formations ›</a></p></article>`};
  const rest=ks.slice(1);
  const teaser=k=>`<article class="special-kaku-card ${FORMATION_BAD.has(k.name)?"kaku-bad":"kaku-good"} kaku-teaser"><h3><span class="special-kaku-badge">Formation (特殊格)</span>${esc(FORMATION_EN[k.name][0])} (${esc(k.name)})</h3><p>${esc(FORMATION_EN[k.name][1].slice(0,40))}<span class="kaku-blur-text">${esc(FORMATION_EN[k.name][1].slice(40,140))}</span></p></article>`;
  return `<h3>${esc(possessive)} Special Star Formations (特別な星の組み合わせ)</h3>
<p class="kaku-intro"><strong>Where a special formation appears in ${esc(possessive.toLowerCase())} chart, a rare power sleeps that does not appear in ordinary people.</strong> A formation (格局) is proof that the stars have taken a shape not of chance but of necessity. Among more than 500,000 star configurations, the combinations the classics named and handed down appear in only a very few charts. In ${esc(possessive.toLowerCase())} chart, ${ks.length} such special combination${ks.length===1?" was":"s were"} inscribed. Each tells where the talent lies, and the scenes in life where that power is shown. The stars have prepared a role that only ${who==="you"?"you":"that person"} can fulfil.</p>`
    +card(ks[0])+rest.map(teaser).join("")
    +(rest.length?`<a class="kaku-lock-box" href="paid-en.html">🔒 ${rest.length} more rare formation${rest.length===1?"":"s"} sleep in ${esc(possessive.toLowerCase())} chart. The paid Destiny Report reveals them all.</a>`:"");
}
function renderCompatibilityEn(data){
  const root=$("en-compat-result");
  let ca,cb;
  try{
    ca=buildChartEn(data.aDate,data.aHour,data.aGender);
    cb=buildChartEn(data.bDate,data.bHour,data.bGender);
  }catch(err){root.innerHTML=errorHtmlEn(err.message,"en-compatibility.html","Read the bond again");return}
  const aStar=ca.mainStars[0],bStar=cb.mainStars[0];
  const aEl=STAR_ELEMENT[aStar],bEl=STAR_ELEMENT[bStar];
  const rel=aEl===bEl?0:(EL_REL_EN[aEl+bEl]||EL_REL_EN[bEl+aEl]||0);
  const bloodKey=[data.aBlood,data.bBlood].filter(Boolean).sort().join("");
  const seed=hashCodeEn(aStar+bStar+data.aDate+data.bDate+bloodKey+(data.aGender||"")+(data.bGender||""));
  let score=72+rel*9+(BLOOD_PAIR_EN[bloodKey]||0)+(seed%13)-6;
  score=Math.max(52,Math.min(98,score));
  const relText=rel>0?"The Five Elements of your two stars stand in the generating cycle (相生), in which one gives life to the other. Simply being together lifts each other's fortune — a blessed combination.":
    rel<0?"The Five Elements of your two stars hold the clashing qi of the overcoming cycle (相剋). Yet overcoming is also a bond of stimulating each other and growing. Contesting the initiative is strictly forbidden; settling each of your roles is the key.":
    "Your two stars wear the same Five Element colour, and the roots of your values resemble each other. A restful relationship comes easily; on the other hand, a clash of wills between two of a kind is strictly forbidden.";
  const partner=data.bGender==="male"?"he":data.bGender==="female"?"she":"your partner";
  const partnerPoss=data.bGender==="male"?"His":data.bGender==="female"?"Her":"Your partner's";
  const genderText=(data.aGender&&data.bGender&&data.aGender!=="other"&&data.bGender!=="other")?(data.aGender!==data.bGender?"A bond where yin and yang, two cycles, cross.":"A bond where the qi of the same cycle overlaps and resonates."):"";
  const aLove=(STAR_READING[aStar]||{}).love||"",bLove=(STAR_READING[bStar]||{}).love||"";
  const paras=[
    `You, who hold ${starShortEn(aStar)}, and ${partner}, who holds ${starShortEn(bStar)} — a bond that is yours alone. In respect for the intelligence and discerning eye with which you have turned to the principle of the stars, we shall read the shape of the bond inscribed in your two Natal Charts (命盤). ${genderText} ${relText}`,
    `You, who hold ${starShortEn(aStar)}: ${aLove} ${partnerPoss} star, ${starShortEn(bStar)}: ${bLove}`,
    "The first attraction is born of each holding a colour the other lacks. Whether the bond lasts long depends on whether you can keep the small promises of daily life, and wait, without blame, through the waves of your partner's heart. When a quarrel arises, hurrying to a conclusion is strictly forbidden. Leave it overnight and wait for the turning of the stars. With that alone, your bond grows one degree more stable."
  ];
  const pairEl=rel>0?bEl:aEl;
  const themeColor=themeColorEn(aStar+bStar,(data.aDate||"")+"|"+(data.bDate||""),pairEl);
  const subColor=subColorDateEn(aStar+bStar,(data.aDate||"")+"|"+(data.bDate||""),pairEl,todayKeyEn(),themeColor);
  const mkMirror=(ch,date,gender,place,label,who)=>{
    const img=drawMirrorEn(ch,{variant:"free",age:fullAge(date)});
    return `<figure class="mirror-fig"><figcaption>${esc(label)}<span class="mirror-caption-date">${ch.borrowed?"Life Palace empty — Major Star(s) of the opposite palace":"Life Palace Major Star(s) (命宮主星)"} ${esc(ch.mainStars.map(starShortEn).join(" · "))}${place?` ／ Place of birth: ${esc(place)}`:""}</span></figcaption><img class="mirror" src="${img}" alt="${esc(label)} — octagonal mirror Natal Chart of Shibito JAPAN"><p class="center"><a class="btn sub" href="${img}" download="shibitojapan-natal-chart-${who}.png">Save the chart image</a></p></figure>`;
  };
  const fuOf=ch=>{const fu=ch.palaces.find(p=>p.name==="夫妻宮");
    return (fu&&fu.main[0]&&MARRIAGE_PALACE_EN[fu.main[0]])||""};
  const dedA=fuOf(ca),dedB=fuOf(cb);
  const fuHtmlA=dedA?`<h3>The bond your Marriage Palace (夫妻宮) tells</h3><p>${esc(dedA)}</p>`:"";
  const fuHtmlB=dedB?(dedB===dedA?`<h3>The bond ${esc(partnerPoss.toLowerCase())} Marriage Palace (夫妻宮) tells</h3><p>In ${esc(partnerPoss.toLowerCase())} Marriage Palace (夫妻宮), too, the same turning of stars as yours is inscribed. Two who hold the same colour — a bond in which you understand each other's feelings as if taking them in your hand.</p>`
    :`<h3>The bond ${esc(partnerPoss.toLowerCase())} Marriage Palace (夫妻宮) tells</h3><p>${esc(dedB)}</p>`):"";
  const kakuHtmlA=formationsWhoEn(ca,"you","Your");
  let kakuHtmlB;
  const kakA=detectFormationsEn(ca),kakB=detectFormationsEn(cb);
  if(kakB.length>0&&kakA.some(k=>k.name===kakB[0].name)){
    const f=FORMATION_EN[kakB[0].name];
    kakuHtmlB=`<h3>${esc(partnerPoss)} Special Star Formations (特別な星の組み合わせ)</h3><p>In ${esc(partnerPoss.toLowerCase())} chart, too, the same special formation as yours — ${esc(f[0])} (${esc(kakB[0].name)}) — is inscribed. Two who hold the same combination of stars: a bond in which the whereabouts of your talents resonate.</p>`;
  }else kakuHtmlB=formationsWhoEn(cb,"partner",partnerPoss);
  const shareText=`The depth of the bond between Life Palace Major Stars ${starShortEn(aStar)} × ${starShortEn(bStar)} is ${score} points; our theme colour as a couple is ${themeColor.color} (${themeColor.kanji}), and today's sub colour is ${subColor.color} (${subColor.kanji}). Zi Wei Dou Shu Compatibility Reading | Shibito JAPAN`;
  const orbit=`<div class="aisho-hero" role="img" aria-label="${esc(starShortEn(aStar))} and ${esc(starShortEn(bStar))} — two stars circling yin and yang"><span class="aisho-star aisho-star-a">${esc(starShortEn(aStar))}</span><span class="aisho-star aisho-star-b">${esc(starShortEn(bStar))}</span><span class="aisho-pair">${esc(aStar)} × ${esc(bStar)}</span></div>`;
  root.innerHTML=`
<section class="frame">
<h2>Reading the Bond Between You</h2>
${(!data.aHour||!data.bHour)?`<p class="center muted">${HOUR_UNKNOWN_NOTE_EN}</p>`:""}
${orbit}
${scoreRingEn(score,"Depth of your bond")}
${paragraphsEn(paras.map(p=>esc(p)))}
<h3>${esc(partnerPoss)} Personality</h3><p>${esc(PARTNER_PERSONALITY_EN[bStar]||"")}</p>
<h3>Your Two Octagonal Mirror Charts (八角鏡・命盤)</h3>
${mkMirror(ca,data.aDate,data.aGender,data.aPlace,"Your Natal Chart","you")}${fuHtmlA}
${mkMirror(cb,data.bDate,data.bGender,data.bPlace,partnerPoss+" Natal Chart","partner")}${fuHtmlB}
${kakuHtmlA}${kakuHtmlB}
${colorCardFreeEn({label:"Your Theme Colour as a Couple",color:themeColor},{label:"Today's Sub Colour",color:subColor},`Drawn from the Five Elements of your two Life Palace Major Stars, ${starShortEn(aStar)} and ${starShortEn(bStar)} — a colour that is yours alone. `)}
${luckyItemEn(themeColor)}
<h3>A Word from the Fortune Teller</h3>
<p>${score>=85?"A fated attraction. Put a sincere heart into words, and the bond deepens at once.":score>=70?"A bond that grows better the more you nurture it. Respecting your partner's pace is the key to opening fortune.":"A combination of strong stimulation. Mistaking the way you take distance is strictly forbidden. Mind it well, and it becomes a bond that lasts long."}</p>
<p class="center"><a href="glossary-en.html">Zi Wei Dou Shu glossary in English &amp; kanji ›</a></p>
${shareFreeEn(shareText,"https://shibitojapan.com/en-compatibility.html","Share Your Compatibility")}
<h3>When Your Two Charts Overlap</h3>
<p>The stars resting in the Marriage Palace (夫妻宮), the turning of the Three Harmonies (三方四正), the crossing of Decade Palace (大限) and Annual Palace (流年), and the overlap of Hua Lu (化禄, Prosperity) and Hua Ji (化忌, Obstacle) — the season when your two destinies cross most strongly is already inscribed in your two charts. When that season visits, and how to move so the bond turns to fruit: from here on, the Compatibility Complete Edition reveals it without remainder.</p>
${paidBoxesFreeEn([["aisho"],["unmei"],["reki"]])}
</section>`;
  refreshPricesEn();
  root.scrollIntoView({behavior:"smooth",block:"start"});
}
if($("en-compat-form")){
  $("en-compat-form").addEventListener("submit",e=>{
    e.preventDefault();
    const data={aDate:$("en-a-date").value,aHour:$("en-a-hour").value,aGender:$("en-a-gender").value,
      aBlood:$("en-a-blood").value,aPlace:$("en-a-place").value.trim(),
      bDate:$("en-b-date").value,bHour:$("en-b-hour").value,bGender:$("en-b-gender").value,
      bBlood:$("en-b-blood").value,bPlace:$("en-b-place").value.trim()};
    if(!data.aDate||!data.bDate){alert("Please enter both dates of birth.");return}
    renderCompatibilityEn(data);
  });
}

/* ============ Daily Fortune (本日の命盤・デイリー運勢) ============ */
/* Rokuyo order is the index order of ROKUYO in app.js. */
const ROKUYO_EN=[["Taian","大安"],["Shakko","赤口"],["Sensho","先勝"],["Tomobiki","友引"],["Senbu","先負"],["Butsumetsu","仏滅"]];
function lunarOfEn(dateStr){
  const dt=new Date(dateStr+"T12:00:00+09:00");
  try{
    const parts=new Intl.DateTimeFormat("en-u-ca-chinese",{year:"numeric",month:"numeric",day:"numeric"}).formatToParts(dt);
    const get=t=>{const p=parts.find(x=>x.type===t);return p?p.value:""};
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
function tokyoTodayEn(){
  const now=new Date(new Date().toLocaleString("en-US",{timeZone:"Asia/Tokyo"}));
  const str=`${now.getFullYear()}-${String(now.getMonth()+1).padStart(2,"0")}-${String(now.getDate()).padStart(2,"0")}`;
  return{now,str};
}
function renderDailyEn(data){
  const root=$("en-daily-result");
  const{now,str:todayStr}=tokyoTodayEn();
  const lunar=lunarOfEn(todayStr);
  const rokuyoIdx=modEn(lunar.month+lunar.day,6);
  const[rokuyoName,rokuyoKanji]=ROKUYO_EN[rokuyoIdx];
  let chart=null,horoscope=null,raw=null;
  if(data.date){
    try{
      chart=buildChartEn(data.date,data.hour,data.gender);
      const[y,m,d]=data.date.split("-").map(Number);
      const timeIndex=(data.hour===""||data.hour===null||data.hour===undefined)?6:parseInt(data.hour,10);
      raw=iztro.astro.bySolar(`${y}-${m}-${d}`,timeIndex,data.gender==="male"?"男":"女",true,"ja-JP");
      horoscope=raw.horoscope(todayStr);
    }catch(e){chart=null;horoscope=null;raw=null}
  }
  const seed=hashCodeEn(todayStr+(data.date||"")+(chart?chart.mainStars.join(""):""));
  let score=55+(seed%44);
  let ryuText="";
  if(horoscope&&raw&&chart){
    const daily=horoscope.daily;
    const dailyMingIndex=daily.palaceNames.findIndex(n=>palaceName(n)==="命宮");
    const dailyBranch=raw.palaces[dailyMingIndex]?raw.palaces[dailyMingIndex].earthlyBranch:null;
    const originalPalace=chart.palaces.find(p=>p.branch===BRANCHES.indexOf(dailyBranch))||chart.ming;
    const mutagen=daily.mutagen.map(jpName);
    const decadalName=palaceName((raw.palaces[horoscope.decadal.index]||{}).name||"命宮");
    ryuText=`Today's Daily Palace (流日命宮) overlaps your ${palaceEn(originalPalace)}. The day's Hua Lu (化禄, Prosperity) rests on ${starShortEn(mutagen[0])}, and Hua Ji (化忌, Obstacle) on ${starShortEn(mutagen[3])}; the working of ${starShortEn(mutagen[0])} becomes today's tailwind. Yet deciding in haste in the field of ${starShortEn(mutagen[3])} is strictly forbidden. Withdraw your hand without hesitation, and devote the day to putting things in order. In the turning of the Decade Palace (大限), your ${PALACE_EN[decadalName]||decadalName} (${decadalName}) stands at the centre.`;
    if(originalPalace.name==="命宮"||originalPalace.name==="官禄宮"||originalPalace.name==="財帛宮")
      score=Math.min(98,score+5);
  }
  const luckyIdx=seed%12;
  const hourRanges=["23:00–01:00","01:00–03:00","03:00–05:00","05:00–07:00","07:00–09:00","09:00–11:00","11:00–13:00","13:00–15:00","15:00–17:00","17:00–19:00","19:00–21:00","21:00–23:00"];
  const caution=["misunderstandings in words","buying on impulse","the hour of a promise","a small signal from your body","words on social media","leaning too much on those close to you"][seed%6];
  const rokuyoText=[
    "The qi of stability and beginnings fills the day; it suits starting things.",
    "Guard against misunderstandings in words, and confirm things carefully; so is fortune protected today.",
    "The flow of 'first move wins' fills the day; moving before you hesitate draws the result toward you.",
    "Bonds with people widen easily; introductions and encounters carry fortune today.",
    "By not hurrying, and taking the later move, you draw a better result toward you today.",
    "Quietly putting things in order is auspicious; avoid contests you need not fight today."
  ][rokuyoIdx];
  const flowText=score>=85?"receives a great tailwind":score>=70?"rises gently":score>=60?"settles quietly into order":"guards its defences with care";
  const paras=[
    `To you, who hold the intelligence and discerning eye to read the principle of the stars, we convey today the turning inscribed in your Natal Chart (命盤). Today is ${rokuyoName} (${rokuyoKanji}), of the Rokuyo (六曜, Traditional Six-Day Cycle). ${rokuyoText}`,
    ryuText,
    `Today's overall fortune ${flowText}. Your Peak Hour (勝負の刻, Golden Window) is around the ${BRANCH_EN[BRANCHES[luckyIdx]]} hour (${BRANCHES[luckyIdx]}の刻, ${hourRanges[luckyIdx]}). Drawing important messages and decisions toward that hour makes it easier to ride the flow. What to guard against is ${caution}. To neglect this today is strictly forbidden. Rather than forcing a result, planting one small preparation that tomorrow's self will thank you for is the shortcut to making fortune your ally.`
  ];
  const themeColor=chart?themeColorEn(chart.mainStars.join(""),data.date,STAR_ELEMENT[chart.mainStars[0]]):null;
  const subColor=chart?subColorDateEn(chart.mainStars.join(""),data.date,STAR_ELEMENT[chart.mainStars[0]],todayStr,themeColor)
    :subColorDateEn("daily","",null,todayStr,null);
  const shareText=`${chart?(chart.borrowed?`My Life Palace is empty, and the Major Star of the opposite palace is ${chart.mainStars.map(starShortEn).join(" and ")}, `:`My Life Palace Major Star is ${chart.mainStars.map(starShortEn).join(" and ")}, `):""}today's fortune (${rokuyoName} ${rokuyoKanji}) is ${score} points, and today's sub colour is ${subColor.color} (${subColor.kanji}). Daily Zi Wei Dou Shu Fortune | Shibito JAPAN`;
  const hourLine=`<h3>Peak Hour (勝負の刻)</h3><div class="hour-line">`+BRANCHES.map((h,i)=>
    `<div class="hour-cell${i===luckyIdx?" now":""}" title="${esc(BRANCH_EN[h])} hour, ${hourRanges[i]}">${h}時</div>`).join("")+`</div>`;
  const dateEn=now.toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"});
  root.innerHTML=`
<section class="frame">
<h2>Today's Natal Chart Fortune</h2>
<p class="center muted">${esc(dateEn)} ／ ${esc(rokuyoName)} (${esc(rokuyoKanji)})</p>
${chart&&chart.hourUnknown?`<p class="center muted">${HOUR_UNKNOWN_NOTE_EN}</p>`:""}
${scoreRingEn(score,"Today's overall fortune")}
${hourLine}
<h3>Today's Overall Fortune, Peak Hour &amp; What to Guard Against</h3>
${paragraphsEn(paras.map(p=>esc(p)))}
${colorCardFreeEn({label:"Today's Sub Colour",color:subColor},
  themeColor?{label:"Your Theme Colour for Life",color:themeColor}:null,
  chart?`Drawn from your ${chart.borrowed?"Major Star of the opposite Travel Palace (遷移宮)":"Life Palace Major Star (命宮主星)"}, ${chart.mainStars.map(starShortEn).join(" and ")}, and today's Daily Palace turning — an accent colour for today alone. `
       :"Drawn from today's turning of the calendar — an accent colour for today alone. Enter your date of birth, and we shall convey a sub colour drawn toward your theme colour. ")}
${luckyItemEn(subColor)}
${chart?"":'<p class="center muted">Enter your date of birth, and we shall convey a reading that overlays even the Daily Palace (流日).</p>'}
<p class="center"><a href="glossary-en.html">Zi Wei Dou Shu glossary in English &amp; kanji ›</a></p>
${shareFreeEn(shareText,"https://shibitojapan.com/en-daily.html","Share Today's Fortune")}
${paidBoxesFreeEn([["reki","From tomorrow onward, a full year (365 days) of fortune and misfortune, days for contests, days when love has a tailwind — the calendar of fortune's waves is here."],["unmei"]])}
</section>`;
  refreshPricesEn();
  root.scrollIntoView({behavior:"smooth",block:"start"});
}
if($("en-daily-form")){
  $("en-daily-form").addEventListener("submit",e=>{
    e.preventDefault();
    renderDailyEn({date:$("en-daily-date").value,hour:$("en-daily-hour").value,gender:$("en-daily-gender").value});
  });
}

/* ============ Feng Shui (風水・家相ワンポイント＆吉色) ============ */
const FENG_ROOM_EN={"玄関":"Entrance","寝室":"Bedroom","リビング":"Living Room","仕事部屋":"Work Room","台所":"Kitchen"};
const FENG_DIR_EN={"北":"North","北東":"Northeast","東":"East","南東":"Southeast","南":"South","南西":"Southwest","西":"West","北西":"Northwest"};
function renderFengshuiEn(data){
  const root=$("en-feng-result");
  const{room,dir,air}=data;
  const{now}=tokyoTodayEn();
  const todayStr=`${now.getFullYear()}-${now.getMonth()+1}-${now.getDate()}`;
  const lucky=subColorDateEn("fengshui|"+room+"|"+dir,"",null,todayStr,null);
  const goodDir={"玄関":["北","東","南東"],"寝室":["北","西","北西"],"リビング":["南","南東","東"],"仕事部屋":["北西","西","北"],"台所":["東","南東","北"]}[room]||[];
  const dirGood=goodDir.includes(dir);
  let score=68+(dirGood?16:-6)+(air==="good"?12:air==="dark"?-14:0);
  score=Math.max(38,Math.min(98,score));
  const roomEn=FENG_ROOM_EN[room]||room,dirEn=FENG_DIR_EN[dir]||dir;
  const advice="In respect for the intelligence and discerning eye with which you have turned your gaze to your home, we convey the turning of qi inscribed in your dwelling. "+(air==="dark"?"First, reduce the things that have stagnated, and let light and wind through; that is the highest priority. Hoarding things in a dark, stagnant place is strictly forbidden. Let go without hesitation, and let light and wind pass. Fortune cannot long remain in a stagnant place.":
    dirGood?`The arrangement of the ${roomEn.toLowerCase()} (${room}) seated in the ${dirEn.toLowerCase()} (${dir}) is a combination in good accord with the turning of qi. Keep it clean and bright, and good qi will circulate further still.`:
    `The ${dirEn.toLowerCase()} (${dir}) arrangement of the ${roomEn.toLowerCase()} (${room}) can have its fortune set in order by ingenuity. Borrow the power of mirrors, plants and colour, and supplement the turning of qi.`);
  const dirs=["北","北東","東","南東","南","南西","西","北西"];
  const angle=dirs.indexOf(dir)*45;
  const compass=`<svg class="compass" viewBox="0 0 320 320" role="img" aria-label="Luopan compass showing the ${esc(dirEn)} (${esc(dir)}) direction of the ${esc(roomEn)} (${esc(room)})">
<circle cx="160" cy="160" r="150" fill="#17102e" stroke="#d4af37" stroke-width="3"/>
<circle cx="160" cy="160" r="122" fill="none" stroke="#8e1632" stroke-width="2"/>
<circle cx="160" cy="160" r="92" fill="none" stroke="rgba(212,175,55,.6)" stroke-dasharray="4 6"/>
${dirs.map((d,i)=>{const a=(i*45-90)*Math.PI/180;const x=160+132*Math.cos(a),y=160+132*Math.sin(a);
return `<text x="${x}" y="${y+6}" text-anchor="middle" fill="${d===dir?"#ffe9a8":"#cbbf9f"}" font-size="${d.length>1?17:20}" font-weight="${d===dir?"bold":"normal"}">${d}</text>`}).join("")}
<g transform="rotate(${angle} 160 160)"><polygon points="160,52 176,160 144,160" fill="#c02747" stroke="#d4af37"/><polygon points="160,268 176,160 144,160" fill="#3a2568" stroke="#d4af37"/></g>
<circle cx="160" cy="160" r="30" fill="#0d0a1a" stroke="#d4af37" stroke-width="2"/>
<text x="160" y="170" text-anchor="middle" fill="#f1d98a" font-size="24">☯</text></svg>`;
  const shareText=`Today's lucky colour (sub colour) is ${lucky.color} (${lucky.kanji}), and the qi of my ${roomEn.toLowerCase()} (${room}) is ${score} points. Feng Shui Reading | Shibito JAPAN`;
  root.innerHTML=`
<section class="frame">
<h2>Reading the Qi of Your Home</h2>
${compass}
<p class="center muted">${esc(roomEn)} (${esc(room)}) ／ ${esc(dirEn)} (${esc(dir)})</p>
${scoreRingEn(score,"Qi of your home")}
${paragraphsEn([esc(advice)])}
${colorCardFreeEn({label:"Today's Lucky Colour (Sub Colour)",color:lucky},null,
  "Drawn from the direction of your home and today's turning — today's accent colour. Take it into small items at the entrance or in the room, and into things you wear, and the turning of qi settles more easily. ")}
${luckyItemEn(lucky)}
${shareFreeEn(shareText,"https://shibitojapan.com/en-fengshui.html","Share Your Feng Shui Reading")}
${paidBoxesFreeEn([["reki","Together with the qi of your home, a calendar that looks over daily fortune and Super Auspicious Days for 13 months ahead is here."],["unmei"]])}
</section>`;
  refreshPricesEn();
  root.scrollIntoView({behavior:"smooth",block:"start"});
}
if($("en-feng-form")){
  $("en-feng-form").addEventListener("submit",e=>{
    e.preventDefault();
    renderFengshuiEn({room:$("en-room").value,dir:$("en-direction").value,air:$("en-air").value});
  });
}

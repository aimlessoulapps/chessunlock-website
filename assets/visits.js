/* Counts visits with Google Analytics and carries the name of a shared link to the store buttons.
   Named link: add ?from=name to any page, e.g. https://chessunlockapp.com/solve?from=coach-maria
   Names use letters, numbers and hyphens, 30 at most. The name then shows in Google Analytics
   (source and campaign), Google Play Console (UTM) and App Store Connect (campaign).
   In Europe, Google Analytics loads only after the visitor presses OK. */
(function(){
  'use strict';
  var ID='G-T4XHVM7399',APPLE_TOKEN='128977031',KEY='chessunlock-visits';
  var quiet=document.currentScript&&document.currentScript.hasAttribute('data-quiet'); // privacy page: shows the switch, counts nothing

  // The link name travels in the address, so nothing is saved in the browser for it
  var here=new URL(location.href);
  var from=(here.searchParams.get('from')||here.searchParams.get('utm_campaign')||'').toLowerCase().replace(/[\s_]+/g,'-').replace(/[^a-z0-9-]/g,'').replace(/^-+|-+$/g,'').slice(0,30);

  // Store buttons and links to our other pages
  var label=from||'website';
  document.querySelectorAll('a[href]').forEach(function(a){
    var u;try{u=new URL(a.href)}catch(e){return}
    if(u.hostname==='play.google.com'&&u.pathname==='/store/apps/details'){
      u.searchParams.set('referrer','utm_source='+label+'&utm_medium=referral&utm_campaign='+label);
      a.href=u.href;a.addEventListener('click',function(){count('play_store_click')})}
    else if(u.hostname==='apps.apple.com'){
      a.href='https://apps.apple.com/app/apple-store/id6778961383?pt='+APPLE_TOKEN+'&ct='+label+'&mt=8';
      a.addEventListener('click',function(){count('app_store_click')})}
    else if(from&&u.origin===location.origin&&u.pathname!==location.pathname&&!/\.\w+$/.test(u.pathname)){
      u.searchParams.set('from',from);a.href=u.href}
  });

  // Visit counting
  var on=false;
  function gtag(){window.dataLayer.push(arguments)}
  function count(name){if(on)gtag('event',name)}
  function start(){
    window['ga-disable-'+ID]=false;
    if(quiet||on)return;on=true;
    window.dataLayer=window.dataLayer||[];
    // No ad cookies and no ad personalization. Don't add ad_user_data:'denied': Analytics then shows none of the visits (tested 2 January 2027)
    gtag('consent','default',{ad_storage:'denied',ad_personalization:'denied',analytics_storage:'granted'});
    gtag('js',new Date());
    gtag('set',{allow_google_signals:false,allow_ad_personalization_signals:false});
    gtag('config',ID);
    // Google's tag reads the link name from utm_ values in the address, so they stand there while it starts
    if(from)history.replaceState(history.state,'','?utm_source='+from+'&utm_medium=referral&utm_campaign='+from+location.hash);
    var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ID;
    s.onload=s.onerror=function(){if(from)setTimeout(function(){history.replaceState(history.state,'','?from='+from+location.hash)},2000)};
    document.head.appendChild(s)}
  function stop(){
    window['ga-disable-'+ID]=true;on=false;
    document.cookie.split(';').forEach(function(c){
      var n=c.split('=')[0].trim();
      if(/^_ga(_|$)/.test(n))['','; domain='+location.hostname,'; domain=.'+location.hostname.replace(/^www\./,'')].forEach(function(d){
        document.cookie=n+'=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/'+d})})}

  // The visitor's choice
  function saved(){try{return localStorage.getItem(KEY)}catch(e){return null}}
  function choose(v){try{localStorage.setItem(KEY,v)}catch(e){}if(v==='yes')start();else stop()}
  var zone='';try{zone=Intl.DateTimeFormat().resolvedOptions().timeZone||''}catch(e){}
  var ask=!zone||/^(Europe\/|Arctic\/|Etc\/|UTC|GMT|CET|CEST|WET|EET|MET|GB|Eire|Iceland|Poland|Portugal|Atlantic\/(Azores|Canary|Faroe|Faeroe|Madeira|Reykjavik|Jan_Mayen)|Asia\/(Nicosia|Famagusta)|Africa\/Ceuta|Indian\/(Reunion|Mayotte)|America\/(Martinique|Guadeloupe|Cayenne|Marigot|St_Barthelemy))/.test(zone);
  var refused=navigator.globalPrivacyControl===true;
  function counting(){var c=saved();return !refused&&(c==='yes'||c!=='no'&&!ask)}

  if(counting())start();
  else if(ask&&!refused&&!saved()&&!quiet)notice();

  function notice(){
    var css=document.createElement('style');
    css.textContent='.vc{position:fixed;left:12px;right:12px;bottom:12px;z-index:50;max-width:620px;margin:auto;background:#fffdf8;color:#272b25;border:1px solid #c9cebb;border-radius:12px;box-shadow:0 10px 30px #0003;padding:12px 14px;display:flex;flex-wrap:wrap;gap:10px 16px;align-items:center;font:14px/1.45 "DM Sans",system-ui,sans-serif}.vc p{margin:0;flex:1 1 260px}.vc a{text-decoration:underline;text-underline-offset:3px}.vc div{display:flex;gap:8px;flex:1 0 auto}.vc button{flex:1;min-height:44px;padding:0 18px;border:1px solid #272b25;border-radius:7px;background:#fffdf8;color:#272b25;font:600 14px "DM Sans",system-ui,sans-serif;white-space:nowrap;cursor:pointer}.vc button:focus-visible{outline:3px solid #e77842;outline-offset:2px}';
    document.head.appendChild(css);
    var box=document.createElement('section');box.className='vc';box.setAttribute('aria-label','Cookie notice');
    box.innerHTML='<p>Can we count your visit? It uses Google Analytics cookies and shows us which links help people find ChessUnlock. <a href="/privacy/#website-visits">Read more</a></p><div><button type="button" data-v="no">No thanks</button><button type="button" data-v="yes">OK</button></div>';
    box.onclick=function(e){var v=e.target.getAttribute('data-v');if(v){choose(v);box.remove();room('')}};
    document.body.appendChild(box);
    room(box.offsetHeight+24+'px')}
  // Keeps the notice from covering what the page scrolls to
  function room(px){document.body.style.paddingBottom=px;document.documentElement.style.scrollPaddingBottom=px}

  // The switch on the privacy page
  var sw=document.getElementById('visit-switch');
  if(sw)(function draw(){
    var now=counting(),b=document.createElement('button');
    sw.textContent=refused?'Your browser asks websites not to share your data, so your visits aren\'t counted. ':now?'Visit counting is on in this browser. ':'Visit counting is off in this browser. ';
    if(refused)return;
    b.type='button';b.textContent=now?'Turn it off':'Turn it on';
    b.onclick=function(){choose(now?'no':'yes');draw();sw.querySelector('button').focus()};
    sw.appendChild(b)})();
})();

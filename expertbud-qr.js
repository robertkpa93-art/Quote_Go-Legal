/* Counts QR landing views and successful arrivals at each calculator. No quote data is collected. */
(function(){
  "use strict";
  var params = new URLSearchParams(location.search);
  if (params.get("utm_source") !== "expertbud" || params.get("utm_medium") !== "qr" ||
      params.get("utm_campaign") !== "kalkulatory-qr") return;
  var events = {
    "/kalkulatory":"qr_landing_opened",
    "/kalkulator-brukarza":"qr_brukarz_opened",
    "/kalkulator-ogrodzen":"qr_ogrodzenia_opened",
    "/kalkulator-glazurnika":"qr_glazurnik_opened",
    "/kalkulator-remontow":"qr_remonty_opened"
  };
  var event = events[location.pathname.replace(/\.html$/,"").replace(/\/$/,"")];
  if (!event) return;
  try {
    function uuid(){
      if (typeof crypto.randomUUID === "function") return crypto.randomUUID();
      var bytes = crypto.getRandomValues(new Uint8Array(16));
      bytes[6] = (bytes[6] & 15) | 64;
      bytes[8] = (bytes[8] & 63) | 128;
      var hex = Array.from(bytes,function(n){return n.toString(16).padStart(2,"0");}).join("");
      return hex.slice(0,8)+"-"+hex.slice(8,12)+"-"+hex.slice(12,16)+"-"+hex.slice(16,20)+"-"+hex.slice(20);
    }
    var visitId = uuid();
    var qa = params.get("qg_qr_test") === "1";
    var ua = navigator.userAgent || "";
    var device = /iPad|Tablet/i.test(ua) || (/Android/i.test(ua) && !/Mobile/i.test(ua)) ? "tablet" :
      (/Android|iPhone|iPod|Mobile/i.test(ua) ? "mobile" : "desktop");
    fetch("https://clqeibngdznayvwdernj.supabase.co/rest/v1/demo_quote_events",{
      method:"POST",headers:{apikey:"sb_publishable_2ux3pLbbbW5xYqeCQaYFKA_J5JMDolY","Content-Type":"application/json",Prefer:"return=minimal"},
      body:JSON.stringify({event:qa ? event.replace(/^qr_/,"qr_test_") : event,session_id:visitId,event_id:uuid(),
        traffic_source:"expertbud",utm_source:"expertbud",utm_medium:"qr",utm_campaign:"kalkulatory-qr",device_type:device}),
      credentials:"omit",referrerPolicy:"no-referrer",keepalive:true
    }).catch(function(){});
  } catch (_) { /* A blocked counter must not prevent use of any calculator. */ }
})();

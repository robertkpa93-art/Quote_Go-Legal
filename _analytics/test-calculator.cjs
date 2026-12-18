const {readFileSync}=require("fs");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const {webcrypto}=require("node:crypto");
const path=require("path");
const html=readFileSync(process.argv[2]||path.join(__dirname,"../kalkulator-brukarza.html"),"utf8");
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
function harness({ua="",search="",referrer="",failPdf=false,analyticsOffline=false,shareFiles=false,shareError=undefined}={}){
 const events=[], downloads=[], shared=[], nodes=new Map(), listeners={}, storage=new Map();
 class Element {
  constructor(id,attrs={}){this.id=id;this.attrs=attrs;this.dataset={};if(attrs["data-calculator-click"])this.dataset.calculatorClick=attrs["data-calculator-click"];this.value=attrs.value||"";this.type=attrs.type||"";this.textContent="";this.style={};this.hidden=false;this.disabled=false;this.listeners={};}
  addEventListener(type,fn){(this.listeners[type]??=[]).push(fn);}
  getAttribute(k){return this.attrs[k];}
  setAttribute(k,v){this.attrs[k]=v;}
  removeAttribute(k){delete this.attrs[k];}
  hasAttribute(k){return k in this.attrs;}
  select(){} focus(){} remove(){} insertAdjacentElement(){}
  matches(sel){return sel==="input[inputmode=decimal]"&&this.attrs.inputmode==="decimal";}
  closest(){return (this.dataset.calculatorClick||this.hasAttribute("data-vat")||this.id==="shareBtn")?this:null;}
  fire(type,extra={}){const e={type,target:this,isTrusted:true,button:0,...extra};for(const fn of listeners[type]||[])fn(e);if(!this.disabled)for(const fn of this.listeners[type]||[])fn(e);}
 }
 for(const match of html.matchAll(/<([a-z]+)\b([^>]*\bid="([^"]+)"[^>]*)>/gi)){
  const attrs=Object.fromEntries([...match[2].matchAll(/([\w-]+)="([^"]*)"/g)].map(m=>[m[1],m[2]]));
  nodes.set(match[3],new Element(match[3],attrs));
 }
 const vat=[23,8,0].map(v=>new Element("vat"+v,{"data-vat":String(v)}));
 const play=new Element("play",{"data-calculator-click":"calculator_play_clicked"});
 const document={
  referrer, getElementById:id=>nodes.get(id), querySelectorAll:sel=>sel==="[data-vat]"?vat:[],
  addEventListener:(type,fn)=>(listeners[type]??=[]).push(fn),body:{appendChild(){}},
  createElement(tag){
   if(tag==="a"){const el=new Element("download");el.download="";el.click=()=>downloads.push(el.download);return el;}
   if(tag==="canvas"){const el=new Element("canvas");el.getContext=()=>({fillRect(){},fillText(){},measureText:s=>({width:s.length*12})});el.toDataURL=()=>{if(failPdf)throw Error("test");return "data:image/jpeg;base64,AAECAw==";};return el;}
  }
 };
 const blobs=[];
 class TestURL extends URL {static createObjectURL(blob){blobs.push(blob);return "blob:test";}static revokeObjectURL(){}}
 const navigator={userAgent:ua};
 if(shareFiles){
   navigator.canShare=({files})=>files.every(f=>f.type==="application/pdf");
   navigator.share=({files})=>{shared.push(...files);return shareError?Promise.reject(shareError):Promise.resolve();};
 }
 class TestFile extends Blob {constructor(parts,name, options){super(parts,options);this.name=name;}}
 const context={window:{},document,navigator,Element,crypto:webcrypto,location:{search},URLSearchParams,URL:TestURL,Blob,File:TestFile,TextEncoder,Uint8Array,atob,setTimeout(){},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},fetch:(url,opts)=>{if(analyticsOffline)return Promise.reject(Error("offline"));events.push(JSON.parse(opts.body));return Promise.resolve({ok:true});}};
 vm.createContext(context);
 scripts.forEach(s=>vm.runInContext(s,context));
 return {events,downloads,shared,blobs,nodes,vat,play};
}
(async()=>{
 let x=harness({search:"?utm_source=facebook&utm_medium=paid_social&utm_campaign=kalkulator_brukarza"});
 const amount=()=>x.nodes.get("brutto").textContent.replace(/[\u00a0\u202f]/g," ");
 assert.equal(amount(),"20 407,37 zł");
 x.nodes.get("firma").value="Private customer";x.nodes.get("firma").fire("input");
 x.nodes.get("metry").value="80";x.nodes.get("metry").fire("input");x.nodes.get("metry").fire("change");
 x.nodes.get("metry").value="64";x.nodes.get("metry").fire("input");x.vat[1].fire("click");x.vat[0].fire("click");
 x.nodes.get("printBtn").fire("click");x.play.fire("click");
 assert.deepEqual(x.events.map(e=>e.event),["calculator_opened","calculator_started","calculator_pdf_clicked","calculator_pdf_generated","calculator_play_clicked"]);
 assert.equal(new Set(x.events.map(e=>e.session_id)).size,1);assert.equal(new Set(x.events.map(e=>e.event_id)).size,5);
 assert.ok(x.events.every(e=>e.traffic_source==="facebook"&&e.utm_campaign==="kalkulator_brukarza"));
 assert.ok(!JSON.stringify(x.events).includes("Private customer"));
 assert.equal(x.downloads.length,1);assert.equal((await x.blobs[0].text()).slice(0,8),"%PDF-1.4");assert.equal(amount(),"20 407,37 zł");
 x=harness({ua:"Mozilla/5.0 (Android 15; Mobile) [FBAN/Messenger;FBAV/123;]"});
 x.nodes.get("printBtn").fire("click");
 assert.deepEqual(x.events.map(e=>e.event),["calculator_opened","calculator_started","calculator_pdf_clicked","calculator_pdf_blocked"]);
 assert.equal(x.events[0].traffic_source,"messenger");assert.equal(x.events[0].device_type,"mobile");assert.equal(x.nodes.get("pdfHelp").hidden,false);
 const messengerUA = "Mozilla/5.0 (Android 15; Mobile) [FBAN/Messenger;FBAV/123;]";
 const intent = x.nodes.get("openPdfChrome").getAttribute("href");
 assert.match(intent,/^intent:\/\/www\.quotegoapp\.pl\/kalkulator-brukarza\.html\?przenies=1&utm_source=messenger#Intent/);
 x=harness({ua:messengerUA,search:"?utm_source=facebook&utm_medium=paid_social&utm_campaign=kalkulator_brukarza&fbclid=private-id&client=private-data"});
 x.nodes.get("printBtn").fire("click");
 const next=x.nodes.get("pdfBrowserUrl").getAttribute("href");
 assert.equal(next,"https://www.quotegoapp.pl/kalkulator-brukarza.html?przenies=1&utm_source=facebook&utm_medium=paid_social&utm_campaign=kalkulator_brukarza");
 const android=x.nodes.get("openPdfChrome").getAttribute("href");
 assert.ok(android.includes("S.browser_fallback_url="+encodeURIComponent(next)));
 assert.ok(!android.includes("private-"));
 const chrome=harness({ua:"Mozilla/5.0 (Android 15; Mobile) Chrome/130",search:new URL(next).search});
 chrome.nodes.get("printBtn").fire("click");
 assert.equal(chrome.events[0].utm_campaign,"kalkulator_brukarza");
 assert.notEqual(chrome.events[0].session_id,x.events[0].session_id);
 assert.equal(chrome.downloads.length,1);
 x=harness({ua:messengerUA,search:"?utm_source=qa&utm_medium=test&utm_campaign=calculator_qa&email=private%40example.com"});
 x.nodes.get("printBtn").fire("click");
 assert.match(x.nodes.get("pdfBrowserUrl").getAttribute("href"),/\?przenies=1&utm_source=qa&utm_medium=test&utm_campaign=calculator_qa$/);
 assert.equal(x.events[0].traffic_source,"qa");
 const filled=harness({ua:messengerUA});
 const fields={firma:"Łąka sp. z o.o.",klient:"Jan Źdźbło",zakres:"Taras",data:"2026-12-18",metry:"79,5",obrzezaMb:"26",kostka:"71,5",marza:"17,3",ukladanie:"91",podbudowa:"40",obrzeza:"32",korytowanie:"23",obrzezaMaterial:"9",dojazd:"100"};
 Object.entries(fields).forEach(([id,value])=>filled.nodes.get(id).value=value);
 filled.vat[1].fire("click");
 filled.nodes.get("printBtn").fire("click");
 filled.nodes.get("copyPdfQuote").fire("click");
 const code=filled.nodes.get("copyPdfCode").value;
 assert.match(code,/^QUOTEGO-WYCENA-1:/);
 assert.ok(!filled.nodes.get("pdfBrowserUrl").getAttribute("href").includes("Taras"));
 const opened=harness({search:new URL(filled.nodes.get("pdfBrowserUrl").getAttribute("href")).search});
 opened.nodes.get("pastePdfQuote").fire("click");
 assert.equal(opened.nodes.get("pastePdfCode").hidden,false);
 opened.nodes.get("pastePdfCode").value=code;
 opened.nodes.get("applyPdfQuote").fire("click");
 for(const [id,value] of Object.entries(fields))assert.equal(opened.nodes.get(id).value,value,id);
 assert.equal(opened.nodes.get("brutto").textContent,filled.nodes.get("brutto").textContent);
 assert.equal(opened.nodes.get("vatLabel").textContent,"VAT 8%");
 assert.equal(opened.nodes.get("pastePdfCode").value,"");
 assert.ok(!JSON.stringify(opened.events).includes("Źdźbło"));
 opened.nodes.get("printBtn").fire("click");
 assert.equal(opened.downloads.length,1);
 opened.nodes.get("pastePdfCode").value=code.replace("79,5","79bc");
 opened.nodes.get("applyPdfQuote").fire("click");
 assert.match(opened.nodes.get("pastePdfStatus").textContent,/nie jest poprawny/);
 assert.equal(opened.nodes.get("metry").value,"79,5");
 const nativeShare=harness({ua:messengerUA,shareFiles:true});
 nativeShare.nodes.get("printBtn").fire("click");
 assert.equal(nativeShare.shared.length,1);
 assert.equal(nativeShare.downloads.length,0);
 assert.equal((await nativeShare.shared[0].text()).slice(0,8),"%PDF-1.4");
 assert.equal(nativeShare.events.at(-1).event,"calculator_pdf_generated");
 const rejected=harness({ua:messengerUA,shareFiles:true,shareError:Error("not allowed")});
 rejected.nodes.get("printBtn").fire("click");
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(rejected.nodes.get("pdfHelp").hidden,false);
 assert.equal(rejected.events.at(-1).event,"calculator_pdf_blocked");
 x=harness({failPdf:true,search:"?utm_source=user%40example.com&utm_campaign=user%40example.com"});
 x.nodes.get("printBtn").fire("click");
 assert.deepEqual(x.events.map(e=>e.event),["calculator_opened","calculator_started","calculator_pdf_clicked","calculator_pdf_error"]);
 assert.equal(x.nodes.get("pdfError").hidden,false);assert.ok(!JSON.stringify(x.events).includes("example.com"));
 x=harness();x.nodes.get("metry").value="abc";x.nodes.get("metry").fire("input");x.nodes.get("printBtn").fire("click");
 assert.deepEqual(x.events.map(e=>e.event),["calculator_opened","calculator_started"]);assert.equal(x.downloads.length,0);
 x=harness({analyticsOffline:true});x.nodes.get("printBtn").fire("click");assert.equal(x.downloads.length,1);
 console.log("PASS: default 20 407,37 PLN; start dedup; PDF creation path; Play; Messenger fallback; PDF error; invalid input; privacy; offline analytics.");
})().catch(err=>{console.error(err);process.exitCode=1;});

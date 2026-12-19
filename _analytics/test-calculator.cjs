const {readFileSync}=require("fs");
const assert=require("node:assert/strict");
const vm=require("node:vm");
const {webcrypto}=require("node:crypto");
const path=require("path");
const html=readFileSync(process.argv[2]||path.join(__dirname,"../kalkulator-brukarza.html"),"utf8");
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
function harness({ua="",search="",referrer="",failPdf=false,analyticsOffline=false,shareFiles=false,shareError,hash=""}={}){
 const windowEvents={}, events=[], downloads=[], drawn=[], posts=[], shared=[], navigations=[], nodes=new Map(), listeners={}, storage=new Map();
 class Element {
  constructor(id,attrs={}){this.id=id;this.attrs=attrs;this.dataset={};if(attrs["data-calculator-click"])this.dataset.calculatorClick=attrs["data-calculator-click"];this.value=attrs.value||"";this.type=attrs.type||"";this.textContent="";this.style={};this.hidden=/(?:\s|^)hidden(?:\s|$)/.test(attrs.markup||"");this.disabled=false;this.listeners={};}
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
  attrs.markup=match[2];
  nodes.set(match[3],new Element(match[3],attrs));
 }
 const materials=["with","without"].map(m=>new Element(m,{"data-materials":m}));
 const vat=[23,8,0].map(v=>new Element("vat"+v,{"data-vat":String(v)}));
 const play=new Element("play",{"data-calculator-click":"calculator_play_clicked"});
 const document={
  referrer, getElementById:id=>nodes.get(id), querySelectorAll:sel=>sel==="[data-vat]"?vat:sel==="[data-materials]"?materials:[],
  addEventListener:(type,fn)=>(listeners[type]??=[]).push(fn),body:{appendChild(){}},
  createElement(tag){
   if(tag==="a"){const el=new Element("download");el.download="";el.click=()=>downloads.push(el.download);return el;}
   if(tag==="input")return new Element("file");
   if(tag==="form"){const form=new Element("form");form.appendChild=field=>form.field=field;form.submit=()=>{posts.push({path:form.action,target:form.target,field:form.field.value});};return form;}
   if(tag==="canvas"){const el=new Element("canvas");el.getContext=()=>({fillRect(){},fillText(t){drawn.push(t);},measureText:s=>({width:s.length*12})});el.toDataURL=()=>{if(failPdf)throw Error("test");return "data:image/jpeg;base64,AAECAw==";};return el;}
  }
 };
 const blobs=[];
 class TestURL extends URL {static createObjectURL(blob){blobs.push(blob);return "blob:test";}static revokeObjectURL(){}}
 const navigator={userAgent:ua};
 if(shareFiles){
   navigator.canShare=({files})=>files.every(f=>f.size>0 && f.type==="application/pdf");
   navigator.share=({files})=>{shared.push(...files);return shareError?Promise.reject(shareError):Promise.resolve();};
 }
 class TestFile extends Blob {constructor(parts,name, options){super(parts,options);this.name=name;}}
 const context={window:{open:(...args)=>navigations.push(args),addEventListener:(type,fn)=>windowEvents[type]=fn},document,navigator,Element,crypto:webcrypto,location:{search,hash,pathname:"/kalkulator-brukarza",hostname:"www.quotegoapp.pl",origin:"https://www.quotegoapp.pl"},history:{replaceState(){context.location.hash="";}},URLSearchParams,URL:TestURL,Blob,File:TestFile,TextEncoder,TextDecoder,btoa,Uint8Array,atob,setTimeout(){},localStorage:{getItem:k=>storage.get(k)||null,setItem:(k,v)=>storage.set(k,v),removeItem:k=>storage.delete(k)},fetch:(url,opts)=>{if(analyticsOffline)return Promise.reject(Error("offline"));events.push(JSON.parse(opts.body));return Promise.resolve({ok:true});}};
 vm.createContext(context);
 scripts.forEach(s=>vm.runInContext(s,context));
 return {events,downloads,drawn,materials,posts,shared,navigations,blobs,nodes,vat,play,windowEvents,location:context.location};
}
const settle=()=>new Promise(resolve=>setImmediate(resolve));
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
 const mode=harness();
 const money=id=>mode.nodes.get(id).textContent.replace(/[\u00a0\u202f]/g," ");
 assert.equal(mode.materials[0].getAttribute("aria-pressed"),"true");
 mode.nodes.get("obrzezaMaterial").value="20";mode.nodes.get("obrzezaMaterial").fire("input");
 assert.equal(money("brutto"),"21 194,57 zł");
 mode.materials[1].fire("click");
 assert.equal(mode.materials[1].getAttribute("aria-pressed"),"true");
 assert.equal(money("brutto"),"14 090,88 zł");
 assert.equal(money("netto"),"11 456,00 zł");assert.equal(money("vatVal").replace(" ",""),"2634,88 zł");
 assert.equal(mode.nodes.get("rowKostka").hidden,true);
 assert.equal(mode.nodes.get("rowObrzezaMaterial").hidden,true);
 assert.equal(mode.nodes.get("field-marza").hidden,true);
 assert.equal(mode.nodes.get("obrzezaMaterial").value,"20");
 mode.nodes.get("kostka").value="błędna";mode.nodes.get("kostka").fire("input");
 assert.equal(mode.nodes.get("printBtn").disabled,false);
 mode.nodes.get("printBtn").fire("click");
 assert.ok(mode.drawn.some(t=>t.includes("BEZ MATERIAŁU")));
 assert.ok(!mode.drawn.some(t=>t.startsWith("Kostka brukowa (")||t.startsWith("Obrzeża — materiał")));
 assert.ok(mode.drawn.some(t=>t.startsWith("Montaż obrzeży")));
 assert.ok(mode.drawn.some(t=>t.startsWith("Podbudowa — robocizna")));
 mode.materials[0].fire("click");
 assert.equal(mode.nodes.get("printBtn").disabled,true);
 mode.nodes.get("kostka").value="68";mode.nodes.get("kostka").fire("input");
 assert.equal(money("brutto"),"21 194,57 zł");
 mode.materials[1].fire("click");mode.nodes.get("resetBtn").fire("click");
 assert.equal(money("brutto"),"20 407,37 zł");
 const messengerUA = "Mozilla/5.0 (Android 15; Mobile) [FBAN/Messenger;FBAV/123;]";
 x=harness({ua:messengerUA});
 assert.equal(x.nodes.get("pdfRelayNotice").hidden,false);
 x.nodes.get("printBtn").fire("click");
 await settle();
 assert.deepEqual(x.events.map(e=>e.event),["calculator_opened","calculator_started","calculator_pdf_clicked","calculator_pdf_generated"]);
 assert.equal(x.events[0].traffic_source,"messenger");assert.equal(x.events[0].device_type,"mobile");assert.equal(x.nodes.get("pdfHelp").hidden,false);
 assert.match(x.nodes.get("pdfPreview").src,/^data:image\/jpeg;base64,/);
 assert.equal(x.downloads.length,0);assert.equal(x.posts.length,0);
 assert.match(x.location.href,/^intent:\/\/www\.quotegoapp\.pl\/kalkulator-brukarza#qg-pdf=/);
 assert.match(x.nodes.get("fileStatus").textContent,/Pobierz PDF/);
 assert.equal(x.nodes.get("chromeHelp").hidden,false);assert.equal(x.nodes.get("chromeHelp").open,false);
 assert.ok(["savePdf","sendPdf","copyPdf","downloadViaSite"].every(id=>!x.nodes.has(id)));
 const filled=harness({ua:messengerUA});
 const fields={firma:"Łąka sp. z o.o.",klient:"Jan Źdźbło",zakres:"Taras",data:"2026-12-18",metry:"79,5",obrzezaMb:"26",kostka:"71,5",marza:"17,3",ukladanie:"91",podbudowa:"40",obrzeza:"32",korytowanie:"23",obrzezaMaterial:"9",dojazd:"100"};
 Object.entries(fields).forEach(([id,value])=>filled.nodes.get(id).value=value);
 filled.vat[1].fire("click");
 filled.nodes.get("printBtn").fire("click");
 await settle();
 filled.nodes.get("chromePdf").fire("click");
 const transfer=filled.location.href.match(/#qg-pdf=([^#]+)#Intent;/)[1];
 assert.deepEqual(JSON.parse(Buffer.from(transfer,"base64url").toString()),[8,...Object.values(fields)]);
 const fallback=decodeURIComponent(filled.location.href.match(/S\.browser_fallback_url=([^;]+)/)[1]);
 assert.equal(fallback,"https://www.quotegoapp.pl/kalkulator-brukarza#qg-pdf="+transfer);
 const landed=harness({hash:new URL(fallback).hash});
 assert.equal(landed.location.hash,"");
 for(const [id,value] of Object.entries(fields))assert.equal(landed.nodes.get(id).value,value);
 assert.equal(landed.nodes.get("brutto").textContent,filled.nodes.get("brutto").textContent);
 landed.nodes.get("printBtn").fire("click");
 assert.equal(landed.downloads.length,1);
 assert.match((await landed.blobs[0].text()).slice(0,8),/^%PDF/);
 const reusedTab=harness();
 reusedTab.location.hash=new URL(fallback).hash;
 reusedTab.windowEvents.hashchange();
 assert.equal(reusedTab.location.hash,"");
 assert.equal(reusedTab.nodes.get("metry").value,"79,5");
 assert.equal(reusedTab.nodes.get("brutto").textContent,filled.nodes.get("brutto").textContent);
 assert.equal(filled.nodes.get("pdfHelp").hidden,false);
 assert.ok(!JSON.stringify(filled.events).includes("Taras"));
 filled.nodes.get("zoomPreview").fire("click");
 assert.equal(filled.nodes.get("pdfPreview").className,"zoom");
 filled.nodes.get("metry").fire("input");
 assert.equal(filled.nodes.get("pdfHelp").hidden,true);
 const handoffNoMaterials=harness({ua:messengerUA});
 handoffNoMaterials.materials[1].fire("click");
 handoffNoMaterials.nodes.get("printBtn").fire("click");await settle();
 const laborTransfer=handoffNoMaterials.location.href.match(/#qg-pdf=([^#]+)#Intent;/)[1];
 assert.equal(JSON.parse(Buffer.from(laborTransfer,"base64url").toString()).at(-1),"without");
 const laborLanded=harness({hash:"#qg-pdf="+laborTransfer});
 assert.equal(laborLanded.materials[1].getAttribute("aria-pressed"),"true");
 assert.equal(laborLanded.nodes.get("brutto").textContent,handoffNoMaterials.nodes.get("brutto").textContent);
 const native=harness({ua:messengerUA,shareFiles:true});
 native.nodes.get("printBtn").fire("click"); await settle();
 assert.equal(native.shared.length,1);assert.equal(native.location.href,undefined);
 assert.equal((await native.shared[0].text()).slice(0,8),"%PDF-1.4");
 const rejected=harness({ua:messengerUA,shareFiles:true,shareError:Error("not allowed")});
 rejected.nodes.get("printBtn").fire("click");await settle();
 assert.equal(rejected.nodes.get("pdfHelp").hidden,false);
 assert.equal(rejected.nodes.get("printBtn").disabled,false);
 assert.equal(rejected.nodes.get("chromeHelp").open,true);
 assert.match(rejected.nodes.get("fileStatus").textContent,/Nie udało/);
 assert.equal(rejected.events.at(-1).event,"calculator_pdf_blocked");
 const canceled=harness({ua:messengerUA,shareFiles:true,shareError:{name:"AbortError"}});
 canceled.nodes.get("printBtn").fire("click");await settle();
 assert.equal(canceled.location.href,undefined);
 assert.ok(!canceled.events.some(e=>e.event==="calculator_pdf_blocked"));
 const iphone=harness({ua:"Mozilla/5.0 (iPhone) [FBAN/Messenger]"});
 iphone.nodes.get("printBtn").fire("click");await settle();
 assert.match(iphone.navigations[0][0],/^https:\/\/www\.quotegoapp\.pl\/kalkulator-brukarza#qg-pdf=/);
 assert.equal(iphone.posts.length,0);
 x=harness({failPdf:true,search:"?utm_source=user%40example.com&utm_campaign=user%40example.com"});
 x.nodes.get("printBtn").fire("click");
 assert.deepEqual(x.events.map(e=>e.event),["calculator_opened","calculator_started","calculator_pdf_clicked","calculator_pdf_error"]);
 assert.equal(x.nodes.get("pdfError").hidden,false);assert.ok(!JSON.stringify(x.events).includes("example.com"));
 x=harness();x.nodes.get("metry").value="abc";x.nodes.get("metry").fire("input");x.nodes.get("printBtn").fire("click");
 assert.deepEqual(x.events.map(e=>e.event),["calculator_opened","calculator_started"]);assert.equal(x.downloads.length,0);
 x=harness({analyticsOffline:true});x.nodes.get("printBtn").fire("click");assert.equal(x.downloads.length,1);
 console.log("PASS: default 20 407,37 PLN; start dedup; PDF creation path; Play; Messenger fallback; PDF error; invalid input; privacy; offline analytics.");
})().catch(err=>{console.error(err);process.exitCode=1;});

/* Separa os dados do aplicativo por conta.
   A conta do dono continua usando as chaves de sempre (nada muda para ela).
   Qualquer outra conta ganha o seu próprio espaço: começa vazia e nunca enxerga os dados do dono. */
(function(){
 var OWNER='doiserrer1895@gmail.com',AK='sb-nwwwydwevgftbpjuasgz-auth-token',em='';
 try{var s=JSON.parse(localStorage.getItem(AK)||'null');em=((s&&s.user&&s.user.email)||'').toLowerCase()}catch(e){}
 var A=window.__ACCT={email:em,owner:!em||em===OWNER,prefix:''};
 window.__defName=function(){return A.owner?'Raphael':'Estudante'};
 if(A.owner)return;
 var P=A.prefix='u:'+em+'|';
 var pass=function(k){return /^sb-/.test(k)||k==='config-tema'};
 var SP=Storage.prototype,get=SP.getItem,set=SP.setItem,rem=SP.removeItem,key=SP.key,lenG=Object.getOwnPropertyDescriptor(SP,'length').get;
 var mine=function(o){try{return o===window.localStorage}catch(e){return false}};
 var visible=function(){var r=[],n=lenG.call(localStorage);for(var i=0;i<n;i++){var k=key.call(localStorage,i);if(k.indexOf(P)===0)r.push(k.slice(P.length));else if(pass(k))r.push(k)}return r};
 SP.getItem=function(k){return mine(this)&&!pass(String(k))?get.call(this,P+k):get.call(this,k)};
 SP.setItem=function(k,v){return mine(this)&&!pass(String(k))?set.call(this,P+k,v):set.call(this,k,v)};
 SP.removeItem=function(k){return mine(this)&&!pass(String(k))?rem.call(this,P+k):rem.call(this,k)};
 SP.key=function(i){return mine(this)?(visible()[i]===undefined?null:visible()[i]):key.call(this,i)};
 SP.clear=function(){if(!mine(this))return Storage.prototype.__proto__&&0;var n=lenG.call(localStorage),ks=[];for(var i=0;i<n;i++){var k=key.call(localStorage,i);if(k.indexOf(P)===0)ks.push(k)}ks.forEach(function(k){rem.call(localStorage,k)})};
 Object.defineProperty(SP,'length',{configurable:true,get:function(){return mine(this)?visible().length:lenG.call(this)}});
 try{var F=IDBFactory.prototype,op=F.open,del=F.deleteDatabase,dbs=F.databases;
  F.open=function(n,v){return v===undefined?op.call(this,P+n):op.call(this,P+n,v)};
  F.deleteDatabase=function(n){return del.call(this,P+n)};
  if(dbs)F.databases=function(){return dbs.call(this).then(function(l){return l.filter(function(x){return x.name&&x.name.indexOf(P)===0}).map(function(x){return{name:x.name.slice(P.length),version:x.version}})})};
 }catch(e){}
 /* eventos de "storage" chegam com a chave sem o prefixo, como as páginas esperam */
 var ae=window.addEventListener,re=window.removeEventListener,W=new WeakMap();
 window.addEventListener=function(t,fn,o){
  if(t==='storage'&&fn){var f=typeof fn==='function'?fn:(fn.handleEvent?fn.handleEvent.bind(fn):null);
   if(f){var w=function(e){var k=e.key;if(k!==null){if(k.indexOf(P)===0)k=k.slice(P.length);else if(!pass(k))return}
     f.call(window,new Proxy(e,{get:function(t2,p){if(p==='key')return k;var v=t2[p];return typeof v==='function'?v.bind(t2):v}}))};
    W.set(fn,w);return ae.call(this,t,w,o)}}
  return ae.call(this,t,fn,o)};
 window.removeEventListener=function(t,fn,o){return re.call(this,t,t==='storage'&&W.has(fn)?W.get(fn):fn,o)};
})();

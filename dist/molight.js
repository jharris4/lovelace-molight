var Pt=Object.defineProperty;var kt=(i,t,e)=>t in i?Pt(i,t,{enumerable:!0,configurable:!0,writable:!0,value:e}):i[t]=e;var f=(i,t,e)=>kt(i,typeof t!="symbol"?t+"":t,e);var D=globalThis,z=D.ShadowRoot&&(D.ShadyCSS===void 0||D.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,q=Symbol(),rt=new WeakMap,T=class{constructor(t,e,n){if(this._$cssResult$=!0,n!==q)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=t,this.t=e}get styleSheet(){let t=this.o,e=this.t;if(z&&t===void 0){let n=e!==void 0&&e.length===1;n&&(t=rt.get(e)),t===void 0&&((this.o=t=new CSSStyleSheet).replaceSync(this.cssText),n&&rt.set(e,t))}return t}toString(){return this.cssText}},at=i=>new T(typeof i=="string"?i:i+"",void 0,q),O=(i,...t)=>{let e=i.length===1?i[0]:t.reduce((n,s,o)=>n+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+i[o+1],i[0]);return new T(e,i,q)},ht=(i,t)=>{if(z)i.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of t){let n=document.createElement("style"),s=D.litNonce;s!==void 0&&n.setAttribute("nonce",s),n.textContent=e.cssText,i.appendChild(n)}},Y=z?i=>i:i=>i instanceof CSSStyleSheet?(t=>{let e="";for(let n of t.cssRules)e+=n.cssText;return at(e)})(i):i;var{is:Rt,defineProperty:Ut,getOwnPropertyDescriptor:Mt,getOwnPropertyNames:Nt,getOwnPropertySymbols:It,getPrototypeOf:Ht}=Object,B=globalThis,ct=B.trustedTypes,Lt=ct?ct.emptyScript:"",Dt=B.reactiveElementPolyfillSupport,P=(i,t)=>i,K={toAttribute(i,t){switch(t){case Boolean:i=i?Lt:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,t){let e=i;switch(t){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},lt=(i,t)=>!Rt(i,t),dt={attribute:!0,type:String,converter:K,reflect:!1,useDefault:!1,hasChanged:lt};Symbol.metadata??=Symbol("metadata"),B.litPropertyMetadata??=new WeakMap;var m=class extends HTMLElement{static addInitializer(t){this._$Ei(),(this.l??=[]).push(t)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(t,e=dt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(t)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(t,e),!e.noAccessor){let n=Symbol(),s=this.getPropertyDescriptor(t,n,e);s!==void 0&&Ut(this.prototype,t,s)}}static getPropertyDescriptor(t,e,n){let{get:s,set:o}=Mt(this.prototype,t)??{get(){return this[e]},set(r){this[e]=r}};return{get:s,set(r){let h=s?.call(this);o?.call(this,r),this.requestUpdate(t,h,n)},configurable:!0,enumerable:!0}}static getPropertyOptions(t){return this.elementProperties.get(t)??dt}static _$Ei(){if(this.hasOwnProperty(P("elementProperties")))return;let t=Ht(this);t.finalize(),t.l!==void 0&&(this.l=[...t.l]),this.elementProperties=new Map(t.elementProperties)}static finalize(){if(this.hasOwnProperty(P("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(P("properties"))){let e=this.properties,n=[...Nt(e),...It(e)];for(let s of n)this.createProperty(s,e[s])}let t=this[Symbol.metadata];if(t!==null){let e=litPropertyMetadata.get(t);if(e!==void 0)for(let[n,s]of e)this.elementProperties.set(n,s)}this._$Eh=new Map;for(let[e,n]of this.elementProperties){let s=this._$Eu(e,n);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(t){let e=[];if(Array.isArray(t)){let n=new Set(t.flat(1/0).reverse());for(let s of n)e.unshift(Y(s))}else t!==void 0&&e.push(Y(t));return e}static _$Eu(t,e){let n=e.attribute;return n===!1?void 0:typeof n=="string"?n:typeof t=="string"?t.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(t=>this.enableUpdating=t),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(t=>t(this))}addController(t){(this._$EO??=new Set).add(t),this.renderRoot!==void 0&&this.isConnected&&t.hostConnected?.()}removeController(t){this._$EO?.delete(t)}_$E_(){let t=new Map,e=this.constructor.elementProperties;for(let n of e.keys())this.hasOwnProperty(n)&&(t.set(n,this[n]),delete this[n]);t.size>0&&(this._$Ep=t)}createRenderRoot(){let t=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ht(t,this.constructor.elementStyles),t}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(t=>t.hostConnected?.())}enableUpdating(t){}disconnectedCallback(){this._$EO?.forEach(t=>t.hostDisconnected?.())}attributeChangedCallback(t,e,n){this._$AK(t,n)}_$ET(t,e){let n=this.constructor.elementProperties.get(t),s=this.constructor._$Eu(t,n);if(s!==void 0&&n.reflect===!0){let o=(n.converter?.toAttribute!==void 0?n.converter:K).toAttribute(e,n.type);this._$Em=t,o==null?this.removeAttribute(s):this.setAttribute(s,o),this._$Em=null}}_$AK(t,e){let n=this.constructor,s=n._$Eh.get(t);if(s!==void 0&&this._$Em!==s){let o=n.getPropertyOptions(s),r=typeof o.converter=="function"?{fromAttribute:o.converter}:o.converter?.fromAttribute!==void 0?o.converter:K;this._$Em=s;let h=r.fromAttribute(e,o.type);this[s]=h??this._$Ej?.get(s)??h,this._$Em=null}}requestUpdate(t,e,n,s=!1,o){if(t!==void 0){let r=this.constructor;if(s===!1&&(o=this[t]),n??=r.getPropertyOptions(t),!((n.hasChanged??lt)(o,e)||n.useDefault&&n.reflect&&o===this._$Ej?.get(t)&&!this.hasAttribute(r._$Eu(t,n))))return;this.C(t,e,n)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(t,e,{useDefault:n,reflect:s,wrapped:o},r){n&&!(this._$Ej??=new Map).has(t)&&(this._$Ej.set(t,r??e??this[t]),o!==!0||r!==void 0)||(this._$AL.has(t)||(this.hasUpdated||n||(e=void 0),this._$AL.set(t,e)),s===!0&&this._$Em!==t&&(this._$Eq??=new Set).add(t))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let t=this.scheduleUpdate();return t!=null&&await t,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,o]of this._$Ep)this[s]=o;this._$Ep=void 0}let n=this.constructor.elementProperties;if(n.size>0)for(let[s,o]of n){let{wrapped:r}=o,h=this[s];r!==!0||this._$AL.has(s)||h===void 0||this.C(s,void 0,o,h)}}let t=!1,e=this._$AL;try{t=this.shouldUpdate(e),t?(this.willUpdate(e),this._$EO?.forEach(n=>n.hostUpdate?.()),this.update(e)):this._$EM()}catch(n){throw t=!1,this._$EM(),n}t&&this._$AE(e)}willUpdate(t){}_$AE(t){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(t)),this.updated(t)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(t){return!0}update(t){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(t){}firstUpdated(t){}};m.elementStyles=[],m.shadowRootOptions={mode:"open"},m[P("elementProperties")]=new Map,m[P("finalized")]=new Map,Dt?.({ReactiveElement:m}),(B.reactiveElementVersions??=[]).push("2.1.2");var et=globalThis,ut=i=>i,F=et.trustedTypes,pt=F?F.createPolicy("lit-html",{createHTML:i=>i}):void 0,yt="$lit$",_=`lit$${Math.random().toFixed(9).slice(2)}$`,bt="?"+_,zt=`<${bt}>`,v=document,R=()=>v.createComment(""),U=i=>i===null||typeof i!="object"&&typeof i!="function",nt=Array.isArray,Bt=i=>nt(i)||typeof i?.[Symbol.iterator]=="function",G=`[ 	
\f\r]`,k=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ft=/-->/g,mt=/>/g,b=RegExp(`>|${G}(?:([^\\s"'>=/]+)(${G}*=${G}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),gt=/'/g,_t=/"/g,xt=/^(?:script|style|textarea|title)$/i,st=i=>(t,...e)=>({_$litType$:i,strings:t,values:e}),$=st(1),de=st(2),le=st(3),A=Symbol.for("lit-noChange"),l=Symbol.for("lit-nothing"),$t=new WeakMap,x=v.createTreeWalker(v,129);function vt(i,t){if(!nt(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return pt!==void 0?pt.createHTML(t):t}var Ft=(i,t)=>{let e=i.length-1,n=[],s,o=t===2?"<svg>":t===3?"<math>":"",r=k;for(let h=0;h<e;h++){let a=i[h],u,d,c=-1,p=0;for(;p<a.length&&(r.lastIndex=p,d=r.exec(a),d!==null);)p=r.lastIndex,r===k?d[1]==="!--"?r=ft:d[1]!==void 0?r=mt:d[2]!==void 0?(xt.test(d[2])&&(s=RegExp("</"+d[2],"g")),r=b):d[3]!==void 0&&(r=b):r===b?d[0]===">"?(r=s??k,c=-1):d[1]===void 0?c=-2:(c=r.lastIndex-d[2].length,u=d[1],r=d[3]===void 0?b:d[3]==='"'?_t:gt):r===_t||r===gt?r=b:r===ft||r===mt?r=k:(r=b,s=void 0);let g=r===b&&i[h+1].startsWith("/>")?" ":"";o+=r===k?a+zt:c>=0?(n.push(u),a.slice(0,c)+yt+a.slice(c)+_+g):a+_+(c===-2?h:g)}return[vt(i,o+(i[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),n]},M=class i{constructor({strings:t,_$litType$:e},n){let s;this.parts=[];let o=0,r=0,h=t.length-1,a=this.parts,[u,d]=Ft(t,e);if(this.el=i.createElement(u,n),x.currentNode=this.el.content,e===2||e===3){let c=this.el.content.firstChild;c.replaceWith(...c.childNodes)}for(;(s=x.nextNode())!==null&&a.length<h;){if(s.nodeType===1){if(s.hasAttributes())for(let c of s.getAttributeNames())if(c.endsWith(yt)){let p=d[r++],g=s.getAttribute(c).split(_),L=/([.?@])?(.*)/.exec(p);a.push({type:1,index:o,name:L[2],strings:g,ctor:L[1]==="."?Z:L[1]==="?"?Q:L[1]==="@"?X:C}),s.removeAttribute(c)}else c.startsWith(_)&&(a.push({type:6,index:o}),s.removeAttribute(c));if(xt.test(s.tagName)){let c=s.textContent.split(_),p=c.length-1;if(p>0){s.textContent=F?F.emptyScript:"";for(let g=0;g<p;g++)s.append(c[g],R()),x.nextNode(),a.push({type:2,index:++o});s.append(c[p],R())}}}else if(s.nodeType===8)if(s.data===bt)a.push({type:2,index:o});else{let c=-1;for(;(c=s.data.indexOf(_,c+1))!==-1;)a.push({type:7,index:o}),c+=_.length-1}o++}}static createElement(t,e){let n=v.createElement("template");return n.innerHTML=t,n}};function S(i,t,e=i,n){if(t===A)return t;let s=n!==void 0?e._$Co?.[n]:e._$Cl,o=U(t)?void 0:t._$litDirective$;return s?.constructor!==o&&(s?._$AO?.(!1),o===void 0?s=void 0:(s=new o(i),s._$AT(i,e,n)),n!==void 0?(e._$Co??=[])[n]=s:e._$Cl=s),s!==void 0&&(t=S(i,s._$AS(i,t.values),s,n)),t}var J=class{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){let{el:{content:e},parts:n}=this._$AD,s=(t?.creationScope??v).importNode(e,!0);x.currentNode=s;let o=x.nextNode(),r=0,h=0,a=n[0];for(;a!==void 0;){if(r===a.index){let u;a.type===2?u=new N(o,o.nextSibling,this,t):a.type===1?u=new a.ctor(o,a.name,a.strings,this,t):a.type===6&&(u=new tt(o,this,t)),this._$AV.push(u),a=n[++h]}r!==a?.index&&(o=x.nextNode(),r++)}return x.currentNode=v,s}p(t){let e=0;for(let n of this._$AV)n!==void 0&&(n.strings!==void 0?(n._$AI(t,n,e),e+=n.strings.length-2):n._$AI(t[e])),e++}},N=class i{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,n,s){this.type=2,this._$AH=l,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=n,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode,e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=S(this,t,e),U(t)?t===l||t==null||t===""?(this._$AH!==l&&this._$AR(),this._$AH=l):t!==this._$AH&&t!==A&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Bt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==l&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(v.createTextNode(t)),this._$AH=t}$(t){let{values:e,_$litType$:n}=t,s=typeof n=="number"?this._$AC(t):(n.el===void 0&&(n.el=M.createElement(vt(n.h,n.h[0]),this.options)),n);if(this._$AH?._$AD===s)this._$AH.p(e);else{let o=new J(s,this),r=o.u(this.options);o.p(e),this.T(r),this._$AH=o}}_$AC(t){let e=$t.get(t.strings);return e===void 0&&$t.set(t.strings,e=new M(t)),e}k(t){nt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,n,s=0;for(let o of t)s===e.length?e.push(n=new i(this.O(R()),this.O(R()),this,this.options)):n=e[s],n._$AI(o),s++;s<e.length&&(this._$AR(n&&n._$AB.nextSibling,s),e.length=s)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){let n=ut(t).nextSibling;ut(t).remove(),t=n}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}},C=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,n,s,o){this.type=1,this._$AH=l,this._$AN=void 0,this.element=t,this.name=e,this._$AM=s,this.options=o,n.length>2||n[0]!==""||n[1]!==""?(this._$AH=Array(n.length-1).fill(new String),this.strings=n):this._$AH=l}_$AI(t,e=this,n,s){let o=this.strings,r=!1;if(o===void 0)t=S(this,t,e,0),r=!U(t)||t!==this._$AH&&t!==A,r&&(this._$AH=t);else{let h=t,a,u;for(t=o[0],a=0;a<o.length-1;a++)u=S(this,h[n+a],e,a),u===A&&(u=this._$AH[a]),r||=!U(u)||u!==this._$AH[a],u===l?t=l:t!==l&&(t+=(u??"")+o[a+1]),this._$AH[a]=u}r&&!s&&this.j(t)}j(t){t===l?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}},Z=class extends C{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===l?void 0:t}},Q=class extends C{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==l)}},X=class extends C{constructor(t,e,n,s,o){super(t,e,n,s,o),this.type=5}_$AI(t,e=this){if((t=S(this,t,e,0)??l)===A)return;let n=this._$AH,s=t===l&&n!==l||t.capture!==n.capture||t.once!==n.once||t.passive!==n.passive,o=t!==l&&(n===l||s);s&&this.element.removeEventListener(this.name,this,n),o&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}},tt=class{constructor(t,e,n){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=n}get _$AU(){return this._$AM._$AU}_$AI(t){S(this,t)}};var jt=et.litHtmlPolyfillSupport;jt?.(M,N),(et.litHtmlVersions??=[]).push("3.3.3");var At=(i,t,e)=>{let n=e?.renderBefore??t,s=n._$litPart$;if(s===void 0){let o=e?.renderBefore??null;n._$litPart$=s=new N(t.insertBefore(R(),o),o,void 0,e??{})}return s._$AI(i),s};var it=globalThis,y=class extends m{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=At(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return A}};y._$litElement$=!0,y.finalized=!0,it.litElementHydrateSupport?.({LitElement:y});var Vt=it.litElementPolyfillSupport;Vt?.({LitElement:y});(it.litElementVersions??=[]).push("4.2.2");var Wt=new Set(["gate_turn_off","gate_switch","gate_keep"]),qt=new Map([["virtual","Manual"],["physical","Manual"],["occupancy","Occupancy"],["door","Door"],["turn_on_trigger","Trigger"],["illuminance","Got dark"],["resume","Got dark"],["schedule_start","Schedule started"],["wrapped","Inner light"],["startup","Restart"]]),Yt=new Map([["virtual","Manual"],["physical","Manual"],["timer","Timer finished"],["false_detection","False detection"],["turn_off_trigger","Trigger"],["bright","Got bright"],["schedule_end","Schedule ended"],["wrapped","Inner light"],["startup","Restart"],["rejected","Turn-on failed"],["gone","Real light removed"]]);function St(i,t,e,n,s){if(i.state==="unavailable")return{line:"Unavailable",brightness:""};let o=t.show_brightness?Kt(i):"";return i.attributes.molight_state===void 0?{line:"",brightness:o}:{...t.info==="reason"?Xt(i,e):Gt(i,e,n,s),brightness:o}}function V(i){let t=i?.attributes.illuminance_sensor;return typeof t=="string"&&t?t:void 0}function Ct({state:i,attributes:t},{extend:e},n,s){if(e===void 0||!n.molight?.extend_timer||i!=="on")return;let o=w(t.finishes_at)!==void 0,r=t.molight_state==="occupied"&&t.extended_until!==void 0;if(!o&&!r)return;let h=Math.floor(e/60),a=e%60,u=[h&&`${h}h`,a&&`${a}m`].filter(Boolean).join(" "),d=[h&&wt(h,"hour"),a&&wt(a,"minute")].filter(Boolean).join(" "),c=o||Tt(t,s)!==void 0;return{label:`+${u}`,name:c?`Add ${d}`:`Keep on for at least ${d}`}}var wt=(i,t)=>`${i} ${t}${i===1?"":"s"}`;function Kt({state:i,attributes:t}){let{brightness:e}=t;return i!=="on"||typeof e!="number"||e<=0?"":`${Math.max(1,Math.round(e/255*100))}%`}function Gt(i,t,e,n){let{attributes:s}=i,o=w(s.finishes_at),r=s.standby_brightness!=null&&s.standby_suppressed!==!0;switch(s.molight_state){case"occupied":return Jt(s,t,e);case"active":case"countdown":return s.auto_off_held===!0?{line:"Held on"}:o===void 0?{line:""}:Et(r?"Standby in":"Off in",o-t);case"effect":case"warn":return o===void 0?{line:r?"":"Turning off"}:Et(r?"Standby in":"Turning off in",o-t);case"scheduled":{let h=w(s.schedule_next_change);if(h===void 0)return{line:"On schedule"};let{day:a,time:u,refreshIn:d}=j(h,t,e);return{line:a?`On until ${a} ${u}`:`On until ${u}`,refreshIn:d}}case"standby":return{line:"Standby"};case"idle":return i.state==="off"?Zt(i,t,e,n):{line:""};default:return{line:""}}}function Jt(i,t,e){let n=Tt(i,t);if(n===void 0)return{line:"Occupied"};let s=n-t,{day:o,time:r}=j(n,t,e);return s<864e5?{line:`Occupied until ${r}`,refreshIn:s}:{line:`Occupied until ${o?`${o} ${r}`:r}`,refreshIn:6e4-t%6e4}}function Tt(i,t){let e=w(i.extended_until);return e!==void 0&&e>t?e:void 0}function Zt(i,t,e,n){let{attributes:s}=i,{schedule_mode:o,schedule_state:r}=s,h=w(s.schedule_next_change);if(o==="follow"&&r==="off"&&h!==void 0){let{day:d,time:c,refreshIn:p}=j(h,t,e);return{line:d?`On ${d} at ${c}`:`On at ${c}`,refreshIn:p}}let a=V(i)!==void 0&&n==="on";if(!(s.occupancy_sensor||s.door_sensor||Number(s.turn_on_trigger_count)>0))return a?Qt(s,t):{line:""};if(s.occupancy_turn_on==="own_system")return{line:"Auto-on"};if(Wt.has(String(o))){if(r==="off"){if(h===void 0)return{line:"Outside schedule"};let{day:d,time:c,refreshIn:p}=j(h,t,e);return{line:`Auto-on from ${d?`${d} ${c}`:c}`,refreshIn:p}}if(r===null)return{line:"Schedule unavailable"}}return{line:a?"Too bright":"Auto-on"}}function Qt(i,t){let e=w(i.bright_resume_until);return i.bright_forced_off!==!0||e===void 0||e<=t?{line:""}:{line:"Too bright",refreshIn:Math.min(e-t,864e5)}}function Xt({state:i,attributes:t,last_changed:e},n){let s;if(i==="on")s=qt.get(String(t.turned_on_by))??(t.molight_state==="standby"?"Standby":"On");else if(i==="off")s=Yt.get(String(t.turned_off_by))??"Off";else return{line:""};let o=w(e);if(o===void 0)return{line:s};let r=Math.max(0,n-o);return{line:`${s} \xB7 ${te(r)}`,refreshIn:6e4-r%6e4}}function Et(i,t){let e=Math.max(0,Math.ceil(t/1e3));if(e<60)return{line:`${i} ${e} s`,refreshIn:e>0?t-(e-1)*1e3:void 0};let n=Math.ceil(e/60),s=n<60?`${n} min`:`${Math.floor(n/60)}h ${n%60}m`,o=Math.max((n-1)*6e4,59e3);return{line:`${i} ${s}`,refreshIn:t-o}}function te(i){let t=Math.floor(i/6e4);return t<1?"just now":t<60?`${t} min ago`:t<1440?`${Math.floor(t/60)}h ago`:`${Math.floor(t/1440)}d ago`}function j(i,t,{hour12:e,timeZone:n}){let s=new Date(i),o=s.toLocaleTimeString("en-US",{hour:e?"numeric":"2-digit",minute:"2-digit",hourCycle:e?"h12":"h23",timeZone:n}),r=h=>h.toLocaleDateString("en-US",{timeZone:n});return r(s)===r(new Date(t))?{day:"",time:o}:{day:s.toLocaleDateString("en-US",{weekday:"short",timeZone:n}),time:o,refreshIn:6e4-t%6e4}}function w(i){let t=typeof i=="string"?Date.parse(i):NaN;return Number.isNaN(t)?void 0:t}function Ot(i,t){let e=i?.time_format,n=i?.time_zone==="server"?t:void 0;if(e==="12"||e==="24")return{hour12:e==="12",timeZone:n};let s=e==="system"?void 0:i?.language;return{hour12:new Date(2023,0,1,22).toLocaleTimeString(s).includes("10"),timeZone:n}}var ee=["connected","config","themes","locale","localize","formatEntityName","formatEntityState","services"];function W(i){let{info:t="status",extend:e}=i;if(t!=="status"&&t!=="reason")throw new Error("info must be status or reason");if(e!==void 0){if(typeof e!="number"||!Number.isInteger(e)||e<1||e>1440)throw new Error("extend must be a whole number of minutes from 1 to 1440");if(t==="reason")throw new Error("extend needs info: status, which shows the timer")}return{info:t,extend:e}}var E=class extends y{constructor(){super(...arguments);f(this,"_text");f(this,"_button");f(this,"_timer");f(this,"_refresh",()=>this.requestUpdate());f(this,"_extend",e=>{e.stopPropagation();let{hass:n,_entityId:s,_options:o}=this;!n||!s||!o||n.callService("molight","extend_timer",{duration:{minutes:o.extend}},{entity_id:s}).catch(()=>{})})}connectedCallback(){super.connectedCallback(),document.addEventListener("visibilitychange",this._refresh),this._refresh()}disconnectedCallback(){super.disconnectedCallback(),document.removeEventListener("visibilitychange",this._refresh),clearTimeout(this._timer)}shouldUpdate(e){let n=e.get("hass"),{hass:s,_entityId:o}=this;return e.size!==1||!n||!s||!o?!0:[o,V(s.states[o])].some(h=>h!==void 0&&n.states[h]!==s.states[h])||ee.some(h=>n[h]!==s[h])}willUpdate(e){let{hass:n,_entityId:s,_options:o}=this,r=s&&o?n?.states[s]:void 0;if(!n||!o||!r){this._text=this._button=void 0;return}let h=Date.now(),a=V(r);this._text=St(r,o,h,Ot(n.locale,n.config?.time_zone),a&&n.states[a]?.state),this._button=Ct(r,o,n.services,h)}updated(e){clearTimeout(this._timer);let n=this._text?.refreshIn;n!==void 0&&this.isConnected&&(this._timer=setTimeout(this._refresh,n))}};f(E,"properties",{hass:{attribute:!1}});var I=class extends E{get _entityId(){return this._config?.entity}get _options(){return this._config}setConfig(t){let{entity:e,show_brightness:n=!0}=t;if(typeof e!="string"||!e)throw new Error("Set an entity");let s=W(t);if(typeof n!="boolean")throw new Error("show_brightness must be true or false");this._config={...t,entity:e,show_brightness:n,...s}}render(){let{hass:t,_config:e,_text:n,_button:s}=this;return!t||!e?l:$`
      <hui-generic-entity-row
        .hass=${t}
        .config=${e}
        .secondaryText=${n?.line||void 0}
        .catchInteraction=${!1}
      >
        ${n?$`<div class="control">
              ${s?$`<button
                    class="extend"
                    type="button"
                    aria-label=${s.name}
                    @click=${this._extend}
                  >
                    ${s.label}
                  </button>`:l}
              ${n.brightness?$`<span class="brightness">${n.brightness}</span>`:l}
              <ha-entity-toggle
                .hass=${t}
                .stateObj=${t.states[e.entity]}
              ></ha-entity-toggle>
            </div>`:l}
      </hui-generic-entity-row>
    `}};f(I,"properties",{_config:{state:!0}}),f(I,"styles",O`
    :host {
      display: flex;
      align-items: center;
      /* The height of a row with a second line, so a list does not shift. */
      min-height: 45px;
    }
    hui-generic-entity-row {
      flex: 1;
      min-width: 0;
    }
    .control {
      display: flex;
      align-items: center;
    }
    .brightness {
      margin-inline-end: 8px;
      color: var(--secondary-text-color);
      white-space: nowrap;
    }
    .extend {
      position: relative;
      margin: 0;
      margin-inline-end: 8px;
      padding: 0 7px;
      height: 28px;
      border: 1px solid var(--divider-color);
      border-radius: 14px;
      background: none;
      color: var(--primary-color);
      font: inherit;
      font-size: 12px;
      white-space: nowrap;
      cursor: pointer;
    }
    .extend:active {
      background: var(--divider-color);
    }
    /* On a touch screen, a hover look would stay after the tap. */
    @media (hover: hover) {
      .extend:hover {
        background: var(--divider-color);
      }
    }
    /* A finger needs more room than the button takes. */
    .extend::after {
      content: "";
      position: absolute;
      inset: -8px -4px;
    }
  `);customElements.define("molight-entity-row",I);var ot="molight-card-feature",ne={info:"Show",extend:"Minutes that the button adds"},se={extend:"Leave empty for no button. The button needs the first choice above."},H=class extends E{static getStubConfig(){return{type:`custom:${ot}`}}static getConfigForm(){return{schema:[{name:"info",default:"status",selector:{select:{mode:"dropdown",options:[{value:"status",label:"What the light is doing"},{value:"reason",label:"Why it last turned on or off"}]}}},{name:"extend",selector:{number:{min:1,max:1440,step:1,mode:"box",unit_of_measurement:"min"}}}],computeLabel:({name:t})=>ne[t],computeHelper:({name:t})=>se[t]}}get _entityId(){return this.context?.entity_id}get _options(){return this._config}setConfig(t){if(!t)throw new Error("Invalid configuration");this._config={...W(t),show_brightness:!1}}render(){let{hass:t,_entityId:e,_text:n,_button:s}=this,r=(e&&t?.states[e]?.state!=="unavailable"?n?.line:"")?.replace(/ (?=[AP]M$)/,"\xA0");return $`
      <span class="line">${r}</span>
      ${s?$`<button
            class="extend"
            type="button"
            aria-label=${s.name}
            @click=${this._extend}
          >
            ${s.label}
          </button>`:l}
    `}};f(H,"properties",{context:{attribute:!1},_config:{state:!0}}),f(H,"styles",O`
    :host {
      display: flex;
      align-items: center;
      gap: 8px;
      box-sizing: border-box;
      /* A light with nothing to say keeps the strip, as the card has counted its rows. */
      height: var(--feature-height, 42px);
      /* A tap beside the button is a tap on the card. The card sets "auto" from outside. */
      pointer-events: none !important;
    }
    .line {
      flex: 1;
      min-width: 0;
      /* Half a section is too narrow for a long line beside the button, so it may take two. */
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;
      text-wrap: balance;
      /* The tile's own second line. */
      color: var(--ha-tile-info-secondary-color, var(--primary-text-color));
      font-size: var(--ha-font-size-s, 12px);
      line-height: var(--ha-line-height-condensed, 1.2);
      letter-spacing: 0.4px;
    }
    /* The look of the buttons in Home Assistant's own features. */
    .extend {
      position: relative;
      z-index: 0;
      flex: none;
      overflow: hidden;
      box-sizing: border-box;
      margin: 0;
      padding: 0 12px;
      min-width: 56px;
      height: 100%;
      border: none;
      border-radius: var(--feature-border-radius, 12px);
      outline: none;
      background: none;
      color: var(--primary-text-color);
      font: inherit;
      font-size: var(--ha-font-size-m, 14px);
      font-weight: var(--ha-font-weight-medium, 500);
      white-space: nowrap;
      cursor: pointer;
      pointer-events: auto;
      -webkit-tap-highlight-color: transparent;
      transition: box-shadow 180ms ease-in-out;
    }
    .extend::before {
      content: "";
      position: absolute;
      z-index: -1;
      inset: 0;
      background-color: var(--disabled-color);
      opacity: 0.2;
      transition: opacity 180ms ease-in-out;
    }
    .extend:focus-visible {
      box-shadow: 0 0 0 2px var(--secondary-text-color);
    }
    .extend:active::before {
      opacity: 0.4;
    }
    /* On a touch screen, a hover look would stay after the tap. */
    @media (hover: hover) {
      .extend:hover::before {
        opacity: 0.3;
      }
    }
  `);customElements.define(ot,H);var ie=window.customCardFeatures??=[];ie.push({type:ot,name:"MoLight status",isSupported:(i,t)=>t.entity_id!==void 0&&i.states[t.entity_id]?.attributes.molight_state!==void 0,configurable:!0});
/*! Bundled license information:

@lit/reactive-element/css-tag.js:
  (**
   * @license
   * Copyright 2019 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

@lit/reactive-element/reactive-element.js:
lit-html/lit-html.js:
lit-element/lit-element.js:
  (**
   * @license
   * Copyright 2017 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)

lit-html/is-server.js:
  (**
   * @license
   * Copyright 2022 Google LLC
   * SPDX-License-Identifier: BSD-3-Clause
   *)
*/

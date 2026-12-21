var dt=globalThis,ht=dt.ShadowRoot&&(dt.ShadyCSS===void 0||dt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,kt=Symbol(),Gt=new WeakMap,Y=class{constructor(n,e,t){if(this._$cssResult$=!0,t!==kt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=n,this.t=e}get styleSheet(){let n=this.o,e=this.t;if(ht&&n===void 0){let t=e!==void 0&&e.length===1;t&&(n=Gt.get(e)),n===void 0&&((this.o=n=new CSSStyleSheet).replaceSync(this.cssText),t&&Gt.set(e,n))}return n}toString(){return this.cssText}},Zt=p=>new Y(typeof p=="string"?p:p+"",void 0,kt),J=(p,...n)=>{let e=p.length===1?p[0]:n.reduce((t,s,r)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+p[r+1],p[0]);return new Y(e,p,kt)},Kt=(p,n)=>{if(ht)p.adoptedStyleSheets=n.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of n){let t=document.createElement("style"),s=dt.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,p.appendChild(t)}},At=ht?p=>p:p=>p instanceof CSSStyleSheet?(n=>{let e="";for(let t of n.cssRules)e+=t.cssText;return Zt(e)})(p):p;var{is:Ce,defineProperty:Pe,getOwnPropertyDescriptor:Re,getOwnPropertyNames:Fe,getOwnPropertySymbols:Le,getPrototypeOf:Me}=Object,ut=globalThis,Qt=ut.trustedTypes,Oe=Qt?Qt.emptyScript:"",Ne=ut.reactiveElementPolyfillSupport,tt=(p,n)=>p,St={toAttribute(p,n){switch(n){case Boolean:p=p?Oe:null;break;case Object:case Array:p=p==null?p:JSON.stringify(p)}return p},fromAttribute(p,n){let e=p;switch(n){case Boolean:e=p!==null;break;case Number:e=p===null?null:Number(p);break;case Object:case Array:try{e=JSON.parse(p)}catch{e=null}}return e}},Yt=(p,n)=>!Ce(p,n),Xt={attribute:!0,type:String,converter:St,reflect:!1,useDefault:!1,hasChanged:Yt};Symbol.metadata??=Symbol("metadata"),ut.litPropertyMetadata??=new WeakMap;var O=class extends HTMLElement{static addInitializer(n){this._$Ei(),(this.l??=[]).push(n)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(n,e=Xt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(n)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(n,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(n,t,e);s!==void 0&&Pe(this.prototype,n,s)}}static getPropertyDescriptor(n,e,t){let{get:s,set:r}=Re(this.prototype,n)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){let i=s?.call(this);r?.call(this,a),this.requestUpdate(n,i,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(n){return this.elementProperties.get(n)??Xt}static _$Ei(){if(this.hasOwnProperty(tt("elementProperties")))return;let n=Me(this);n.finalize(),n.l!==void 0&&(this.l=[...n.l]),this.elementProperties=new Map(n.elementProperties)}static finalize(){if(this.hasOwnProperty(tt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(tt("properties"))){let e=this.properties,t=[...Fe(e),...Le(e)];for(let s of t)this.createProperty(s,e[s])}let n=this[Symbol.metadata];if(n!==null){let e=litPropertyMetadata.get(n);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(n){let e=[];if(Array.isArray(n)){let t=new Set(n.flat(1/0).reverse());for(let s of t)e.unshift(At(s))}else n!==void 0&&e.push(At(n));return e}static _$Eu(n,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof n=="string"?n.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(n=>this.enableUpdating=n),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(n=>n(this))}addController(n){(this._$EO??=new Set).add(n),this.renderRoot!==void 0&&this.isConnected&&n.hostConnected?.()}removeController(n){this._$EO?.delete(n)}_$E_(){let n=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(n.set(t,this[t]),delete this[t]);n.size>0&&(this._$Ep=n)}createRenderRoot(){let n=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Kt(n,this.constructor.elementStyles),n}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(n=>n.hostConnected?.())}enableUpdating(n){}disconnectedCallback(){this._$EO?.forEach(n=>n.hostDisconnected?.())}attributeChangedCallback(n,e,t){this._$AK(n,t)}_$ET(n,e){let t=this.constructor.elementProperties.get(n),s=this.constructor._$Eu(n,t);if(s!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:St).toAttribute(e,t.type);this._$Em=n,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(n,e){let t=this.constructor,s=t._$Eh.get(n);if(s!==void 0&&this._$Em!==s){let r=t.getPropertyOptions(s),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:St;this._$Em=s;let i=a.fromAttribute(e,r.type);this[s]=i??this._$Ej?.get(s)??i,this._$Em=null}}requestUpdate(n,e,t,s=!1,r){if(n!==void 0){let a=this.constructor;if(s===!1&&(r=this[n]),t??=a.getPropertyOptions(n),!((t.hasChanged??Yt)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(n)&&!this.hasAttribute(a._$Eu(n,t))))return;this.C(n,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(n,e,{useDefault:t,reflect:s,wrapped:r},a){t&&!(this._$Ej??=new Map).has(n)&&(this._$Ej.set(n,a??e??this[n]),r!==!0||a!==void 0)||(this._$AL.has(n)||(this.hasUpdated||t||(e=void 0),this._$AL.set(n,e)),s===!0&&this._$Em!==n&&(this._$Eq??=new Set).add(n))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let n=this.scheduleUpdate();return n!=null&&await n,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,r]of t){let{wrapped:a}=r,i=this[s];a!==!0||this._$AL.has(s)||i===void 0||this.C(s,void 0,r,i)}}let n=!1,e=this._$AL;try{n=this.shouldUpdate(e),n?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw n=!1,this._$EM(),t}n&&this._$AE(e)}willUpdate(n){}_$AE(n){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(n)),this.updated(n)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(n){return!0}update(n){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(n){}firstUpdated(n){}};O.elementStyles=[],O.shadowRootOptions={mode:"open"},O[tt("elementProperties")]=new Map,O[tt("finalized")]=new Map,Ne?.({ReactiveElement:O}),(ut.reactiveElementVersions??=[]).push("2.1.2");var Ft=globalThis,Jt=p=>p,mt=Ft.trustedTypes,te=mt?mt.createPolicy("lit-html",{createHTML:p=>p}):void 0,ie="$lit$",D=`lit$${Math.random().toFixed(9).slice(2)}$`,oe="?"+D,Ie=`<${oe}>`,V=document,st=()=>V.createComment(""),nt=p=>p===null||typeof p!="object"&&typeof p!="function",Lt=Array.isArray,De=p=>Lt(p)||typeof p?.[Symbol.iterator]=="function",Tt=`[ 	
\f\r]`,et=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ee=/-->/g,se=/>/g,U=RegExp(`>|${Tt}(?:([^\\s"'>=/]+)(${Tt}*=${Tt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ne=/'/g,ae=/"/g,le=/^(?:script|style|textarea|title)$/i,Mt=p=>(n,...e)=>({_$litType$:p,strings:n,values:e}),c=Mt(1),L=Mt(2),rs=Mt(3),W=Symbol.for("lit-noChange"),b=Symbol.for("lit-nothing"),re=new WeakMap,H=V.createTreeWalker(V,129);function ce(p,n){if(!Lt(p)||!p.hasOwnProperty("raw"))throw Error("invalid template strings array");return te!==void 0?te.createHTML(n):n}var je=(p,n)=>{let e=p.length-1,t=[],s,r=n===2?"<svg>":n===3?"<math>":"",a=et;for(let i=0;i<e;i++){let l=p[i],o,d,u=-1,m=0;for(;m<l.length&&(a.lastIndex=m,d=a.exec(l),d!==null);)m=a.lastIndex,a===et?d[1]==="!--"?a=ee:d[1]!==void 0?a=se:d[2]!==void 0?(le.test(d[2])&&(s=RegExp("</"+d[2],"g")),a=U):d[3]!==void 0&&(a=U):a===U?d[0]===">"?(a=s??et,u=-1):d[1]===void 0?u=-2:(u=a.lastIndex-d[2].length,o=d[1],a=d[3]===void 0?U:d[3]==='"'?ae:ne):a===ae||a===ne?a=U:a===ee||a===se?a=et:(a=U,s=void 0);let h=a===U&&p[i+1].startsWith("/>")?" ":"";r+=a===et?l+Ie:u>=0?(t.push(o),l.slice(0,u)+ie+l.slice(u)+D+h):l+D+(u===-2?i:h)}return[ce(p,r+(p[e]||"<?>")+(n===2?"</svg>":n===3?"</math>":"")),t]},at=class p{constructor({strings:n,_$litType$:e},t){let s;this.parts=[];let r=0,a=0,i=n.length-1,l=this.parts,[o,d]=je(n,e);if(this.el=p.createElement(o,t),H.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=H.nextNode())!==null&&l.length<i;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(ie)){let m=d[a++],h=s.getAttribute(u).split(D),$=/([.?@])?(.*)/.exec(m);l.push({type:1,index:r,name:$[2],strings:h,ctor:$[1]==="."?Et:$[1]==="?"?Ct:$[1]==="@"?Pt:Z}),s.removeAttribute(u)}else u.startsWith(D)&&(l.push({type:6,index:r}),s.removeAttribute(u));if(le.test(s.tagName)){let u=s.textContent.split(D),m=u.length-1;if(m>0){s.textContent=mt?mt.emptyScript:"";for(let h=0;h<m;h++)s.append(u[h],st()),H.nextNode(),l.push({type:2,index:++r});s.append(u[m],st())}}}else if(s.nodeType===8)if(s.data===oe)l.push({type:2,index:r});else{let u=-1;for(;(u=s.data.indexOf(D,u+1))!==-1;)l.push({type:7,index:r}),u+=D.length-1}r++}}static createElement(n,e){let t=V.createElement("template");return t.innerHTML=n,t}};function G(p,n,e=p,t){if(n===W)return n;let s=t!==void 0?e._$Co?.[t]:e._$Cl,r=nt(n)?void 0:n._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(p),s._$AT(p,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(n=G(p,s._$AS(p,n.values),s,t)),n}var zt=class{constructor(n,e){this._$AV=[],this._$AN=void 0,this._$AD=n,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(n){let{el:{content:e},parts:t}=this._$AD,s=(n?.creationScope??V).importNode(e,!0);H.currentNode=s;let r=H.nextNode(),a=0,i=0,l=t[0];for(;l!==void 0;){if(a===l.index){let o;l.type===2?o=new rt(r,r.nextSibling,this,n):l.type===1?o=new l.ctor(r,l.name,l.strings,this,n):l.type===6&&(o=new Rt(r,this,n)),this._$AV.push(o),l=t[++i]}a!==l?.index&&(r=H.nextNode(),a++)}return H.currentNode=V,s}p(n){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(n,t,e),e+=t.strings.length-2):t._$AI(n[e])),e++}},rt=class p{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(n,e,t,s){this.type=2,this._$AH=b,this._$AN=void 0,this._$AA=n,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let n=this._$AA.parentNode,e=this._$AM;return e!==void 0&&n?.nodeType===11&&(n=e.parentNode),n}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(n,e=this){n=G(this,n,e),nt(n)?n===b||n==null||n===""?(this._$AH!==b&&this._$AR(),this._$AH=b):n!==this._$AH&&n!==W&&this._(n):n._$litType$!==void 0?this.$(n):n.nodeType!==void 0?this.T(n):De(n)?this.k(n):this._(n)}O(n){return this._$AA.parentNode.insertBefore(n,this._$AB)}T(n){this._$AH!==n&&(this._$AR(),this._$AH=this.O(n))}_(n){this._$AH!==b&&nt(this._$AH)?this._$AA.nextSibling.data=n:this.T(V.createTextNode(n)),this._$AH=n}$(n){let{values:e,_$litType$:t}=n,s=typeof t=="number"?this._$AC(n):(t.el===void 0&&(t.el=at.createElement(ce(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new zt(s,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(n){let e=re.get(n.strings);return e===void 0&&re.set(n.strings,e=new at(n)),e}k(n){Lt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let r of n)s===e.length?e.push(t=new p(this.O(st()),this.O(st()),this,this.options)):t=e[s],t._$AI(r),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(n=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);n!==this._$AB;){let t=Jt(n).nextSibling;Jt(n).remove(),n=t}}setConnected(n){this._$AM===void 0&&(this._$Cv=n,this._$AP?.(n))}},Z=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(n,e,t,s,r){this.type=1,this._$AH=b,this._$AN=void 0,this.element=n,this.name=e,this._$AM=s,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=b}_$AI(n,e=this,t,s){let r=this.strings,a=!1;if(r===void 0)n=G(this,n,e,0),a=!nt(n)||n!==this._$AH&&n!==W,a&&(this._$AH=n);else{let i=n,l,o;for(n=r[0],l=0;l<r.length-1;l++)o=G(this,i[t+l],e,l),o===W&&(o=this._$AH[l]),a||=!nt(o)||o!==this._$AH[l],o===b?n=b:n!==b&&(n+=(o??"")+r[l+1]),this._$AH[l]=o}a&&!s&&this.j(n)}j(n){n===b?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,n??"")}},Et=class extends Z{constructor(){super(...arguments),this.type=3}j(n){this.element[this.name]=n===b?void 0:n}},Ct=class extends Z{constructor(){super(...arguments),this.type=4}j(n){this.element.toggleAttribute(this.name,!!n&&n!==b)}},Pt=class extends Z{constructor(n,e,t,s,r){super(n,e,t,s,r),this.type=5}_$AI(n,e=this){if((n=G(this,n,e,0)??b)===W)return;let t=this._$AH,s=n===b&&t!==b||n.capture!==t.capture||n.once!==t.once||n.passive!==t.passive,r=n!==b&&(t===b||s);s&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,n),this._$AH=n}handleEvent(n){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,n):this._$AH.handleEvent(n)}},Rt=class{constructor(n,e,t){this.element=n,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(n){G(this,n)}};var Be=Ft.litHtmlPolyfillSupport;Be?.(at,rt),(Ft.litHtmlVersions??=[]).push("3.3.3");var pe=(p,n,e)=>{let t=e?.renderBefore??n,s=t._$litPart$;if(s===void 0){let r=e?.renderBefore??null;t._$litPart$=s=new rt(n.insertBefore(st(),r),r,void 0,e??{})}return s._$AI(p),s};var Ot=globalThis,R=class extends O{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let n=super.createRenderRoot();return this.renderOptions.renderBefore??=n.firstChild,n}update(n){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(n),this._$Do=pe(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};R._$litElement$=!0,R.finalized=!0,Ot.litElementHydrateSupport?.({LitElement:R});var Ue=Ot.litElementPolyfillSupport;Ue?.({LitElement:R});(Ot.litElementVersions??=[]).push("4.2.2");function E(p){return p%100>=11&&p%100<=13?"th":{1:"st",2:"nd",3:"rd"}[p%10]??"th"}function Nt(p){let n=/^[A-Z](\d{4})$/.exec(p??"");if(!n)return p??"";let e=Number(n[1]);return`${e}-${String((e+1)%100).padStart(2,"0")}`}function it(p){return p!==p.toUpperCase()?p:p.toLowerCase().replace(/(^|[\s\-/(])(\p{L})/gu,(n,e,t)=>e+t.toUpperCase())}function j(p){return typeof p!="number"?"\u2013":p>0?`+${p}`:`${p}`.replace("-","\u2212")}function de(p,n){let[e,t,s]=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:n}).format(p).split("-").map(Number);return Date.UTC(e,t-1,s)/864e5}function ft(p,n,e){let t=new Date(p),s=(t.getTime()-n.getTime())/1e3;if(Number.isNaN(s)||s<0)return"";if(s<90)return"in a minute";if(s<3600)return`in ${Math.round(s/60)} minutes`;if(s<12*3600){let a=Math.round(s/3600);return a===1?"in an hour":`in ${a} hours`}let r=de(t,e)-de(n,e);return r<=0?"today":r===1?"tomorrow":`in ${r} days`}var he=J`
  :host {
    display: block;
    container-type: inline-size;
  }
  ha-card {
    position: relative;
    overflow: hidden;
    background: var(--elt-bg);
    color: var(--elt-fg);
    padding: 16px;
    display: flex;
    flex-direction: column;
    gap: 14px;
    font-family: var(--ha-font-family-body, Roboto, system-ui, sans-serif);
  }
  .watermark {
    position: absolute;
    right: -40px;
    bottom: -40px;
    width: 220px;
    height: 220px;
    object-fit: contain;
    opacity: 0.1;
    pointer-events: none;
  }
  .content {
    position: relative;
    display: flex;
    flex-direction: column;
    gap: 14px;
  }
  .tabs {
    display: flex;
    gap: 4px;
    background: var(--elt-surface);
    border-radius: 10px;
    padding: 3px;
  }
  .tabs button {
    flex: 1;
    border: 0;
    background: transparent;
    color: var(--elt-fg2);
    font: inherit;
    font-size: 13px;
    font-weight: 500;
    min-height: 34px;
    border-radius: 8px;
    cursor: pointer;
  }
  .tabs button[aria-selected="true"] {
    background: var(--elt-bg);
    color: var(--elt-fg);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.18);
  }
  .tabs button:focus-visible {
    outline: 2px solid var(--elt-accent);
  }
  .head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 8px;
  }
  .eyebrow {
    font-size: 12px;
    color: var(--elt-fg2);
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }
  .pill {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    font-size: 12px;
    font-weight: 700;
    padding: 4px 10px;
    border-radius: 999px;
    background: var(--elt-surface);
    color: var(--elt-fg);
    white-space: nowrap;
  }
  .pill.live,
  .pill.countdown {
    background: var(--elt-accent);
    color: var(--elt-accent-fg);
  }
  .compare .lead {
    font-weight: 700;
    color: var(--elt-fg);
  }
  .compare .trail {
    color: var(--elt-fg2);
  }
  .compare .lead .chip,
  .compare .trail .chip {
    font-weight: 700;
  }
  .pill.live .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: currentColor;
    animation: pulse 1.6s ease-in-out infinite;
  }
  .pill.timeout {
    background: var(--elt-surface);
    color: var(--elt-fg);
    box-shadow: inset 0 0 0 1px var(--elt-accent);
  }
  /* A timeout or challenge: centred under the score, where it has room. */
  .pause-line {
    display: flex;
    justify-content: center;
    margin: -4px 0 4px;
  }
  .pill.win {
    background: var(--elt-win-bg);
    color: var(--elt-win-fg);
  }
  .pill.loss {
    background: var(--elt-loss-bg);
    color: var(--elt-loss-fg);
  }
  @keyframes pulse {
    50% {
      opacity: 0.35;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .pill.live .dot {
      animation: none;
    }
  }
  .matchup {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: 8px;
  }
  .team {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 6px;
    text-align: center;
    min-width: 0;
  }
  .plate {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    flex: none;
    border-radius: 50%;
    background: var(--elt-crest-plate);
    width: 72px;
    height: 72px;
  }
  .plate.small {
    width: 22px;
    height: 22px;
  }
  .crest {
    width: 56px;
    height: 56px;
    object-fit: contain;
  }
  .crest-fallback {
    width: 56px;
    height: 56px;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    font-weight: 700;
    font-size: 15px;
    background: var(--elt-surface);
    color: var(--elt-fg);
  }
  .team-name {
    font-size: 15px;
    font-weight: 500;
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .team-sub {
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .score {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 40px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .score .sep {
    color: var(--elt-muted);
    font-weight: 400;
  }
  .score .trailing {
    color: var(--elt-fg2);
  }
  .when {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
  }
  .when .day {
    font-size: 14px;
    color: var(--elt-fg2);
  }
  .when .time {
    font-size: 30px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .panel {
    background: var(--elt-surface);
    border-radius: 10px;
    padding: 10px 12px;
  }
  .quarters {
    display: grid;
    gap: 4px 6px;
    font-size: 14px;
    text-align: center;
    font-variant-numeric: tabular-nums;
  }
  .quarters .label {
    color: var(--elt-fg2);
    font-size: 12px;
  }
  .quarters .name {
    text-align: left;
  }
  .quarters .current {
    font-weight: 700;
  }
  .quarters .empty {
    color: var(--elt-muted);
  }
  .section-title {
    font-size: 12px;
    color: var(--elt-fg2);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin-bottom: 6px;
  }
  .plays {
    display: flex;
    flex-direction: column;
    gap: 6px;
    font-size: 14px;
  }
  .play {
    display: grid;
    grid-template-columns: 52px minmax(0, 1fr) auto;
    gap: 8px;
    align-items: baseline;
  }
  .play .t {
    color: var(--elt-fg2);
    font-variant-numeric: tabular-nums;
  }
  .play.scoring .text {
    font-weight: 500;
  }
  .play .sc {
    color: var(--elt-fg2);
    font-variant-numeric: tabular-nums;
  }
  .compare {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 8px 12px;
    align-items: center;
    font-size: 14px;
  }
  .compare .mid {
    color: var(--elt-fg2);
    font-size: 12px;
    text-align: center;
  }
  .compare .r {
    text-align: right;
    justify-self: end;
  }
  .form {
    display: flex;
    gap: 3px;
  }
  .chip {
    width: 20px;
    height: 20px;
    border-radius: 4px;
    font-size: 11px;
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .chip.small {
    width: 16px;
    height: 16px;
    font-size: 10px;
  }
  .chip.W {
    background: var(--elt-win-bg);
    color: var(--elt-win-fg);
  }
  .chip.L {
    background: var(--elt-loss-bg);
    color: var(--elt-loss-fg);
  }
  .players {
    display: grid;
    grid-template-columns: minmax(0, 1fr) repeat(4, auto);
    gap: 5px 12px;
    font-size: 14px;
    align-items: baseline;
    font-variant-numeric: tabular-nums;
  }
  .players .h {
    color: var(--elt-fg2);
    font-size: 12px;
    text-align: right;
  }
  .players .h:first-child {
    text-align: left;
  }
  .players .n {
    text-align: right;
  }
  .players .pname {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .players .num {
    color: var(--elt-fg2);
  }
  .foot {
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .standings {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .srow {
    display: grid;
    grid-template-columns: 26px minmax(0, 1fr) 44px 48px 92px;
    gap: 0 8px;
    align-items: center;
    min-height: 28px;
    padding: 0 6px;
    border-radius: 6px;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .srow.header {
    font-size: 12px;
    color: var(--elt-fg2);
    min-height: 20px;
  }
  .srow.me {
    background: var(--elt-surface);
    font-weight: 700;
    box-shadow: inset 3px 0 0 var(--elt-accent);
  }
  .srow .tn {
    display: flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .srow .tn span {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .srow .tn img {
    width: 16px;
    height: 16px;
    object-fit: contain;
    flex: none;
  }
  .srow .num {
    text-align: right;
  }
  .srow .form {
    justify-content: flex-end;
  }
  /* A phone: "Last 5" as dots and tighter number columns, so names fit. The
     letters are still read out by screen readers (the form's label). */
  @container (max-width: 480px) {
    .srow {
      /* Fixed widths: each row is its own grid, so the columns line up. */
      grid-template-columns: 24px minmax(0, 1fr) 36px 38px 52px;
      gap: 0 6px;
      padding: 0 4px;
    }
    .srow .tn {
      gap: 5px;
    }
    .srow .form {
      gap: 3px;
    }
    .srow .chip.small {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      font-size: 0;
    }
  }
  .pos {
    width: 22px;
    height: 22px;
    border-radius: 4px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
  }
  .pos.playoffs {
    background: var(--elt-zone-playoffs);
    color: var(--elt-zone-fg);
  }
  .pos.play_in {
    background: var(--elt-zone-playin);
    color: var(--elt-zone-fg);
  }
  .legend {
    display: flex;
    gap: 14px;
    font-size: 12px;
    color: var(--elt-fg2);
    align-items: center;
    flex-wrap: wrap;
  }
  .legend i {
    display: inline-block;
    width: 11px;
    height: 11px;
    border-radius: 3px;
    margin-right: 5px;
    vertical-align: -1px;
  }
  .tiles {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
  }
  .tile {
    background: var(--elt-surface);
    border-radius: 10px;
    padding: 8px 10px;
  }
  .tile .k {
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .tile .v {
    font-size: 22px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .court {
    width: 100%;
    height: auto;
    display: block;
    background: var(--elt-surface);
    border-radius: 10px;
  }
  .court .lines {
    fill: none;
    stroke: var(--elt-fg2);
    stroke-opacity: 0.4;
    stroke-width: 8;
  }
  .court .made {
    fill: var(--elt-accent);
  }
  .court .miss {
    fill: none;
    stroke: var(--elt-muted);
    stroke-width: 7;
  }
  .shot-legend {
    display: flex;
    gap: 14px;
    font-size: 12px;
    color: var(--elt-fg2);
    align-items: center;
    margin-top: 6px;
  }
  .shot-legend .m {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--elt-accent);
    display: inline-block;
    margin-right: 5px;
  }
  .shot-legend .x {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    border: 2px solid var(--elt-muted);
    display: inline-block;
    margin-right: 5px;
  }
  .shot-legend .sum {
    margin-left: auto;
  }
  .subtabs {
    display: flex;
    gap: 20px;
    border-bottom: 1px solid var(--elt-divider);
  }
  .subtabs button {
    background: none;
    border: 0;
    border-bottom: 2px solid transparent;
    margin-bottom: -1px;
    font: inherit;
    font-size: 14px;
    color: var(--elt-fg2);
    padding: 6px 2px;
    min-height: 36px;
    cursor: pointer;
  }
  .subtabs button[aria-selected="true"] {
    color: var(--elt-fg);
    font-weight: 700;
    border-bottom-color: var(--elt-accent);
  }
  .subtabs button:focus-visible,
  .nav:focus-visible {
    outline: 2px solid var(--elt-accent);
  }
  .chart {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
    font-family: inherit;
  }
  .chart .grid {
    stroke: var(--elt-divider);
    stroke-dasharray: 3 4;
  }
  .chart .zero {
    stroke: var(--elt-muted);
    stroke-width: 1;
  }
  .chart .track {
    stroke: var(--elt-divider);
    stroke-width: 2;
  }
  .chart .area-up {
    fill: var(--elt-accent);
    fill-opacity: 0.35;
  }
  .chart .area-down {
    fill: var(--elt-other);
    fill-opacity: 0.35;
  }
  .chart .flow {
    fill: none;
    stroke: var(--elt-fg);
    stroke-width: 2;
    stroke-linejoin: round;
  }
  .chart .axis {
    fill: var(--elt-fg2);
    font-size: 11px;
  }
  .chart .val {
    fill: var(--elt-fg);
    font-size: 11px;
  }
  .chart .label {
    fill: var(--elt-fg);
    font-size: 12px;
  }
  .chart .win {
    fill: var(--elt-accent);
  }
  .chart .loss {
    fill: var(--elt-other);
  }
  .chart .win.away {
    fill: none;
    stroke: var(--elt-accent);
    stroke-width: 2;
  }
  .chart .loss.away {
    fill: none;
    stroke: var(--elt-other);
    stroke-width: 2;
  }
  .legend i.home-key {
    background: var(--elt-fg2);
  }
  .legend i.away-key {
    background: none;
    border: 2px solid var(--elt-fg2);
    box-sizing: border-box;
  }
  .legend .earlier {
    color: var(--elt-fg2);
  }
  .fstrip {
    display: flex;
  }
  .fstrip .fs {
    flex: 1;
    text-align: center;
    padding: 2px 0;
  }
  .fstrip .fs + .fs {
    border-left: 1px solid var(--elt-divider);
  }
  .fstrip .k {
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .fstrip .v {
    font-size: 20px;
    font-weight: 700;
    margin-top: 2px;
  }
  .fscroll {
    overflow-x: auto;
    scrollbar-width: none;
    overscroll-behavior-x: contain;
  }
  .fscroll::-webkit-scrollbar {
    display: none;
  }
  .fscroll.more {
    -webkit-mask-image: linear-gradient(to right, transparent 0, #000 36px);
    mask-image: linear-gradient(to right, transparent 0, #000 36px);
  }
  .fscroll .chart {
    display: block;
    max-width: none;
  }
  .chart .dot {
    fill: var(--elt-accent);
  }
  .legend i.round {
    border-radius: 50%;
  }
  .head .legend {
    gap: 10px;
  }
  .facts {
    display: grid;
    grid-template-columns: repeat(3, minmax(0, 1fr));
    gap: 8px;
    margin-top: 8px;
  }
  .tile.small .v {
    font-size: 15px;
  }
  .leaders {
    display: flex;
    flex-direction: column;
    gap: 6px;
  }
  .leader {
    display: flex;
    align-items: center;
    gap: 12px;
    background: var(--elt-surface);
    border-radius: 10px;
    padding: 6px 12px;
  }
  .head-shot {
    width: 40px;
    height: 40px;
    flex: none;
    border-radius: 50%;
    object-fit: cover;
    object-position: top;
    background: var(--elt-divider);
  }
  .head-shot.fallback {
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 13px;
    font-weight: 700;
    color: var(--elt-fg2);
  }
  .leader .who {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
    font-size: 14px;
  }
  .leader .who span,
  .leader .who b {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .leader .who b {
    font-weight: 500;
  }
  .leader .who span {
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .leader .num {
    display: flex;
    flex-direction: column;
    align-items: flex-end;
    font-variant-numeric: tabular-nums;
  }
  .leader .num b {
    font-size: 16px;
  }
  .leader .rank {
    font-size: 12px;
    font-weight: 700;
  }
  .leader .rank.top {
    color: var(--elt-accent);
  }
  .court.zones .z {
    fill: var(--elt-accent);
  }
  .court.zones .bg {
    fill: var(--elt-surface-solid);
  }
  .court .zone-lines {
    fill: none;
    stroke: var(--elt-bg);
    stroke-width: 8;
  }
  .court .tag {
    fill: var(--elt-bg);
    fill-opacity: 0.85;
  }
  .court .tag-v {
    fill: var(--elt-fg);
    font-size: 46px;
    font-weight: 700;
  }
  .court .tag-k {
    fill: var(--elt-fg2);
    font-size: 30px;
  }
  .zone-table {
    display: grid;
    grid-template-columns: 12px minmax(0, 1fr) auto 52px 60px;
    gap: 6px 10px;
    align-items: center;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .zone-table .h {
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .zone-table .r {
    text-align: right;
  }
  .zone-table .dim {
    color: var(--elt-fg2);
  }
  .zone-table .sw {
    width: 12px;
    height: 12px;
    border-radius: 3px;
    background: var(--elt-accent);
  }
  .h2h-row {
    display: grid;
    grid-template-columns: 100px minmax(0, 1fr) auto;
    gap: 10px;
    align-items: center;
    font-size: 14px;
    padding: 7px 0;
    border-top: 1px solid var(--elt-divider);
    font-variant-numeric: tabular-nums;
  }
  .h2h-row .d {
    font-size: 13px;
    color: var(--elt-fg2);
  }
  .h2h-row .w {
    font-weight: 700;
  }
  .h2h-row .dim {
    color: var(--elt-fg2);
  }
  .round-nav {
    display: flex;
    align-items: center;
    gap: 8px;
    min-width: 0;
  }
  /* Away from the team's round: a full-width way back to it. */
  .round-back {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 36px;
    border: 0;
    border-radius: 8px;
    background: var(--elt-surface);
    color: var(--elt-accent);
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }
  .round-back svg {
    width: 14px;
    height: 14px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .round-title {
    font-size: 15px;
    font-weight: 500;
    white-space: nowrap;
  }
  .nav {
    width: 36px;
    height: 36px;
    flex: none;
    border: 0;
    border-radius: 8px;
    background: var(--elt-surface);
    color: var(--elt-fg);
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
  }
  .nav:disabled {
    opacity: 0.35;
    cursor: default;
  }
  .nav svg {
    width: 16px;
    height: 16px;
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    stroke-linecap: round;
    stroke-linejoin: round;
  }
  .board {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px 10px;
  }
  .bgame {
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 7px 10px;
    border-radius: 8px;
  }
  .bgame.me {
    background: var(--elt-surface);
    box-shadow: inset 3px 0 0 var(--elt-accent);
  }
  .bgame .side {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .bgame .side .c {
    flex: 1;
  }
  .bgame .side.w {
    font-weight: 700;
  }
  .bgame .side.dim {
    color: var(--elt-fg2);
  }
  .mini-crest {
    width: 22px;
    height: 22px;
    object-fit: contain;
    flex: none;
    border-radius: 50%;
    background: var(--elt-crest-plate);
    padding: 2px;
    box-sizing: border-box;
  }
  .mini-crest.fallback {
    background: var(--elt-divider);
  }
  .round-day {
    font-size: 12px;
    color: var(--elt-fg2);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    margin: 4px 0 2px;
  }
  .bgame.timed {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    align-items: center;
    gap: 2px 8px;
  }
  .bgame.timed .side {
    grid-column: 1;
  }
  .bgame .t {
    grid-column: 2;
    grid-row: 1 / span 2;
    font-size: 13px;
    color: var(--elt-fg2);
    white-space: nowrap;
    font-variant-numeric: tabular-nums;
  }
  .bgame .t.live {
    color: var(--elt-accent);
    font-weight: 700;
  }
  @container (max-width: 340px) {
    .board {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .cutline {
    display: flex;
    align-items: center;
    gap: 8px;
    font-size: 11px;
    color: var(--elt-fg2);
    margin: 2px 0;
  }
  .cutline span {
    flex: 1;
    border-top: 1px dashed var(--elt-muted);
  }
  .series {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .series-status {
    font-size: 15px;
  }
  .series-games {
    display: grid;
    grid-template-columns: repeat(5, minmax(0, 1fr));
    gap: 6px;
  }
  .sg {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 2px;
    padding: 6px 0;
    border-radius: 6px;
    background: var(--elt-surface);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .series .sg {
    background: var(--elt-bg);
  }
  .sg.current {
    box-shadow: inset 0 0 0 2px var(--elt-accent);
  }
  .sg .n {
    color: var(--elt-fg2);
  }
  .sg .r {
    font-weight: 700;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    white-space: nowrap;
  }
  .sg.none {
    background: transparent !important;
    border: 1px dashed var(--elt-divider);
  }
  .sg.none .r {
    font-weight: 400;
    font-size: 11px;
    color: var(--elt-muted);
  }
  .bgrid {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 6px;
  }
  .bgrid.three {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .bbox {
    background: var(--elt-surface);
    border-radius: 8px;
    padding: 7px 9px;
    display: flex;
    flex-direction: column;
    gap: 3px;
    min-width: 0;
  }
  .bbox.me {
    box-shadow: inset 3px 0 0 var(--elt-accent);
  }
  .bbox .bl {
    font-size: 11px;
    color: var(--elt-fg2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .bside {
    display: flex;
    align-items: center;
    gap: 6px;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .bside.w {
    font-weight: 700;
  }
  .bside.dim {
    color: var(--elt-fg2);
  }
  .bside .seed {
    width: 14px;
    font-size: 11px;
    font-weight: 400;
    color: var(--elt-fg2);
    text-align: right;
  }
  .bside .c {
    flex: 1;
  }
  .bgrid.three .mini-crest {
    display: none;
  }
  ha-card.compact-card {
    padding: 10px 14px;
    cursor: pointer;
    justify-content: center;
    min-height: 56px;
    box-sizing: border-box;
  }
  ha-card.compact-card:focus-visible {
    outline: 2px solid var(--elt-accent);
  }
  .compact {
    display: flex;
    align-items: center;
    gap: 12px;
    min-width: 0;
  }
  .compact .crests {
    display: flex;
    gap: 4px;
    flex: none;
  }
  .c-crest {
    width: 32px;
    height: 32px;
    object-fit: contain;
    border-radius: 50%;
    background: var(--elt-crest-plate);
    padding: 3px;
    box-sizing: border-box;
  }
  .c-crest.fallback {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 10px;
    font-weight: 700;
    background: var(--elt-surface);
  }
  .compact .cm {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .compact .cmain {
    font-size: 15px;
    font-weight: 500;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    font-variant-numeric: tabular-nums;
  }
  .compact .score-line {
    font-size: 17px;
  }
  .compact .score-line b {
    font-weight: 700;
  }
  .compact .score-line b.trailing {
    color: var(--elt-fg2);
  }
  .compact .cs {
    font-size: 12px;
    color: var(--elt-fg2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .situation {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    gap: 8px 12px;
    align-items: center;
    font-size: 14px;
  }
  .tdots {
    display: inline-flex;
    gap: 4px;
  }
  .tdots.end {
    justify-content: flex-end;
  }
  .tdot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
    box-sizing: border-box;
    border: 1.5px solid var(--elt-muted);
  }
  .tdot.on {
    background: var(--elt-fg);
    border-color: var(--elt-fg);
  }
  .situation .fl {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    font-variant-numeric: tabular-nums;
  }
  .situation .fl.end {
    justify-content: flex-end;
  }
  .bonus {
    font-size: 11px;
    font-weight: 700;
    letter-spacing: 0.06em;
    padding: 2px 6px;
    border-radius: 4px;
    background: var(--elt-accent);
    color: var(--elt-accent-fg);
  }
  .run {
    font-size: 12px;
    font-weight: 700;
  }
  .officials {
    display: grid;
    grid-template-columns: auto 1fr;
    gap: 6px 14px;
    font-size: 13px;
    border-top: 1px solid var(--elt-divider);
    padding-top: 12px;
  }
  .officials .k {
    color: var(--elt-fg2);
  }
  .round-top .so-far {
    color: var(--elt-fg2);
  }
  .score {
    position: relative;
  }
  .score .pop {
    display: inline-block;
    color: var(--elt-accent);
    animation: elt-pop 1.1s ease-out;
  }
  .score .plus {
    position: absolute;
    top: -6px;
    font-size: 12px;
    font-weight: 700;
    padding: 2px 6px;
    border-radius: 6px;
    background: var(--elt-accent);
    color: var(--elt-accent-fg);
    animation: elt-rise 1.1s ease-out forwards;
  }
  .score .plus.left {
    left: -4px;
  }
  .score .plus.right {
    right: -4px;
  }
  ha-card.pulse {
    animation: elt-glow 1.1s ease-out;
  }
  .confetti {
    position: absolute;
    inset: 0;
    overflow: hidden;
    pointer-events: none;
    z-index: 2;
  }
  .confetti i {
    position: absolute;
    top: -12px;
    border-radius: 2px;
    background: var(--elt-accent);
    animation: elt-fall 2.2s ease-in forwards;
  }
  .confetti i.alt {
    border-radius: 50%;
    background: var(--elt-fg);
  }
  @keyframes elt-pop {
    0% {
      transform: scale(1);
    }
    25% {
      transform: scale(1.14);
    }
    100% {
      transform: scale(1);
    }
  }
  @keyframes elt-rise {
    0% {
      opacity: 0;
      transform: translateY(6px);
    }
    20% {
      opacity: 1;
    }
    100% {
      opacity: 0;
      transform: translateY(-14px);
    }
  }
  @keyframes elt-glow {
    0% {
      box-shadow: 0 0 0 0 transparent;
    }
    25% {
      box-shadow:
        0 0 0 2px var(--elt-accent),
        0 0 24px 4px color-mix(in srgb, var(--elt-accent) 55%, transparent);
    }
    100% {
      box-shadow: 0 0 0 0 transparent;
    }
  }
  @keyframes elt-fall {
    0% {
      opacity: 1;
      transform: translateY(0) rotate(0deg);
    }
    100% {
      opacity: 0;
      transform: translateY(420px) rotate(320deg);
    }
  }
  @media (prefers-reduced-motion: reduce) {
    ha-card.pulse,
    .score .pop,
    .score .plus,
    .confetti i {
      animation: none !important;
    }
    .confetti {
      display: none;
    }
  }
  .vs {
    display: flex;
    flex-direction: column;
    gap: 16px;
  }
  .vs-teams {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr);
    align-items: center;
    gap: 8px;
  }
  .vs-side {
    display: flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
    padding: 6px 10px;
    text-align: left;
  }
  /* The other club: no box, the ▾ says it can be changed. */
  button.vs-side {
    font: inherit;
    color: inherit;
    width: 100%;
    justify-content: flex-end;
    text-align: right;
    background: none;
    border: 0;
    border-radius: 10px;
    cursor: pointer;
  }
  button.vs-side:focus-visible {
    outline: 2px solid var(--elt-accent);
    outline-offset: 2px;
  }
  .vs .plate {
    width: 40px;
    height: 40px;
  }
  .vs .plate .crest {
    width: 32px;
    height: 32px;
  }
  .vs .crest-fallback {
    width: 40px;
    height: 40px;
    font-size: 12px;
    flex: none;
  }
  .vs-side > div {
    min-width: 0;
  }
  .vs-side > .plate,
  .vs-side > .crest-fallback {
    flex: none;
  }
  .vs-name {
    display: flex;
    gap: 4px;
    font-size: 15px;
    font-weight: 700;
    white-space: nowrap;
  }
  .vs-name .nm {
    min-width: 0;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .vs-name .caret {
    flex: none;
  }
  .vs-side.right .vs-name {
    justify-content: flex-end;
  }
  /* A phone: smaller crests and names, so "Panathinaikos" fits its box. */
  @container (max-width: 480px) {
    .vs-teams {
      gap: 4px;
    }
    .vs-side {
      gap: 8px;
      padding: 6px 8px;
    }
    .vs-name {
      font-size: 13px;
    }
    .vs .plate,
    .vs .crest-fallback {
      width: 32px;
      height: 32px;
    }
    .vs .plate .crest {
      width: 26px;
      height: 26px;
    }
  }
  .vs-sub {
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .vs-mid {
    font-size: 13px;
    font-weight: 700;
    color: var(--elt-fg2);
  }
  .vs-pick {
    position: relative;
    min-width: 0;
  }
  .vs-scrim {
    position: fixed;
    inset: 0;
    z-index: 3;
  }
  .vs-list {
    position: absolute;
    right: 0;
    top: calc(100% + 6px);
    z-index: 4;
    width: 260px;
    max-height: 340px;
    overflow-y: auto;
    background: var(--elt-surface-solid, var(--elt-surface));
    border: 1px solid var(--elt-divider);
    border-radius: 12px;
    padding: 6px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  }
  .vs-list button {
    display: flex;
    align-items: center;
    gap: 10px;
    width: 100%;
    padding: 7px 10px;
    border: 0;
    border-radius: 8px;
    background: none;
    color: inherit;
    font: inherit;
    font-size: 14px;
    text-align: left;
    cursor: pointer;
  }
  .vs-list button.on {
    background: var(--elt-divider);
    font-weight: 700;
  }
  .vs-list .pos {
    width: 20px;
    text-align: right;
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .vs-list .plate {
    width: 26px;
    height: 26px;
  }
  .vs-list .plate img {
    width: 20px;
    height: 20px;
    object-fit: contain;
  }
  .vs-list .nm {
    flex: 1;
  }
  .vs-list .when {
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .vs-group {
    font-size: 11px;
    color: var(--elt-fg2);
    text-transform: uppercase;
    letter-spacing: 0.04em;
    padding: 6px 10px 4px;
  }
  /* The Stats boxes (Team and Vs): a panel per group, value and rank on each row. */
  .sbox {
    background: var(--elt-surface);
    border-radius: 12px;
    padding: 10px 14px 8px;
    display: flex;
    flex-direction: column;
  }
  .sbox-h {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 64px 28px;
    column-gap: 14px;
    align-items: center;
    min-height: 30px;
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .sbox-h .t {
    font-size: 15px;
    font-weight: 700;
    color: var(--elt-fg);
  }
  .sbox-h .c.v {
    text-align: right;
  }
  .sbox-h .c.n {
    text-align: center;
  }
  /* The roster opens a player's page. */
  .rrow.tap {
    cursor: pointer;
  }
  .rrow.tap:focus-visible {
    outline: 2px solid var(--elt-accent);
    outline-offset: -2px;
  }
  .back {
    align-self: flex-start;
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    color: var(--elt-accent);
    background: none;
    border: 0;
    padding: 2px 0;
    cursor: pointer;
  }
  .phead {
    display: flex;
    align-items: center;
    gap: 12px;
  }
  .head-shot.big {
    width: 64px;
    height: 64px;
    font-size: 18px;
  }
  .pname-big {
    font-size: 18px;
    font-weight: 700;
  }
  /* League leaders: rank, club, name, value; your players marked. */
  .lrow {
    display: grid;
    grid-template-columns: 16px 36px minmax(0, 1fr) auto;
    column-gap: 10px;
    align-items: center;
    min-height: 36px;
    padding: 0 6px;
    margin: 0 -6px;
    border-radius: 8px;
    font-size: 14px;
  }
  .lrow .lr {
    font-size: 12px;
    color: var(--elt-fg2);
    text-align: right;
  }
  .lrow .lteam {
    font-size: 11px;
    font-weight: 700;
    color: var(--elt-fg2);
  }
  .lrow .lname {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .lrow .lv {
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .lrow.me {
    background: var(--elt-bg);
    box-shadow: inset 3px 0 0 var(--elt-accent);
  }
  .lrow.me .lname,
  .lrow.me .lteam {
    font-weight: 700;
    color: var(--elt-fg);
  }
  /* Two-way switch (box score clubs, roster or leaders). */
  .seg {
    display: flex;
    gap: 3px;
    padding: 3px;
    border-radius: 10px;
    background: var(--elt-bg);
    margin-bottom: 8px;
  }
  .seg button {
    flex: 1;
    min-width: 0;
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    color: var(--elt-fg2);
    background: none;
    border: 0;
    border-radius: 8px;
    padding: 6px 4px;
    cursor: pointer;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .seg button[aria-selected="true"] {
    background: var(--elt-surface);
    color: var(--elt-fg);
    box-shadow: 0 0 0 1px var(--elt-divider);
  }
  /* The Game tab's switch and its Stats view: the two teams side by side. */
  .seg.game-views {
    margin: 4px 0 2px;
  }
  .ms {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .ms-h {
    display: flex;
    align-items: center;
    min-height: 30px;
    font-size: 12px;
    color: var(--elt-fg2);
    border-bottom: 1px solid var(--elt-divider);
  }
  .ms-h .t {
    flex: 1;
    font-size: 15px;
    font-weight: 700;
    color: var(--elt-fg);
  }
  .ms-shot {
    display: grid;
    grid-template-columns: 46px 44px minmax(0, 1fr) 44px 46px;
    column-gap: 8px;
    align-items: center;
    padding: 6px 0;
    font-variant-numeric: tabular-nums;
  }
  .ms-shot + .ms-shot,
  .ms-row + .ms-row {
    border-top: 1px solid var(--elt-divider);
  }
  .ms-shot .v,
  .ms-vals span {
    font-size: 15px;
    color: var(--elt-fg2);
  }
  .ms-shot .v.r,
  .ms-vals .r {
    text-align: right;
  }
  .ms-shot .lead,
  .ms-vals .lead {
    color: var(--elt-fg);
    font-weight: 700;
  }
  .ms-shot .k,
  .ms-vals .k {
    text-align: center;
    font-size: 13px;
    color: var(--elt-fg2);
    font-weight: 400;
  }
  .ms-ring {
    width: 44px;
    height: 44px;
  }
  .ms-ring circle {
    fill: none;
    stroke-width: 4;
  }
  .ms-ring .track {
    stroke: var(--elt-divider);
  }
  .ms-ring .arc {
    stroke-linecap: round;
  }
  .ms-ring text {
    font-size: 11px;
    font-weight: 700;
    fill: var(--elt-fg2);
  }
  .ms-ring text.lead {
    fill: var(--elt-fg);
  }
  .ms-row {
    padding: 8px 0 9px;
  }
  .ms-vals {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) 44px;
    align-items: baseline;
    font-variant-numeric: tabular-nums;
  }
  .ms-bar {
    display: flex;
    gap: 3px;
    height: 6px;
    margin-top: 6px;
  }
  .ms-bar span {
    flex-basis: 0;
    min-width: 0;
  }
  .ms-bar .us {
    background: var(--elt-accent);
  }
  .ms-bar .them {
    background: var(--elt-other);
  }
  .ms-bar span:first-child {
    border-radius: 3px 0 0 3px;
  }
  .ms-bar span:last-child {
    border-radius: 0 3px 3px 0;
  }
  .ms-bar .dim {
    opacity: 0.45;
  }
  .ms-bar.empty span {
    background: var(--elt-divider);
  }
  /* The box score: points, rebounds, assists, PIR on a line; the rest under it. */
  .bs-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 30px 30px 30px 34px;
    column-gap: 6px;
    align-items: baseline;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .bs-row > span:not(.bs-name) {
    text-align: right;
  }
  .bs-row.h {
    font-size: 11px;
    color: var(--elt-fg2);
    padding-bottom: 4px;
  }
  .bs-row .b {
    font-weight: 700;
  }
  .bs-line {
    padding: 7px 0;
    border-top: 1px solid var(--elt-divider);
  }
  .bs-line.total .bs-row {
    font-weight: 700;
  }
  .bs-name {
    min-width: 0;
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    text-align: left;
  }
  .bs-name.link {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
  }
  .bs-name.link:focus-visible {
    outline: 2px solid var(--elt-accent);
  }
  .bs-name .no {
    font-size: 12px;
    color: var(--elt-fg2);
    margin-right: 6px;
  }
  .bs-name .s {
    font-size: 10px;
    color: var(--elt-fg2);
    margin-left: 4px;
  }
  .bs-sub {
    font-size: 11.5px;
    color: var(--elt-fg2);
    margin-top: 2px;
    font-variant-numeric: tabular-nums;
  }
  .sbox-h.row .r.dim {
    font-size: 12px;
    color: var(--elt-fg2);
  }
  /* A box with a title and a note on the right (the Form tab). */
  .sbox-h.row {
    display: flex;
    justify-content: space-between;
    margin-bottom: 6px;
  }
  .sbox-h.row .r {
    font-size: 13px;
    color: var(--elt-fg);
  }
  .sbox > .foot {
    margin-bottom: 4px;
  }
  .sbox-h.vs3 {
    grid-template-columns: 1fr auto 1fr;
  }
  .sbox-h.vs3 .r {
    text-align: right;
  }
  .sbox-r {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 64px 28px;
    column-gap: 14px;
    align-items: center;
    min-height: 34px;
    font-size: 14px;
  }
  .sbox-r .v {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  /* A rank in a ring: 1–3 in the team colour, the rest quiet. */
  .rk {
    width: 28px;
    height: 28px;
    box-sizing: border-box;
    border-radius: 50%;
    border: 1.5px solid var(--elt-divider);
    color: var(--elt-fg2);
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 12px;
    font-weight: 700;
    font-variant-numeric: tabular-nums;
  }
  .rk.top {
    border-color: var(--elt-accent);
    color: var(--elt-accent);
  }
  /* The other club in its own colour; without one, bold in the text colour. */
  .rk.top.r {
    border-color: var(--elt-vs-other, var(--elt-fg));
    color: var(--elt-vs-other, var(--elt-fg));
  }
  .vsrow {
    display: grid;
    grid-template-columns: 52px 26px minmax(0, 1fr) 26px 52px;
    column-gap: 8px;
    align-items: center;
    min-height: 34px;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .vsrow .rk {
    width: 26px;
    height: 26px;
  }
  .vsrow .vv {
    color: var(--elt-fg2);
  }
  .vsrow .vv.r {
    text-align: right;
  }
  .vsrow .vv.b {
    font-weight: 700;
    color: var(--elt-fg);
  }
  .vsrow .vk {
    text-align: center;
    font-size: 13px;
    color: var(--elt-fg2);
  }
  /* A phone: tighter columns so "Effective field goal %" fits between the ranks. */
  @container (max-width: 400px) {
    .sbox {
      padding: 8px 10px 6px;
    }
    .vsrow {
      grid-template-columns: 46px 24px minmax(0, 1fr) 24px 46px;
      column-gap: 6px;
    }
    .vsrow .rk {
      width: 24px;
      height: 24px;
      font-size: 11px;
    }
    .vsrow .vk {
      font-size: 12px;
    }
  }
  .roster {
    display: flex;
    flex-direction: column;
  }
  .rrow {
    display: grid;
    grid-template-columns: 36px minmax(0, 1fr) 38px 38px 38px 42px;
    gap: 8px;
    align-items: center;
    padding: 8px 4px;
    border-top: 1px solid var(--elt-divider);
  }
  .rrow.rhead {
    border-top: 0;
    padding-top: 0;
  }
  .rhead button {
    border: 0;
    background: none;
    color: var(--elt-fg2);
    font: inherit;
    font-size: 11px;
    letter-spacing: 0.04em;
    text-align: right;
    padding: 4px 0;
    cursor: pointer;
  }
  .rhead button.on {
    color: var(--elt-fg);
    font-weight: 700;
  }
  .roster .head-shot {
    width: 36px;
    height: 36px;
  }
  .rwho {
    min-width: 0;
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .rname {
    display: flex;
    gap: 6px;
    align-items: center;
    font-size: 14px;
    font-weight: 500;
    min-width: 0;
  }
  .rname > span:first-child {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rname .star {
    color: var(--elt-accent);
    font-size: 13px;
  }
  .rname .new {
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.05em;
    padding: 1px 5px;
    border-radius: 4px;
    border: 1px solid var(--elt-fg2);
    color: var(--elt-fg2);
  }
  .rsub {
    font-size: 11px;
    color: var(--elt-fg2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .rbadge {
    font-size: 11px;
    font-weight: 700;
    color: var(--elt-accent);
  }
  .rv {
    text-align: right;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .rv.b {
    font-weight: 700;
  }
  .rv.none {
    color: var(--elt-muted);
  }
  .rmore {
    border: 0;
    border-top: 1px solid var(--elt-divider);
    background: none;
    color: var(--elt-accent);
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    padding: 10px;
    cursor: pointer;
  }
  .officials.staff {
    border-top: 0;
    padding-top: 0;
  }
  .teams {
    display: flex;
    gap: 6px;
    margin-bottom: 12px;
  }
  .team-chip {
    flex: 1;
    min-width: 0;
    display: grid;
    grid-template-columns: auto minmax(0, 1fr);
    align-items: center;
    column-gap: 8px;
    padding: 8px 10px;
    border-radius: 10px;
    border: 1px solid var(--elt-divider);
    background: none;
    color: inherit;
    font: inherit;
    text-align: left;
    cursor: pointer;
  }
  .team-chip.on {
    border-color: transparent;
    background: var(--elt-surface);
    box-shadow: inset 0 -3px 0 var(--elt-accent);
  }
  .team-chip .plate {
    width: 26px;
    height: 26px;
  }
  .team-chip .plate img {
    width: 20px;
    height: 20px;
    object-fit: contain;
  }
  .team-chip .crest-fallback {
    width: 26px;
    height: 26px;
    font-size: 9px;
    flex: none;
  }
  /* Crest on the left, code over status; with three teams on a phone the
     status takes its own full-width line so the tip-off time is not cut. */
  .tc-text {
    display: contents;
  }
  .team-chip > :first-child {
    grid-row: 1 / 3;
  }
  .tc-code,
  .tc-status {
    grid-column: 2;
    min-width: 0;
  }
  @container (max-width: 480px) {
    .teams.n3 .team-chip {
      padding: 8px;
      row-gap: 4px;
    }
    .teams.n3 .team-chip > :first-child {
      grid-row: 1;
    }
    .teams.n3 .tc-status {
      grid-column: 1 / -1;
    }
  }
  .tc-code {
    font-size: 13px;
    font-weight: 500;
  }
  .team-chip.on .tc-code {
    font-weight: 700;
  }
  .tc-status {
    display: flex;
    gap: 5px;
    align-items: center;
    font-size: 11px;
    color: var(--elt-fg2);
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .tc-status.live {
    color: var(--elt-accent);
    font-weight: 700;
  }
  .tc-status .dot {
    width: 7px;
    height: 7px;
    border-radius: 50%;
    background: var(--elt-accent);
    flex: none;
  }
  .compact-card.multi {
    padding: 0;
  }
  .compact-row {
    cursor: pointer;
  }
  .compact-row + .compact-row {
    border-top: 1px solid var(--elt-divider);
  }
  .bbox.tbd {
    background: none;
    border: 1px dashed var(--elt-divider);
    min-height: 40px;
  }
  .bgrid.one {
    grid-template-columns: 1fr;
  }
  .empty-state {
    font-size: 14px;
    color: var(--elt-fg2);
    padding: 12px 0;
    text-align: center;
  }
  .warning {
    padding: 12px;
    font-size: 14px;
  }
`;var He={PAM:"VBC",ULK:"FBT",IST:"EFS",TEL:"MTA",MAD:"RMB"};function w(p){let n=typeof p=="string"?p:p==null?"":String(p);return He[n]??n}var ot="euroleague_tracker",fe="Data provided by the EuroLeague API";function jt(p,n){if(!n?.startsWith("sensor."))return!1;let e=p?.entities?.[n];if(e?.platform)return e.platform===ot&&e.translation_key==="game";let t=p?.states?.[n]?.attributes??{};return String(t.attribution??"").startsWith(fe)&&"game_code"in t}function ue(p){return p.context?.entity_id??p.stateObj?.entity_id}function Ve(p,n){if(p==="IN"||p==="POST"){if(n.team_score==null||n.opponent_score==null)return null;let e=n.team_homeaway!=="away",[t,s,r,a]=e?[w(n.team_abbr),n.team_score,w(n.opponent_abbr),n.opponent_score]:[w(n.opponent_abbr),n.opponent_score,w(n.team_abbr),n.team_score],i=p==="IN"?n.clock??"Live":`${n.team_winner?"Won":"Lost"} \xB7 ${n.clock??"Final"}`;return{main:`${t} ${s} \u2013 ${a} ${r}`,sub:i}}return null}function We(p,n,e,t,s,r){let a=p==="PRE"?{opponent_abbr:n.opponent_abbr,homeaway:n.team_homeaway,date:n.date}:n.next_game??{};if(!a.opponent_abbr||!a.date)return null;let i=qe(t,s,r).format(new Date(a.date));return{main:`${a.homeaway==="away"?"@":"vs"} ${w(a.opponent_abbr)} \xB7 ${i}`,sub:ft(a.date,e,s)}}var me=new Map;function qe(p,n,e){let t=`${p}|${n??""}|${e??""}`,s=me.get(t);return s||(s=new Intl.DateTimeFormat(p,{weekday:"short",hour:"numeric",minute:"2-digit",timeZone:n,hour12:e==="12"?!0:e==="24"?!1:void 0}),me.set(t,s)),s}var K=class extends R{setConfig(n){if(!n)throw new Error("Invalid configuration")}static getStubConfig(){return{}}shouldUpdate(n){if(n.size!==1||!n.has("hass"))return!0;let e=ue(this),t=n.get("hass");return!t||!e||t.states?.[e]!==this.hass?.states?.[e]||t.locale!==this.hass?.locale||t.config!==this.hass?.config}render(){let n=ue(this),e=n?this.hass?.states?.[n]:void 0;if(!e)return b;let t=this.line(e.state,e.attributes??{});if(!t)return b;let s=e.state==="IN"&&this.localName==="euroleague-tracker-score-feature";return c`<div class="row">
      ${s?c`<span class="dot" aria-hidden="true"></span>`:b}
      <span class="main">${t.main}</span>
      ${t.sub?c`<span class="sub">${t.sub}</span>`:b}
    </div>`}};K.properties={hass:{attribute:!1},context:{attribute:!1},stateObj:{attribute:!1}},K.styles=J`
    :host {
      display: block;
      height: var(--feature-height, 42px);
    }
    .row {
      height: 100%;
      box-sizing: border-box;
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 0 12px;
      border-radius: var(--feature-border-radius, 12px);
      background: var(
        --ha-color-fill-neutral-quiet-resting,
        rgba(127, 127, 127, 0.12)
      );
      font-size: 14px;
      font-variant-numeric: tabular-nums;
      white-space: nowrap;
      overflow: hidden;
    }
    .main {
      font-weight: 600;
      overflow: hidden;
      text-overflow: ellipsis;
    }
    .sub {
      margin-left: auto;
      color: var(--secondary-text-color);
      flex: none;
    }
    .dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--error-color, #db4437);
      flex: none;
    }
  `;var It=class extends K{line(n,e){return Ve(n,e)}},Dt=class extends K{line(n,e){let t=this.hass?.locale??{},s=t.time_zone==="local"?void 0:this.hass?.config?.time_zone;return We(n,e,new Date,t.language||this.hass?.language||"en",s,t.time_format)}},ge=[["euroleague-tracker-score-feature","EuroLeague score",It],["euroleague-tracker-next-feature","EuroLeague next game",Dt]];for(let[p,,n]of ge)customElements.get(p)||customElements.define(p,n);var gt=window;gt.customCardFeatures=gt.customCardFeatures||[];for(let[p,n]of ge)gt.customCardFeatures.some(e=>e.type===p)||gt.customCardFeatures.push({type:p,name:n,configurable:!1,supported:(e,t)=>t?jt(e,t.entity_id):String(e?.attributes?.attribution??"").startsWith(fe)&&"game_code"in(e?.attributes??{})});var be=30,Ge=/^(.*?)([0-9]{1,2}):([0-9]{2})$/,bt=class extends R{constructor(){super(...arguments);this.running=!1;this.prefix="";this.fallback="";this._key="";this._received=0}createRenderRoot(){return this}willUpdate(e){let t=`${this.readAt??""}|${this.clock??""}|${this.running}`;t!==this._key&&(this._key=t,this._received=Date.now()),super.willUpdate(e)}shown(){let e=this.clock??void 0;if(!e||!this.running)return[e,!1];let t=Ge.exec(e);if(!t)return[e,!1];let s=Math.max(0,Math.floor((Date.now()-this._received)/1e3)),r=Math.min(s,be),a=Math.max(0,Number(t[2])*60+Number(t[3])-r),i=String(Math.floor(a/60)).padStart(t[2].length,"0");return[`${t[1]}${i}:${String(a%60).padStart(2,"0")}`,a>0&&s<be]}render(){let[e]=this.shown();return e?`${this.prefix}${e}`:this.fallback}updated(){clearTimeout(this._timer),this.shown()[1]&&this.isConnected&&(this._timer=window.setTimeout(()=>this.requestUpdate(),1e3))}connectedCallback(){super.connectedCallback(),this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._timer)}};bt.properties={clock:{attribute:!1},running:{attribute:!1},readAt:{attribute:!1},prefix:{attribute:!1},fallback:{attribute:!1}};customElements.get("elt-live-clock")||customElements.define("elt-live-clock",bt);function lt(p){let n=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(p.trim());if(!n)return null;let e=n[1];e.length===3&&(e=e.split("").map(s=>s+s).join(""));let t=parseInt(e,16);return[t>>16&255,t>>8&255,t&255]}function Bt(p){let n=lt(p);if(!n)return .2;let[e,t,s]=n.map(r=>{let a=r/255;return a<=.03928?a/12.92:((a+.055)/1.055)**2.4});return .2126*e+.7152*t+.0722*s}function vt(p){let n=Bt(p),e=1.05/(n+.05),t=(n+.05)/.0625;return e>=t?"#FFFFFF":"#111111"}function Q(p,n){let e=lt(p)??[128,128,128];return`rgba(${e[0]}, ${e[1]}, ${e[2]}, ${n})`}function ve(p,n,e){let t=lt(p)??[128,128,128],s=lt(n)??[128,128,128];return`#${t.map((a,i)=>Math.round(a+(s[i]-a)*e)).map(a=>a.toString(16).padStart(2,"0")).join("")}`}function Ze(p,n){return(Math.max(p,n)+.05)/(Math.min(p,n)+.05)}function $t(p,n,e=3){if(!lt(p))return p;let t=n<.5,s=t?"#FFFFFF":"#000000",r=Bt(p),a=Math.max(e,(t?r<.05:r>.7)?4.5:3);for(let i=0;i<=20;i++){let l=i?ve(p,s,i*.05):p;if(Ze(Bt(l),n)>=a)return l.toUpperCase()}return s}var xt=.012,_t=1;function $e(p,n,e){let t={"--elt-crest-plate":"rgba(255, 255, 255, 0.92)","--elt-win-bg":"#2E7D32","--elt-win-fg":"#FFFFFF","--elt-zone-playoffs":"#3F63A8","--elt-zone-playin":"#93681C","--elt-zone-fg":"#FFFFFF"};switch(p){case"dark":{let s=$t(n,xt);return{...t,"--elt-bg":"#1C1C1C","--elt-fg":"#E8E8E8","--elt-fg2":"#A8A8A8","--elt-muted":"#6E6E6E","--elt-surface":"#262626","--elt-divider":"#333333","--elt-loss-bg":"#424242","--elt-loss-fg":"#E0E0E0","--elt-bar-other":"#5A5A5A","--elt-other":"#5B8DEF","--elt-surface-solid":"#262626","--elt-accent":s,"--elt-accent-fg":vt(s)}}case"light":{let s=$t(n,_t);return{...t,"--elt-crest-plate":"transparent","--elt-bg":"#FFFFFF","--elt-fg":"#1F1F1F","--elt-fg2":"#5C5C5C","--elt-muted":"#8A8A8A","--elt-surface":"#F2F2F2","--elt-divider":"#E3E3E3","--elt-loss-bg":"#DDDDDD","--elt-loss-fg":"#333333","--elt-bar-other":"#C7C7C7","--elt-other":"#2F6BD9","--elt-surface-solid":"#F2F2F2","--elt-accent":s,"--elt-accent-fg":vt(s)}}case"team":{let s=vt(n);return{...t,"--elt-bg":n,"--elt-fg":s,"--elt-fg2":Q(s,.8),"--elt-muted":Q(s,.55),"--elt-surface":Q(s,.12),"--elt-divider":Q(s,.22),"--elt-loss-bg":Q(s,.22),"--elt-loss-fg":s,"--elt-win-bg":s,"--elt-win-fg":n,"--elt-bar-other":Q(s,.3),"--elt-other":s==="#FFFFFF"?"rgba(0, 0, 0, 0.38)":"rgba(255, 255, 255, 0.55)","--elt-surface-solid":ve(n,s,.12),"--elt-accent":s,"--elt-accent-fg":n}}default:{let s=e===void 0?n:$t(n,e?xt:_t);return{...t,"--elt-bg":"var(--ha-card-background, var(--card-background-color, #fff))","--elt-fg":"var(--primary-text-color, #212121)","--elt-fg2":"var(--secondary-text-color, #727272)","--elt-muted":"var(--disabled-text-color, #9e9e9e)","--elt-surface":"color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent)","--elt-divider":"var(--divider-color, rgba(0,0,0,.12))","--elt-loss-bg":"color-mix(in srgb, var(--primary-text-color, #212121) 20%, transparent)","--elt-loss-fg":"var(--primary-text-color, #212121)","--elt-bar-other":"color-mix(in srgb, var(--primary-text-color, #212121) 30%, transparent)","--elt-other":"var(--info-color, #2F6BD9)","--elt-surface-solid":"color-mix(in srgb, var(--primary-text-color, #212121) 7%, var(--ha-card-background, var(--card-background-color, #fff)))","--elt-accent":s,"--elt-accent-fg":vt(s)}}}}var Ke=/^#[0-9a-f]{3,8}$/i;function X(p){return typeof p=="string"&&Ke.test(p)?p:void 0}var Qe=["media-cdn.incrowdsports.com","media-cdn.cortextech.io"];function N(p){if(typeof p=="string"){if(/^\/api\/euroleague_tracker\/(crest\/[A-Z0-9]{2,5}|player\/[A-Z0-9]{1,12})$/.test(p))return p;try{let n=new URL(p);return n.protocol==="https:"&&Qe.includes(n.hostname)?p:void 0}catch{return}}}function xe(p,n,e){if(!n||!X(n)||p==="team")return;let t=s=>$t(n,s,4.5);return p==="dark"?t(xt):p==="light"?t(_t):e===void 0?n:t(e?xt:_t)}var Xe=(()=>{try{return new URL(import.meta.url).searchParams.get("v")??"dev"}catch{return"dev"}})(),Wt={view:"tabs",theme:"auto",play_by_play_rows:4,show_shot_chart:!0,show_round_tab:!0,animations:!0};function _e(p){return Object.values(p?.states??{}).filter(n=>jt(p,n?.entity_id))}var ye=new Map;function q(p,n){let e=`${p}|${JSON.stringify(n)}`,t=ye.get(e);return t||(t=new Intl.DateTimeFormat(p,n),ye.set(e,t)),t}var ct=p=>String(p?.attributes?.league??p?.attributes?.competition??"").toUpperCase(),we=["PI","PO","FF"],Ye={entity:"Team",second_entity:"Second team (optional)",third_entity:"Third team (optional)",view:"What to show",theme:"Theme",team_color:"Team colour (e.g. #007A33)",play_by_play_rows:"Plays shown (0 hides Plays)",standings_rows:"Standings rows",standings_entity:"Standings sensor (optional, found automatically)",stats_entity:"Stats sensor (optional, found automatically)",show_shot_chart:"Show the shot chart after a game",show_round_tab:"Show the Round tab",animations:"Animate baskets and wins"},ke={points:"Points",rebounds:"Rebounds",assists:"Assists",steals:"Steals",turnovers:"Turnovers",blocks:"Blocks",pir:"PIR",fg2_pct:"2P%",fg3_pct:"3P%",ft_pct:"FT%",fta:"FT attempted",fouls:"Fouls committed",fouls_drawn:"Fouls drawn"},pt=[["Summary",[["points","Points"],["allowed","Points allowed"],["assists","Assists"],["ast_to","Assists per turnover"],["pir","PIR"]]],["Offence",[["fg2m","2-pointers made"],["fg2a","2-pointers attempted"],["fg2_pct","2-point %"],["fg3m","3-pointers made"],["fg3a","3-pointers attempted"],["fg3_pct","3-point %"],["ftm","Free throws made"],["fta","Free throws attempted"],["ft_pct","Free throw %"],["efg_pct","Effective field goal %"],["ts_pct","True shooting %"]]],["Rebounds",[["oreb","Offensive"],["dreb","Defensive"],["rebounds","Total"],["oreb_pct","Offensive rebound %"],["dreb_pct","Defensive rebound %"],["reb_pct","Rebound %"]]],["Defence",[["steals","Steals"],["blocks","Blocks"],["forced_turnovers","Turnovers forced"],["opp_fg2_pct","Opponents' 2-point %"],["opp_fg3_pct","Opponents' 3-point %"]]],["Other",[["turnovers","Turnovers"],["tov_ratio","Turnover ratio"],["ast_ratio","Assist ratio"],["fouls","Fouls committed"],["fouls_drawn","Fouls drawn"],["blocks_against","Blocks against"]]]],Ae=[["Summary",[["points","Points"],["pir","PIR"],["minutes","Minutes"],["assists","Assists"],["ast_to","Assists per turnover"]]],pt[1],pt[2],["Defence",[["steals","Steals"],["blocks","Blocks"]]],pt[4]],Se=[["points","Points"],["rebounds","Rebounds"],["assists","Assists"],["pir","PIR"]];function Je(p,n=!1){return`${p.name}${n&&p.team?` (${w(p.team)})`:""} \xB7 ${p.pir} PIR \xB7 ${p.points} pts, ${p.rebounds} reb, ${p.assists} ast`}function B(p,n){return p.endsWith("_pct")||p==="tov_ratio"||p==="ast_ratio"?`${Number.isInteger(n)?n:n.toFixed(1)}%`:p==="pir"&&Number.isInteger(n)?String(n):n.toFixed(1)}function Ut(p,n,e){let t=p?.clubs??{},s=t[n]?.[e];if(typeof s!="number")return null;let r=(p.lower_is_better??[]).includes(e);return 1+Object.values(t).filter(a=>typeof a[e]=="number"&&(r?a[e]<s:a[e]>s)).length}var Te=8,Ht=[["points","PTS"],["rebounds","REB"],["assists","AST"],["pir","PIR"]],ze={points:"points",rebounds:"rebounds",assists:"assists",pir:"PIR"},ts=10,Ee=[["rim","At the rim"],["paint","Paint"],["mid_range","Mid-range"],["corner_three","Corner three"],["above_break_three","Above-break three"]],Vt=p=>p.split(/\s+/).filter(Boolean).map(n=>n[0]).slice(0,2).join("").toUpperCase(),I=class extends R{constructor(){super(...arguments);this._tab="game";this._statsTab="team";this._standingsTab="bracket";this._pulse=null;this._confetti=!1;this._round=null;this._broken=new Set;this._vsCode=null;this._vsOpen=!1;this._siblings=new Map;this._rosterSort="pir";this._rosterAll=!1;this._team=null;this._boxSide="team";this._gameView="stats";this._player=null;this._playersView="roster";this._onFormScroll=e=>{let t=e.currentTarget;t.classList.toggle("more",t.scrollLeft>2)};this._moreInfo=()=>this._moreInfoFor(this._entity)}setConfig(e){if(!e||!e.entity)throw new Error("Choose the game sensor created by EuroLeague Tracker (entity).");this._config={...Wt,...e},this._config.view&&this._config.view!=="tabs"&&(this._tab=this._config.view)}getCardSize(){return this._tab==="standings"||this._tab==="stats"?12:this._tab==="round"?9:8}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}static formSchema(e,t={}){let s=h=>({select:{mode:"dropdown",options:h.map(([$,f])=>({value:$,label:f}))}}),r={entity:{domain:"sensor",integration:ot}},a=e?_e(e):[],l=new Map(a.map(h=>[h.entity_id,h])).get(t.entity??""),o=new Set(a.map(ct)),d=h=>{let $=h.attributes??{},f=$.team_name??$.friendly_name??h.entity_id;return o.size>1&&$.competition?`${f} \xB7 ${$.competition}`:f},u=h=>{if(!a.length)return r;let $=a;if(h!=="entity"){let v=h==="second_entity"?t.third_entity:t.second_entity;$=a.filter(k=>k.entity_id!==t.entity&&k.entity_id!==v&&(!l||ct(k)===ct(l)))}let f=$.map(v=>({value:v.entity_id,label:d(v)})).sort((v,k)=>v.label.localeCompare(k.label)),y=t[h];if(y&&!f.some(v=>v.value===y)){let v=e.states[y];f.push({value:y,label:v?`${d(v)} (another competition)`:y})}return{select:{mode:"dropdown",options:f}}},m=h=>{let $=e?.entities;if(!$)return r;let f=$[t.entity??""]?.device_id,y=Object.values($).filter(v=>v.platform===ot&&v.translation_key===h&&(!f||v.device_id===f)).map(v=>v.entity_id);return y.length?{entity:{domain:"sensor",include_entities:y}}:r};return{schema:[{name:"entity",required:!0,selector:u("entity")},{type:"grid",name:"",schema:[{name:"second_entity",selector:u("second_entity")},{name:"third_entity",selector:u("third_entity")}]},{type:"grid",name:"",schema:[{name:"view",selector:s([["tabs","Tabs: game, standings, stats, round"],["game","Game only"],["standings","Standings only"],["stats","Stats only"],["round","Round scoreboard only"]])},{name:"theme",selector:s([["auto","Follow Home Assistant theme"],["dark","Dark"],["light","Light"],["team","Team colours"]])}]},{name:"team_color",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"play_by_play_rows",selector:{number:{min:0,max:10,mode:"box"}}},{name:"standings_rows",selector:{number:{min:4,max:20,mode:"box"}}}]},{type:"grid",name:"",schema:[{name:"show_shot_chart",selector:{boolean:{}}},{name:"show_round_tab",selector:{boolean:{}}},{name:"animations",selector:{boolean:{}}}]},{name:"standings_entity",selector:m("standings")},{name:"stats_entity",selector:m("stats")}],computeLabel:h=>Ye[h.name]??h.name}}static getConfigElement(){return document.createElement("euroleague-tracker-card-editor")}static getStubConfig(e){return{entity:_e(e)[0]?.entity_id??"",view:"tabs",theme:"auto",show_shot_chart:!0,show_round_tab:!0,animations:!0}}willUpdate(e){let t=e.get("hass");if(!t||!this.hass||!this._config)return;let s=t.states?.[this._entity],r=this.hass.states[this._entity];if(!s||!r||s===r||!this._animate())return;let a=s.attributes??{},i=r.attributes??{};if(a.game_code!==i.game_code)return;let l=(i.team_score??0)-(a.team_score??0);r.state==="IN"&&l>0&&l<=3&&(this._pulse=l,clearTimeout(this._pulseTimer),this._pulseTimer=setTimeout(()=>this._pulse=null,1200)),s.state==="IN"&&r.state==="POST"&&i.team_winner===!0&&(this._confetti=!0,clearTimeout(this._confettiTimer),this._confettiTimer=setTimeout(()=>this._confetti=!1,2400))}_animate(){return this._config.animations===!1?!1:!(typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}updated(e){if(super.updated?.(e),this._scheduleTick(),e.has("_statsTab")||e.has("_tab")||e.has("_config")){let t=this.renderRoot?.querySelector?.(".fscroll");t&&(t.scrollLeft=t.scrollWidth)}}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._tick),clearTimeout(this._pulseTimer),clearTimeout(this._confettiTimer)}shouldUpdate(e){if(!e.has("hass")||e.size>1)return!0;let t=e.get("hass");return t?[...this._teams(),this._standingsId(),this._statsId()].some(s=>s&&t.states[s]!==this.hass.states[s]):!0}_state(e){return e?this.hass?.states?.[e]:void 0}_teams(){let e=[this._config.entity,this._config.second_entity,this._config.third_entity],t=[];for(let s of e)s&&!t.includes(s)&&(s===this._config.entity||this._state(s))&&t.push(s);return t}get _entity(){let e=this._teams();return this._team&&e.includes(this._team)?this._team:this._config.entity}_findSibling(e,t,s){let r=this._entity,a=`${r.replace(/_game$/,"")}${e}`;if(this._state(a))return a;let i=this.hass?.entities,l=`${r}|${t}`,o=this._siblings.get(l);if(o&&o.reg===i&&(o.id===void 0||this._state(o.id)))return o.id;let d,u=i?.[r]?.device_id;if(u&&(d=Object.values(i).find(m=>m.device_id===u&&m.platform===ot&&m.translation_key===t)?.entity_id),!d&&!i){let m=this._state(r)?.attributes?.team_abbr;d=Object.keys(this.hass?.states??{}).find(h=>{let $=this.hass.states[h].attributes??{};return h.startsWith("sensor.")&&s in $&&$.team_abbr===m&&$.competition!==void 0})}return this._siblings.set(l,{reg:i,id:d}),d}_standingsId(){return(this._entity===this._config.entity?this._config.standings_entity:void 0)||this._findSibling("_standings_position","standings","table")}_statsId(){return(this._entity===this._config.entity?this._config.stats_entity:void 0)||this._findSibling("_season_stats","stats","per_game")}_teamColor(e){return X(this._config.team_color)??X(e.team_color)??X(e.team_colors?.[0])??"#C62828"}_locale(){let e=this.hass?.locale?.language||this.hass?.language||"en",t=this.hass?.locale?.time_zone==="local"?void 0:this.hass?.config?.time_zone,s=this.hass?.locale?.time_format;return{lang:e,tz:t,hour12:s==="12"?!0:s==="24"?!1:void 0}}_kickoffIn(e){return e.date&&ft(e.date,new Date,this._locale().tz)||(e.kickoff_in??"")}_scheduleTick(){if(clearTimeout(this._tick),!this.isConnected||!this.hass)return;let e=Date.now();this._teams().some(s=>{let r=this._state(s),a=r?.state==="PRE"&&r.attributes?.date?Date.parse(r.attributes.date)-e:NaN;return a>0&&a<36e5})&&(this._tick=window.setTimeout(()=>this.requestUpdate(),6e4))}_clockEl(e,t="",s=""){return c`<elt-live-clock
      .clock=${e.clock??null}
      .running=${!!e.clock_running&&!e.timeout&&!e.period_break}
      .readAt=${e.clock_at??null}
      .prefix=${t}
      .fallback=${s}
    ></elt-live-clock>`}_breakLabel(e){let t=e.period_break?.after;if(t)return t===2?"Halftime":t>=4?"Before overtime":`End of Q${t}`}_timeoutLabel(e){let t=this._breakLabel(e);if(t)return t;let s=e.timeout;if(!s)return;if(s.tv)return"TV timeout";let r=s.challenge?"Challenge":"Timeout",a=s.side==="team"?e.team_abbr:s.side==="opponent"?e.opponent_abbr:void 0;return a?`${r} \xB7 ${w(a)}`:r}_timeoutPill(e){let t=this._timeoutLabel(e);return t?c`<span class="pill timeout" role="status">${t}</span>`:b}_fmtDay(e){let{lang:t,tz:s}=this._locale();return q(t,{weekday:"short",day:"numeric",month:"short",timeZone:s}).format(new Date(e))}_fmtTime(e){let{lang:t,tz:s,hour12:r}=this._locale();return q(t,{hour:"numeric",minute:"2-digit",timeZone:s,hour12:r}).format(new Date(e))}_crest(e,t,s="crest"){return!e||!N(e)||this._broken.has(e)?c`<div class="crest-fallback" role="img" aria-label=${w(t)}>
        ${w(t)}
      </div>`:c`<span class="plate ${s?"":"small"}"
      ><img
        class=${s}
        src=${e}
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
        @error=${()=>{this._broken=new Set([...this._broken,e])}}
    /></span>`}_compactSummary(e,t){let s=t.team_name??w(t.team_abbr)??"Game",r=t.opponent_name??w(t.opponent_abbr);if(e==="IN"||e==="POST"){let a=e==="IN"?this._timeoutLabel(t)??t.clock??"live":t.clock??"Final";return`${s} ${t.team_score??0}, ${r} ${t.opponent_score??0}, ${a}`}return e==="PRE"&&r?`${s} ${t.team_homeaway==="away"?"at":"vs"} ${r}, ${this._kickoffIn(t)}`:s}_form(e,t=!1,s="img"){return e?.length?c`<span
      class="form"
      role=${s}
      aria-label=${`Last ${e.length}, oldest first: ${e.join(" ")}`}
    >
      ${e.map(r=>c`<span class="chip ${r} ${t?"small":""}">${r}</span>`)}
    </span>`:b}render(){if(!this._config||!this.hass)return b;let e=this._state(this._entity);if(!e)return c`<ha-card
        ><div class="warning">Entity not found: ${this._entity}</div></ha-card
      >`;let t=e.attributes??{},s=this._config.theme??"auto",r=$e(s,this._teamColor(t),this.hass?.themes?.darkMode),a=Object.entries(r).map(([o,d])=>`${o}:${d}`).join(";"),i=this._config.view==="tabs"?this._tab:this._config.view??"game",l=this._teams();return this._config.view==="compact"&&l.length>1?c`<ha-card style=${a} class="compact-card multi"
        >${this._compactOrder(l).map(o=>{let d=this._state(o);if(!d)return b;let u=()=>this._moreInfoFor(o);return c`<div
            class="compact-row"
            tabindex="0"
            role="button"
            aria-label=${`${this._compactSummary(d.state,d.attributes??{})}. More details`}
            @click=${u}
            @keydown=${m=>(m.key==="Enter"||m.key===" ")&&u()}
          >
            ${this._renderCompact(d.state,d.attributes??{})}
          </div>`})}</ha-card
      >`:this._config.view==="compact"?c`<ha-card
        style=${a}
        class="compact-card"
        @click=${this._moreInfo}
        tabindex="0"
        role="button"
        aria-label=${`${this._compactSummary(e.state,t)}. More details`}
        @keydown=${o=>(o.key==="Enter"||o.key===" ")&&this._moreInfo()}
        >${this._renderCompact(e.state,t)}</ha-card
      >`:c`<ha-card style=${a} class=${this._pulse?"pulse":""}>
      ${this._confetti?this._renderConfetti():b}
      ${s==="team"&&N(t.team_logo)&&!this._broken.has(t.team_logo)?c`<img
              class="watermark"
              src=${t.team_logo}
              alt=""
              referrerpolicy="no-referrer"
              @error=${()=>this._broken=new Set([...this._broken,t.team_logo])}
            />`:b}
      <div class="content">
        ${l.length>1?this._renderTeamChips(l):b}
        ${this._config.view==="tabs"?this._renderTabs():b}
        ${i==="standings"?this._renderStandings(t):i==="stats"?this._renderStats(t):i==="round"?this._renderRound(t):this._renderGame(e.state,t)}
      </div>
    </ha-card>`}_renderTeamChips(e){let t=this._entity,s=r=>{let a=r?.attributes??{};if(r?.state==="IN"){let i=Number(a.quarter)||0;return[`${a.team_score??0}-${a.opponent_score??0}${i?` \xB7 ${i>=5?"OT":`Q${i}`}`:""}`,!0]}if(r?.state==="PRE"&&a.date){let{lang:i,tz:l}=this._locale();return[`${q(i,{weekday:"short",timeZone:l}).format(new Date(a.date))} ${this._fmtTime(a.date)}`,!1]}return r?.state==="POST"&&a.team_score!=null?[`${a.team_winner?"W":"L"} ${a.team_score}-${a.opponent_score}`,!1]:["No game",!1]};return c`<div
      class="teams n${e.length}"
      role="tablist"
      aria-label="Teams"
    >
      ${e.map(r=>{let a=this._state(r),i=a?.attributes??{},[l,o]=s(a),d=r===t;return c`<button
          role="tab"
          class="team-chip ${d?"on":""}"
          aria-selected=${d?"true":"false"}
          @click=${()=>{r!==this._entity&&(this._team=r,this._player=null,this._round=null,this._vsCode=null)}}
        >
          ${this._crest(i.team_logo,i.team_abbr??"?","")}
          <span class="tc-text">
            <span class="tc-code">${w(i.team_abbr)||"?"}</span>
            <span class="tc-status ${o?"live":""}"
              >${o?c`<span class="dot"></span>`:b}${l}</span
            >
          </span>
        </button>`})}
    </div>`}_compactOrder(e){let t=s=>{let r=this._state(s),a=r?.attributes?.date?Date.parse(r.attributes.date):1/0;return[r?.state==="IN"?0:r?.state==="PRE"?1:2,a]};return[...e].sort((s,r)=>{let[a,i]=t(s),[l,o]=t(r);return a-l||i-o})}_renderTabs(){let e=[["game","Game"],["standings","Standings"],["stats","Stats"]];return this._config.show_round_tab!==!1&&e.push(["round","Round"]),c`<div class="tabs" role="tablist" aria-label="Card sections">
      ${e.map(([t,s])=>c`<button
            role="tab"
            aria-selected=${this._tab===t?"true":"false"}
            @click=${()=>this._tab=t}
          >
            ${s}
          </button>`)}
    </div>`}_renderGame(e,t){if(e==="unavailable"||e==="unknown")return c`<div class="empty-state">
        EuroLeague data is unavailable right now. It comes back on its own.
      </div>`;if(e==="NOT_FOUND"||!t.team_abbr)return c`<div class="empty-state">
        ${t.api_message??"No game found for this team."}
      </div>`;let s=t.competition??"EuroLeague",r=t.round_name??(t.round?`Round ${t.round}`:""),a;if(e==="IN"){let i=this._breakLabel(t);a=c`<span class="pill live"
        ><span class="dot"></span>${i??this._clockEl(t,"LIVE \xB7 ","LIVE")}</span
      >`}else if(e==="POST"){let i=t.team_winner===!0;a=c`<span class="pill ${i?"win":"loss"}"
        >${t.clock??"Final"} · ${i?"W":"L"}</span
      >`}else a=c`<span class="pill countdown">${this._kickoffIn(t)}</span>`;return c`
      <div class="head">
        <span class="eyebrow"
          >${we.includes(t.phase_code)&&r?r:`${s}${r?` \xB7 ${r}`:""}`}</span
        >
        ${a}
      </div>
      ${this._renderMatchup(e,t)}
      ${e==="IN"&&!this._breakLabel(t)&&this._timeoutLabel(t)?c`<div class="pause-line">${this._timeoutPill(t)}</div>`:b}
      ${this._renderSeries(e,t)}
      ${e==="PRE"?t.phase_code==="FF"?this._renderRoad(t):this._renderPreCompare(t):this._renderQuarters(e,t)}
      ${e==="PRE"?this._renderH2H(t):this._renderGameViews(e,t)}
      ${e==="POST"?this._renderOfficials(t):b}
      ${this._renderFoot(e,t)}
    `}_renderGameViews(e,t){let s=!!(t.game_stats?.team&&t.game_stats?.opponent),r=!!(t.box_score?.team?.length||t.box_score?.opponent?.length||t.top_players?.team?.length),a=(this._config.play_by_play_rows??4)>0&&!!t.play_by_play?.length,i=[["stats","Team stats",s],["box","Box score",r],["plays","Plays",a],["flow","Flow",!0]].filter(([,,d])=>d),l=i.some(([d])=>d===this._gameView)?this._gameView:i[0][0],o=l==="stats"?this._renderMatchStats(e,t):l==="box"?this._renderPlayers(e,t):l==="plays"?this._renderPlays(t):c`${this._renderFlow(e,t)}
              ${e==="IN"?this._renderSituation(t):b}
              ${e==="POST"&&this._config.show_shot_chart!==!1?this._renderShots(t):b}`;return c`${i.length>1?c`<div class="seg game-views" role="tablist" aria-label="Game">
            ${i.map(([d,u])=>c`<button
                  role="tab"
                  aria-selected=${l===d?"true":"false"}
                  @click=${()=>this._gameView=d}
                >
                  ${u}
                </button>`)}
          </div>`:b}
      ${o}`}_renderMatchStats(e,t){let s=t.game_stats?.team,r=t.game_stats?.opponent;if(!s||!r)return b;let a=t.team_homeaway==="away",[i,l]=a?[r,s]:[s,r],[o,d]=a?["var(--elt-other)","var(--elt-accent)"]:["var(--elt-accent)","var(--elt-other)"],[u,m]=a?["them","us"]:["us","them"],h=x=>{let g=/^(\d+)\/(\d+)$/.exec(String(x??""));return g?[Number(g[1]),Number(g[2])]:void 0},$=([x,g])=>g?Math.floor(100*x/g+.5):void 0,f=(x,g,A)=>{let T=2*Math.PI*17;return L`<svg class="ms-ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="17" class="track"></circle>
        ${x?L`<circle cx="22" cy="22" r="17" class="arc" style=${`stroke:${A?g:"var(--elt-muted)"}`}
              stroke-dasharray=${`${(T*x/100).toFixed(1)} ${T.toFixed(1)}`} transform="rotate(-90 22 22)"></circle>`:b}
        <text x="22" y="26" text-anchor="middle" class=${A?"lead":""}>${x===void 0?"\u2013":`${x}%`}</text>
      </svg>`},v=[["Field goals","fg"],["2-pointers","fg2"],["3-pointers","fg3"],["Free throws","ft"]].map(([x,g])=>[x,h(i[g]),h(l[g])]).filter(([,x,g])=>x&&g).map(([x,g,A])=>{let T=$(g),_=$(A),C=T!==void 0&&T>=(_??-1),F=_!==void 0&&_>=(T??-1),P=(M,qt)=>`${M[0]}/${M[1]}${qt===void 0?"":`, ${qt}%`}`;return c`<div class="ms-shot" role="group" aria-label=${`${x}: ${P(g,T)}; ${P(A,_)}`}>
        <span class=${C?"v lead":"v"}>${g[0]}/${g[1]}</span>${f(T,o,C)}
        <span class="k">${x}</span>
        ${f(_,d,F)}<span class=${F?"v r lead":"v r"}>${A[0]}/${A[1]}</span>
      </div>`}),k=[["Rebounds",[["Total","rebounds",!1],["Defensive","def_rebounds",!1],["Offensive","off_rebounds",!1]]],["Ball",[["Assists","assists",!1],["Steals","steals",!1],["Blocks","blocks",!1],["Turnovers","turnovers",!0]]],["Game",[["Fouls","fouls",!0],["Timeouts used","timeouts",!0],["Bench points","bench_points",!1],["Biggest run","max_run",!1],["Biggest lead","max_lead",!1]]]],z=([x,g,A])=>{let T=i[g],_=l[g];if(typeof T!="number"||typeof _!="number")return b;let C=T+_,F=C?100*T/C:50,P=A?T<_:T>_,M=A?_<T:_>T;return c`<div class="ms-row" role="group" aria-label=${`${x}: ${T} \u2013 ${_}`}>
        <div class="ms-vals">
          <span class=${P?"lead":""}>${T}</span><span class="k">${x}</span
          ><span class=${M?"r lead":"r"}>${_}</span>
        </div>
        <div class=${C?"ms-bar":"ms-bar empty"}>
          <span class=${`${u}${P||T===_?"":" dim"}`} style=${`flex-grow:${F.toFixed(1)}`}></span
          ><span class=${`${m}${M||T===_?"":" dim"}`} style=${`flex-grow:${(100-F).toFixed(1)}`}></span>
        </div>
      </div>`},S=a?`${w(t.opponent_abbr)} \xB7 ${w(t.team_abbr)}`:`${w(t.team_abbr)} \xB7 ${w(t.opponent_abbr)}`;return c`<div class="ms">
      ${v.length?c`<div class="sbox">
            <div class="ms-h"><span class="t">Shooting</span><span class="dim">${S}</span></div>
            ${v}
          </div>`:b}
      ${k.map(([x,g])=>{let A=g.filter(([,T])=>typeof i[T]=="number"&&typeof l[T]=="number");return A.length?c`<div class="sbox">
              <div class="ms-h"><span class="t">${x}</span></div>
              ${A.map(z)}
            </div>`:b})}
      ${e==="IN"?c`<div class="foot">Updates with the live score.</div>`:b}
    </div>`}_side(e,t){return{code:e[`${t}_abbr`],name:e[`${t}_name`],logo:e[`${t}_logo`],record:e[`${t}_record`],position:e[`${t}_position`],homeaway:e[`${t}_homeaway`],score:e[`${t}_score`],seed:e[`${t}_seed`]}}_renderMatchup(e,t){let s=this._side(t,"team"),r=this._side(t,"opponent"),[a,i]=s.homeaway==="away"?[r,s]:[s,r],l=u=>{if(u.seed&&we.includes(t.phase_code)){let m=`${u.seed}${E(u.seed)} seed`;return t.neutral_site?m:[m,u.homeaway==="home"?"Home":"Away"].join(" \xB7 ")}return e==="PRE"?[u.position?`${u.position}${E(u.position)}`:null,u.record].filter(Boolean).join(" \xB7 "):[u.record,u.homeaway==="home"?"Home":"Away"].filter(Boolean).join(" \xB7 ")},o=u=>c`<div class="team">
        ${this._crest(u.logo,u.code)}
        <div class="team-name" title=${u.name}>${u.name}</div>
        <div class="team-sub">${l(u)}</div>
      </div>`,d;if(e==="PRE"&&t.date)d=c`<div class="when">
        <span class="day">${this._fmtDay(t.date)}</span>
        <span class="time">${this._fmtTime(t.date)}</span>
      </div>`;else{let u=a.score??0,m=i.score??0,h=a===s?"left":"right",$=f=>this._pulse&&f===h?"pop":"";d=c`<div
        class="score"
        aria-label=${`${a.name} ${u}, ${i.name} ${m}`}
      >
        <span class="${u<m?"trailing":""} ${$("left")}">${u}</span
        ><span class="sep">–</span
        ><span class="${m<u?"trailing":""} ${$("right")}">${m}</span>
        ${this._pulse?c`<span class="plus ${h}" aria-hidden="true">+${this._pulse}</span>`:b}
      </div>`}return c`<div class="matchup">
      ${o(a)}${d}${o(i)}
    </div>`}_renderQuarters(e,t){let s=t.quarter_scores;if(!s?.team?.length&&!s?.opponent?.length)return b;let r=Math.max(4,s.team?.length??0,s.opponent?.length??0),a=Array.from({length:r},(m,h)=>h<4?`Q${h+1}`:r>5?`OT${h-3}`:"OT"),i=e==="IN"?(t.quarter??0)-1:-1,l=this._side(t,"team"),o=this._side(t,"opponent"),d=l.homeaway==="away"?[[o,s.opponent],[l,s.team]]:[[l,s.team],[o,s.opponent]],u=`grid-template-columns: 1.3fr repeat(${r}, minmax(0, 1fr))`;return c`<div class="panel quarters" style=${u}>
      <span></span>
      ${a.map((m,h)=>c`<span class="label ${h===i?"current":""}">${m}</span>`)}
      ${d.map(([m,h])=>c`<span class="name">${w(m.code)}</span> ${a.map(($,f)=>h?.[f]===void 0||h?.[f]===null?c`<span class="empty">–</span>`:c`<span class=${f===i?"current":""}
                    >${h[f]}</span
                  >`)}`)}
    </div>`}_renderPreCompare(e){let t=this._state(this._standingsId())?.attributes?.table??[],s=S=>t.find(x=>x.code===S)??{},r=this._side(e,"team"),a=this._side(e,"opponent"),[i,l]=r.homeaway==="away"?[a,r]:[r,a],o=s(i.code),d=s(l.code),u=o.last5??(i===r?e.team_form:e.opponent_form),m=d.last5??(l===r?e.team_form:e.opponent_form);if(!u&&!t.length)return b;let h=(S,x)=>S==null||x==null||S===x?["",""]:S>x?["lead","trail"]:["trail","lead"],$=S=>{let x=/^(\d+)-(\d+)$/.exec(S??"");if(!x)return null;let g=Number(x[1])+Number(x[2]);return g?Number(x[1])/g:null},f=S=>(Array.isArray(S)?S:String(S??"").split("")).filter(x=>x==="W").length,y=h(u?f(u):null,m?f(m):null),v=h($(o.home_record),$(d.away_record)),k=h($(o.last10),$(d.last10)),z=h(o.point_diff??null,d.point_diff??null);return c`<div class="panel compare">
      <span class=${y[0]}>${this._form(u)}</span
      ><span class="mid">Last 5</span
      ><span class="r ${y[1]}">${this._form(m)}</span>
      ${t.length?c`<span class=${v[0]}>${o.home_record??"\u2013"}</span
              ><span class="mid">Home / Away</span
              ><span class="r ${v[1]}">${d.away_record??"\u2013"}</span>
              <span class=${k[0]}>${o.last10??"\u2013"}</span
              ><span class="mid">Last 10</span
              ><span class="r ${k[1]}">${d.last10??"\u2013"}</span>
              <span class=${z[0]}>${j(o.point_diff)}</span
              ><span class="mid">Point diff</span
              ><span class="r ${z[1]}">${j(d.point_diff)}</span>`:b}
    </div>`}_renderPlays(e){let t=this._config.play_by_play_rows??4,s=(e.play_by_play??[]).slice(0,t);if(!t||!s.length)return b;let r=e.run,a=r?.points?`${w(r.side==="team"?e.team_abbr:e.opponent_abbr)} on a ${r.points}-0 run`:"";return c`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0">Play-by-play</span>
        ${a?c`<span class="run">${a}</span>`:b}
      </div>
      <div class="plays">
        ${s.map(i=>c`<div class="play ${i.scoring?"scoring":""}">
              <span class="t">${i.clock??""}</span
              ><span class="text">${i.text}</span
              ><span class="sc">${i.scoring&&i.score?i.score:""}</span>
            </div>`)}
      </div>
    </div>`}_renderPlayers(e,t){let s=t.box_score;if(s?.team?.length||s?.opponent?.length)return this._renderBoxScore(e,t);let r=t.top_players?.team??[];if(!r.length)return b;let a=r.slice(0,e==="IN"?3:4);return c`<div>
      <div class="section-title">
        ${e==="IN"?"Leaders":"Top performers"} (PIR)
      </div>
      <div class="players">
        <span class="h">Player</span><span class="h">PTS</span
        ><span class="h">REB</span><span class="h">AST</span
        ><span class="h">PIR</span>
        ${a.map(i=>c`<span class="pname"
                ><b>${i.name}</b> <span class="num">#${i.number}</span></span
              >
              <span class="n">${i.points??"\u2013"}</span
              ><span class="n">${i.rebounds??"\u2013"}</span
              ><span class="n">${i.assists??"\u2013"}</span
              ><span class="n">${i.pir??"\u2013"}</span>`)}
      </div>
    </div>`}_renderBoxScore(e,t){let s=this._boxSide,r=t.box_score?.[s]??[],a=r.filter(f=>f.minutes).sort((f,y)=>Number(y.starter)-Number(f.starter)||y.pir-f.pir),i=r.filter(f=>!f.minutes),l=t.game_stats?.[s],o=this._state(this._statsId()),d=new Set((o?.attributes?.roster?.players??[]).map(f=>f.code)),u=f=>{this._player=f,this._tab="stats",this._statsTab="players",this._playersView="roster"},m=f=>`${f[0]}/${f[1]}`,h=f=>{let y=c`<span class="no">#${f.number}</span>${f.name}${f.starter?c`<span class="s" title="Started">S</span>`:b}`;return(this._config.view??"tabs")==="tabs"&&s==="team"&&f.code&&d.has(f.code)?c`<button class="bs-name link" @click=${()=>u(f.code)}>
            ${y}
          </button>`:c`<span class="bs-name">${y}</span>`},$=f=>t[`${f}_name`]??t[`${f}_abbr`]??f;return c`<div class="sbox" role="group" aria-label="Box score">
      <div class="sbox-h row">
        <span class="t">Box score</span><span class="r dim">S = started</span>
      </div>
      <div class="seg" role="tablist" aria-label="Team">
        ${["team","opponent"].map(f=>c`<button
              role="tab"
              aria-selected=${s===f?"true":"false"}
              @click=${()=>this._boxSide=f}
            >
              ${$(f)}
            </button>`)}
      </div>
      <div class="bs-row h">
        <span class="bs-name">Player</span><span>PTS</span><span>REB</span><span>AST</span
        ><span>PIR</span>
      </div>
      ${a.map(f=>c`<div class="bs-line">
            <div class="bs-row">
              ${h(f)}<span class="b">${f.points}</span><span
                >${f.rebounds}</span
              ><span>${f.assists}</span><span class="b">${f.pir}</span>
            </div>
            <div class="bs-sub">
              ${f.minutes} · 2P ${m(f.fg2)} · 3P ${m(f.fg3)} · FT
              ${m(f.ft)} · ${f.steals} stl · ${f.turnovers} to ·
              ${f.blocks} blk · ${f.fouls} pf
            </div>
          </div>`)}
      ${l?c`<div class="bs-line total">
              <div class="bs-row">
                <span class="bs-name">Team</span><span>${l.points??"\u2013"}</span
                ><span>${l.rebounds??"\u2013"}</span
                ><span>${l.assists??"\u2013"}</span><span>${l.pir??"\u2013"}</span>
              </div>
              <div class="bs-sub">
                2P ${l.fg2} · 3P ${l.fg3} · FT ${l.ft} · ${l.steals??0}
                stl · ${l.turnovers??0} to · ${l.fouls??0} pf
              </div>
            </div>`:b}
      ${i.length?c`<div class="foot">
              Did not play: ${i.map(f=>f.name).join(", ")}
            </div>`:b}
      ${e==="IN"?c`<div class="foot">Updates with the live score.</div>`:b}
    </div>`}_renderFoot(e,t){let s=[];return t.neutral_site&&s.push("Neutral venue"),t.venue&&s.push(it(t.venue)),e!=="PRE"&&t.attendance&&s.push(`${Number(t.attendance).toLocaleString(this._locale().lang)} fans`),e==="PRE"&&t.capacity&&s.push(`${Number(t.capacity).toLocaleString(this._locale().lang)} seats`),e==="IN"&&(t.team_fouls??null)!==null&&s.push(`Fouls ${t.team_fouls}\u2013${t.opponent_fouls}`),e==="POST"&&t.next_game?.date&&s.push(`Next: ${t.next_game.homeaway==="home"?"vs":"@"} ${w(t.next_game.opponent_abbr)}, ${this._fmtDay(t.next_game.date)}`),s.length?c`<div class="foot">${s.join(" \xB7 ")}</div>`:b}_moreInfoFor(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}_renderCompact(e,t){if(e==="NOT_FOUND"||!t.team_abbr)return c`<div class="compact">
        <div class="cm">
          <span class="cs">${t.api_message??"No game found."}</span>
        </div>
      </div>`;let s=this._side(t,"team"),r=this._side(t,"opponent"),[a,i]=s.homeaway==="away"?[r,s]:[s,r],l=h=>N(h.logo)&&!this._broken.has(h.logo)?c`<img
            class="c-crest"
            src=${h.logo}
            alt=""
            referrerpolicy="no-referrer"
            @error=${()=>this._broken=new Set([...this._broken,h.logo])}
          />`:c`<span class="c-crest fallback">${w(h.code)}</span>`,o,d,u,m=t.round_name??(t.round?`Round ${t.round}`:"");if(e==="PRE")o=c`<span class="cmain">${w(a.code)} vs ${w(i.code)}</span>`,d=[t.date?`${this._fmtDay(t.date)} \xB7 ${this._fmtTime(t.date)}`:"",m].filter(Boolean).join(" \xB7 "),u=c`<span class="pill countdown">${this._kickoffIn(t)}</span>`;else{let h=a.score??0,$=i.score??0;if(o=c`<span class="cmain score-line"
        >${w(a.code)} <b class=${h<$?"trailing":""}>${h}</b> –
        <b class=${$<h?"trailing":""}>${$}</b> ${w(i.code)}</span
      >`,e==="IN")d=t.last_play??m,u=c`<span class="pill live"
          ><span class="dot"></span>${this._timeoutLabel(t)??this._clockEl(t,"","LIVE")}</span
        >`;else{let f=t.team_winner===!0;d=t.series?.status??(t.next_game?.date?`Next: ${t.next_game.homeaway==="home"?"vs":"@"} ${w(t.next_game.opponent_abbr)}, ${this._fmtDay(t.next_game.date)}`:m),t.series?.status&&(d=`${m} \xB7 ${d}`),u=c`<span class="pill ${f?"win":"loss"}"
          >Final · ${f?"W":"L"}</span
        >`}}return c`<div class="compact">
      <div class="crests">${l(a)}${l(i)}</div>
      <div class="cm">${o}<span class="cs">${d}</span></div>
      ${u}
    </div>`}_renderSituation(e){let t=e.timeouts_left??null,s=e.quarter_fouls??null;if(!t&&!s)return b;let r=this._side(e,"team"),[a,i]=r.homeaway==="away"?["opponent","team"]:["team","opponent"],l=Number(e.quarter)||0,o=l>=5?1:l>=3?3:2,d=(h,$)=>{let f=t?.[h]??0;return c`<span
        class="tdots ${$}"
        role="img"
        aria-label=${`${f} of ${o} timeouts left`}
        >${Array.from({length:o},(y,v)=>c`<span class="tdot ${v<f?"on":""}"></span>`)}</span
      >`},u=h=>e.bonus===h||e.bonus==="both"?c`<span class="bonus">BONUS</span>`:b,m=l>=5?"OT":l?`Q${l}`:"";return c`<div class="panel situation">
      ${t?c`${d(a,"start")}<span class="mid">Timeouts left</span
              >${d(i,"end")}`:b}
      ${s?c`<span class="fl"><b>${s[a]??0}</b>${u(a)}</span
              ><span class="mid">Team fouls${m?` \xB7 ${m}`:""}</span
              ><span class="fl end">${u(i)}<b>${s[i]??0}</b></span>`:b}
    </div>`}_renderOfficials(e){let t=e.coaches,s=e.referees??[];if(!t&&!s.length)return b;let a=this._side(e,"team").homeaway==="away"?["opponent","team"]:["team","opponent"],i=t?a.map(l=>t[l]).filter(Boolean):[];return c`<div class="officials">
      ${i.length?c`<span class="k">Coaches</span><span>${i.join(" \xB7 ")}</span>`:b}
      ${s.length?c`<span class="k">Referees</span><span>${s.join(", ")}</span>`:b}
    </div>`}_renderConfetti(){return c`<div class="confetti" aria-hidden="true">
      ${[[6,0,7,0],[14,.15,5,1],[23,.05,8,0],[31,.3,6,1],[40,.1,7,0],[48,.25,5,1],[57,0,8,0],[65,.2,6,1],[73,.35,7,0],[81,.1,5,1],[89,.28,8,0],[95,.05,6,1],[10,.45,6,0],[36,.5,5,1],[61,.42,7,0],[86,.55,6,1]].map(([t,s,r,a])=>c`<i
            class=${a?"alt":""}
            style=${`left:${t}%;animation-delay:${s}s;width:${r}px;height:${r*(a?1:1.6)}px`}
          ></i>`)}
    </div>`}_renderSeries(e,t){let s=t.series;if(!s?.games?.length)return b;let r=s.best_of??5,a=Array.from({length:r},(i,l)=>s.games[l]);return c`<div class="panel series">
      <div class="head">
        <b class="series-status">${s.status}</b>
        <span class="eyebrow">Best of ${r}</span>
      </div>
      <div class="series-games">
        ${a.map((i,l)=>{if(!i)return c`<div class="sg none">
              <span class="n">G${l+1}</span
              ><span class="r">${s.decided?"not needed":"if needed"}</span>
            </div>`;if(!i.played){let o=i.game_number===s.game_number&&e!=="POST";return c`<div class="sg ${o?"current":""}">
              <span class="n">G${l+1}</span
              ><span class="r">${i.date?this._fmtDay(i.date):""}</span>
            </div>`}return c`<div
            class="sg ${i.game_number===s.game_number?"current":""}"
          >
            <span class="n">G${l+1}</span
            ><span class="r"
              ><span class="chip small ${i.won?"W":"L"}"
                >${i.won?"W":"L"}</span
              >${i.team_score}-${i.opponent_score}</span
            >
          </div>`})}
      </div>
    </div>`}_renderRoad(e){let t=this._state(this._standingsId())?.attributes??{},s=t.bracket??null,r=t.table??[];if(!s)return b;let a=this._side(e,"team"),i=this._side(e,"opponent"),[l,o]=a.homeaway==="away"?[i,a]:[a,i],d=(y,v)=>{if(!v?.played)return"\u2013";let k=v.home===y,z=k?v.away:v.home,[S,x]=k?[v.home_score,v.away_score]:[v.away_score,v.home_score];return`${S>x?"W":"L"} ${S}-${x} ${w(z)}`},u=y=>s.final_four?.semifinals?.find(v=>v.home===y||v.away===y),m=y=>{let v=(s.playoffs??[]).find(S=>S.top?.code===y||S.bottom?.code===y);if(!v)return"\u2013";let[k,z]=v.top.code===y?[v.top,v.bottom]:[v.bottom,v.top];return`${k.wins}-${z?.wins??0} ${w(z?.code)}`},h=y=>{let v=r.find(k=>k.code===y);return v?`${v.wins}-${v.losses}`:"\u2013"},f=[.../Championship/.test(e.round_name??"")?[["Semifinal",d(l.code,u(l.code)),d(o.code,u(o.code))]]:[],["Playoffs",m(l.code),m(o.code)],["Regular season",h(l.code),h(o.code)]];return c`<div class="panel compare">
      ${f.map(([y,v,k])=>c`<span>${v}</span><span class="mid">${y}</span><span class="r">${k}</span>`)}
    </div>`}_renderBracket(e){let t=e.bracket;if(t.knockout?.length)return this._renderKnockout(e);let s=e.team_abbr,r=t.seeds??{},a=(o,d,u,m)=>c`<div class="bside ${u?"w":"dim"}">
        <span class="seed">${m??r[o]??""}</span
        >${this._mini(o,e)}<span class="c">${w(o)}</span
        ><span class="s">${d??""}</span>
      </div>`,i=(o,d)=>c`<div class="bbox ${o.home===s||o.away===s?"me":""}">
        <div class="bl">${d}</div>
        ${a(o.home,o.played?o.home_score:null,o.winner===o.home)}
        ${a(o.away,o.played?o.away_score:null,o.winner===o.away)}
      </div>`,l=t.final_four??{};return c`
      ${t.play_in?.length?c`<div>
              <div class="section-title">Play-in</div>
              <div class="bgrid three">
                ${t.play_in.map(o=>i(o,o.label??"Play-in"))}
              </div>
            </div>`:b}
      ${t.playoffs?.length?c`<div>
              <div class="section-title">
                Playoffs · best of ${t.playoffs[0].best_of??5}
              </div>
              <div class="bgrid">
                ${t.playoffs.map(o=>{let d=o.top?.code===s||o.bottom?.code===s,u=o.winner?`${w(o.winner)} win ${Math.max(o.top.wins,o.bottom?.wins??0)}-${Math.min(o.top.wins,o.bottom?.wins??0)}`:o.top.wins===(o.bottom?.wins??0)?`Tied ${o.top.wins}-${o.top.wins}`:`${w(o.top.wins>(o.bottom?.wins??0)?o.top.code:o.bottom.code)} lead ${Math.max(o.top.wins,o.bottom?.wins??0)}-${Math.min(o.top.wins,o.bottom?.wins??0)}`;return c`<div class="bbox ${d?"me":""}">
                    <div class="bl">Playoff ${o.group} · ${u}</div>
                    ${a(o.top.code,o.top.wins,o.winner===o.top.code,o.top.seed)}
                    ${o.bottom?a(o.bottom.code,o.bottom.wins,o.winner===o.bottom.code,o.bottom.seed):b}
                  </div>`})}
              </div>
            </div>`:b}
      ${l.semifinals?.length||l.final?c`<div>
              <div class="head" style="margin-bottom:6px">
                <span class="section-title" style="margin:0">Final Four</span>
                <span class="foot">${l.venue?it(l.venue):""}</span>
              </div>
              <div class="bgrid">
                ${(l.semifinals??[]).map(o=>i(o,`Semifinal${o.date?` \xB7 ${this._fmtShort(o.date)}`:""}`))}
              </div>
              ${l.final?c`<div style="margin-top:6px">${i(l.final,`Championship game${l.final.date?` \xB7 ${this._fmtShort(l.final.date)}`:""}`)}</div>`:b}
              ${l.third_place?c`<div style="margin-top:6px">${i(l.third_place,"Third place")}</div>`:b}
            </div>`:b}
    `}_renderKnockout(e){let t=e.team_abbr,s=e.bracket.knockout,r=(i,l)=>c`<div class="bside ${l?"w":"dim"}">
        <span class="seed">${i.seed??""}</span>${this._mini(i.code,e)}<span
          class="c"
          >${w(i.code)}</span
        ><span class="s">${i.wins}</span>
      </div>`,a=i=>{let l=i.top.wins,o=i.bottom?.wins??0;return i.winner?`${w(i.winner)} win ${Math.max(l,o)}-${Math.min(l,o)}`:l===o?l?`Tied ${l}-${o}`:`Best of ${i.best_of}`:`${w(l>o?i.top.code:i.bottom.code)} lead ${Math.max(l,o)}-${Math.min(l,o)}`};return c`${s.map(i=>{let l=Math.max(0,(i.size??0)-i.series.length),o=[...i.series.map((d,u)=>{let m=d.top?.code===t||d.bottom?.code===t;return c`<div class="bbox ${m?"me":""}">
            <div class="bl">${i.size>1?`${u+1} \xB7 `:""}${a(d)}</div>
            ${r(d.top,d.winner===d.top.code)}
            ${d.bottom?r(d.bottom,d.winner===d.bottom.code):b}
          </div>`}),...Array.from({length:l},()=>c`<div class="bbox tbd">
              <div class="bl">To be decided</div>
            </div>`)];return c`<div>
        <div class="section-title">${i.name} · best of ${i.best_of}</div>
        <div class="bgrid ${i.size===1?"one":""}">${o}</div>
      </div>`})}`}_roundDays(e){let{lang:t,tz:s}=this._locale(),r=q(t,{weekday:"long",day:"numeric",month:"short",timeZone:s}),a=[];for(let i of e){let l=i.date?r.format(new Date(i.date)):"",o=a.at(-1);o&&o[0]===l?o[1].push(i):a.push([l,[i]])}return a}_fmtRange(e){if(!e.length)return"";let t=[...e].sort(),{lang:s,tz:r}=this._locale(),a=q(s,{day:"numeric",month:"short",timeZone:r}),i=new Date(t.at(0)),l=new Date(t.at(-1));return a.format(i)===a.format(l)?a.format(i):typeof a.formatRange=="function"?a.formatRange(i,l):`${a.format(i)} \u2013 ${a.format(l)}`}_fmtShort(e){let{lang:t,tz:s}=this._locale();return q(t,{day:"numeric",month:"short",timeZone:s}).format(new Date(e))}_mini(e,t){let s=(t.table??[]).find(r=>r.code===e)?.crest??t.scoreboard?.crests?.[e];return N(s)&&!this._broken.has(s)?c`<img
          class="mini-crest"
          src=${s}
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          @error=${()=>this._broken=new Set([...this._broken,s])}
        />`:c`<span class="mini-crest fallback" aria-hidden="true"></span>`}_renderStandings(e){let s=this._state(this._standingsId())?.attributes??{},r=s.table??[],a=s.bracket?.playoffs?.length||s.bracket?.play_in?.length||s.bracket?.knockout?.length?s.bracket:null;if(!r.length&&!a)return c`<div class="empty-state">
        Standings aren't available yet.
      </div>`;let i=a&&this._standingsTab==="bracket",l=a?.champion;return c`
      <div class="head">
        <span class="eyebrow"
          >${s.competition??"EuroLeague"}
          ${a?`${Nt(s.season)} \xB7 postseason`:s.group?`Group ${s.group}`:"standings"}</span
        >
        ${l?c`<span class="pill live">Champion ${l}</span>`:c`<span class="pill"
                >${s.round?`After round ${s.round}`:""}</span
              >`}
      </div>
      ${a?c`<div class="subtabs" role="tablist">
              ${["bracket","table"].map(o=>c`<button
                    role="tab"
                    aria-selected=${this._standingsTab===o?"true":"false"}
                    @click=${()=>this._standingsTab=o}
                  >
                    ${o==="bracket"?"Bracket":"Table"}
                  </button>`)}
            </div>`:b}
      ${i?this._renderBracket({...s,team_abbr:e.team_abbr??s.team_abbr}):this._renderTable(e,s,r)}
    `}_renderTable(e,t,s){let r=e.team_abbr??t.team_abbr,a=t.group??null,i=a?s.filter(h=>h.group===a):s,l=t.lines?.playoffs??6,o=t.lines?t.lines.play_in??null:10,d=i,u=this._config.standings_rows;if(u&&u<i.length){let h=Math.max(0,i.findIndex(f=>f.code===r)),$=Math.min(Math.max(0,h-Math.floor(u/2)),i.length-u);d=i.slice($,$+u)}let m=(h,$)=>!d[$+1]||h.position!==l&&h.position!==o?b:c`<div class="cutline" role="presentation">
        <span></span
        >${h.position===l?"Playoff line":"Play-in line"}<span
        ></span>
      </div>`;return c`
      <div class="standings" role="table">
        <div class="srow header" role="row">
          <span role="columnheader">#</span><span role="columnheader">Team</span
          ><span class="num" role="columnheader">W-L</span
          ><span class="num" role="columnheader" aria-label="Point difference">+/−</span
          ><span class="num" role="columnheader">Last 5</span>
        </div>
        ${d.map((h,$)=>c`<div class="srow ${h.code===r?"me":""}" role="row">
                <span class="pos ${h.zone??""}" role="cell">${h.position}</span>
                <span class="tn" role="cell"
                  >${h.crest&&!this._broken.has(h.crest)?this._crest(h.crest,h.code,""):b}<span
                    >${h.name}</span
                  ></span
                >
                <span class="num" role="cell">${h.wins}-${h.losses}</span>
                <span class="num" role="cell">${j(h.point_diff)}</span>
                ${h.last5?.length?this._form(h.last5,!0,"cell"):c`<span role="cell"></span>`}
              </div>
              ${m(h,$)}`)}
      </div>
      <div class="legend">
        <span
          ><i style="background:var(--elt-zone-playoffs)"></i>Playoffs
          (1–${l})</span
        >
        ${o?c`<span
                ><i style="background:var(--elt-zone-playin)"></i>Play-in
                (${l+1}–${o})</span
              >`:b}
      </div>
    `}_renderH2H(e){let t=e.head_to_head;if(!t?.meetings?.length)return b;let s=t.wins===t.losses?`Level ${t.wins}-${t.losses}`:`${w(t.wins>t.losses?e.team_abbr:t.opponent_abbr)} leads ${Math.max(t.wins,t.losses)}-${Math.min(t.wins,t.losses)}`;return c`<div>
      <div class="head" style="margin-bottom:4px">
        <span class="section-title" style="margin:0"
          >Head to head · last ${t.meetings.length}</span
        >
        <span style="font-size:13px">${s}</span>
      </div>
      <div class="h2h">
        ${t.meetings.map(r=>{let[a,i,l,o]=r.homeaway==="home"?[e.team_abbr,r.team_score,t.opponent_abbr,r.opponent_score]:[t.opponent_abbr,r.opponent_score,e.team_abbr,r.team_score];return c`<div class="h2h-row">
            <span class="d">${r.date?this._fmtDate(r.date):""}</span>
            <span
              ><span class=${i>o?"w":"dim"}>${w(a)} ${i}</span> –
              <span class=${o>i?"w":"dim"}>${o} ${w(l)}</span></span
            >
            <span class="chip ${r.won?"W":"L"}">${r.won?"W":"L"}</span>
          </div>`})}
      </div>
      <div class="foot" style="margin-top:6px">
        Average margin ${j(t.average_margin)}
      </div>
    </div>`}_fmtDate(e){let{lang:t,tz:s}=this._locale();return q(t,{day:"numeric",month:"short",year:"numeric",timeZone:s}).format(new Date(e))}_renderFlow(e,t){let s=t.score_flow,r=s?.team??[],a=s?.opponent??[];if(r.length<2)return b;let i=r.map((g,A)=>g-(a[A]??0)),l=Math.max(40,i.length-1),o=400,d=140,u=Math.max(5,...i),m=Math.max(5,...i.map(g=>-g)),h=8+(d-16)*u/(u+m),$=(d-16)/(u+m),f=g=>(g/l*o).toFixed(1),y=g=>(h-g*$).toFixed(1),v=i.map((g,A)=>`${f(A)},${y(g)}`).join(" "),k=`M 0,${h.toFixed(1)} L ${i.map((g,A)=>`${f(A)},${y(g)}`).join(" L ")} L ${f(i.length-1)},${h.toFixed(1)} Z`,z=[10,20,30,...l>40?[40]:[]],S=`flow-${t.game_code??"x"}`,x=`Score flow: largest ${w(t.team_abbr)} lead ${s.largest_lead??0}, largest ${w(t.opponent_abbr)} lead ${s.largest_deficit??0}`;return c`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0">Score flow</span>
        <span class="legend">
          <span
            ><i style="background:var(--elt-accent)"></i>${w(t.team_abbr)}
            ahead</span
          >
          <span
            ><i style="background:var(--elt-other)"></i>${w(t.opponent_abbr)}
            ahead</span
          >
        </span>
      </div>
      <svg
        class="chart"
        viewBox="0 0 ${o} ${d+14}"
        role="img"
        aria-label=${x}
      >
        <defs>
          <clipPath id="${S}-up">
            <rect x="0" y="0" width=${o} height=${h}></rect>
          </clipPath>
          <clipPath id="${S}-dn">
            <rect x="0" y=${h} width=${o} height=${d}></rect>
          </clipPath>
        </defs>
        ${z.map(g=>L`<line class="grid" x1=${f(g)} y1="4" x2=${f(g)} y2=${d-4}></line>`)}
        <path d=${k} class="area-up" clip-path="url(#${S}-up)"></path>
        <path d=${k} class="area-down" clip-path="url(#${S}-dn)"></path>
        <line class="zero" x1="0" y1=${h} x2=${o} y2=${h}></line>
        <polyline class="flow" points=${v}></polyline>
        ${[1,2,3,4].map(g=>L`<text class="axis" x=${f(g*10-5)} y=${d+12} text-anchor="middle">Q${g}</text>`)}
      </svg>
      <div class="facts">
        <div class="tile small">
          <div class="k">Biggest lead</div>
          <div class="v">
            ${s.largest_lead?`+${s.largest_lead} \xB7 ${s.largest_lead_minute}'`:"\u2013"}
          </div>
        </div>
        <div class="tile small">
          <div class="k">${w(t.opponent_abbr)} biggest</div>
          <div class="v">
            ${s.largest_deficit?`+${s.largest_deficit} \xB7 ${s.largest_deficit_minute}'`:"\u2013"}
          </div>
        </div>
        <div class="tile small">
          <div class="k">${e==="IN"?"Now":"Final margin"}</div>
          <div class="v">
            ${j(e==="IN"&&t.team_score!=null&&t.opponent_score!=null?Number(t.team_score)-Number(t.opponent_score):i[i.length-1])}
          </div>
        </div>
      </div>
    </div>`}_renderStats(e){let s=this._state(this._statsId())?.attributes??{},r=s.per_game??{},a=this._state(this._standingsId())?.attributes??{},i=(a.table??[]).find(d=>d.code===(e.team_abbr??s.team_abbr)),l=this._statsTab==="shots"&&s.shot_zones?s.shot_zones.total_games>s.shot_zones.games?`${s.shot_zones.games} of ${s.shot_zones.total_games} games \xB7 ${s.shot_zones.attempts} shots`:`${s.shot_zones.games} games \xB7 ${s.shot_zones.attempts} shots`:this._statsTab==="players"&&s.roster?.players?.length?`${s.roster.players.length} players`:this._statsTab==="form"&&i?`${i.wins}-${i.losses} \xB7 ${i.position}${E(i.position)}`:(this._statsTab==="team"||this._statsTab==="vs")&&a.round?`After round ${a.round}`:r.games_played?`Per game \xB7 ${r.games_played} GP`:"",o=[["team","Team"],["form","Form"],["players","Players"],["shots","Shots"],["vs","Vs"]];return c`
      <div class="head">
        <span class="eyebrow"
          >${e.team_name??""} · ${Nt(s.season)}</span
        >
        <span class="pill">${l}</span>
      </div>
      <div class="subtabs" role="tablist">
        ${o.map(([d,u])=>c`<button
              role="tab"
              aria-selected=${this._statsTab===d?"true":"false"}
              @click=${()=>this._statsTab=d}
            >
              ${u}
            </button>`)}
      </div>
      ${this._statsTab==="form"?this._statsForm(s,a.table??[]):this._statsTab==="vs"?this._statsVs(s,e,a.table??[]):this._statsTab==="players"?this._statsPlayers(s):this._statsTab==="shots"?this._statsShots(s):this._statsTeam(s)}
    `}_statsVs(e,t,s){let r=e.league_table??{},a=r.clubs??{},i=t.team_abbr??e.team_abbr;if(!i||!a[i]||Object.keys(a).length<2)return c`<div class="empty-state">
        The league table isn't available yet.
      </div>`;let l=new Set(r.lower_is_better??[]),o=g=>s.find(A=>A.code===g),d=Object.keys(a).filter(g=>g!==i).sort((g,A)=>(o(g)?.position??99)-(o(A)?.position??99)||g.localeCompare(A)),u=this._state(this._entity)?.state==="POST"?t.next_game??{}:t,m=u.opponent_abbr&&u.opponent_abbr!==i&&a[u.opponent_abbr]?u.opponent_abbr:null,h=this._vsCode&&this._vsCode!==i&&a[this._vsCode]?this._vsCode:m??d[0],$=g=>o(g)?.name??g,f=g=>{let A=o(g);return A?`${A.position}${E(A.position)} \xB7 ${A.wins}-${A.losses}`:""},y=(g,A)=>g?c`<span class="rk ${g<=3?`top ${A}`:""}">${g}</span>`:c`<span></span>`,v=(g,A)=>{let T=a[i][g],_=a[h][g];if(typeof T!="number"||typeof _!="number")return null;let C=l.has(g)?T<_:T>_,F=l.has(g)?_<T:_>T,P=Ut(r,i,g),M=Ut(r,h,g);return c`<div
        class="vsrow"
        role="group"
        aria-label=${`${A}: ${w(i)} ${B(g,T)}${P?`, ${P}${E(P)}`:""}; ${w(h)} ${B(g,_)}${M?`, ${M}${E(M)}`:""}`}
      >
        <span class="vv ${C?"b":""}">${B(g,T)}</span
        >${y(P,"l")}<span class="vk">${A}</span>${y(M,"r")}<span
          class="vv r ${F?"b":""}"
          >${B(g,_)}</span
        >
      </div>`},k=pt.map(([g,A])=>{let T=A.map(([_,C])=>v(_,C)).filter(Boolean);return T.length?c`<div class="sbox" role="group" aria-label=${g}>
            <div class="sbox-h vs3">
              <span>${w(i)}</span><span class="t">${g}</span
              ><span class="r">${w(h)}</span>
            </div>
            ${T}
          </div>`:b}),z=g=>{this._vsCode=g,this._vsOpen=!1},S=(g,A,T="")=>c`<button
        role="option"
        aria-selected=${g===h?"true":"false"}
        class=${g===h?"on":""}
        @click=${()=>z(g)}
      >
        <span class="pos">${A}</span
        >${this._crest(o(g)?.crest,g,"")}<span class="nm"
          >${$(g)}</span
        >${T?c`<span class="when">${T}</span>`:b}
      </button>`,x=xe(this._config.theme??"auto",r.colors?.[h],this.hass?.themes?.darkMode);return c`<div
      class="vs"
      style=${X(x)?`--elt-vs-other:${x}`:""}
    >
      <div class="vs-teams">
        <div class="vs-side">
          ${this._crest(o(i)?.crest,i)}
          <div>
            <div class="vs-name">${$(i)}</div>
            <div class="vs-sub">${f(i)}</div>
          </div>
        </div>
        <span class="vs-mid">VS</span>
        <div class="vs-pick">
          <button
            class="vs-side right"
            aria-haspopup="listbox"
            aria-expanded=${this._vsOpen?"true":"false"}
            aria-label=${`Compare with ${$(h)}. Change club`}
            @click=${()=>this._vsOpen=!this._vsOpen}
          >
            <div>
              <div class="vs-name">
                <span class="nm">${$(h)}</span
                ><span class="caret" aria-hidden="true">▾</span>
              </div>
              <div class="vs-sub">${f(h)}</div>
            </div>
            ${this._crest(o(h)?.crest,h)}
          </button>
          ${this._vsOpen?c`<div
                    class="vs-scrim"
                    @click=${()=>this._vsOpen=!1}
                  ></div>
                  <div
                    class="vs-list"
                    role="listbox"
                    aria-label="Clubs"
                    @keydown=${g=>g.key==="Escape"&&(this._vsOpen=!1)}
                  >
                    ${m?c`<div class="vs-group">Next opponent</div>
                            ${S(m,"",u.date?this._fmtDay(u.date):"")}`:b}
                    <div class="vs-group">By table position</div>
                    ${d.map(g=>S(g,String(o(g)?.position??"")))}
                  </div>`:b}
        </div>
      </div>
      ${this._renderH2H({team_abbr:i,head_to_head:e.head_to_head?.[h]})}
      ${k}
      <div class="foot">
        The better side of each row is bold; for points allowed, opponents'
        shooting, turnovers, turnover ratio, fouls committed and blocks
        against, lower is better.
      </div>
    </div>`}_statsTeam(e){let t=e.per_game??{},s=e.league_table??{},r=e.team_abbr,a=r?s.clubs?.[r]:void 0;if(a)return pt.map(([l,o])=>{let d=o.filter(([u])=>typeof a[u]=="number").map(([u,m])=>{let h=Ut(s,r,u),$=Object.values(s.clubs).filter(f=>typeof f[u]=="number").length;return c`<div
              class="sbox-r"
              role="group"
              aria-label=${`${m} ${B(u,a[u])}${h?`, ${h}${E(h)} of ${$}`:""}`}
            >
              <span class="k">${m}</span
              ><span class="v">${B(u,a[u])}</span
              >${h?c`<span class="rk ${h<=3?"top":""}">${h}</span>`:c`<span></span>`}
            </div>`});return d.length?c`<div class="sbox" role="group" aria-label=${l}>
              <div class="sbox-h">
                <span class="t">${l}</span><span class="c v">Value</span
                ><span class="c n">#</span>
              </div>
              ${d}
            </div>`:b});if(!Object.keys(t).length)return c`<div class="empty-state">
        Season stats aren't available yet.
      </div>`;let i=(l,o,d=1)=>c`<div class="tile">
        <div class="k">${l}</div>
        <div class="v">${typeof o=="number"?o.toFixed(d):"\u2013"}</div>
      </div>`;return c`<div class="tiles">
      ${i("Points",t.points)} ${i("Rebounds",t.rebounds)}
      ${i("Assists",t.assists)} ${i("2P%",t.fg2_pct)}
      ${i("3P%",t.fg3_pct)} ${i("PIR",t.pir,0)}
    </div>`}_statsPlayer(e,t){let s=e.stats??{},r=e.season??{},a=[e.number!=null?`#${e.number}`:null,e.position,e.country,e.height?`${e.height} cm`:null].filter(Boolean).join(" \xB7 "),i=s.games?[`${s.games} games`,s.starts!=null?`${s.starts} starts`:null,s.minutes!=null?`${s.minutes} min`:null].filter(Boolean).join(" \xB7 "):"",l=Ae.map(([d,u])=>{let m=u.filter(([h])=>Array.isArray(r[h])).map(([h,$])=>{let[f,y]=r[h];return c`<div
            class="sbox-r"
            role="group"
            aria-label=${`${$} ${B(h,f)}, ${y}${E(y)}${t?` of ${t}`:""}`}
          >
            <span class="k">${$}</span><span class="v">${B(h,f)}</span
            ><span class="rk ${y<=3?"top":""}">${y}</span>
          </div>`});return m.length?c`<div class="sbox" role="group" aria-label=${d}>
            <div class="sbox-h">
              <span class="t">${d}</span><span class="c v">Value</span
              ><span class="c n">#</span>
            </div>
            ${m}
          </div>`:b}),o=Ae.some(([,d])=>d.some(([u])=>Array.isArray(r[u])));return c`<button class="back" @click=${()=>this._player=null}>
        ‹ Roster
      </button>
      <div class="phead">
        ${N(e.headshot)&&!this._broken.has(e.headshot)?c`<img
                class="head-shot big"
                src=${e.headshot}
                alt=""
                referrerpolicy="no-referrer"
                @error=${()=>this._broken=new Set([...this._broken,e.headshot])}
              />`:c`<span class="head-shot big fallback" aria-hidden="true"
                >${Vt(e.name)}</span
              >`}
        <div>
          <div class="pname-big">${e.name}</div>
          ${a?c`<div class="rsub">${a}</div>`:b}
          ${i?c`<div class="rsub">${i}</div>`:b}
        </div>
      </div>
      ${l}
      <div class="foot">
        ${o?`Every figure from EuroLeague's player tables, ranked among the ${t??"league's"} players they list. Ranks 1\u20133 in the team colour.`:"His season figures aren't available yet."}
      </div>`}_statsLeaders(e,t){return c`${Se.map(([s,r])=>{let a=(e[s]??[]).slice(0,5);return a.length?c`<div class="sbox" role="group" aria-label=${r}>
            <div class="sbox-h row">
              <span class="t">${r}</span><span class="r dim">per game</span>
            </div>
            ${a.map(i=>c`<div class="lrow ${i.team===t?"me":""}">
                  <span class="lr">${i.rank}</span
                  ><span class="lteam">${w(i.team)}</span
                  ><span class="lname">${i.name}</span
                  ><span class="lv">${Number(i.value).toFixed(1)}</span>
                </div>`)}
          </div>`:b})}
    <div class="foot">EuroLeague's league leaders table.</div>`}_statsRoster(e,t){let s=e.players,r=this._rosterSort,a=[...s].sort((m,h)=>(h.stats?.[r]??-1/0)-(m.stats?.[r]??-1/0)),i=this._rosterAll?a:a.slice(0,Te),l=m=>t.filter(h=>h.name===m).sort((h,$)=>h.rank-$.rank).slice(0,2).map(h=>`${ke[h.category]??it(h.category)} ${h.rank}${E(h.rank)}`).join(" \xB7 "),o=(m,h=!1)=>c`<span class="rv ${h?"b":""} ${m==null?"none":""}"
        >${m==null?"\u2013":m.toFixed(1)}</span
      >`,d=m=>{let h=m.stats??{},$=[m.number!=null?`#${m.number}`:null,m.position?String(m.position)[0]:null,m.country,m.height?`${m.height} cm`:null].filter(Boolean).join(" \xB7 "),f=[h.games?`${h.games} GP \xB7 ${h.minutes??"\u2013"} min`:"\u2013",m.joined?`joined ${this._fmtShort(m.joined)}`:null].filter(Boolean).join(" \xB7 "),y=l(m.name),v=()=>this._player=m.code;return c`<div
        class="rrow tap"
        role="button"
        tabindex="0"
        aria-label=${`${m.name}, ${Ht.filter(([k])=>typeof h[k]=="number").map(([k])=>`${Number(h[k]).toFixed(1)} ${ze[k]}`).join(", ")}. Open his page`}
        @click=${v}
        @keydown=${k=>(k.key==="Enter"||k.key===" ")&&(k.preventDefault(),v())}
      >
        ${N(m.headshot)&&!this._broken.has(m.headshot)?c`<img
                class="head-shot"
                src=${m.headshot}
                alt=""
                loading="lazy"
                referrerpolicy="no-referrer"
                @error=${()=>this._broken=new Set([...this._broken,m.headshot])}
              />`:c`<span class="head-shot fallback" aria-hidden="true"
                >${Vt(m.name)}</span
              >`}
        <div class="rwho">
          <div class="rname">
            <span>${m.name}</span>${m.followed?c`<span class="star" role="img" aria-label="Followed"
                    >★</span
                  >`:b}${m.joined?c`<span class="new">NEW</span>`:b}
          </div>
          <div class="rsub">${$}</div>
          <div class="rsub">${f}</div>
          ${y?c`<div class="rbadge">${y}</div>`:b}
        </div>
        ${Ht.map(([k])=>o(h[k],k===r))}
      </div>`},u=[e.head_coach?["Head coach",e.head_coach]:null,e.assistants?.length?["Assistants",e.assistants.join(", ")]:null].filter(Boolean);return c`<div class="roster">
        <div class="rrow rhead">
          <span></span><span></span>
          ${Ht.map(([m,h])=>c`<button
                class=${m===r?"on":""}
                aria-pressed=${m===r?"true":"false"}
                aria-label=${`Sort by ${ze[m]}`}
                @click=${()=>this._rosterSort=m}
              >
                ${h}${m===r?" \u25BE":""}
              </button>`)}
        </div>
        ${i.map(d)}
        ${s.length>Te?c`<button
                class="rmore"
                @click=${()=>this._rosterAll=!this._rosterAll}
              >
                ${this._rosterAll?"Show fewer":`Show all ${s.length} players`}
              </button>`:b}
      </div>
      ${u.length?c`<div>
              <div class="section-title">Coaching staff</div>
              <div class="officials staff">
                ${u.map(([m,h])=>c`<span class="k">${m}</span><span>${h}</span>`)}
              </div>
            </div>`:b}`}_statsPlayers(e){let t=e.team_leader_ranks??[];if(e.roster?.players?.length){let a=this._player?e.roster.players.find(d=>d.code===this._player):void 0;if(a)return this._statsPlayer(a,e.roster.pool);let i=e.league_leaders??{},l=Se.some(([d])=>i[d]?.length),o=l?this._playersView:"roster";return c`${l?c`<div class="seg" role="tablist" aria-label="Players">
              ${[["roster","Roster"],["leaders","League leaders"]].map(([d,u])=>c`<button
                    role="tab"
                    aria-selected=${o===d?"true":"false"}
                    @click=${()=>this._playersView=d}
                  >
                    ${u}
                  </button>`)}
            </div>`:b}
      ${o==="leaders"?this._statsLeaders(i,e.team_abbr):this._statsRoster(e.roster,t)}`}let s=e.league_leaders??{},r=[];return t.length&&r.push(c`<div>
          <div class="section-title">Your players in the league leaders</div>
          <div class="leaders">
            ${t.slice(0,6).map(a=>{let i=s[a.category]?.[0],l=a.rank===1||!i?"League leader":`Leader: ${i.name} (${w(i.team)}) ${i.value}`;return c`<div class="leader">
                ${N(a.image)&&!this._broken.has(a.image)?c`<img
                        class="head-shot"
                        src=${a.image}
                        alt=""
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        @error=${()=>this._broken=new Set([...this._broken,a.image])}
                      />`:c`<span class="head-shot fallback" aria-hidden="true"
                        >${Vt(a.name)}</span
                      >`}
                <span class="who"
                  ><b>${a.name}</b
                  ><span
                    >${ke[a.category]??it(a.category)} ·
                    ${l}</span
                  ></span
                >
                <span class="num"
                  ><b>${a.value}</b
                  ><span class="rank ${a.rank<=3?"top":""}"
                    >${a.rank}${E(a.rank)}</span
                  ></span
                >
              </div>`})}
          </div>
        </div>`),r.length?r:c`<div class="empty-state">
          None of your players are in the league leaders yet.
        </div>`}_statsForm(e,t=[]){let s=e.form??[];if(!s.length)return c`<div class="empty-state">No games played yet.</div>`;let r=[],a=u=>`${u.filter(m=>m.margin>0).length}-${u.filter(m=>m.margin<0).length}`,i=s.at(-1),l=0;for(let u of[...s].reverse()){if(u.margin>0!=i.margin>0)break;l+=1}let o=(u,m)=>c`<div class="fs">
        <div class="k">${u}</div>
        <div class="v">${m}</div>
      </div>`;if(r.push(c`<div class="sbox" role="group" aria-label="Form">
        <div class="sbox-h row"><span class="t">Form</span></div>
        <div class="fstrip">
          ${o("Streak",`${i.margin>0?"W":"L"}${l}`)}
          ${o("Last 5",a(s.slice(-5)))}
          ${o("Last 10",a(s.slice(-10)))}
          ${o("Home",a(s.filter(u=>u.homeaway==="home")))}
          ${o("Away",a(s.filter(u=>u.homeaway!=="home")))}
        </div>
      </div>`),s.length){let u=Math.min(s.length,ts),m=400/u,h=m*s.length,$=s.length-u,f=Math.max(5,...s.map(x=>x.margin)),y=Math.max(5,...s.map(x=>-x.margin)),v=110/(f+y),k=16+f*v,z=k+y*v+16,S=s.reduce((x,g)=>x+g.margin,0)/s.length;r.push(c`<div class="sbox" role="group" aria-label="Point margin">
          <div class="sbox-h row">
            <span class="t">Point margin</span>
            <span class="r"
              >Avg <b>${j(Math.round(S*10)/10)}</b></span
            >
          </div>
          <div
            class="fscroll ${$?"more":""}"
            @scroll=${this._onFormScroll}
          >
            <svg
              class="chart"
              viewBox="0 0 ${h.toFixed(1)} ${z+14}"
              style=${`width:${(s.length/u*100).toFixed(2)}%`}
              role="img"
              aria-label=${`Point margin in ${s.length} games: ${s.filter(x=>x.margin>0).length} wins, ${s.filter(x=>x.margin<0).length} losses`}
            >
              <line class="zero" x1="0" y1=${k} x2=${h} y2=${k}></line>
              ${s.map((x,g)=>{let A=x.homeaway!=="home",T=Math.max(A?5:1.5,Math.abs(x.margin)*v),_=g*m+m*.15+(A?1:0),C=m*.7-(A?2:0),F=x.margin>0?k-T:k,P=_+C/2;return L`<rect class="${x.margin>0?"win":"loss"} ${A?"away":""}" x=${_.toFixed(1)} y=${F.toFixed(1)} width=${C.toFixed(1)} height=${T.toFixed(1)} rx="2"><title>${`R${x.round} ${x.homeaway==="home"?"vs":"@"} ${w(x.opponent_abbr)} ${x.team_score}-${x.opponent_score}`}</title></rect>
              <text class="val" x=${P.toFixed(1)} y=${(x.margin>0?F-4:F+T+11).toFixed(1)} text-anchor="middle">${j(x.margin)}</text>
              <text class="axis" x=${P.toFixed(1)} y=${z+12} text-anchor="middle">${w(x.opponent_abbr)}</text>`})}
            </svg>
          </div>
          <div
            class="legend"
            style="margin-top:4px;justify-content:space-between"
          >
            <span style="display:flex;gap:14px">
              <span><i class="home-key"></i>Home</span>
              <span><i class="away-key"></i>Away</span>
            </span>
            ${$?c`<span class="earlier">‹ ${$} earlier · swipe</span>`:b}
          </div>
        </div>`)}let d=this._positionChart(e.position_history??[],t,e.team_abbr);return d&&r.push(d),r}_positionChart(e,t,s){let r=e.filter(_=>typeof _.position=="number");if(r.length<2)return null;let a=t.find(_=>_.code===s)?.group,i=a?t.filter(_=>_.group===a):t,l=Math.max(i.length,...r.map(_=>_.position),2),o=i.filter(_=>_.zone==="playoffs").length,d=o+i.filter(_=>_.zone==="play_in").length,u=r[0].round,m=r.at(-1).round,h=400,$=150,f=26,y=34,v=10,k=22,z=_=>f+(m===u?0:(_-u)/(m-u)*(h-f-y)),S=_=>v+(_-1)/(l-1)*($-v-k),x=_=>_>0&&_<l?L`<line class="grid" x1=${f} x2=${h-y} y1=${S(_+.5).toFixed(1)} y2=${S(_+.5).toFixed(1)}></line>
          <text class="axis" x=${f-8} y=${(S(_)+4).toFixed(1)} text-anchor="end">${_}</text>`:b,g=r.at(-1),A=Math.min(...r.map(_=>_.position)),T=r.map((_,C)=>`${C?"L":"M"}${z(_.round).toFixed(1)} ${S(_.position).toFixed(1)}`).join(" ");return c`<div class="sbox" role="group" aria-label="Position by round">
      <div class="sbox-h row">
        <span class="t">Position by round</span>
        <span class="r"
          ><b>${g.position}${E(g.position)}</b> after round
          ${g.round}</span
        >
      </div>
      <svg
        class="chart pos"
        viewBox="0 0 ${h} ${$}"
        role="img"
        aria-label=${`Position by round: ${r.map(_=>`round ${_.round} ${_.position}${E(_.position)}`).join(", ")}`}
      >
        ${x(o)} ${x(d)}
        <text class="axis" x=${f-8} y=${S(1)+4} text-anchor="end">1</text>
        <text class="axis" x=${f-8} y=${S(l)+4} text-anchor="end">
          ${l}
        </text>
        <path class="flow" d=${T}></path>
        ${r.map(_=>L`<circle class="dot" cx=${z(_.round).toFixed(1)} cy=${S(_.position).toFixed(1)} r="3"><title>${`Round ${_.round}: ${_.position}${E(_.position)}${_.wins!=null?` (${_.wins}-${_.losses})`:""}`}</title></circle>`)}
        <text class="label" x=${z(g.round)+8} y=${S(g.position)+4}>
          ${g.position}${E(g.position)}
        </text>
        <text class="axis" x=${z(u)} y=${$-4} text-anchor="middle">
          R${u}
        </text>
        <text class="axis" x=${z(m)} y=${$-4} text-anchor="middle">
          R${m}
        </text>
      </svg>
      <div class="foot" style="margin-top:4px">
        From EuroLeague's table after each round${o?"; dashed: the playoff and play-in lines":""}. Best: ${A}${E(A)}.
      </div>
    </div>`}_statsShots(e){let t=e.shot_zones??null;if(!t?.zones)return c`<div class="empty-state">
        Shot locations aren't available yet.
      </div>`;let s=d=>t.zones[d]?.points_per_shot??0,r=d=>(.15+.75*Math.max(0,Math.min(1,(s(d)-.8)/.85))).toFixed(2),a=d=>t.zones[d]?.pct==null?"\u2013":`${Math.round(t.zones[d].pct)}%`,i=(d,u,m,h)=>L`<g>
        <rect class="tag" x=${d-120} y=${u-58} width="240" height="96" rx="18"></rect>
        <text class="tag-v" x=${d} y=${u-12} text-anchor="middle">${a(m)}</text>
        <text class="tag-k" x=${d} y=${u+26} text-anchor="middle">${t.zones[m]?.made??0}/${t.zones[m]?.attempts??0} · ${h}</text>
      </g>`,l="M -660 -157 L -660 141.5 A 675 675 0 0 0 660 141.5 L 660 -157 Z",o=Ee.map(([d,u])=>`${u} ${a(d)}`).join(", ");return c`<div>
        <div class="head" style="margin-bottom:6px">
          <span class="section-title" style="margin:0"
            >Season shooting by zone</span
          >
          <span style="font-size:13px"
            >${t.made}/${t.attempts} FG · ${t.pct}%</span
          >
        </div>
        <svg
          class="court zones"
          viewBox="-760 -170 1520 1150"
          role="img"
          aria-label=${`Season shooting by zone: ${o}`}
        >
          <defs>
            <clipPath id="elt-court">
              <rect x="-750" y="-157" width="1500" height="1130"></rect>
            </clipPath>
          </defs>
          <g clip-path="url(#elt-court)">
            <rect
              class="z"
              x="-750"
              y="-157"
              width="1500"
              height="1130"
              style=${`fill-opacity:${r("above_break_three")}`}
            ></rect>
            <path class="bg" d=${l}></path>
            <path
              class="z"
              d=${l}
              style=${`fill-opacity:${r("mid_range")}`}
            ></path>
            <rect class="bg" x="-750" y="-157" width="90" height="298.5"></rect>
            <rect class="bg" x="660" y="-157" width="90" height="298.5"></rect>
            <rect
              class="z"
              x="-750"
              y="-157"
              width="90"
              height="298.5"
              style=${`fill-opacity:${r("corner_three")}`}
            ></rect>
            <rect
              class="z"
              x="660"
              y="-157"
              width="90"
              height="298.5"
              style=${`fill-opacity:${r("corner_three")}`}
            ></rect>
            <rect class="bg" x="-245" y="-157" width="490" height="580"></rect>
            <rect
              class="z"
              x="-245"
              y="-157"
              width="490"
              height="580"
              style=${`fill-opacity:${r("paint")}`}
            ></rect>
            <circle class="bg" cx="0" cy="0" r="125"></circle>
            <circle
              class="z"
              cx="0"
              cy="0"
              r="125"
              style=${`fill-opacity:${r("rim")}`}
            ></circle>
            <g class="zone-lines">
              <rect x="-245" y="-157" width="490" height="580"></rect>
              <path
                d="M -660 -157 L -660 141.5 A 675 675 0 0 0 660 141.5 L 660 -157"
              ></path>
              <circle cx="0" cy="0" r="125"></circle>
              <circle cx="0" cy="423" r="180"></circle>
              <line x1="-90" y1="-37" x2="90" y2="-37"></line>
              <circle cx="0" cy="0" r="23"></circle>
            </g>
          </g>
          ${i(0,60,"rim","rim")} ${i(0,330,"paint","paint")}
          ${i(-450,330,"mid_range","mid")}
          ${i(0,820,"above_break_three","above break")}
        </svg>
        <div class="shot-legend">
          <span>Darker = more points per shot</span>
          <span class="sum"
            >Corners:
            ${t.zones.corner_three?.made??0}/${t.zones.corner_three?.attempts??0}
            · ${a("corner_three")}</span
          >
        </div>
      </div>
      <div class="zone-table">
        <span></span><span class="h">Zone</span><span class="h r">FG</span
        ><span class="h r">%</span><span class="h r">Pts/shot</span>
        ${Ee.map(([d,u])=>c`<span class="sw" style=${`opacity:${r(d)}`}></span
              ><span>${u}</span
              ><span class="r dim"
                >${t.zones[d]?.made??0}/${t.zones[d]?.attempts??0}</span
              ><b class="r"
                >${t.zones[d]?.pct==null?"\u2013":`${t.zones[d].pct.toFixed(1)}%`}</b
              ><span class="r dim"
                >${t.zones[d]?.points_per_shot?.toFixed(2)??"\u2013"}</span
              >`)}
      </div>`}_renderRound(e){let t=this._state(this._standingsId())?.attributes??{},s=t.scoreboard??{},r=s.rounds??[];if(!r.length)return c`<div class="empty-state">
        The round's games aren't available yet.
      </div>`;let a=e.team_abbr??t.team_abbr,i=r.find(f=>f.round===e.round)??r.find(f=>f.round===s.current)??r[Math.floor(r.length/2)],l=r.find(f=>f.round===this._round)??i,o=r.indexOf(l),d=l.games.filter(f=>f.played).length,u=d===l.games.length?"results":d?"in progress":"fixtures",m=f=>{let y=s.crests?.[f];return N(y)&&!this._broken.has(y)?c`<img
            class="mini-crest"
            src=${y}
            alt=""
            loading="lazy"
            referrerpolicy="no-referrer"
            @error=${()=>this._broken=new Set([...this._broken,y])}
          />`:c`<span class="mini-crest fallback" aria-hidden="true"></span>`},h=(f,y,v,k)=>c`<div
        class="side ${k.played&&!v?"dim":""} ${k.played&&v?"w":""}"
      >
        ${m(f)}<span class="c">${w(f)}</span
        ><span class="s">${k.played?y:""}</span>
      </div>`,$=f=>{let y=r[o+f];return c`<button
        class="nav"
        aria-label=${f<0?"Previous round":"Next round"}
        ?disabled=${!y}
        @click=${()=>y&&(this._round=y.round)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d=${f<0?"M10 3 L5 8 L10 13":"M6 3 L11 8 L6 13"}></path>
        </svg>
      </button>`};return c`
      <div class="head">
        <div class="round-nav">
          ${$(-1)}<span class="round-title">Round ${l.round} · ${u}</span>${$(1)}
        </div>
        <span class="pill"
          >${this._fmtRange(l.games.map(f=>f.date).filter(Boolean))}</span
        >
      </div>
      ${l===i?b:c`<button class="round-back" @click=${()=>this._round=null}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 4 L2 8 L6 12 M2 8 H11 A3 3 0 0 1 14 11 V13"></path></svg
            >Back to round ${i.round}
          </button>`}
      ${this._roundDays(l.games).map(([f,y])=>c`${f?c`<div class="round-day">${f}</div>`:b}
            <div class="board">
              ${y.map(v=>{let k=v.home===a||v.away===a,z=k&&v.game_code===e.game_code&&this._state(this._entity)?.state==="IN",S=!z&&!v.played?v.live:void 0,x=S?{...v,played:!0,home_score:S.home_score,away_score:S.away_score}:z?{...v,played:!0,home_score:v.home===a?e.team_score:e.opponent_score,away_score:v.home===a?e.opponent_score:e.team_score}:v,g=(x.home_score??0)>(x.away_score??0),A=v.date&&Date.parse(v.date)<=Date.now(),T=v.played?b:z?c`<span class="t live">${this._clockEl(e,"","Live")}</span>`:S?S.final?c`<span class="t">${S.clock??"Final"}</span>`:c`<span class="t live">${S.clock??"Live"}</span>`:A?c`<span class="t live">Live</span>`:v.date?c`<span class="t">${this._fmtTime(v.date)}</span>`:b;return c`<div class="bgame timed ${k?"me":""}">
                  ${h(v.home,x.home_score,g,x)}
                  ${h(v.away,x.away_score,!g,x)} ${T}
                </div>`})}
            </div>`)}
      ${l.top_pir?c`<div class="officials round-top">
              <span class="k">Top PIR</span
              ><span
                >${Je(l.top_pir,!0)}${l.top_pir.complete?b:c`<span class="so-far">
                        · so far, ${l.top_pir.games} of
                        ${l.games.length} games</span
                      >`}</span
              >
            </div>`:b}
    `}_renderShots(e){let t=e.shots?.team??[];if(!t.length)return b;let s=t.filter(o=>o[2]).length,r=t.filter(o=>o[3]===2),a=t.filter(o=>o[3]===3),i=o=>`${o.filter(d=>d[2]).length}/${o.length}`,l=`${e.team_name} shot chart vs ${e.opponent_name}: ${s} of ${t.length} field goals, ${i(r)} twos, ${i(a)} threes`;return c`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0"
          >Shot chart · ${e.team_homeaway==="away"?"@":"vs"}
          ${w(e.opponent_abbr)}</span
        >
        <span style="font-size:13px">${s}/${t.length} FG</span>
      </div>
      <svg
        class="court"
        viewBox="-760 -170 1520 1420"
        role="img"
        aria-label=${l}
      >
        <g class="lines">
          <rect x="-750" y="-157" width="1500" height="1400"></rect>
          <rect x="-245" y="-157" width="490" height="580"></rect>
          <circle cx="0" cy="423" r="180"></circle>
          <path
            d="M -660 -157 L -660 141.5 A 675 675 0 0 0 660 141.5 L 660 -157"
          ></path>
          <line x1="-90" y1="-37" x2="90" y2="-37"></line>
          <circle cx="0" cy="0" r="23"></circle>
          <path d="M -180 1243 A 180 180 0 0 1 180 1243"></path>
        </g>
        ${t.map(([o,d,u])=>u?L`<circle class="made" cx=${o} cy=${d} r="26"></circle>`:L`<circle class="miss" cx=${o} cy=${d} r="22"></circle>`)}
      </svg>
      <div class="shot-legend">
        <span><span class="m"></span>Made</span
        ><span><span class="x"></span>Missed</span>
        <span class="sum">2P ${i(r)} · 3P ${i(a)}</span>
      </div>
    </div>`}};I.styles=he,I.properties={hass:{attribute:!1},_config:{state:!0},_tab:{state:!0},_statsTab:{state:!0},_standingsTab:{state:!0},_round:{state:!0},_broken:{state:!0},_pulse:{state:!0},_confetti:{state:!0},_vsCode:{state:!0},_vsOpen:{state:!0},_rosterSort:{state:!0},_rosterAll:{state:!0},_team:{state:!0},_boxSide:{state:!0},_gameView:{state:!0},_player:{state:!0},_playersView:{state:!0}};customElements.get("euroleague-tracker-card")||customElements.define("euroleague-tracker-card",I);var wt=class extends I{setConfig(n){super.setConfig({...n,view:"compact"})}getCardSize(){return this._config?Math.max(1,this._teams().length):1}getGridOptions(){let n=this._config?Math.max(1,this._teams().length):1;return{columns:12,min_columns:6,rows:n,min_rows:n}}static getConfigElement(){let n=document.createElement("euroleague-tracker-card-editor");return n.compact=!0,n}static formSchema(n,e={}){let t=I.formSchema(n,e),s=new Set(["entity","second_entity","third_entity","theme","team_color"]),r=[],a=i=>i.forEach(l=>l.schema?a(l.schema):s.has(l.name)&&r.push(l));return a(t.schema),{schema:r,computeLabel:t.computeLabel}}static getStubConfig(n){let{entity:e,theme:t}=I.getStubConfig(n);return{entity:e,theme:t}}},yt=class extends R{constructor(){super(...arguments);this.compact=!1}setConfig(e){this._config=e}connectedCallback(){super.connectedCallback(),customElements.get("ha-form")||window.loadCardHelpers?.().then(e=>e.createCardElement({type:"entities",entities:[]})).then(e=>e?.constructor?.getConfigElement?.()).then(()=>this.requestUpdate()).catch(()=>{})}render(){if(!this.hass||!this._config)return b;let t=(this.compact?wt:I).formSchema(this.hass,this._config);return c`<ha-form
      .hass=${this.hass}
      .data=${{...this.compact?{theme:Wt.theme}:Wt,...this._config}}
      .schema=${t.schema}
      .computeLabel=${t.computeLabel}
      @value-changed=${this._changed}
    ></ha-form>`}_changed(e){e.stopPropagation();let t={...e.detail.value},s=this.hass?.states??{},r=s[t.entity];for(let a of["second_entity","third_entity"]){let i=s[t[a]];(!t[a]||t[a]===t.entity||r&&i&&ct(i)!==ct(r))&&delete t[a]}t.third_entity&&t.third_entity===t.second_entity&&delete t.third_entity;for(let a of["standings_entity","stats_entity","team_color"])t[a]||delete t[a];this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}};yt.properties={hass:{attribute:!1},_config:{state:!0}};customElements.get("euroleague-tracker-card-editor")||customElements.define("euroleague-tracker-card-editor",yt);customElements.get("euroleague-tracker-compact-card")||customElements.define("euroleague-tracker-compact-card",wt);window.customCards=window.customCards||[];window.customCards.some(p=>p.type==="euroleague-tracker-card")||window.customCards.push({type:"euroleague-tracker-card",name:"EuroLeague Tracker",description:"Live score, next game, standings and stats for your EuroLeague or EuroCup team.",preview:!0,documentationURL:"https://github.com/Big-Edge2297/ha-euroleague-tracker"});window.customCards.some(p=>p.type==="euroleague-tracker-compact-card")||window.customCards.push({type:"euroleague-tracker-compact-card",name:"EuroLeague Tracker (compact)",description:"Next game, live score or result on one line. Tap for the details.",preview:!0,documentationURL:"https://github.com/Big-Edge2297/ha-euroleague-tracker"});console.info(`%c EUROLEAGUE-TRACKER-CARD %c ${Xe} `,"background:#C62828;color:#fff","");export{I as EuroLeagueTrackerCard,yt as EuroLeagueTrackerCardEditor,wt as EuroLeagueTrackerCompactCard,Ut as boxRank,B as boxValue,q as dateFormat,_e as gameSensors,Je as playerLine};

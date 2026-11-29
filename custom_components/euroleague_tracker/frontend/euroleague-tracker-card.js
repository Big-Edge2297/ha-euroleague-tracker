var it=globalThis,ot=it.ShadowRoot&&(it.ShadyCSS===void 0||it.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,ft=Symbol(),Dt=new WeakMap,Z=class{constructor(n,e,t){if(this._$cssResult$=!0,t!==ft)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=n,this.t=e}get styleSheet(){let n=this.o,e=this.t;if(ot&&n===void 0){let t=e!==void 0&&e.length===1;t&&(n=Dt.get(e)),n===void 0&&((this.o=n=new CSSStyleSheet).replaceSync(this.cssText),t&&Dt.set(e,n))}return n}toString(){return this.cssText}},Ut=d=>new Z(typeof d=="string"?d:d+"",void 0,ft),bt=(d,...n)=>{let e=d.length===1?d[0]:n.reduce((t,s,a)=>t+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+d[a+1],d[0]);return new Z(e,d,ft)},Bt=(d,n)=>{if(ot)d.adoptedStyleSheets=n.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of n){let t=document.createElement("style"),s=it.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,d.appendChild(t)}},vt=ot?d=>d:d=>d instanceof CSSStyleSheet?(n=>{let e="";for(let t of n.cssRules)e+=t.cssText;return Ut(e)})(d):d;var{is:be,defineProperty:ve,getOwnPropertyDescriptor:$e,getOwnPropertyNames:xe,getOwnPropertySymbols:_e,getPrototypeOf:ye}=Object,lt=globalThis,Ht=lt.trustedTypes,we=Ht?Ht.emptyScript:"",ke=lt.reactiveElementPolyfillSupport,K=(d,n)=>d,$t={toAttribute(d,n){switch(n){case Boolean:d=d?we:null;break;case Object:case Array:d=d==null?d:JSON.stringify(d)}return d},fromAttribute(d,n){let e=d;switch(n){case Boolean:e=d!==null;break;case Number:e=d===null?null:Number(d);break;case Object:case Array:try{e=JSON.parse(d)}catch{e=null}}return e}},Vt=(d,n)=>!be(d,n),Wt={attribute:!0,type:String,converter:$t,reflect:!1,useDefault:!1,hasChanged:Vt};Symbol.metadata??=Symbol("metadata"),lt.litPropertyMetadata??=new WeakMap;var P=class extends HTMLElement{static addInitializer(n){this._$Ei(),(this.l??=[]).push(n)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(n,e=Wt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(n)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(n,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(n,t,e);s!==void 0&&ve(this.prototype,n,s)}}static getPropertyDescriptor(n,e,t){let{get:s,set:a}=$e(this.prototype,n)??{get(){return this[e]},set(r){this[e]=r}};return{get:s,set(r){let o=s?.call(this);a?.call(this,r),this.requestUpdate(n,o,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(n){return this.elementProperties.get(n)??Wt}static _$Ei(){if(this.hasOwnProperty(K("elementProperties")))return;let n=ye(this);n.finalize(),n.l!==void 0&&(this.l=[...n.l]),this.elementProperties=new Map(n.elementProperties)}static finalize(){if(this.hasOwnProperty(K("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(K("properties"))){let e=this.properties,t=[...xe(e),..._e(e)];for(let s of t)this.createProperty(s,e[s])}let n=this[Symbol.metadata];if(n!==null){let e=litPropertyMetadata.get(n);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(n){let e=[];if(Array.isArray(n)){let t=new Set(n.flat(1/0).reverse());for(let s of t)e.unshift(vt(s))}else n!==void 0&&e.push(vt(n));return e}static _$Eu(n,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof n=="string"?n.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(n=>this.enableUpdating=n),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(n=>n(this))}addController(n){(this._$EO??=new Set).add(n),this.renderRoot!==void 0&&this.isConnected&&n.hostConnected?.()}removeController(n){this._$EO?.delete(n)}_$E_(){let n=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(n.set(t,this[t]),delete this[t]);n.size>0&&(this._$Ep=n)}createRenderRoot(){let n=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Bt(n,this.constructor.elementStyles),n}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(n=>n.hostConnected?.())}enableUpdating(n){}disconnectedCallback(){this._$EO?.forEach(n=>n.hostDisconnected?.())}attributeChangedCallback(n,e,t){this._$AK(n,t)}_$ET(n,e){let t=this.constructor.elementProperties.get(n),s=this.constructor._$Eu(n,t);if(s!==void 0&&t.reflect===!0){let a=(t.converter?.toAttribute!==void 0?t.converter:$t).toAttribute(e,t.type);this._$Em=n,a==null?this.removeAttribute(s):this.setAttribute(s,a),this._$Em=null}}_$AK(n,e){let t=this.constructor,s=t._$Eh.get(n);if(s!==void 0&&this._$Em!==s){let a=t.getPropertyOptions(s),r=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:$t;this._$Em=s;let o=r.fromAttribute(e,a.type);this[s]=o??this._$Ej?.get(s)??o,this._$Em=null}}requestUpdate(n,e,t,s=!1,a){if(n!==void 0){let r=this.constructor;if(s===!1&&(a=this[n]),t??=r.getPropertyOptions(n),!((t.hasChanged??Vt)(a,e)||t.useDefault&&t.reflect&&a===this._$Ej?.get(n)&&!this.hasAttribute(r._$Eu(n,t))))return;this.C(n,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(n,e,{useDefault:t,reflect:s,wrapped:a},r){t&&!(this._$Ej??=new Map).has(n)&&(this._$Ej.set(n,r??e??this[n]),a!==!0||r!==void 0)||(this._$AL.has(n)||(this.hasUpdated||t||(e=void 0),this._$AL.set(n,e)),s===!0&&this._$Em!==n&&(this._$Eq??=new Set).add(n))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let n=this.scheduleUpdate();return n!=null&&await n,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,a]of this._$Ep)this[s]=a;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,a]of t){let{wrapped:r}=a,o=this[s];r!==!0||this._$AL.has(s)||o===void 0||this.C(s,void 0,a,o)}}let n=!1,e=this._$AL;try{n=this.shouldUpdate(e),n?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw n=!1,this._$EM(),t}n&&this._$AE(e)}willUpdate(n){}_$AE(n){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(n)),this.updated(n)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(n){return!0}update(n){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(n){}firstUpdated(n){}};P.elementStyles=[],P.shadowRootOptions={mode:"open"},P[K("elementProperties")]=new Map,P[K("finalized")]=new Map,ke?.({ReactiveElement:P}),(lt.reactiveElementVersions??=[]).push("2.1.2");var St=globalThis,qt=d=>d,ct=St.trustedTypes,Gt=ct?ct.createPolicy("lit-html",{createHTML:d=>d}):void 0,Xt="$lit$",L=`lit$${Math.random().toFixed(9).slice(2)}$`,te="?"+L,Ae=`<${te}>`,j=document,Y=()=>j.createComment(""),J=d=>d===null||typeof d!="object"&&typeof d!="function",zt=Array.isArray,Se=d=>zt(d)||typeof d?.[Symbol.iterator]=="function",xt=`[ 	
\f\r]`,Q=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Zt=/-->/g,Kt=/>/g,N=RegExp(`>|${xt}(?:([^\\s"'>=/]+)(${xt}*=${xt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Qt=/'/g,Yt=/"/g,ee=/^(?:script|style|textarea|title)$/i,Tt=d=>(n,...e)=>({_$litType$:d,strings:n,values:e}),c=Tt(1),U=Tt(2),je=Tt(3),D=Symbol.for("lit-noChange"),g=Symbol.for("lit-nothing"),Jt=new WeakMap,I=j.createTreeWalker(j,129);function se(d,n){if(!zt(d)||!d.hasOwnProperty("raw"))throw Error("invalid template strings array");return Gt!==void 0?Gt.createHTML(n):n}var ze=(d,n)=>{let e=d.length-1,t=[],s,a=n===2?"<svg>":n===3?"<math>":"",r=Q;for(let o=0;o<e;o++){let l=d[o],i,p,m=-1,u=0;for(;u<l.length&&(r.lastIndex=u,p=r.exec(l),p!==null);)u=r.lastIndex,r===Q?p[1]==="!--"?r=Zt:p[1]!==void 0?r=Kt:p[2]!==void 0?(ee.test(p[2])&&(s=RegExp("</"+p[2],"g")),r=N):p[3]!==void 0&&(r=N):r===N?p[0]===">"?(r=s??Q,m=-1):p[1]===void 0?m=-2:(m=r.lastIndex-p[2].length,i=p[1],r=p[3]===void 0?N:p[3]==='"'?Yt:Qt):r===Yt||r===Qt?r=N:r===Zt||r===Kt?r=Q:(r=N,s=void 0);let h=r===N&&d[o+1].startsWith("/>")?" ":"";a+=r===Q?l+Ae:m>=0?(t.push(i),l.slice(0,m)+Xt+l.slice(m)+L+h):l+L+(m===-2?o:h)}return[se(d,a+(d[e]||"<?>")+(n===2?"</svg>":n===3?"</math>":"")),t]},X=class d{constructor({strings:n,_$litType$:e},t){let s;this.parts=[];let a=0,r=0,o=n.length-1,l=this.parts,[i,p]=ze(n,e);if(this.el=d.createElement(i,t),I.currentNode=this.el.content,e===2||e===3){let m=this.el.content.firstChild;m.replaceWith(...m.childNodes)}for(;(s=I.nextNode())!==null&&l.length<o;){if(s.nodeType===1){if(s.hasAttributes())for(let m of s.getAttributeNames())if(m.endsWith(Xt)){let u=p[r++],h=s.getAttribute(m).split(L),v=/([.?@])?(.*)/.exec(u);l.push({type:1,index:a,name:v[2],strings:h,ctor:v[1]==="."?yt:v[1]==="?"?wt:v[1]==="@"?kt:W}),s.removeAttribute(m)}else m.startsWith(L)&&(l.push({type:6,index:a}),s.removeAttribute(m));if(ee.test(s.tagName)){let m=s.textContent.split(L),u=m.length-1;if(u>0){s.textContent=ct?ct.emptyScript:"";for(let h=0;h<u;h++)s.append(m[h],Y()),I.nextNode(),l.push({type:2,index:++a});s.append(m[u],Y())}}}else if(s.nodeType===8)if(s.data===te)l.push({type:2,index:a});else{let m=-1;for(;(m=s.data.indexOf(L,m+1))!==-1;)l.push({type:7,index:a}),m+=L.length-1}a++}}static createElement(n,e){let t=j.createElement("template");return t.innerHTML=n,t}};function H(d,n,e=d,t){if(n===D)return n;let s=t!==void 0?e._$Co?.[t]:e._$Cl,a=J(n)?void 0:n._$litDirective$;return s?.constructor!==a&&(s?._$AO?.(!1),a===void 0?s=void 0:(s=new a(d),s._$AT(d,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(n=H(d,s._$AS(d,n.values),s,t)),n}var _t=class{constructor(n,e){this._$AV=[],this._$AN=void 0,this._$AD=n,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(n){let{el:{content:e},parts:t}=this._$AD,s=(n?.creationScope??j).importNode(e,!0);I.currentNode=s;let a=I.nextNode(),r=0,o=0,l=t[0];for(;l!==void 0;){if(r===l.index){let i;l.type===2?i=new tt(a,a.nextSibling,this,n):l.type===1?i=new l.ctor(a,l.name,l.strings,this,n):l.type===6&&(i=new At(a,this,n)),this._$AV.push(i),l=t[++o]}r!==l?.index&&(a=I.nextNode(),r++)}return I.currentNode=j,s}p(n){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(n,t,e),e+=t.strings.length-2):t._$AI(n[e])),e++}},tt=class d{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(n,e,t,s){this.type=2,this._$AH=g,this._$AN=void 0,this._$AA=n,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let n=this._$AA.parentNode,e=this._$AM;return e!==void 0&&n?.nodeType===11&&(n=e.parentNode),n}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(n,e=this){n=H(this,n,e),J(n)?n===g||n==null||n===""?(this._$AH!==g&&this._$AR(),this._$AH=g):n!==this._$AH&&n!==D&&this._(n):n._$litType$!==void 0?this.$(n):n.nodeType!==void 0?this.T(n):Se(n)?this.k(n):this._(n)}O(n){return this._$AA.parentNode.insertBefore(n,this._$AB)}T(n){this._$AH!==n&&(this._$AR(),this._$AH=this.O(n))}_(n){this._$AH!==g&&J(this._$AH)?this._$AA.nextSibling.data=n:this.T(j.createTextNode(n)),this._$AH=n}$(n){let{values:e,_$litType$:t}=n,s=typeof t=="number"?this._$AC(n):(t.el===void 0&&(t.el=X.createElement(se(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let a=new _t(s,this),r=a.u(this.options);a.p(e),this.T(r),this._$AH=a}}_$AC(n){let e=Jt.get(n.strings);return e===void 0&&Jt.set(n.strings,e=new X(n)),e}k(n){zt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let a of n)s===e.length?e.push(t=new d(this.O(Y()),this.O(Y()),this,this.options)):t=e[s],t._$AI(a),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(n=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);n!==this._$AB;){let t=qt(n).nextSibling;qt(n).remove(),n=t}}setConnected(n){this._$AM===void 0&&(this._$Cv=n,this._$AP?.(n))}},W=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(n,e,t,s,a){this.type=1,this._$AH=g,this._$AN=void 0,this.element=n,this.name=e,this._$AM=s,this.options=a,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=g}_$AI(n,e=this,t,s){let a=this.strings,r=!1;if(a===void 0)n=H(this,n,e,0),r=!J(n)||n!==this._$AH&&n!==D,r&&(this._$AH=n);else{let o=n,l,i;for(n=a[0],l=0;l<a.length-1;l++)i=H(this,o[t+l],e,l),i===D&&(i=this._$AH[l]),r||=!J(i)||i!==this._$AH[l],i===g?n=g:n!==g&&(n+=(i??"")+a[l+1]),this._$AH[l]=i}r&&!s&&this.j(n)}j(n){n===g?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,n??"")}},yt=class extends W{constructor(){super(...arguments),this.type=3}j(n){this.element[this.name]=n===g?void 0:n}},wt=class extends W{constructor(){super(...arguments),this.type=4}j(n){this.element.toggleAttribute(this.name,!!n&&n!==g)}},kt=class extends W{constructor(n,e,t,s,a){super(n,e,t,s,a),this.type=5}_$AI(n,e=this){if((n=H(this,n,e,0)??g)===D)return;let t=this._$AH,s=n===g&&t!==g||n.capture!==t.capture||n.once!==t.once||n.passive!==t.passive,a=n!==g&&(t===g||s);s&&this.element.removeEventListener(this.name,this,t),a&&this.element.addEventListener(this.name,this,n),this._$AH=n}handleEvent(n){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,n):this._$AH.handleEvent(n)}},At=class{constructor(n,e,t){this.element=n,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(n){H(this,n)}};var Te=St.litHtmlPolyfillSupport;Te?.(X,tt),(St.litHtmlVersions??=[]).push("3.3.3");var ne=(d,n,e)=>{let t=e?.renderBefore??n,s=t._$litPart$;if(s===void 0){let a=e?.renderBefore??null;t._$litPart$=s=new tt(n.insertBefore(Y(),a),a,void 0,e??{})}return s._$AI(d),s};var Et=globalThis,F=class extends P{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let n=super.createRenderRoot();return this.renderOptions.renderBefore??=n.firstChild,n}update(n){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(n),this._$Do=ne(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return D}};F._$litElement$=!0,F.finalized=!0,Et.litElementHydrateSupport?.({LitElement:F});var Ee=Et.litElementPolyfillSupport;Ee?.({LitElement:F});(Et.litElementVersions??=[]).push("4.2.2");function T(d){return d%100>=11&&d%100<=13?"th":{1:"st",2:"nd",3:"rd"}[d%10]??"th"}function Ct(d){let n=/^[A-Z](\d{4})$/.exec(d??"");if(!n)return d??"";let e=Number(n[1]);return`${e}-${String((e+1)%100).padStart(2,"0")}`}function et(d){return d!==d.toUpperCase()?d:d.toLowerCase().replace(/(^|[\s\-/(])(\p{L})/gu,(n,e,t)=>e+t.toUpperCase())}function E(d){return typeof d!="number"?"\u2013":d>0?`+${d}`:`${d}`.replace("-","\u2212")}function ae(d,n){let[e,t,s]=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:n}).format(d).split("-").map(Number);return Date.UTC(e,t-1,s)/864e5}function re(d,n,e){let t=new Date(d),s=(t.getTime()-n.getTime())/1e3;if(Number.isNaN(s)||s<0)return"";if(s<90)return"in a minute";if(s<3600)return`in ${Math.round(s/60)} minutes`;if(s<12*3600){let r=Math.round(s/3600);return r===1?"in an hour":`in ${r} hours`}let a=ae(t,e)-ae(n,e);return a<=0?"today":a===1?"tomorrow":`in ${a} days`}var ie=bt`
  :host {
    display: block;
    container-type: inline-size;
  }
  ha-card,
  .card {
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
  .bars {
    display: grid;
    grid-template-columns: 44px minmax(0, 1fr) 44px;
    gap: 6px 10px;
    font-size: 13px;
    align-items: center;
    font-variant-numeric: tabular-nums;
  }
  .bars .l {
    text-align: right;
  }
  .bar-label {
    font-size: 11px;
    color: var(--elt-fg2);
    text-align: center;
    margin-bottom: 2px;
  }
  .bar {
    display: flex;
    height: 6px;
    gap: 2px;
    border-radius: 3px;
    overflow: hidden;
  }
  .bar .us {
    background: var(--elt-accent);
  }
  .bar .them {
    flex: 1;
    background: var(--elt-bar-other);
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
  .ranks {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto auto;
    gap: 6px 12px;
    font-size: 14px;
    align-items: baseline;
  }
  .ranks .cat {
    color: var(--elt-fg2);
    font-size: 13px;
  }
  .ranks .rank {
    font-weight: 700;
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
  .chart .zero,
  .chart .track {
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
  .chart .val,
  .chart .label {
    fill: var(--elt-fg);
    font-size: 11px;
  }
  .chart .label {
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
  .chart .avg {
    stroke: var(--elt-muted);
    stroke-width: 2;
  }
  .chart .span {
    stroke: var(--elt-accent);
    stroke-width: 4;
  }
  .chart .dot {
    fill: var(--elt-accent);
  }
  .chart .ring {
    fill: var(--elt-bg);
    stroke: var(--elt-accent);
    stroke-width: 3;
  }
  .legend i.round {
    border-radius: 50%;
  }
  .legend i.tick {
    width: 2px;
    background: var(--elt-muted);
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
  .facts.two {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    margin-top: 0;
  }
  .tile.small .v {
    font-size: 15px;
  }
  .tile .unit {
    font-size: 13px;
    font-weight: 400;
    color: var(--elt-fg2);
  }
  .tile .note {
    font-size: 12px;
    font-weight: 500;
    color: var(--elt-fg);
  }
  .rankbars {
    display: grid;
    /* The label column fits the longest label ("Fouls committed") on one line. */
    grid-template-columns: max-content 42px minmax(0, 1fr) 36px;
    gap: 8px 10px;
    align-items: center;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .rankbars .k {
    color: var(--elt-fg2);
    white-space: nowrap;
  }
  .rankbars .v {
    font-weight: 700;
    text-align: right;
  }
  .rankbars .r {
    text-align: right;
    font-weight: 700;
  }
  .rankbars .r.top {
    color: var(--elt-accent);
  }
  .rankbars .r.low {
    color: var(--elt-fg2);
    font-weight: 500;
  }
  .rb {
    position: relative;
    height: 16px;
  }
  .rb .t {
    position: absolute;
    left: 0;
    right: 0;
    top: 7px;
    height: 2px;
    border-radius: 1px;
    background: var(--elt-divider);
  }
  .rb .a {
    position: absolute;
    top: 2px;
    width: 2px;
    height: 12px;
    margin-left: -1px;
    background: var(--elt-muted);
  }
  .rb .p {
    position: absolute;
    top: 2px;
    width: 12px;
    height: 12px;
    margin-left: -6px;
    border-radius: 50%;
    background: var(--elt-accent);
    box-shadow: 0 0 0 2px var(--elt-bg);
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
  .leader .who b {
    font-weight: 500;
  }
  .leader .who span,
  .leader .who b {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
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
  /* Away from the team's round, the title takes you back to it. */
  button.round-title.back {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
    text-decoration: underline dotted;
    text-underline-offset: 3px;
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
  .when-s {
    font-size: 12px;
    color: var(--elt-fg2);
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
  .tile .note:empty {
    display: none;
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
  .vs-grid {
    display: grid;
    grid-template-columns: 44px 30px 1fr 30px 44px;
    gap: 9px 8px;
    align-items: baseline;
  }
  .vs-grid.panel {
    padding: 12px 14px;
  }
  .vs-grid .vv {
    text-align: right;
    font-size: 15px;
    font-variant-numeric: tabular-nums;
    color: var(--elt-fg2);
  }
  .vs-grid .vv.b {
    font-weight: 700;
    color: var(--elt-fg);
  }
  .vs-grid .vk {
    text-align: center;
    font-size: 13px;
    color: var(--elt-fg2);
  }
  .vs-grid .vr {
    font-size: 11px;
    color: var(--elt-fg2);
  }
  .vs-grid > .vr:nth-child(5n + 4) {
    text-align: right;
  }
  .vs-grid .vr.top {
    color: var(--elt-accent);
    font-weight: 700;
  }
  /* The other club in its own colour; without one, bold in the text colour. */
  .vs-grid .vr.top.r {
    color: var(--elt-vs-other, var(--elt-fg));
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
`;function st(d){let n=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(d.trim());if(!n)return null;let e=n[1];e.length===3&&(e=e.split("").map(s=>s+s).join(""));let t=parseInt(e,16);return[t>>16&255,t>>8&255,t&255]}function Pt(d){let n=st(d);if(!n)return .2;let[e,t,s]=n.map(a=>{let r=a/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4});return .2126*e+.7152*t+.0722*s}function pt(d){let n=Pt(d),e=1.05/(n+.05),t=(n+.05)/.0625;return e>=t?"#FFFFFF":"#111111"}function V(d,n){let e=st(d)??[128,128,128];return`rgba(${e[0]}, ${e[1]}, ${e[2]}, ${n})`}function oe(d,n,e){let t=st(d)??[128,128,128],s=st(n)??[128,128,128];return`#${t.map((r,o)=>Math.round(r+(s[o]-r)*e)).map(r=>r.toString(16).padStart(2,"0")).join("")}`}function Ce(d,n){return(Math.max(d,n)+.05)/(Math.min(d,n)+.05)}function dt(d,n,e=3){if(!st(d))return d;let t=n<.5,s=t?"#FFFFFF":"#000000",a=Pt(d),r=Math.max(e,(t?a<.05:a>.7)?4.5:3);for(let o=0;o<=20;o++){let l=o?oe(d,s,o*.05):d;if(Ce(Pt(l),n)>=r)return l.toUpperCase()}return s}var ht=.012,mt=1;function le(d,n,e){let t={"--elt-crest-plate":"rgba(255, 255, 255, 0.92)","--elt-win-bg":"#2E7D32","--elt-win-fg":"#FFFFFF","--elt-zone-playoffs":"#3F63A8","--elt-zone-playin":"#93681C","--elt-zone-fg":"#FFFFFF"};switch(d){case"dark":{let s=dt(n,ht);return{...t,"--elt-bg":"#1C1C1C","--elt-fg":"#E8E8E8","--elt-fg2":"#A8A8A8","--elt-muted":"#6E6E6E","--elt-surface":"#262626","--elt-divider":"#333333","--elt-loss-bg":"#424242","--elt-loss-fg":"#E0E0E0","--elt-bar-other":"#5A5A5A","--elt-other":"#5B8DEF","--elt-surface-solid":"#262626","--elt-accent":s,"--elt-accent-fg":pt(s)}}case"light":{let s=dt(n,mt);return{...t,"--elt-crest-plate":"transparent","--elt-bg":"#FFFFFF","--elt-fg":"#1F1F1F","--elt-fg2":"#5C5C5C","--elt-muted":"#8A8A8A","--elt-surface":"#F2F2F2","--elt-divider":"#E3E3E3","--elt-loss-bg":"#DDDDDD","--elt-loss-fg":"#333333","--elt-bar-other":"#C7C7C7","--elt-other":"#2F6BD9","--elt-surface-solid":"#F2F2F2","--elt-accent":s,"--elt-accent-fg":pt(s)}}case"team":{let s=pt(n);return{...t,"--elt-bg":n,"--elt-fg":s,"--elt-fg2":V(s,.8),"--elt-muted":V(s,.55),"--elt-surface":V(s,.12),"--elt-divider":V(s,.22),"--elt-loss-bg":V(s,.22),"--elt-loss-fg":s,"--elt-win-bg":s,"--elt-win-fg":n,"--elt-bar-other":V(s,.3),"--elt-other":s==="#FFFFFF"?"rgba(0, 0, 0, 0.38)":"rgba(255, 255, 255, 0.55)","--elt-surface-solid":oe(n,s,.12),"--elt-accent":s,"--elt-accent-fg":n}}default:{let s=e===void 0?n:dt(n,e?ht:mt);return{...t,"--elt-bg":"var(--ha-card-background, var(--card-background-color, #fff))","--elt-fg":"var(--primary-text-color, #212121)","--elt-fg2":"var(--secondary-text-color, #727272)","--elt-muted":"var(--disabled-text-color, #9e9e9e)","--elt-surface":"color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent)","--elt-divider":"var(--divider-color, rgba(0,0,0,.12))","--elt-loss-bg":"color-mix(in srgb, var(--primary-text-color, #212121) 20%, transparent)","--elt-loss-fg":"var(--primary-text-color, #212121)","--elt-bar-other":"color-mix(in srgb, var(--primary-text-color, #212121) 30%, transparent)","--elt-other":"var(--info-color, #2F6BD9)","--elt-surface-solid":"color-mix(in srgb, var(--primary-text-color, #212121) 7%, var(--ha-card-background, var(--card-background-color, #fff)))","--elt-accent":s,"--elt-accent-fg":pt(s)}}}}function ce(d,n,e){if(!n||d==="team")return;let t=s=>dt(n,s,4.5);return d==="dark"?t(ht):d==="light"?t(mt):e===void 0?n:t(e?ht:mt)}var Pe=(()=>{try{return new URL(import.meta.url).searchParams.get("v")??"dev"}catch{return"dev"}})(),Fe="Data provided by the EuroLeague API",Ft="euroleague_tracker",Rt={view:"tabs",theme:"auto",play_by_play_rows:4,show_shot_chart:!0,show_round_tab:!0,animations:!0};function pe(d){return Object.values(d?.states??{}).filter(n=>{let e=n?.entity_id??"";if(!e.startsWith("sensor."))return!1;let t=d.entities?.[e];if(t?.platform)return t.platform===Ft&&t.translation_key==="game";let s=n.attributes??{};return String(s.attribution??"").startsWith(Fe)&&"game_code"in s})}var nt=d=>String(d?.attributes?.league??d?.attributes?.competition??"").toUpperCase(),de=["PI","PO","FF"],Re={entity:"Team",second_entity:"Second team (optional)",third_entity:"Third team (optional)",view:"What to show",theme:"Theme",team_color:"Team colour (hex, optional)",play_by_play_rows:"Play-by-play rows",standings_rows:"Standings rows",standings_entity:"Standings sensor (optional, found automatically)",stats_entity:"Stats sensor (optional, found automatically)",show_shot_chart:"Show the shot chart after a game",show_round_tab:"Show the Round tab",animations:"Animate baskets and wins"},q={points:"Points",rebounds:"Rebounds",assists:"Assists",steals:"Steals",turnovers:"Turnovers",blocks:"Blocks",pir:"PIR",fg2_pct:"2P%",fg3_pct:"3P%",ft_pct:"FT%",fta:"FT attempted",fouls:"Fouls committed",fouls_drawn:"Fouls drawn"},he=8,me=[["points","PTS"],["rebounds","REB"],["assists","AST"],["pir","PIR"]],Me=10,ue=[["rim","At the rim"],["paint","Paint"],["mid_range","Mid-range"],["corner_three","Corner three"],["above_break_three","Above-break three"]],ge=d=>d.split(/\s+/).filter(Boolean).map(n=>n[0]).slice(0,2).join("").toUpperCase(),R=class extends F{constructor(){super(...arguments);this._tab="game";this._statsTab="team";this._standingsTab="bracket";this._pulse=null;this._confetti=!1;this._round=null;this._broken=new Set;this._vsCode=null;this._vsOpen=!1;this._rosterSort="pir";this._rosterAll=!1;this._team=null;this._onFormScroll=e=>{let t=e.currentTarget;t.classList.toggle("more",t.scrollLeft>2)};this._moreInfo=()=>this._moreInfoFor(this._entity)}setConfig(e){if(!e||!e.entity)throw new Error("Choose the game sensor created by EuroLeague Tracker (entity).");this._config={...Rt,...e},this._config.view&&this._config.view!=="tabs"&&(this._tab=this._config.view)}getCardSize(){return this._tab==="standings"||this._tab==="stats"?12:this._tab==="round"?9:8}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}static formSchema(e,t={}){let s=h=>({select:{mode:"dropdown",options:h.map(([v,f])=>({value:v,label:f}))}}),a={entity:{domain:"sensor",integration:Ft}},r=e?pe(e):[],l=new Map(r.map(h=>[h.entity_id,h])).get(t.entity??""),i=new Set(r.map(nt)),p=h=>{let v=h.attributes??{},f=v.team_name??v.friendly_name??h.entity_id;return i.size>1&&v.competition?`${f} \xB7 ${v.competition}`:f},m=h=>{if(!r.length)return a;let v=r;if(h!=="entity"){let b=h==="second_entity"?t.third_entity:t.second_entity;v=r.filter(w=>w.entity_id!==t.entity&&w.entity_id!==b&&(!l||nt(w)===nt(l)))}let f=v.map(b=>({value:b.entity_id,label:p(b)})).sort((b,w)=>b.label.localeCompare(w.label)),$=t[h];if($&&!f.some(b=>b.value===$)){let b=e.states[$];f.push({value:$,label:b?`${p(b)} (another competition)`:$})}return{select:{mode:"dropdown",options:f}}},u=h=>{let v=e?.entities;if(!v)return a;let f=v[t.entity??""]?.device_id,$=Object.values(v).filter(b=>b.platform===Ft&&b.translation_key===h&&(!f||b.device_id===f)).map(b=>b.entity_id);return $.length?{entity:{domain:"sensor",include_entities:$}}:a};return{schema:[{name:"entity",required:!0,selector:m("entity")},{type:"grid",name:"",schema:[{name:"second_entity",selector:m("second_entity")},{name:"third_entity",selector:m("third_entity")}]},{type:"grid",name:"",schema:[{name:"view",selector:s([["tabs","Tabs: game, standings, stats, round"],["game","Game only"],["standings","Standings only"],["stats","Stats only"],["round","Round scoreboard only"]])},{name:"theme",selector:s([["auto","Follow Home Assistant theme"],["dark","Dark"],["light","Light"],["team","Team colours"]])}]},{name:"team_color",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"play_by_play_rows",selector:{number:{min:0,max:10,mode:"box"}}},{name:"standings_rows",selector:{number:{min:4,max:20,mode:"box"}}}]},{type:"grid",name:"",schema:[{name:"show_shot_chart",selector:{boolean:{}}},{name:"show_round_tab",selector:{boolean:{}}},{name:"animations",selector:{boolean:{}}}]},{name:"standings_entity",selector:u("standings")},{name:"stats_entity",selector:u("stats")}],computeLabel:h=>Re[h.name]??h.name}}static getConfigElement(){return document.createElement("euroleague-tracker-card-editor")}static getStubConfig(e){return{entity:pe(e)[0]?.entity_id??"",view:"tabs",theme:"auto",show_shot_chart:!0,show_round_tab:!0,animations:!0}}willUpdate(e){let t=e.get("hass");if(!t||!this.hass||!this._config)return;let s=t.states?.[this._entity],a=this.hass.states[this._entity];if(!s||!a||s===a||!this._animate())return;let r=s.attributes??{},o=a.attributes??{};if(r.game_code!==o.game_code)return;let l=(o.team_score??0)-(r.team_score??0);a.state==="IN"&&l>0&&l<=3&&(this._pulse=l,clearTimeout(this._pulseTimer),this._pulseTimer=setTimeout(()=>this._pulse=null,1200)),s.state==="IN"&&a.state==="POST"&&o.team_winner===!0&&(this._confetti=!0,clearTimeout(this._confettiTimer),this._confettiTimer=setTimeout(()=>this._confetti=!1,2400))}_animate(){return this._config.animations===!1?!1:!(typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}updated(e){if(super.updated?.(e),e.has("_statsTab")||e.has("_tab")||e.has("_config")){let t=this.renderRoot?.querySelector?.(".fscroll");t&&(t.scrollLeft=t.scrollWidth)}}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._tick),clearTimeout(this._pulseTimer),clearTimeout(this._confettiTimer)}shouldUpdate(e){if(!e.has("hass")||e.size>1)return!0;let t=e.get("hass");return t?[...this._teams(),this._standingsId(),this._statsId()].some(s=>s&&t.states[s]!==this.hass.states[s]):!0}_state(e){return e?this.hass?.states?.[e]:void 0}_teams(){let e=[this._config.entity,this._config.second_entity,this._config.third_entity],t=[];for(let s of e)s&&!t.includes(s)&&(s===this._config.entity||this._state(s))&&t.push(s);return t}get _entity(){let e=this._teams();return this._team&&e.includes(this._team)?this._team:this._defaultTeam(e)}_defaultTeam(e){return this._config.entity}_findSibling(e,t){let a=`${this._entity.replace(/_game$/,"")}${e}`;if(this._state(a))return a;let r=this._state(this._entity)?.attributes?.team_abbr;return Object.keys(this.hass?.states??{}).find(o=>{let l=this.hass.states[o].attributes??{};return o.startsWith("sensor.")&&t in l&&l.team_abbr===r&&l.competition!==void 0})}_standingsId(){return(this._entity===this._config.entity?this._config.standings_entity:void 0)||this._findSibling("_standings_position","table")}_statsId(){return(this._entity===this._config.entity?this._config.stats_entity:void 0)||this._findSibling("_season_stats","per_game")}_teamColor(e){let t=this._config.team_color||e.team_color||e.team_colors?.[0];return/^#[0-9a-f]{3,8}$/i.test(String(t??""))?t:"#C62828"}_locale(){let e=this.hass?.locale?.language||this.hass?.language||"en",t=this.hass?.locale?.time_zone==="local"?void 0:this.hass?.config?.time_zone,s=this.hass?.locale?.time_format;return{lang:e,tz:t,hour12:s==="12"?!0:s==="24"?!1:void 0}}_kickoffIn(e){if(!e.date)return e.kickoff_in??"";let t=new Date,s=Date.parse(e.date)-t.getTime();return clearTimeout(this._tick),s>0&&s<36e5&&this.isConnected&&(this._tick=window.setTimeout(()=>this.requestUpdate(),6e4)),re(e.date,t,this._locale().tz)||(e.kickoff_in??"")}_fmtDay(e){let{lang:t,tz:s}=this._locale();return new Intl.DateTimeFormat(t,{weekday:"short",day:"numeric",month:"short",timeZone:s}).format(new Date(e))}_fmtTime(e){let{lang:t,tz:s,hour12:a}=this._locale();return new Intl.DateTimeFormat(t,{hour:"numeric",minute:"2-digit",timeZone:s,hour12:a}).format(new Date(e))}_crest(e,t,s="crest"){return!e||this._broken.has(e)?c`<div class="crest-fallback" role="img" aria-label=${t}>
        ${t}
      </div>`:c`<span class="plate ${s?"":"small"}"
      ><img
        class=${s}
        src=${e}
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
        @error=${()=>{this._broken=new Set([...this._broken,e])}}
    /></span>`}_form(e,t=!1){return e?.length?c`<span
      class="form"
      aria-label=${`Last ${e.length}, oldest first: ${e.join(" ")}`}
    >
      ${e.map(s=>c`<span class="chip ${s} ${t?"small":""}">${s}</span>`)}
    </span>`:g}render(){if(!this._config||!this.hass)return g;let e=this._state(this._entity);if(!e)return c`<ha-card
        ><div class="warning">Entity not found: ${this._entity}</div></ha-card
      >`;let t=e.attributes??{},s=this._config.theme??"auto",a=le(s,this._teamColor(t),this.hass?.themes?.darkMode),r=Object.entries(a).map(([i,p])=>`${i}:${p}`).join(";"),o=this._config.view==="tabs"?this._tab:this._config.view??"game",l=this._teams();return this._config.view==="compact"&&l.length>1?c`<ha-card style=${r} class="compact-card multi"
        >${this._compactOrder(l).map(i=>{let p=this._state(i);if(!p)return g;let m=()=>this._moreInfoFor(i);return c`<div
            class="compact-row"
            tabindex="0"
            role="button"
            aria-label=${`${p.attributes?.team_name??"Game"}: more details`}
            @click=${m}
            @keydown=${u=>(u.key==="Enter"||u.key===" ")&&m()}
          >
            ${this._renderCompact(p.state,p.attributes??{})}
          </div>`})}</ha-card
      >`:this._config.view==="compact"?c`<ha-card
        style=${r}
        class="compact-card"
        @click=${this._moreInfo}
        tabindex="0"
        role="button"
        aria-label=${`${t.team_name??"Game"}: more details`}
        @keydown=${i=>(i.key==="Enter"||i.key===" ")&&this._moreInfo()}
        >${this._renderCompact(e.state,t)}</ha-card
      >`:c`<ha-card style=${r} class=${this._pulse?"pulse":""}>
      ${this._confetti?this._renderConfetti():g}
      ${s==="team"&&t.team_logo&&!this._broken.has(t.team_logo)?c`<img
              class="watermark"
              src=${t.team_logo}
              alt=""
              referrerpolicy="no-referrer"
              @error=${()=>this._broken=new Set([...this._broken,t.team_logo])}
            />`:g}
      <div class="content">
        ${l.length>1?this._renderTeamChips(l):g}
        ${this._config.view==="tabs"?this._renderTabs():g}
        ${o==="standings"?this._renderStandings(t):o==="stats"?this._renderStats(t):o==="round"?this._renderRound(t):this._renderGame(e.state,t)}
      </div>
    </ha-card>`}_renderTeamChips(e){let t=this._entity,s=a=>{let r=a?.attributes??{};if(a?.state==="IN"){let o=Number(r.quarter)||0;return[`${r.team_score??0}-${r.opponent_score??0}${o?` \xB7 ${o>=5?"OT":`Q${o}`}`:""}`,!0]}if(a?.state==="PRE"&&r.date){let{lang:o,tz:l}=this._locale();return[`${new Intl.DateTimeFormat(o,{weekday:"short",timeZone:l}).format(new Date(r.date))} ${this._fmtTime(r.date)}`,!1]}return a?.state==="POST"&&r.team_score!=null?[`${r.team_winner?"W":"L"} ${r.team_score}-${r.opponent_score}`,!1]:["No game",!1]};return c`<div
      class="teams n${e.length}"
      role="tablist"
      aria-label="Teams"
    >
      ${e.map(a=>{let r=this._state(a),o=r?.attributes??{},[l,i]=s(r),p=a===t;return c`<button
          role="tab"
          class="team-chip ${p?"on":""}"
          aria-selected=${p?"true":"false"}
          @click=${()=>{a!==this._entity&&(this._team=a,this._round=null,this._vsCode=null)}}
        >
          ${this._crest(o.team_logo,o.team_abbr??"?","")}
          <span class="tc-text">
            <span class="tc-code">${o.team_abbr??"?"}</span>
            <span class="tc-status ${i?"live":""}"
              >${i?c`<span class="dot"></span>`:g}${l}</span
            >
          </span>
        </button>`})}
    </div>`}_compactOrder(e){let t=s=>{let a=this._state(s),r=a?.attributes?.date?Date.parse(a.attributes.date):1/0;return[a?.state==="IN"?0:a?.state==="PRE"?1:2,r]};return[...e].sort((s,a)=>{let[r,o]=t(s),[l,i]=t(a);return r-l||o-i})}_renderTabs(){let e=[["game","Game"],["standings","Standings"],["stats","Stats"]];return this._config.show_round_tab!==!1&&e.push(["round","Round"]),c`<div class="tabs" role="tablist">
      ${e.map(([t,s])=>c`<button
            role="tab"
            aria-selected=${this._tab===t?"true":"false"}
            @click=${()=>this._tab=t}
          >
            ${s}
          </button>`)}
    </div>`}_renderGame(e,t){if(e==="NOT_FOUND"||!t.team_abbr)return c`<div class="empty-state">
        ${t.api_message??"No game found for this team."}
      </div>`;let s=t.competition??"EuroLeague",a=t.round_name??(t.round?`Round ${t.round}`:""),r;if(e==="IN")r=c`<span class="pill live"
        ><span class="dot"></span>LIVE${t.clock?` \xB7 ${t.clock}`:""}</span
      >`;else if(e==="POST"){let o=t.team_winner===!0;r=c`<span class="pill ${o?"win":"loss"}"
        >${t.clock??"Final"} · ${o?"W":"L"}</span
      >`}else r=c`<span class="pill countdown">${this._kickoffIn(t)}</span>`;return c`
      <div class="head">
        <span class="eyebrow"
          >${de.includes(t.phase_code)&&a?a:`${s}${a?` \xB7 ${a}`:""}`}</span
        >
        ${r}
      </div>
      ${this._renderMatchup(e,t)} ${this._renderSeries(e,t)}
      ${e==="PRE"?t.phase_code==="FF"?this._renderRoad(t):this._renderPreCompare(t):this._renderQuarters(e,t)}
      ${e==="PRE"?this._renderH2H(t):this._renderFlow(e,t)}
      ${e==="IN"?this._renderSituation(t):g}
      ${e==="IN"?this._renderPlays(t):g}
      ${e!=="PRE"?this._renderPlayers(e,t):g}
      ${e==="POST"?this._renderBars(t):g}
      ${e==="POST"&&this._config.show_shot_chart!==!1?this._renderShots(t):g}
      ${e==="POST"?this._renderOfficials(t):g}
      ${this._renderFoot(e,t)}
    `}_side(e,t){return{code:e[`${t}_abbr`],name:e[`${t}_name`],logo:e[`${t}_logo`],record:e[`${t}_record`],position:e[`${t}_position`],homeaway:e[`${t}_homeaway`],score:e[`${t}_score`],seed:e[`${t}_seed`]}}_renderMatchup(e,t){let s=this._side(t,"team"),a=this._side(t,"opponent"),[r,o]=s.homeaway==="away"?[a,s]:[s,a],l=m=>{if(m.seed&&de.includes(t.phase_code)){let u=`${m.seed}${T(m.seed)} seed`;return t.neutral_site?u:[u,m.homeaway==="home"?"Home":"Away"].join(" \xB7 ")}return e==="PRE"?[m.position?`${m.position}${T(m.position)}`:null,m.record].filter(Boolean).join(" \xB7 "):[m.record,m.homeaway==="home"?"Home":"Away"].filter(Boolean).join(" \xB7 ")},i=m=>c`<div class="team">
        ${this._crest(m.logo,m.code)}
        <div class="team-name" title=${m.name}>${m.name}</div>
        <div class="team-sub">${l(m)}</div>
      </div>`,p;if(e==="PRE"&&t.date)p=c`<div class="when">
        <span class="day">${this._fmtDay(t.date)}</span>
        <span class="time">${this._fmtTime(t.date)}</span>
      </div>`;else{let m=r.score??0,u=o.score??0,h=r===s?"left":"right",v=f=>this._pulse&&f===h?"pop":"";p=c`<div
        class="score"
        aria-label=${`${r.name} ${m}, ${o.name} ${u}`}
      >
        <span class="${m<u?"trailing":""} ${v("left")}">${m}</span
        ><span class="sep">–</span
        ><span class="${u<m?"trailing":""} ${v("right")}">${u}</span>
        ${this._pulse?c`<span class="plus ${h}" aria-hidden="true">+${this._pulse}</span>`:g}
      </div>`}return c`<div class="matchup">
      ${i(r)}${p}${i(o)}
    </div>`}_renderQuarters(e,t){let s=t.quarter_scores;if(!s?.team?.length&&!s?.opponent?.length)return g;let a=Math.max(4,s.team?.length??0,s.opponent?.length??0),r=Array.from({length:a},(u,h)=>h<4?`Q${h+1}`:a>5?`OT${h-3}`:"OT"),o=e==="IN"?(t.quarter??0)-1:-1,l=this._side(t,"team"),i=this._side(t,"opponent"),p=l.homeaway==="away"?[[i,s.opponent],[l,s.team]]:[[l,s.team],[i,s.opponent]],m=`grid-template-columns: 1.3fr repeat(${a}, minmax(0, 1fr))`;return c`<div class="panel quarters" style=${m}>
      <span></span>
      ${r.map((u,h)=>c`<span class="label ${h===o?"current":""}">${u}</span>`)}
      ${p.map(([u,h])=>c`<span class="name">${u.code}</span> ${r.map((v,f)=>h?.[f]===void 0||h?.[f]===null?c`<span class="empty">–</span>`:c`<span class=${f===o?"current":""}
                    >${h[f]}</span
                  >`)}`)}
    </div>`}_renderPreCompare(e){let t=this._state(this._standingsId())?.attributes?.table??[],s=y=>t.find(A=>A.code===y)??{},a=this._side(e,"team"),r=this._side(e,"opponent"),[o,l]=a.homeaway==="away"?[r,a]:[a,r],i=s(o.code),p=s(l.code),m=i.last5??(o===a?e.team_form:e.opponent_form),u=p.last5??(l===a?e.team_form:e.opponent_form);if(!m&&!t.length)return g;let h=(y,A)=>y==null||A==null||y===A?["",""]:y>A?["lead","trail"]:["trail","lead"],v=y=>{let A=/^(\d+)-(\d+)$/.exec(y??"");if(!A)return null;let k=Number(A[1])+Number(A[2]);return k?Number(A[1])/k:null},f=y=>(Array.isArray(y)?y:String(y??"").split("")).filter(A=>A==="W").length,$=h(m?f(m):null,u?f(u):null),b=h(v(i.home_record),v(p.away_record)),w=h(v(i.last10),v(p.last10)),_=h(i.point_diff??null,p.point_diff??null);return c`<div class="panel compare">
      <span class=${$[0]}>${this._form(m)}</span
      ><span class="mid">Last 5</span
      ><span class="r ${$[1]}">${this._form(u)}</span>
      ${t.length?c`<span class=${b[0]}>${i.home_record??"\u2013"}</span
              ><span class="mid">Home / Away</span
              ><span class="r ${b[1]}">${p.away_record??"\u2013"}</span>
              <span class=${w[0]}>${i.last10??"\u2013"}</span
              ><span class="mid">Last 10</span
              ><span class="r ${w[1]}">${p.last10??"\u2013"}</span>
              <span class=${_[0]}>${E(i.point_diff)}</span
              ><span class="mid">Point diff</span
              ><span class="r ${_[1]}">${E(p.point_diff)}</span>`:g}
    </div>`}_renderPlays(e){let t=this._config.play_by_play_rows??4,s=(e.play_by_play??[]).slice(0,t);if(!t||!s.length)return g;let a=e.run,r=a?.points?`${a.side==="team"?e.team_abbr:e.opponent_abbr} on a ${a.points}-0 run`:"";return c`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0">Play-by-play</span>
        ${r?c`<span class="run">${r}</span>`:g}
      </div>
      <div class="plays">
        ${s.map(o=>c`<div class="play ${o.scoring?"scoring":""}">
              <span class="t">${o.clock??""}</span
              ><span class="text">${o.text}</span
              ><span class="sc">${o.scoring&&o.score?o.score:""}</span>
            </div>`)}
      </div>
    </div>`}_renderPlayers(e,t){let s=t.top_players?.team??[];if(!s.length)return g;let a=s.slice(0,e==="IN"?3:4);return c`<div>
      <div class="section-title">
        ${e==="IN"?"Leaders":"Top performers"} (PIR)
      </div>
      <div class="players">
        <span class="h">Player</span><span class="h">PTS</span
        ><span class="h">REB</span><span class="h">AST</span
        ><span class="h">PIR</span>
        ${a.map(r=>c`<span class="pname"
                ><b>${r.name}</b> <span class="num">#${r.number}</span></span
              >
              <span class="n">${r.points??"\u2013"}</span
              ><span class="n">${r.rebounds??"\u2013"}</span
              ><span class="n">${r.assists??"\u2013"}</span
              ><span class="n">${r.pir??"\u2013"}</span>`)}
      </div>
    </div>`}_renderBars(e){let t=e.game_stats?.team,s=e.game_stats?.opponent;if(!t||!s)return g;let r=[["2P%",t.fg2_pct,s.fg2_pct,`${t.fg2} vs ${s.fg2}`,1],["3P%",t.fg3_pct,s.fg3_pct,`${t.fg3} vs ${s.fg3}`,1],["FT%",t.ft_pct,s.ft_pct,`${t.ft} vs ${s.ft}`,1],["Rebounds",t.rebounds,s.rebounds,"",0],["Assists",t.assists,s.assists,"",0],["Turnovers",t.turnovers,s.turnovers,"",0]].filter(([,o,l])=>typeof o=="number"&&typeof l=="number");return r.length?c`<div>
      <div class="section-title">${e.team_abbr} vs ${e.opponent_abbr}</div>
      <div class="bars">
        ${r.map(([o,l,i,p,m])=>{let u=l+i>0?100*l/(l+i):50;return c`<span class="l">${l.toFixed(m)}</span>
            <div title=${p}>
              <div class="bar-label">${o}</div>
              <div class="bar">
                <span class="us" style=${`width:${u.toFixed(1)}%`}></span
                ><span class="them"></span>
              </div>
            </div>
            <span>${i.toFixed(m)}</span>`})}
      </div>
    </div>`:g}_renderFoot(e,t){let s=[];return t.neutral_site&&s.push("Neutral venue"),t.venue&&s.push(et(t.venue)),e!=="PRE"&&t.attendance&&s.push(`${Number(t.attendance).toLocaleString(this._locale().lang)} fans`),e==="PRE"&&t.capacity&&s.push(`${Number(t.capacity).toLocaleString(this._locale().lang)} seats`),e==="IN"&&(t.team_fouls??null)!==null&&s.push(`Fouls ${t.team_fouls}\u2013${t.opponent_fouls}`),e==="POST"&&t.next_game?.date&&s.push(`Next: ${t.next_game.homeaway==="home"?"vs":"@"} ${t.next_game.opponent_abbr}, ${this._fmtDay(t.next_game.date)}`),s.length?c`<div class="foot">${s.join(" \xB7 ")}</div>`:g}_moreInfoFor(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}_renderCompact(e,t){if(e==="NOT_FOUND"||!t.team_abbr)return c`<div class="compact">
        <div class="cm">
          <span class="cs">${t.api_message??"No game found."}</span>
        </div>
      </div>`;let s=this._side(t,"team"),a=this._side(t,"opponent"),[r,o]=s.homeaway==="away"?[a,s]:[s,a],l=h=>h.logo&&!this._broken.has(h.logo)?c`<img
            class="c-crest"
            src=${h.logo}
            alt=""
            referrerpolicy="no-referrer"
            @error=${()=>this._broken=new Set([...this._broken,h.logo])}
          />`:c`<span class="c-crest fallback">${h.code}</span>`,i,p,m,u=t.round_name??(t.round?`Round ${t.round}`:"");if(e==="PRE")i=c`<span class="cmain">${r.code} vs ${o.code}</span>`,p=[t.date?`${this._fmtDay(t.date)} \xB7 ${this._fmtTime(t.date)}`:"",u].filter(Boolean).join(" \xB7 "),m=c`<span class="pill countdown">${this._kickoffIn(t)}</span>`;else{let h=r.score??0,v=o.score??0;if(i=c`<span class="cmain score-line"
        >${r.code} <b class=${h<v?"trailing":""}>${h}</b> –
        <b class=${v<h?"trailing":""}>${v}</b> ${o.code}</span
      >`,e==="IN")p=t.last_play??u,m=c`<span class="pill live"
          ><span class="dot"></span>${t.clock??"LIVE"}</span
        >`;else{let f=t.team_winner===!0;p=t.series?.status??(t.next_game?.date?`Next: ${t.next_game.homeaway==="home"?"vs":"@"} ${t.next_game.opponent_abbr}, ${this._fmtDay(t.next_game.date)}`:u),t.series?.status&&(p=`${u} \xB7 ${p}`),m=c`<span class="pill ${f?"win":"loss"}"
          >Final · ${f?"W":"L"}</span
        >`}}return c`<div class="compact">
      <div class="crests">${l(r)}${l(o)}</div>
      <div class="cm">${i}<span class="cs">${p}</span></div>
      ${m}
    </div>`}_renderSituation(e){let t=e.timeouts_left??null,s=e.quarter_fouls??null;if(!t&&!s)return g;let a=this._side(e,"team"),[r,o]=a.homeaway==="away"?["opponent","team"]:["team","opponent"],l=Number(e.quarter)||0,i=l>=5?1:l>=3?3:2,p=(h,v)=>{let f=t?.[h]??0;return c`<span
        class="tdots ${v}"
        role="img"
        aria-label=${`${f} of ${i} timeouts left`}
        >${Array.from({length:i},($,b)=>c`<span class="tdot ${b<f?"on":""}"></span>`)}</span
      >`},m=h=>e.bonus===h||e.bonus==="both"?c`<span class="bonus">BONUS</span>`:g,u=l>=5?"OT":l?`Q${l}`:"";return c`<div class="panel situation">
      ${t?c`${p(r,"start")}<span class="mid">Timeouts left</span
              >${p(o,"end")}`:g}
      ${s?c`<span class="fl"><b>${s[r]??0}</b>${m(r)}</span
              ><span class="mid">Team fouls${u?` \xB7 ${u}`:""}</span
              ><span class="fl end">${m(o)}<b>${s[o]??0}</b></span>`:g}
    </div>`}_renderOfficials(e){let t=e.coaches,s=e.referees??[];if(!t&&!s.length)return g;let r=this._side(e,"team").homeaway==="away"?["opponent","team"]:["team","opponent"],o=t?r.map(l=>t[l]).filter(Boolean):[];return c`<div class="officials">
      ${o.length?c`<span class="k">Coaches</span><span>${o.join(" \xB7 ")}</span>`:g}
      ${s.length?c`<span class="k">Referees</span><span>${s.join(", ")}</span>`:g}
    </div>`}_renderConfetti(){return c`<div class="confetti" aria-hidden="true">
      ${[[6,0,7,0],[14,.15,5,1],[23,.05,8,0],[31,.3,6,1],[40,.1,7,0],[48,.25,5,1],[57,0,8,0],[65,.2,6,1],[73,.35,7,0],[81,.1,5,1],[89,.28,8,0],[95,.05,6,1],[10,.45,6,0],[36,.5,5,1],[61,.42,7,0],[86,.55,6,1]].map(([t,s,a,r])=>c`<i
            class=${r?"alt":""}
            style=${`left:${t}%;animation-delay:${s}s;width:${a}px;height:${a*(r?1:1.6)}px`}
          ></i>`)}
    </div>`}_renderSeries(e,t){let s=t.series;if(!s?.games?.length)return g;let a=s.best_of??5,r=Array.from({length:a},(o,l)=>s.games[l]);return c`<div class="panel series">
      <div class="head">
        <b class="series-status">${s.status}</b>
        <span class="eyebrow">Best of ${a}</span>
      </div>
      <div class="series-games">
        ${r.map((o,l)=>{if(!o)return c`<div class="sg none">
              <span class="n">G${l+1}</span
              ><span class="r">${s.decided?"not needed":"if needed"}</span>
            </div>`;if(!o.played){let i=o.game_number===s.game_number&&e!=="POST";return c`<div class="sg ${i?"current":""}">
              <span class="n">G${l+1}</span
              ><span class="r">${o.date?this._fmtDay(o.date):""}</span>
            </div>`}return c`<div
            class="sg ${o.game_number===s.game_number?"current":""}"
          >
            <span class="n">G${l+1}</span
            ><span class="r"
              ><span class="chip small ${o.won?"W":"L"}"
                >${o.won?"W":"L"}</span
              >${o.team_score}-${o.opponent_score}</span
            >
          </div>`})}
      </div>
    </div>`}_renderRoad(e){let t=this._state(this._standingsId())?.attributes??{},s=t.bracket??null,a=t.table??[];if(!s)return g;let r=this._side(e,"team"),o=this._side(e,"opponent"),[l,i]=r.homeaway==="away"?[o,r]:[r,o],p=($,b)=>{if(!b?.played)return"\u2013";let w=b.home===$,_=w?b.away:b.home,[y,A]=w?[b.home_score,b.away_score]:[b.away_score,b.home_score];return`${y>A?"W":"L"} ${y}-${A} ${_}`},m=$=>s.final_four?.semifinals?.find(b=>b.home===$||b.away===$),u=$=>{let b=(s.playoffs??[]).find(y=>y.top?.code===$||y.bottom?.code===$);if(!b)return"\u2013";let[w,_]=b.top.code===$?[b.top,b.bottom]:[b.bottom,b.top];return`${w.wins}-${_?.wins??0} ${_?.code??""}`},h=$=>{let b=a.find(w=>w.code===$);return b?`${b.wins}-${b.losses}`:"\u2013"},f=[.../Championship/.test(e.round_name??"")?[["Semifinal",p(l.code,m(l.code)),p(i.code,m(i.code))]]:[],["Playoffs",u(l.code),u(i.code)],["Regular season",h(l.code),h(i.code)]];return c`<div class="panel compare">
      ${f.map(([$,b,w])=>c`<span>${b}</span><span class="mid">${$}</span><span class="r">${w}</span>`)}
    </div>`}_renderBracket(e){let t=e.bracket;if(t.knockout?.length)return this._renderKnockout(e);let s=e.team_abbr,a=t.seeds??{},r=(i,p,m,u)=>c`<div class="bside ${m?"w":"dim"}">
        <span class="seed">${u??a[i]??""}</span
        >${this._mini(i,e)}<span class="c">${i}</span
        ><span class="s">${p??""}</span>
      </div>`,o=(i,p)=>c`<div class="bbox ${i.home===s||i.away===s?"me":""}">
        <div class="bl">${p}</div>
        ${r(i.home,i.played?i.home_score:null,i.winner===i.home)}
        ${r(i.away,i.played?i.away_score:null,i.winner===i.away)}
      </div>`,l=t.final_four??{};return c`
      ${t.play_in?.length?c`<div>
              <div class="section-title">Play-in</div>
              <div class="bgrid three">
                ${t.play_in.map(i=>o(i,i.label??"Play-in"))}
              </div>
            </div>`:g}
      ${t.playoffs?.length?c`<div>
              <div class="section-title">
                Playoffs · best of ${t.playoffs[0].best_of??5}
              </div>
              <div class="bgrid">
                ${t.playoffs.map(i=>{let p=i.top?.code===s||i.bottom?.code===s,m=i.winner?`${i.winner} win ${Math.max(i.top.wins,i.bottom?.wins??0)}-${Math.min(i.top.wins,i.bottom?.wins??0)}`:i.top.wins===(i.bottom?.wins??0)?`Tied ${i.top.wins}-${i.top.wins}`:`${i.top.wins>(i.bottom?.wins??0)?i.top.code:i.bottom.code} lead ${Math.max(i.top.wins,i.bottom?.wins??0)}-${Math.min(i.top.wins,i.bottom?.wins??0)}`;return c`<div class="bbox ${p?"me":""}">
                    <div class="bl">Playoff ${i.group} · ${m}</div>
                    ${r(i.top.code,i.top.wins,i.winner===i.top.code,i.top.seed)}
                    ${i.bottom?r(i.bottom.code,i.bottom.wins,i.winner===i.bottom.code,i.bottom.seed):g}
                  </div>`})}
              </div>
            </div>`:g}
      ${l.semifinals?.length||l.final?c`<div>
              <div class="head" style="margin-bottom:6px">
                <span class="section-title" style="margin:0">Final Four</span>
                <span class="foot">${l.venue?et(l.venue):""}</span>
              </div>
              <div class="bgrid">
                ${(l.semifinals??[]).map(i=>o(i,`Semifinal${i.date?` \xB7 ${this._fmtShort(i.date)}`:""}`))}
              </div>
              ${l.final?c`<div style="margin-top:6px">${o(l.final,`Championship game${l.final.date?` \xB7 ${this._fmtShort(l.final.date)}`:""}`)}</div>`:g}
              ${l.third_place?c`<div style="margin-top:6px">${o(l.third_place,"Third place")}</div>`:g}
            </div>`:g}
    `}_renderKnockout(e){let t=e.team_abbr,s=e.bracket.knockout,a=(o,l)=>c`<div class="bside ${l?"w":"dim"}">
        <span class="seed">${o.seed??""}</span>${this._mini(o.code,e)}<span
          class="c"
          >${o.code}</span
        ><span class="s">${o.wins}</span>
      </div>`,r=o=>{let l=o.top.wins,i=o.bottom?.wins??0;return o.winner?`${o.winner} win ${Math.max(l,i)}-${Math.min(l,i)}`:l===i?l?`Tied ${l}-${i}`:`Best of ${o.best_of}`:`${l>i?o.top.code:o.bottom.code} lead ${Math.max(l,i)}-${Math.min(l,i)}`};return c`${s.map(o=>{let l=Math.max(0,(o.size??0)-o.series.length),i=[...o.series.map((p,m)=>{let u=p.top?.code===t||p.bottom?.code===t;return c`<div class="bbox ${u?"me":""}">
            <div class="bl">${o.size>1?`${m+1} \xB7 `:""}${r(p)}</div>
            ${a(p.top,p.winner===p.top.code)}
            ${p.bottom?a(p.bottom,p.winner===p.bottom.code):g}
          </div>`}),...Array.from({length:l},()=>c`<div class="bbox tbd">
              <div class="bl">To be decided</div>
            </div>`)];return c`<div>
        <div class="section-title">${o.name} · best of ${o.best_of}</div>
        <div class="bgrid ${o.size===1?"one":""}">${i}</div>
      </div>`})}`}_roundDays(e){let{lang:t,tz:s}=this._locale(),a=new Intl.DateTimeFormat(t,{weekday:"long",day:"numeric",month:"short",timeZone:s}),r=[];for(let o of e){let l=o.date?a.format(new Date(o.date)):"",i=r.at(-1);i&&i[0]===l?i[1].push(o):r.push([l,[o]])}return r}_fmtRange(e){if(!e.length)return"";let t=[...e].sort(),{lang:s,tz:a}=this._locale(),r=new Intl.DateTimeFormat(s,{day:"numeric",month:"short",timeZone:a}),o=new Date(t.at(0)),l=new Date(t.at(-1));return r.format(o)===r.format(l)?r.format(o):typeof r.formatRange=="function"?r.formatRange(o,l):`${r.format(o)} \u2013 ${r.format(l)}`}_fmtShort(e){let{lang:t,tz:s}=this._locale();return new Intl.DateTimeFormat(t,{day:"numeric",month:"short",timeZone:s}).format(new Date(e))}_mini(e,t){let s=(t.table??[]).find(a=>a.code===e)?.crest??t.scoreboard?.crests?.[e];return s&&!this._broken.has(s)?c`<img
          class="mini-crest"
          src=${s}
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          @error=${()=>this._broken=new Set([...this._broken,s])}
        />`:c`<span class="mini-crest fallback" aria-hidden="true"></span>`}_renderStandings(e){let s=this._state(this._standingsId())?.attributes??{},a=s.table??[],r=s.bracket?.playoffs?.length||s.bracket?.play_in?.length||s.bracket?.knockout?.length?s.bracket:null;if(!a.length&&!r)return c`<div class="empty-state">
        Standings aren't available yet.
      </div>`;let o=r&&this._standingsTab==="bracket",l=r?.champion;return c`
      <div class="head">
        <span class="eyebrow"
          >${s.competition??"EuroLeague"}
          ${r?`${Ct(s.season)} \xB7 postseason`:s.group?`Group ${s.group}`:"standings"}</span
        >
        ${l?c`<span class="pill live">Champion ${l}</span>`:c`<span class="pill"
                >${s.round?`After round ${s.round}`:""}</span
              >`}
      </div>
      ${r?c`<div class="subtabs" role="tablist">
              ${["bracket","table"].map(i=>c`<button
                    role="tab"
                    aria-selected=${this._standingsTab===i?"true":"false"}
                    @click=${()=>this._standingsTab=i}
                  >
                    ${i==="bracket"?"Bracket":"Table"}
                  </button>`)}
            </div>`:g}
      ${o?this._renderBracket({...s,team_abbr:e.team_abbr??s.team_abbr}):this._renderTable(e,s,a)}
    `}_renderTable(e,t,s){let a=e.team_abbr??t.team_abbr,r=t.group??null,o=r?s.filter(h=>h.group===r):s,l=t.lines?.playoffs??6,i=t.lines?t.lines.play_in??null:10,p=o,m=this._config.standings_rows;if(m&&m<o.length){let h=Math.max(0,o.findIndex(f=>f.code===a)),v=Math.min(Math.max(0,h-Math.floor(m/2)),o.length-m);p=o.slice(v,v+m)}let u=(h,v)=>!p[v+1]||h.position!==l&&h.position!==i?g:c`<div class="cutline" role="presentation">
        <span></span
        >${h.position===l?"Playoff line":"Play-in line"}<span
        ></span>
      </div>`;return c`
      <div class="standings" role="table">
        <div class="srow header" role="row">
          <span>#</span><span>Team</span><span class="num">W-L</span
          ><span class="num">+/−</span><span class="num">Last 5</span>
        </div>
        ${p.map((h,v)=>c`<div class="srow ${h.code===a?"me":""}" role="row">
                <span class="pos ${h.zone??""}">${h.position}</span>
                <span class="tn"
                  >${h.crest&&!this._broken.has(h.crest)?this._crest(h.crest,h.code,""):g}<span
                    >${h.name}</span
                  ></span
                >
                <span class="num">${h.wins}-${h.losses}</span>
                <span class="num">${E(h.point_diff)}</span>
                ${this._form(h.last5,!0)}
              </div>
              ${u(h,v)}`)}
      </div>
      <div class="legend">
        <span
          ><i style="background:var(--elt-zone-playoffs)"></i>Playoffs
          (1–${l})</span
        >
        ${i?c`<span
                ><i style="background:var(--elt-zone-playin)"></i>Play-in
                (${l+1}–${i})</span
              >`:g}
      </div>
    `}_renderH2H(e){let t=e.head_to_head;if(!t?.meetings?.length)return g;let s=t.wins===t.losses?`Level ${t.wins}-${t.losses}`:`${t.wins>t.losses?e.team_abbr:t.opponent_abbr} leads ${Math.max(t.wins,t.losses)}-${Math.min(t.wins,t.losses)}`;return c`<div>
      <div class="head" style="margin-bottom:4px">
        <span class="section-title" style="margin:0"
          >Head to head · last ${t.meetings.length}</span
        >
        <span style="font-size:13px">${s}</span>
      </div>
      <div class="h2h">
        ${t.meetings.map(a=>{let[r,o,l,i]=a.homeaway==="home"?[e.team_abbr,a.team_score,t.opponent_abbr,a.opponent_score]:[t.opponent_abbr,a.opponent_score,e.team_abbr,a.team_score];return c`<div class="h2h-row">
            <span class="d">${a.date?this._fmtDate(a.date):""}</span>
            <span
              ><span class=${o>i?"w":"dim"}>${r} ${o}</span> –
              <span class=${i>o?"w":"dim"}>${i} ${l}</span></span
            >
            <span class="chip ${a.won?"W":"L"}">${a.won?"W":"L"}</span>
          </div>`})}
      </div>
      <div class="foot" style="margin-top:6px">
        Average margin ${E(t.average_margin)}
      </div>
    </div>`}_fmtDate(e){let{lang:t,tz:s}=this._locale();return new Intl.DateTimeFormat(t,{day:"numeric",month:"short",year:"numeric",timeZone:s}).format(new Date(e))}_renderFlow(e,t){let s=t.score_flow,a=s?.team??[],r=s?.opponent??[];if(a.length<2)return g;let o=a.map((k,z)=>k-(r[z]??0)),l=Math.max(40,o.length-1),i=400,p=140,m=Math.max(5,...o),u=Math.max(5,...o.map(k=>-k)),h=8+(p-16)*m/(m+u),v=(p-16)/(m+u),f=k=>(k/l*i).toFixed(1),$=k=>(h-k*v).toFixed(1),b=o.map((k,z)=>`${f(z)},${$(k)}`).join(" "),w=`M 0,${h.toFixed(1)} L ${o.map((k,z)=>`${f(z)},${$(k)}`).join(" L ")} L ${f(o.length-1)},${h.toFixed(1)} Z`,_=[10,20,30,...l>40?[40]:[]],y=`flow-${t.game_code??"x"}`,A=`Score flow: largest ${t.team_abbr} lead ${s.largest_lead??0}, largest ${t.opponent_abbr} lead ${s.largest_deficit??0}`;return c`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0">Score flow</span>
        <span class="legend">
          <span
            ><i style="background:var(--elt-accent)"></i>${t.team_abbr}
            ahead</span
          >
          <span
            ><i style="background:var(--elt-other)"></i>${t.opponent_abbr}
            ahead</span
          >
        </span>
      </div>
      <svg
        class="chart"
        viewBox="0 0 ${i} ${p+14}"
        role="img"
        aria-label=${A}
      >
        <defs>
          <clipPath id="${y}-up">
            <rect x="0" y="0" width=${i} height=${h}></rect>
          </clipPath>
          <clipPath id="${y}-dn">
            <rect x="0" y=${h} width=${i} height=${p}></rect>
          </clipPath>
        </defs>
        ${_.map(k=>U`<line class="grid" x1=${f(k)} y1="4" x2=${f(k)} y2=${p-4}></line>`)}
        <path d=${w} class="area-up" clip-path="url(#${y}-up)"></path>
        <path d=${w} class="area-down" clip-path="url(#${y}-dn)"></path>
        <line class="zero" x1="0" y1=${h} x2=${i} y2=${h}></line>
        <polyline class="flow" points=${b}></polyline>
        ${[1,2,3,4].map(k=>U`<text class="axis" x=${f(k*10-5)} y=${p+12} text-anchor="middle">Q${k}</text>`)}
      </svg>
      <div class="facts">
        <div class="tile small">
          <div class="k">Biggest lead</div>
          <div class="v">
            ${s.largest_lead?`+${s.largest_lead} \xB7 ${s.largest_lead_minute}'`:"\u2013"}
          </div>
        </div>
        <div class="tile small">
          <div class="k">${t.opponent_abbr} biggest</div>
          <div class="v">
            ${s.largest_deficit?`+${s.largest_deficit} \xB7 ${s.largest_deficit_minute}'`:"\u2013"}
          </div>
        </div>
        <div class="tile small">
          <div class="k">${e==="IN"?"Now":"Final margin"}</div>
          <div class="v">${E(o[o.length-1])}</div>
        </div>
      </div>
    </div>`}_renderStats(e){let s=this._state(this._statsId())?.attributes??{},a=s.per_game??{},r=this._state(this._standingsId())?.attributes??{},o=(r.table??[]).find(p=>p.code===(e.team_abbr??s.team_abbr)),l=this._statsTab==="shots"&&s.shot_zones?s.shot_zones.total_games>s.shot_zones.games?`${s.shot_zones.games} of ${s.shot_zones.total_games} games \xB7 ${s.shot_zones.attempts} shots`:`${s.shot_zones.games} games \xB7 ${s.shot_zones.attempts} shots`:this._statsTab==="players"&&s.roster?.players?.length?`${s.roster.players.length} players`:this._statsTab==="form"&&o?`${o.wins}-${o.losses} \xB7 ${o.position}${T(o.position)}`:(this._statsTab==="team"||this._statsTab==="vs")&&r.round?`After round ${r.round}`:a.games_played?`Per game \xB7 ${a.games_played} GP`:"",i=[["team","Team"],["form","Form"],["players","Players"],["shots","Shots"],["vs","Vs"]];return c`
      <div class="head">
        <span class="eyebrow"
          >${e.team_name??""} · ${Ct(s.season)}</span
        >
        <span class="pill">${l}</span>
      </div>
      <div class="subtabs" role="tablist">
        ${i.map(([p,m])=>c`<button
              role="tab"
              aria-selected=${this._statsTab===p?"true":"false"}
              @click=${()=>this._statsTab=p}
            >
              ${m}
            </button>`)}
      </div>
      ${this._statsTab==="form"?this._statsForm(s):this._statsTab==="vs"?this._statsVs(s,e,r.table??[]):this._statsTab==="players"?this._statsPlayers(s):this._statsTab==="shots"?this._statsShots(s):this._statsTeam(s)}
    `}_statsVs(e,t,s){let a=e.league_table??{},r=a.clubs??{},o=t.team_abbr??e.team_abbr;if(!o||!r[o]||Object.keys(r).length<2)return c`<div class="empty-state">
        The league table isn't available yet.
      </div>`;let l=new Set(a.lower_is_better??[]),i=x=>s.find(S=>S.code===x),p=Object.keys(r).filter(x=>x!==o).sort((x,S)=>(i(x)?.position??99)-(i(S)?.position??99)||x.localeCompare(S)),m=this._state(this._entity)?.state==="POST"?t.next_game??{}:t,u=m.opponent_abbr&&m.opponent_abbr!==o&&r[m.opponent_abbr]?m.opponent_abbr:null,h=this._vsCode&&this._vsCode!==o&&r[this._vsCode]?this._vsCode:u??p[0],v=x=>i(x)?.name??x,f=x=>{let S=i(x);return S?`${S.position}${T(S.position)} \xB7 ${S.wins}-${S.losses}`:""},$=(x,S)=>{let M=r[x]?.[S];return typeof M!="number"?null:Object.values(r).filter(C=>typeof C[S]=="number"&&(l.has(S)?C[S]<M:C[S]>M)).length+1},b=(x,S)=>x==="pir"?String(Math.round(S)):S.toFixed(1),w=(x,S,M)=>{let O=r[o][x],C=r[h][x];if(typeof O!="number"||typeof C!="number")return null;let Ot=M??(B=>b(x,B)),Nt=l.has(x)?O<C:O>C,It=l.has(x)?C<O:C>O,jt=(B,fe)=>B?c`<span class="vr ${B<=3?`top ${fe}`:""}"
              >${B}${T(B)}</span
            >`:c`<span></span>`;return{lBetter:Nt,rBetter:It,tpl:c`<span class="vv ${Nt?"b":""}">${Ot(O)}</span
          >${jt($(o,x),"l")}<span class="vk">${S}</span
          >${jt($(h,x),"r")}<span class="vv ${It?"b":""}"
            >${Ot(C)}</span
          >`}},_=[w("scored","Scored"),w("allowed","Allowed")].filter(Boolean),y=x=>typeof r[x].scored=="number"&&typeof r[x].allowed=="number"?Math.round((r[x].scored-r[x].allowed)*10)/10:null,A=y(o),k=y(h),z=Object.entries(q).map(([x,S])=>w(x,S)).filter(Boolean),at=z.filter(x=>x.lBetter).length,G=z.filter(x=>x.rBetter).length,rt=x=>{this._vsCode=x,this._vsOpen=!1},Mt=(x,S,M="")=>c`<button
        role="option"
        aria-selected=${x===h?"true":"false"}
        class=${x===h?"on":""}
        @click=${()=>rt(x)}
      >
        <span class="pos">${S}</span
        >${this._crest(i(x)?.crest,x,"")}<span class="nm"
          >${v(x)}</span
        >${M?c`<span class="when">${M}</span>`:g}
      </button>`,Lt=ce(this._config.theme??"auto",a.colors?.[h],this.hass?.themes?.darkMode);return c`<div
      class="vs"
      style=${Lt?`--elt-vs-other:${Lt}`:""}
    >
      <div class="vs-teams">
        <div class="vs-side">
          ${this._crest(i(o)?.crest,o)}
          <div>
            <div class="vs-name">${v(o)}</div>
            <div class="vs-sub">${f(o)}</div>
          </div>
        </div>
        <span class="vs-mid">VS</span>
        <div class="vs-pick">
          <button
            class="vs-side right"
            aria-haspopup="listbox"
            aria-expanded=${this._vsOpen?"true":"false"}
            aria-label=${`Compare with ${v(h)}. Change club`}
            @click=${()=>this._vsOpen=!this._vsOpen}
          >
            <div>
              <div class="vs-name">
                <span class="nm">${v(h)}</span
                ><span class="caret" aria-hidden="true">▾</span>
              </div>
              <div class="vs-sub">${f(h)}</div>
            </div>
            ${this._crest(i(h)?.crest,h)}
          </button>
          ${this._vsOpen?c`<div
                    class="vs-scrim"
                    @click=${()=>this._vsOpen=!1}
                  ></div>
                  <div
                    class="vs-list"
                    role="listbox"
                    aria-label="Clubs"
                    @keydown=${x=>x.key==="Escape"&&(this._vsOpen=!1)}
                  >
                    ${u?c`<div class="vs-group">Next opponent</div>
                            ${Mt(u,"",m.date?this._fmtDay(m.date):"")}`:g}
                    <div class="vs-group">By table position</div>
                    ${p.map(x=>Mt(x,String(i(x)?.position??"")))}
                  </div>`:g}
        </div>
      </div>
      ${_.length?c`<div>
              <div class="section-title">Points per game</div>
              <div class="vs-grid">
                ${_.map(x=>x.tpl)}
                ${A!==null&&k!==null?c`<span class="vv ${A>k?"b":""}"
                          >${E(A)}</span
                        ><span></span><span class="vk">Net</span><span></span
                        ><span class="vv ${k>A?"b":""}"
                          >${E(k)}</span
                        >`:g}
              </div>
            </div>`:g}
      <div>
        <div class="head" style="margin-bottom:6px">
          <span class="section-title" style="margin:0">League rank</span>
          <span style="font-size:13px"
            >Ahead: ${o} <b>${at}</b> · ${h} <b>${G}</b></span
          >
        </div>
        <div class="vs-grid panel">${z.map(x=>x.tpl)}</div>
        <div class="foot">
          The better side of each row is bold; for turnovers, fouls and points
          allowed, fewer is better.
        </div>
      </div>
    </div>`}_statsTeam(e){let t=e.per_game??{},s=e.league_ranks??{},a=e.attack_defence??null;if(!Object.keys(t).length&&!Object.keys(s).length)return c`<div class="empty-state">
        Season stats aren't available yet.
      </div>`;let r=[];if(a){let l=Math.min(a.allowed,a.scored,a.league_average)-8,i=Math.max(a.allowed,a.scored,a.league_average)+8,p=f=>((f-l)/(i-l)*380+10).toFixed(1),m=a.scored>=a.allowed,u=f=>f?` \xB7 ${f}${T(f)}`:"",h=`${a.scored} scored${u(a.scored_rank)}`,v=`${a.allowed} allowed${u(a.allowed_rank)}`;r.push(c`<div>
          <div class="head" style="margin-bottom:2px">
            <span class="section-title" style="margin:0">Points per game</span>
            <span style="font-size:13px">Net <b>${E(a.net)}</b></span>
          </div>
          <svg
            class="chart"
            viewBox="0 0 400 60"
            role="img"
            aria-label=${`Points per game: ${h}, ${v}, league average ${a.league_average}`}
          >
            <line class="track" x1="10" y1="32" x2="390" y2="32"></line>
            <line
              class="avg"
              x1=${p(a.league_average)}
              y1="20"
              x2=${p(a.league_average)}
              y2="44"
            ></line>
            <text
              class="axis"
              x=${p(a.league_average)}
              y="58"
              text-anchor="middle"
            >
              avg ${a.league_average}
            </text>
            <line
              class="span"
              x1=${p(a.allowed)}
              y1="32"
              x2=${p(a.scored)}
              y2="32"
            ></line>
            <circle class="ring" cx=${p(a.allowed)} cy="32" r="6"></circle>
            <circle class="dot" cx=${p(a.scored)} cy="32" r="6"></circle>
            <text
              class="label"
              x=${p(a.allowed)}
              y="16"
              text-anchor=${m?"end":"start"}
              dx=${m?8:-8}
            >
              ${v}
            </text>
            <text
              class="label"
              x=${p(a.scored)}
              y="16"
              text-anchor=${m?"start":"end"}
              dx=${m?-8:8}
            >
              ${h}
            </text>
          </svg>
        </div>`)}let o=Object.keys(q).filter(l=>s[l]);if(o.length)r.push(c`<div>
          <div class="head" style="margin-bottom:6px">
            <span class="section-title" style="margin:0">League rank</span>
            <span class="legend">
              <span
                ><i class="round" style="background:var(--elt-accent)"></i
                >${e.team_abbr??"Team"}</span
              >
              <span><i class="tick"></i>League avg</span>
            </span>
          </div>
          <div class="rankbars">
            ${o.map(l=>{let i=s[l],p=i.best-i.worst||1,m=Math.max(0,Math.min(100,(i.value-i.worst)/p*100)),u=Math.max(0,Math.min(100,(i.average-i.worst)/p*100)),h=i.rank<=3?"top":i.rank<=Math.ceil(i.teams/2)?"":"low",v=l==="pir"?0:1;return c`<span class="k">${q[l]}</span>
                <span class="v">${Number(i.value).toFixed(v)}</span>
                <span
                  class="rb"
                  role="img"
                  aria-label=${`${q[l]} ${i.value}, ${i.rank}${T(i.rank)} of ${i.teams}`}
                  ><span class="t"></span
                  ><span class="a" style=${`left:${u.toFixed(1)}%`}></span
                  ><span class="p" style=${`left:${m.toFixed(1)}%`}></span
                ></span>
                <span class="r ${h}"
                  >${i.rank}${T(i.rank)}</span
                >`})}
          </div>
          <div class="foot" style="margin-top:6px">
            Each bar runs from the league's worst to best; turnovers and fouls
            are flipped so right is always better.
          </div>
        </div>`);else if(Object.keys(t).length){let l=(i,p,m=1)=>c`<div class="tile">
          <div class="k">${i}</div>
          <div class="v">
            ${typeof p=="number"?p.toFixed(m):"\u2013"}
          </div>
        </div>`;r.push(c`<div class="tiles">
          ${l("Points",t.points)} ${l("Rebounds",t.rebounds)}
          ${l("Assists",t.assists)} ${l("2P%",t.fg2_pct)}
          ${l("3P%",t.fg3_pct)} ${l("PIR",t.pir,0)}
        </div>`)}return r}_statsRoster(e,t){let s=e.players,a=this._rosterSort,r=[...s].sort((u,h)=>(h.stats?.[a]??-1/0)-(u.stats?.[a]??-1/0)),o=this._rosterAll?r:r.slice(0,he),l=u=>t.filter(h=>h.name===u).sort((h,v)=>h.rank-v.rank).slice(0,2).map(h=>`${q[h.category]??et(h.category)} ${h.rank}${T(h.rank)}`).join(" \xB7 "),i=(u,h=!1)=>c`<span class="rv ${h?"b":""} ${u==null?"none":""}"
        >${u==null?"\u2013":u.toFixed(1)}</span
      >`,p=u=>{let h=u.stats??{},v=[u.number!=null?`#${u.number}`:null,u.position?String(u.position)[0]:null,u.country,u.height?`${u.height} cm`:null].filter(Boolean).join(" \xB7 "),f=[h.games?`${h.games} GP \xB7 ${h.minutes??"\u2013"} min`:"\u2013",u.joined?`joined ${this._fmtShort(u.joined)}`:null].filter(Boolean).join(" \xB7 "),$=l(u.name);return c`<div class="rrow">
        ${u.headshot&&!this._broken.has(u.headshot)?c`<img
                class="head-shot"
                src=${u.headshot}
                alt=""
                loading="lazy"
                referrerpolicy="no-referrer"
                @error=${()=>this._broken=new Set([...this._broken,u.headshot])}
              />`:c`<span class="head-shot fallback" aria-hidden="true"
                >${ge(u.name)}</span
              >`}
        <div class="rwho">
          <div class="rname">
            <span>${u.name}</span>${u.followed?c`<span class="star" role="img" aria-label="Followed"
                    >★</span
                  >`:g}${u.joined?c`<span class="new">NEW</span>`:g}
          </div>
          <div class="rsub">${v}</div>
          <div class="rsub">${f}</div>
          ${$?c`<div class="rbadge">${$}</div>`:g}
        </div>
        ${me.map(([b])=>i(h[b],b===a))}
      </div>`},m=[e.head_coach?["Head coach",e.head_coach]:null,e.assistants?.length?["Assistants",e.assistants.join(", ")]:null].filter(Boolean);return c`<div class="roster">
        <div class="rrow rhead">
          <span></span><span></span>
          ${me.map(([u,h])=>c`<button
                class=${u===a?"on":""}
                aria-pressed=${u===a?"true":"false"}
                aria-label=${`Sort by ${h}`}
                @click=${()=>this._rosterSort=u}
              >
                ${h}${u===a?" \u25BE":""}
              </button>`)}
        </div>
        ${o.map(p)}
        ${s.length>he?c`<button
                class="rmore"
                @click=${()=>this._rosterAll=!this._rosterAll}
              >
                ${this._rosterAll?"Show fewer":`Show all ${s.length} players`}
              </button>`:g}
      </div>
      ${m.length?c`<div>
              <div class="section-title">Coaching staff</div>
              <div class="officials staff">
                ${m.map(([u,h])=>c`<span class="k">${u}</span><span>${h}</span>`)}
              </div>
            </div>`:g}`}_statsPlayers(e){let t=e.team_leader_ranks??[];if(e.roster?.players?.length)return this._statsRoster(e.roster,t);let s=e.league_leaders??{},a=[];return t.length&&a.push(c`<div>
          <div class="section-title">Your players in the league leaders</div>
          <div class="leaders">
            ${t.slice(0,6).map(r=>{let o=s[r.category]?.[0],l=r.rank===1||!o?"League leader":`Leader: ${o.name} (${o.team}) ${o.value}`;return c`<div class="leader">
                ${r.image&&!this._broken.has(r.image)?c`<img
                        class="head-shot"
                        src=${r.image}
                        alt=""
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        @error=${()=>this._broken=new Set([...this._broken,r.image])}
                      />`:c`<span class="head-shot fallback" aria-hidden="true"
                        >${ge(r.name)}</span
                      >`}
                <span class="who"
                  ><b>${r.name}</b
                  ><span
                    >${q[r.category]??et(r.category)} ·
                    ${l}</span
                  ></span
                >
                <span class="num"
                  ><b>${r.value}</b
                  ><span class="rank ${r.rank<=3?"top":""}"
                    >${r.rank}${T(r.rank)}</span
                  ></span
                >
              </div>`})}
          </div>
        </div>`),a.length?a:c`<div class="empty-state">
          None of your players are in the league leaders yet.
        </div>`}_statsForm(e){let t=e.form??[];if(!t.length)return c`<div class="empty-state">No games played yet.</div>`;let s=[],a=i=>`${i.filter(p=>p.margin>0).length}-${i.filter(p=>p.margin<0).length}`,r=t.at(-1),o=0;for(let i of[...t].reverse()){if(i.margin>0!=r.margin>0)break;o+=1}let l=(i,p)=>c`<div class="fs">
        <div class="k">${i}</div>
        <div class="v">${p}</div>
      </div>`;if(s.push(c`<div class="fstrip">
        ${l("Streak",`${r.margin>0?"W":"L"}${o}`)}
        ${l("Last 5",a(t.slice(-5)))}
        ${l("Last 10",a(t.slice(-10)))}
        ${l("Home",a(t.filter(i=>i.homeaway==="home")))}
        ${l("Away",a(t.filter(i=>i.homeaway!=="home")))}
      </div>`),t.length){let i=Math.min(t.length,Me),p=400/i,m=p*t.length,u=t.length-i,h=Math.max(5,...t.map(_=>_.margin)),v=Math.max(5,...t.map(_=>-_.margin)),f=110/(h+v),$=16+h*f,b=$+v*f+16,w=t.reduce((_,y)=>_+y.margin,0)/t.length;s.push(c`<div>
          <div class="head" style="margin-bottom:6px">
            <span class="section-title" style="margin:0"
              >Season form · point margin</span
            >
            <span style="font-size:13px"
              >Avg <b>${E(Math.round(w*10)/10)}</b></span
            >
          </div>
          <div
            class="fscroll ${u?"more":""}"
            @scroll=${this._onFormScroll}
          >
            <svg
              class="chart"
              viewBox="0 0 ${m.toFixed(1)} ${b+14}"
              style=${`width:${(t.length/i*100).toFixed(2)}%`}
              role="img"
              aria-label=${`Point margin in ${t.length} games: ${t.filter(_=>_.margin>0).length} wins, ${t.filter(_=>_.margin<0).length} losses`}
            >
              <line class="zero" x1="0" y1=${$} x2=${m} y2=${$}></line>
              ${t.map((_,y)=>{let A=_.homeaway!=="home",k=Math.max(A?5:1.5,Math.abs(_.margin)*f),z=y*p+p*.15+(A?1:0),at=p*.7-(A?2:0),G=_.margin>0?$-k:$,rt=z+at/2;return U`<rect class="${_.margin>0?"win":"loss"} ${A?"away":""}" x=${z.toFixed(1)} y=${G.toFixed(1)} width=${at.toFixed(1)} height=${k.toFixed(1)} rx="2"><title>${`R${_.round} ${_.homeaway==="home"?"vs":"@"} ${_.opponent_abbr} ${_.team_score}-${_.opponent_score}`}</title></rect>
              <text class="val" x=${rt.toFixed(1)} y=${(_.margin>0?G-4:G+k+11).toFixed(1)} text-anchor="middle">${E(_.margin)}</text>
              <text class="axis" x=${rt.toFixed(1)} y=${b+12} text-anchor="middle">${_.opponent_abbr}</text>`})}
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
            ${u?c`<span class="earlier">‹ ${u} earlier · swipe</span>`:g}
          </div>
        </div>`)}return s}_statsShots(e){let t=e.shot_zones??null;if(!t?.zones)return c`<div class="empty-state">
        Shot locations aren't available yet.
      </div>`;let s=p=>t.zones[p]?.points_per_shot??0,a=p=>(.15+.75*Math.max(0,Math.min(1,(s(p)-.8)/.85))).toFixed(2),r=p=>t.zones[p]?.pct==null?"\u2013":`${Math.round(t.zones[p].pct)}%`,o=(p,m,u,h)=>U`<g>
        <rect class="tag" x=${p-120} y=${m-58} width="240" height="96" rx="18"></rect>
        <text class="tag-v" x=${p} y=${m-12} text-anchor="middle">${r(u)}</text>
        <text class="tag-k" x=${p} y=${m+26} text-anchor="middle">${t.zones[u]?.made??0}/${t.zones[u]?.attempts??0} · ${h}</text>
      </g>`,l="M -660 -157 L -660 141.5 A 675 675 0 0 0 660 141.5 L 660 -157 Z",i=ue.map(([p,m])=>`${m} ${r(p)}`).join(", ");return c`<div>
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
          aria-label=${`Season shooting by zone: ${i}`}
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
              style=${`fill-opacity:${a("above_break_three")}`}
            ></rect>
            <path class="bg" d=${l}></path>
            <path
              class="z"
              d=${l}
              style=${`fill-opacity:${a("mid_range")}`}
            ></path>
            <rect class="bg" x="-750" y="-157" width="90" height="298.5"></rect>
            <rect class="bg" x="660" y="-157" width="90" height="298.5"></rect>
            <rect
              class="z"
              x="-750"
              y="-157"
              width="90"
              height="298.5"
              style=${`fill-opacity:${a("corner_three")}`}
            ></rect>
            <rect
              class="z"
              x="660"
              y="-157"
              width="90"
              height="298.5"
              style=${`fill-opacity:${a("corner_three")}`}
            ></rect>
            <rect class="bg" x="-245" y="-157" width="490" height="580"></rect>
            <rect
              class="z"
              x="-245"
              y="-157"
              width="490"
              height="580"
              style=${`fill-opacity:${a("paint")}`}
            ></rect>
            <circle class="bg" cx="0" cy="0" r="125"></circle>
            <circle
              class="z"
              cx="0"
              cy="0"
              r="125"
              style=${`fill-opacity:${a("rim")}`}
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
          ${o(0,60,"rim","rim")} ${o(0,330,"paint","paint")}
          ${o(-450,330,"mid_range","mid")}
          ${o(0,820,"above_break_three","above break")}
        </svg>
        <div class="shot-legend">
          <span>Darker = more points per shot</span>
          <span class="sum"
            >Corners:
            ${t.zones.corner_three?.made??0}/${t.zones.corner_three?.attempts??0}
            · ${r("corner_three")}</span
          >
        </div>
      </div>
      <div class="zone-table">
        <span></span><span class="h">Zone</span><span class="h r">FG</span
        ><span class="h r">%</span><span class="h r">Pts/shot</span>
        ${ue.map(([p,m])=>c`<span class="sw" style=${`opacity:${a(p)}`}></span
              ><span>${m}</span
              ><span class="r dim"
                >${t.zones[p]?.made??0}/${t.zones[p]?.attempts??0}</span
              ><b class="r"
                >${t.zones[p]?.pct==null?"\u2013":`${t.zones[p].pct.toFixed(1)}%`}</b
              ><span class="r dim"
                >${t.zones[p]?.points_per_shot?.toFixed(2)??"\u2013"}</span
              >`)}
      </div>`}_renderRound(e){let t=this._state(this._standingsId())?.attributes??{},s=t.scoreboard??{},a=s.rounds??[];if(!a.length)return c`<div class="empty-state">
        The round's games aren't available yet.
      </div>`;let r=e.team_abbr??t.team_abbr,o=a.find(f=>f.round===e.round)??a.find(f=>f.round===s.current)??a[Math.floor(a.length/2)],l=a.find(f=>f.round===this._round)??o,i=a.indexOf(l),p=l.games.filter(f=>f.played).length,m=p===l.games.length?"results":p?"in progress":"fixtures",u=f=>{let $=s.crests?.[f];return $&&!this._broken.has($)?c`<img
            class="mini-crest"
            src=${$}
            alt=""
            loading="lazy"
            referrerpolicy="no-referrer"
            @error=${()=>this._broken=new Set([...this._broken,$])}
          />`:c`<span class="mini-crest fallback" aria-hidden="true"></span>`},h=(f,$,b,w)=>c`<div
        class="side ${w.played&&!b?"dim":""} ${w.played&&b?"w":""}"
      >
        ${u(f)}<span class="c">${f}</span
        ><span class="s">${w.played?$:""}</span>
      </div>`,v=f=>{let $=a[i+f];return c`<button
        class="nav"
        aria-label=${f<0?"Previous round":"Next round"}
        ?disabled=${!$}
        @click=${()=>$&&(this._round=$.round)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d=${f<0?"M10 3 L5 8 L10 13":"M6 3 L11 8 L6 13"}></path>
        </svg>
      </button>`};return c`
      <div class="head">
        <div class="round-nav">
          ${v(-1)}${l===o?c`<span class="round-title"
                  >Round ${l.round} · ${m}</span
                >`:c`<button
                  class="round-title back"
                  title="Back to round ${o.round}"
                  @click=${()=>this._round=null}
                >
                  Round ${l.round} · ${m}
                </button>`}${v(1)}
        </div>
        <span class="pill"
          >${this._fmtRange(l.games.map(f=>f.date).filter(Boolean))}</span
        >
      </div>
      ${this._roundDays(l.games).map(([f,$])=>c`${f?c`<div class="round-day">${f}</div>`:g}
            <div class="board">
              ${$.map(b=>{let w=b.home===r||b.away===r,_=w&&b.game_code===e.game_code&&this._state(this._entity)?.state==="IN",y=_?{...b,played:!0,home_score:b.home===r?e.team_score:e.opponent_score,away_score:b.home===r?e.opponent_score:e.team_score}:b,A=(y.home_score??0)>(y.away_score??0),k=b.date&&Date.parse(b.date)<=Date.now(),z=b.played?g:_?c`<span class="t live">${e.clock??"Live"}</span>`:k?c`<span class="t live">Live</span>`:b.date?c`<span class="t">${this._fmtTime(b.date)}</span>`:g;return c`<div class="bgame timed ${w?"me":""}">
                  ${h(b.home,y.home_score,A,y)}
                  ${h(b.away,y.away_score,!A,y)} ${z}
                </div>`})}
            </div>`)}
    `}_renderShots(e){let t=e.shots?.team??[];if(!t.length)return g;let s=t.filter(i=>i[2]).length,a=t.filter(i=>i[3]===2),r=t.filter(i=>i[3]===3),o=i=>`${i.filter(p=>p[2]).length}/${i.length}`,l=`${e.team_name} shot chart vs ${e.opponent_name}: ${s} of ${t.length} field goals, ${o(a)} twos, ${o(r)} threes`;return c`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0"
          >Shot chart · ${e.team_homeaway==="away"?"@":"vs"}
          ${e.opponent_abbr}</span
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
        ${t.map(([i,p,m])=>m?U`<circle class="made" cx=${i} cy=${p} r="26"></circle>`:U`<circle class="miss" cx=${i} cy=${p} r="22"></circle>`)}
      </svg>
      <div class="shot-legend">
        <span><span class="m"></span>Made</span
        ><span><span class="x"></span>Missed</span>
        <span class="sum">2P ${o(a)} · 3P ${o(r)}</span>
      </div>
    </div>`}};R.styles=ie,R.properties={hass:{attribute:!1},_config:{state:!0},_tab:{state:!0},_statsTab:{state:!0},_standingsTab:{state:!0},_round:{state:!0},_broken:{state:!0},_pulse:{state:!0},_confetti:{state:!0},_vsCode:{state:!0},_vsOpen:{state:!0},_rosterSort:{state:!0},_rosterAll:{state:!0},_team:{state:!0}};customElements.get("euroleague-tracker-card")||customElements.define("euroleague-tracker-card",R);var gt=class extends R{setConfig(n){super.setConfig({...n,view:"compact"})}getCardSize(){return this._config?Math.max(1,this._teams().length):1}getGridOptions(){let n=this._config?Math.max(1,this._teams().length):1;return{columns:12,min_columns:6,rows:n,min_rows:n}}static getConfigElement(){let n=document.createElement("euroleague-tracker-card-editor");return n.compact=!0,n}static formSchema(n,e={}){let t=R.formSchema(n,e),s=new Set(["entity","second_entity","third_entity","theme","team_color"]),a=[],r=o=>o.forEach(l=>l.schema?r(l.schema):s.has(l.name)&&a.push(l));return r(t.schema),{schema:a,computeLabel:t.computeLabel}}static getStubConfig(n){let{entity:e,theme:t}=R.getStubConfig(n);return{entity:e,theme:t}}},ut=class extends F{constructor(){super(...arguments);this.compact=!1}setConfig(e){this._config=e}connectedCallback(){super.connectedCallback(),customElements.get("ha-form")||window.loadCardHelpers?.().then(e=>e.createCardElement({type:"entities",entities:[]})).then(e=>e?.constructor?.getConfigElement?.()).then(()=>this.requestUpdate()).catch(()=>{})}render(){if(!this.hass||!this._config)return g;let t=(this.compact?gt:R).formSchema(this.hass,this._config);return c`<ha-form
      .hass=${this.hass}
      .data=${{...this.compact?{theme:Rt.theme}:Rt,...this._config}}
      .schema=${t.schema}
      .computeLabel=${t.computeLabel}
      @value-changed=${this._changed}
    ></ha-form>`}_changed(e){e.stopPropagation();let t={...e.detail.value},s=this.hass?.states??{},a=s[t.entity];for(let r of["second_entity","third_entity"]){let o=s[t[r]];(!t[r]||t[r]===t.entity||a&&o&&nt(o)!==nt(a))&&delete t[r]}t.third_entity&&t.third_entity===t.second_entity&&delete t.third_entity;for(let r of["standings_entity","stats_entity","team_color"])t[r]||delete t[r];this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}};ut.properties={hass:{attribute:!1},_config:{state:!0}};customElements.get("euroleague-tracker-card-editor")||customElements.define("euroleague-tracker-card-editor",ut);customElements.get("euroleague-tracker-compact-card")||customElements.define("euroleague-tracker-compact-card",gt);window.customCards=window.customCards||[];window.customCards.some(d=>d.type==="euroleague-tracker-card")||window.customCards.push({type:"euroleague-tracker-card",name:"EuroLeague Tracker",description:"Live score, next game, standings and stats for your EuroLeague team.",preview:!0,documentationURL:"https://github.com/Big-Edge2297/ha-euroleague-tracker"});window.customCards.some(d=>d.type==="euroleague-tracker-compact-card")||window.customCards.push({type:"euroleague-tracker-compact-card",name:"EuroLeague Tracker (compact)",description:"Next game, live score or result on one line. Tap for the details.",preview:!0,documentationURL:"https://github.com/Big-Edge2297/ha-euroleague-tracker"});console.info(`%c EUROLEAGUE-TRACKER-CARD %c ${Pe} `,"background:#C62828;color:#fff","");export{R as EuroLeagueTrackerCard,ut as EuroLeagueTrackerCardEditor,gt as EuroLeagueTrackerCompactCard,pe as gameSensors};

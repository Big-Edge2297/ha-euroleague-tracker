var G=globalThis,Z=G.ShadowRoot&&(G.ShadyCSS===void 0||G.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,et=Symbol(),$t=new WeakMap,I=class{constructor(a,e,t){if(this._$cssResult$=!0,t!==et)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=a,this.t=e}get styleSheet(){let a=this.o,e=this.t;if(Z&&a===void 0){let t=e!==void 0&&e.length===1;t&&(a=$t.get(e)),a===void 0&&((this.o=a=new CSSStyleSheet).replaceSync(this.cssText),t&&$t.set(e,a))}return a}toString(){return this.cssText}},vt=d=>new I(typeof d=="string"?d:d+"",void 0,et),st=(d,...a)=>{let e=d.length===1?d[0]:a.reduce((t,s,n)=>t+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+d[n+1],d[0]);return new I(e,d,et)},_t=(d,a)=>{if(Z)d.adoptedStyleSheets=a.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of a){let t=document.createElement("style"),s=G.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,d.appendChild(t)}},at=Z?d=>d:d=>d instanceof CSSStyleSheet?(a=>{let e="";for(let t of a.cssRules)e+=t.cssText;return vt(e)})(d):d;var{is:Ht,defineProperty:Bt,getOwnPropertyDescriptor:Wt,getOwnPropertyNames:qt,getOwnPropertySymbols:Vt,getPrototypeOf:Gt}=Object,K=globalThis,xt=K.trustedTypes,Zt=xt?xt.emptyScript:"",Kt=K.reactiveElementPolyfillSupport,U=(d,a)=>d,nt={toAttribute(d,a){switch(a){case Boolean:d=d?Zt:null;break;case Object:case Array:d=d==null?d:JSON.stringify(d)}return d},fromAttribute(d,a){let e=d;switch(a){case Boolean:e=d!==null;break;case Number:e=d===null?null:Number(d);break;case Object:case Array:try{e=JSON.parse(d)}catch{e=null}}return e}},wt=(d,a)=>!Ht(d,a),yt={attribute:!0,type:String,converter:nt,reflect:!1,useDefault:!1,hasChanged:wt};Symbol.metadata??=Symbol("metadata"),K.litPropertyMetadata??=new WeakMap;var S=class extends HTMLElement{static addInitializer(a){this._$Ei(),(this.l??=[]).push(a)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(a,e=yt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(a)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(a,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(a,t,e);s!==void 0&&Bt(this.prototype,a,s)}}static getPropertyDescriptor(a,e,t){let{get:s,set:n}=Wt(this.prototype,a)??{get(){return this[e]},set(r){this[e]=r}};return{get:s,set(r){let l=s?.call(this);n?.call(this,r),this.requestUpdate(a,l,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(a){return this.elementProperties.get(a)??yt}static _$Ei(){if(this.hasOwnProperty(U("elementProperties")))return;let a=Gt(this);a.finalize(),a.l!==void 0&&(this.l=[...a.l]),this.elementProperties=new Map(a.elementProperties)}static finalize(){if(this.hasOwnProperty(U("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(U("properties"))){let e=this.properties,t=[...qt(e),...Vt(e)];for(let s of t)this.createProperty(s,e[s])}let a=this[Symbol.metadata];if(a!==null){let e=litPropertyMetadata.get(a);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(a){let e=[];if(Array.isArray(a)){let t=new Set(a.flat(1/0).reverse());for(let s of t)e.unshift(at(s))}else a!==void 0&&e.push(at(a));return e}static _$Eu(a,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof a=="string"?a.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(a=>this.enableUpdating=a),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(a=>a(this))}addController(a){(this._$EO??=new Set).add(a),this.renderRoot!==void 0&&this.isConnected&&a.hostConnected?.()}removeController(a){this._$EO?.delete(a)}_$E_(){let a=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(a.set(t,this[t]),delete this[t]);a.size>0&&(this._$Ep=a)}createRenderRoot(){let a=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return _t(a,this.constructor.elementStyles),a}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(a=>a.hostConnected?.())}enableUpdating(a){}disconnectedCallback(){this._$EO?.forEach(a=>a.hostDisconnected?.())}attributeChangedCallback(a,e,t){this._$AK(a,t)}_$ET(a,e){let t=this.constructor.elementProperties.get(a),s=this.constructor._$Eu(a,t);if(s!==void 0&&t.reflect===!0){let n=(t.converter?.toAttribute!==void 0?t.converter:nt).toAttribute(e,t.type);this._$Em=a,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(a,e){let t=this.constructor,s=t._$Eh.get(a);if(s!==void 0&&this._$Em!==s){let n=t.getPropertyOptions(s),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:nt;this._$Em=s;let l=r.fromAttribute(e,n.type);this[s]=l??this._$Ej?.get(s)??l,this._$Em=null}}requestUpdate(a,e,t,s=!1,n){if(a!==void 0){let r=this.constructor;if(s===!1&&(n=this[a]),t??=r.getPropertyOptions(a),!((t.hasChanged??wt)(n,e)||t.useDefault&&t.reflect&&n===this._$Ej?.get(a)&&!this.hasAttribute(r._$Eu(a,t))))return;this.C(a,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(a,e,{useDefault:t,reflect:s,wrapped:n},r){t&&!(this._$Ej??=new Map).has(a)&&(this._$Ej.set(a,r??e??this[a]),n!==!0||r!==void 0)||(this._$AL.has(a)||(this.hasUpdated||t||(e=void 0),this._$AL.set(a,e)),s===!0&&this._$Em!==a&&(this._$Eq??=new Set).add(a))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let a=this.scheduleUpdate();return a!=null&&await a,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,n]of t){let{wrapped:r}=n,l=this[s];r!==!0||this._$AL.has(s)||l===void 0||this.C(s,void 0,n,l)}}let a=!1,e=this._$AL;try{a=this.shouldUpdate(e),a?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw a=!1,this._$EM(),t}a&&this._$AE(e)}willUpdate(a){}_$AE(a){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(a)),this.updated(a)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(a){return!0}update(a){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(a){}firstUpdated(a){}};S.elementStyles=[],S.shadowRootOptions={mode:"open"},S[U("elementProperties")]=new Map,S[U("finalized")]=new Map,Kt?.({ReactiveElement:S}),(K.reactiveElementVersions??=[]).push("2.1.2");var dt=globalThis,kt=d=>d,Q=dt.trustedTypes,At=Q?Q.createPolicy("lit-html",{createHTML:d=>d}):void 0,Pt="$lit$",C=`lit$${Math.random().toFixed(9).slice(2)}$`,Ft="?"+C,Qt=`<${Ft}>`,M=document,B=()=>M.createComment(""),W=d=>d===null||typeof d!="object"&&typeof d!="function",ht=Array.isArray,Yt=d=>ht(d)||typeof d?.[Symbol.iterator]=="function",rt=`[ 	
\f\r]`,H=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,St=/-->/g,zt=/>/g,R=RegExp(`>|${rt}(?:([^\\s"'>=/]+)(${rt}*=${rt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Tt=/'/g,Et=/"/g,Rt=/^(?:script|style|textarea|title)$/i,mt=d=>(a,...e)=>({_$litType$:d,strings:a,values:e}),p=mt(1),z=mt(2),pe=mt(3),N=Symbol.for("lit-noChange"),u=Symbol.for("lit-nothing"),Ct=new WeakMap,L=M.createTreeWalker(M,129);function Lt(d,a){if(!ht(d)||!d.hasOwnProperty("raw"))throw Error("invalid template strings array");return At!==void 0?At.createHTML(a):a}var Jt=(d,a)=>{let e=d.length-1,t=[],s,n=a===2?"<svg>":a===3?"<math>":"",r=H;for(let l=0;l<e;l++){let o=d[l],i,c,h=-1,g=0;for(;g<o.length&&(r.lastIndex=g,c=r.exec(o),c!==null);)g=r.lastIndex,r===H?c[1]==="!--"?r=St:c[1]!==void 0?r=zt:c[2]!==void 0?(Rt.test(c[2])&&(s=RegExp("</"+c[2],"g")),r=R):c[3]!==void 0&&(r=R):r===R?c[0]===">"?(r=s??H,h=-1):c[1]===void 0?h=-2:(h=r.lastIndex-c[2].length,i=c[1],r=c[3]===void 0?R:c[3]==='"'?Et:Tt):r===Et||r===Tt?r=R:r===St||r===zt?r=H:(r=R,s=void 0);let m=r===R&&d[l+1].startsWith("/>")?" ":"";n+=r===H?o+Qt:h>=0?(t.push(i),o.slice(0,h)+Pt+o.slice(h)+C+m):o+C+(h===-2?l:m)}return[Lt(d,n+(d[e]||"<?>")+(a===2?"</svg>":a===3?"</math>":"")),t]},q=class d{constructor({strings:a,_$litType$:e},t){let s;this.parts=[];let n=0,r=0,l=a.length-1,o=this.parts,[i,c]=Jt(a,e);if(this.el=d.createElement(i,t),L.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=L.nextNode())!==null&&o.length<l;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(Pt)){let g=c[r++],m=s.getAttribute(h).split(C),_=/([.?@])?(.*)/.exec(g);o.push({type:1,index:n,name:_[2],strings:m,ctor:_[1]==="."?ot:_[1]==="?"?lt:_[1]==="@"?ct:D}),s.removeAttribute(h)}else h.startsWith(C)&&(o.push({type:6,index:n}),s.removeAttribute(h));if(Rt.test(s.tagName)){let h=s.textContent.split(C),g=h.length-1;if(g>0){s.textContent=Q?Q.emptyScript:"";for(let m=0;m<g;m++)s.append(h[m],B()),L.nextNode(),o.push({type:2,index:++n});s.append(h[g],B())}}}else if(s.nodeType===8)if(s.data===Ft)o.push({type:2,index:n});else{let h=-1;for(;(h=s.data.indexOf(C,h+1))!==-1;)o.push({type:7,index:n}),h+=C.length-1}n++}}static createElement(a,e){let t=M.createElement("template");return t.innerHTML=a,t}};function O(d,a,e=d,t){if(a===N)return a;let s=t!==void 0?e._$Co?.[t]:e._$Cl,n=W(a)?void 0:a._$litDirective$;return s?.constructor!==n&&(s?._$AO?.(!1),n===void 0?s=void 0:(s=new n(d),s._$AT(d,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(a=O(d,s._$AS(d,a.values),s,t)),a}var it=class{constructor(a,e){this._$AV=[],this._$AN=void 0,this._$AD=a,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(a){let{el:{content:e},parts:t}=this._$AD,s=(a?.creationScope??M).importNode(e,!0);L.currentNode=s;let n=L.nextNode(),r=0,l=0,o=t[0];for(;o!==void 0;){if(r===o.index){let i;o.type===2?i=new V(n,n.nextSibling,this,a):o.type===1?i=new o.ctor(n,o.name,o.strings,this,a):o.type===6&&(i=new pt(n,this,a)),this._$AV.push(i),o=t[++l]}r!==o?.index&&(n=L.nextNode(),r++)}return L.currentNode=M,s}p(a){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(a,t,e),e+=t.strings.length-2):t._$AI(a[e])),e++}},V=class d{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(a,e,t,s){this.type=2,this._$AH=u,this._$AN=void 0,this._$AA=a,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let a=this._$AA.parentNode,e=this._$AM;return e!==void 0&&a?.nodeType===11&&(a=e.parentNode),a}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(a,e=this){a=O(this,a,e),W(a)?a===u||a==null||a===""?(this._$AH!==u&&this._$AR(),this._$AH=u):a!==this._$AH&&a!==N&&this._(a):a._$litType$!==void 0?this.$(a):a.nodeType!==void 0?this.T(a):Yt(a)?this.k(a):this._(a)}O(a){return this._$AA.parentNode.insertBefore(a,this._$AB)}T(a){this._$AH!==a&&(this._$AR(),this._$AH=this.O(a))}_(a){this._$AH!==u&&W(this._$AH)?this._$AA.nextSibling.data=a:this.T(M.createTextNode(a)),this._$AH=a}$(a){let{values:e,_$litType$:t}=a,s=typeof t=="number"?this._$AC(a):(t.el===void 0&&(t.el=q.createElement(Lt(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let n=new it(s,this),r=n.u(this.options);n.p(e),this.T(r),this._$AH=n}}_$AC(a){let e=Ct.get(a.strings);return e===void 0&&Ct.set(a.strings,e=new q(a)),e}k(a){ht(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let n of a)s===e.length?e.push(t=new d(this.O(B()),this.O(B()),this,this.options)):t=e[s],t._$AI(n),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(a=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);a!==this._$AB;){let t=kt(a).nextSibling;kt(a).remove(),a=t}}setConnected(a){this._$AM===void 0&&(this._$Cv=a,this._$AP?.(a))}},D=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(a,e,t,s,n){this.type=1,this._$AH=u,this._$AN=void 0,this.element=a,this.name=e,this._$AM=s,this.options=n,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=u}_$AI(a,e=this,t,s){let n=this.strings,r=!1;if(n===void 0)a=O(this,a,e,0),r=!W(a)||a!==this._$AH&&a!==N,r&&(this._$AH=a);else{let l=a,o,i;for(a=n[0],o=0;o<n.length-1;o++)i=O(this,l[t+o],e,o),i===N&&(i=this._$AH[o]),r||=!W(i)||i!==this._$AH[o],i===u?a=u:a!==u&&(a+=(i??"")+n[o+1]),this._$AH[o]=i}r&&!s&&this.j(a)}j(a){a===u?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,a??"")}},ot=class extends D{constructor(){super(...arguments),this.type=3}j(a){this.element[this.name]=a===u?void 0:a}},lt=class extends D{constructor(){super(...arguments),this.type=4}j(a){this.element.toggleAttribute(this.name,!!a&&a!==u)}},ct=class extends D{constructor(a,e,t,s,n){super(a,e,t,s,n),this.type=5}_$AI(a,e=this){if((a=O(this,a,e,0)??u)===N)return;let t=this._$AH,s=a===u&&t!==u||a.capture!==t.capture||a.once!==t.once||a.passive!==t.passive,n=a!==u&&(t===u||s);s&&this.element.removeEventListener(this.name,this,t),n&&this.element.addEventListener(this.name,this,a),this._$AH=a}handleEvent(a){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,a):this._$AH.handleEvent(a)}},pt=class{constructor(a,e,t){this.element=a,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(a){O(this,a)}};var Xt=dt.litHtmlPolyfillSupport;Xt?.(q,V),(dt.litHtmlVersions??=[]).push("3.3.3");var Mt=(d,a,e)=>{let t=e?.renderBefore??a,s=t._$litPart$;if(s===void 0){let n=e?.renderBefore??null;t._$litPart$=s=new V(a.insertBefore(B(),n),n,void 0,e??{})}return s._$AI(d),s};var ut=globalThis,P=class extends S{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let a=super.createRenderRoot();return this.renderOptions.renderBefore??=a.firstChild,a}update(a){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(a),this._$Do=Mt(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return N}};P._$litElement$=!0,P.finalized=!0,ut.litElementHydrateSupport?.({LitElement:P});var te=ut.litElementPolyfillSupport;te?.({LitElement:P});(ut.litElementVersions??=[]).push("4.2.2");function T(d){return d%100>=11&&d%100<=13?"th":{1:"st",2:"nd",3:"rd"}[d%10]??"th"}function gt(d){let a=/^[A-Z](\d{4})$/.exec(d??"");if(!a)return d??"";let e=Number(a[1]);return`${e}-${String((e+1)%100).padStart(2,"0")}`}function Y(d){return d!==d.toUpperCase()?d:d.toLowerCase().replace(/(^|[\s\-/(])(\p{L})/gu,(a,e,t)=>e+t.toUpperCase())}function E(d){return typeof d!="number"?"\u2013":d>0?`+${d}`:`${d}`.replace("-","\u2212")}var Nt=st`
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
  .chart .away {
    fill-opacity: 0.45;
  }
  .legend i.home-key {
    background: var(--elt-fg2);
  }
  .legend i.away-key {
    background: color-mix(in srgb, var(--elt-fg2) 45%, transparent);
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
    grid-template-columns: 88px 42px minmax(0, 1fr) 36px;
    gap: 8px 10px;
    align-items: center;
    font-size: 14px;
    font-variant-numeric: tabular-nums;
  }
  .rankbars .k {
    color: var(--elt-fg2);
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
  .tile.race.clinched .v {
    color: var(--elt-accent);
  }
  .tile.race.eliminated .v {
    color: var(--elt-fg2);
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
`;function X(d){let a=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(d.trim());if(!a)return null;let e=a[1];e.length===3&&(e=e.split("").map(s=>s+s).join(""));let t=parseInt(e,16);return[t>>16&255,t>>8&255,t&255]}function Dt(d){let a=X(d);if(!a)return .2;let[e,t,s]=a.map(n=>{let r=n/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4});return .2126*e+.7152*t+.0722*s}function J(d){let a=Dt(d),e=1.05/(a+.05),t=(a+.05)/.0625;return e>=t?"#FFFFFF":"#111111"}function j(d,a){let e=X(d)??[128,128,128];return`rgba(${e[0]}, ${e[1]}, ${e[2]}, ${a})`}function ee(d,a,e){let t=X(d)??[128,128,128],s=X(a)??[128,128,128];return`#${t.map((r,l)=>Math.round(r+(s[l]-r)*e)).map(r=>r.toString(16).padStart(2,"0")).join("")}`}function Ot(d,a){let e=Dt(d);return a<.1&&e<.03?"#8C8C8C":a>.8&&e>.85?"#5C5C5C":d}function jt(d,a){let e={"--elt-crest-plate":"rgba(255, 255, 255, 0.92)","--elt-win-bg":"#2E7D32","--elt-win-fg":"#FFFFFF","--elt-zone-playoffs":"#3F63A8","--elt-zone-playin":"#93681C","--elt-zone-fg":"#FFFFFF"};switch(d){case"dark":{let t=Ot(a,.012);return{...e,"--elt-bg":"#1C1C1C","--elt-fg":"#E8E8E8","--elt-fg2":"#A8A8A8","--elt-muted":"#6E6E6E","--elt-surface":"#262626","--elt-divider":"#333333","--elt-loss-bg":"#424242","--elt-loss-fg":"#E0E0E0","--elt-bar-other":"#5A5A5A","--elt-other":"#5B8DEF","--elt-surface-solid":"#262626","--elt-accent":t,"--elt-accent-fg":J(t)}}case"light":{let t=Ot(a,1);return{...e,"--elt-crest-plate":"transparent","--elt-bg":"#FFFFFF","--elt-fg":"#1F1F1F","--elt-fg2":"#5C5C5C","--elt-muted":"#8A8A8A","--elt-surface":"#F2F2F2","--elt-divider":"#E3E3E3","--elt-loss-bg":"#DDDDDD","--elt-loss-fg":"#333333","--elt-bar-other":"#C7C7C7","--elt-other":"#2F6BD9","--elt-surface-solid":"#F2F2F2","--elt-accent":t,"--elt-accent-fg":J(t)}}case"team":{let t=J(a);return{...e,"--elt-bg":a,"--elt-fg":t,"--elt-fg2":j(t,.8),"--elt-muted":j(t,.55),"--elt-surface":j(t,.12),"--elt-divider":j(t,.22),"--elt-loss-bg":j(t,.22),"--elt-loss-fg":t,"--elt-win-bg":t,"--elt-win-fg":a,"--elt-bar-other":j(t,.3),"--elt-other":t==="#FFFFFF"?"rgba(0, 0, 0, 0.38)":"rgba(255, 255, 255, 0.55)","--elt-surface-solid":ee(a,t,.12),"--elt-accent":t,"--elt-accent-fg":a}}default:return{...e,"--elt-bg":"var(--ha-card-background, var(--card-background-color, #fff))","--elt-fg":"var(--primary-text-color, #212121)","--elt-fg2":"var(--secondary-text-color, #727272)","--elt-muted":"var(--disabled-text-color, #9e9e9e)","--elt-surface":"color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent)","--elt-divider":"var(--divider-color, rgba(0,0,0,.12))","--elt-loss-bg":"color-mix(in srgb, var(--primary-text-color, #212121) 20%, transparent)","--elt-loss-fg":"var(--primary-text-color, #212121)","--elt-bar-other":"color-mix(in srgb, var(--primary-text-color, #212121) 30%, transparent)","--elt-other":"var(--info-color, #2F6BD9)","--elt-surface-solid":"color-mix(in srgb, var(--primary-text-color, #212121) 7%, var(--ha-card-background, var(--card-background-color, #fff)))","--elt-accent":a,"--elt-accent-fg":J(a)}}}var se=(()=>{try{return new URL(import.meta.url).searchParams.get("v")??"dev"}catch{return"dev"}})(),ae="Data provided by the EuroLeague API",It=["PI","PO","FF"],ne={entity:"Game sensor",view:"What to show",theme:"Theme",team_color:"Team colour (hex, optional)",play_by_play_rows:"Play-by-play rows",standings_rows:"Standings rows",standings_entity:"Standings sensor (optional, found automatically)",stats_entity:"Stats sensor (optional, found automatically)",show_shot_chart:"Show the shot chart after a game",show_round_tab:"Show the Round tab",animations:"Animate baskets and wins"},tt={points:"Points",rebounds:"Rebounds",assists:"Assists",steals:"Steals",turnovers:"Turnovers",blocks:"Blocks",pir:"PIR",fg2_pct:"2P%",fg3_pct:"3P%",ft_pct:"FT%",fta:"FT attempted",fouls:"Fouls",fouls_drawn:"Fouls drawn"},Ut=[["rim","At the rim"],["paint","Paint"],["mid_range","Mid-range"],["corner_three","Corner three"],["above_break_three","Above-break three"]],re=d=>d.split(/\s+/).filter(Boolean).map(a=>a[0]).slice(0,2).join("").toUpperCase(),F=class extends P{constructor(){super(...arguments);this._tab="game";this._statsTab="team";this._standingsTab="bracket";this._pulse=null;this._confetti=!1;this._round=null;this._broken=new Set;this._moreInfo=()=>{this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}}setConfig(e){if(!e||!e.entity)throw new Error("Choose the game sensor created by EuroLeague Tracker (entity).");this._config={view:"tabs",theme:"auto",play_by_play_rows:4,show_shot_chart:!0,show_round_tab:!0,...e},this._config.view&&this._config.view!=="tabs"&&(this._tab=this._config.view)}getCardSize(){return this._tab==="standings"||this._tab==="stats"?12:this._tab==="round"?9:8}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}static getConfigForm(){let e=t=>({select:{mode:"dropdown",options:t.map(([s,n])=>({value:s,label:n}))}});return{schema:[{name:"entity",required:!0,selector:{entity:{domain:"sensor",integration:"euroleague_tracker"}}},{type:"grid",name:"",schema:[{name:"view",selector:e([["tabs","Tabs: game, standings, stats, round"],["game","Game only"],["standings","Standings only"],["stats","Stats only"],["round","Round scoreboard only"]])},{name:"theme",selector:e([["auto","Follow Home Assistant theme"],["dark","Dark"],["light","Light"],["team","Team colours"]])}]},{name:"team_color",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"play_by_play_rows",selector:{number:{min:0,max:10,mode:"box"}}},{name:"standings_rows",selector:{number:{min:4,max:20,mode:"box"}}}]},{type:"grid",name:"",schema:[{name:"show_shot_chart",selector:{boolean:{}}},{name:"show_round_tab",selector:{boolean:{}}},{name:"animations",selector:{boolean:{}}}]},{name:"standings_entity",selector:{entity:{domain:"sensor",integration:"euroleague_tracker"}}},{name:"stats_entity",selector:{entity:{domain:"sensor",integration:"euroleague_tracker"}}}],computeLabel:t=>ne[t.name]??t.name}}static getStubConfig(e){return{entity:Object.keys(e?.states??{}).find(s=>{let n=e.states[s].attributes??{};return s.startsWith("sensor.")&&String(n.attribution??"").startsWith(ae)&&"game_code"in n})??"",view:"tabs",theme:"auto"}}willUpdate(e){let t=e.get("hass");if(!t||!this.hass||!this._config)return;let s=t.states?.[this._config.entity],n=this.hass.states[this._config.entity];if(!s||!n||s===n||!this._animate())return;let r=s.attributes??{},l=n.attributes??{};if(r.game_code!==l.game_code)return;let o=(l.team_score??0)-(r.team_score??0);n.state==="IN"&&o>0&&o<=3&&(this._pulse=o,clearTimeout(this._pulseTimer),this._pulseTimer=setTimeout(()=>this._pulse=null,1200)),s.state==="IN"&&n.state==="POST"&&l.team_winner===!0&&(this._confetti=!0,clearTimeout(this._confettiTimer),this._confettiTimer=setTimeout(()=>this._confetti=!1,2400))}_animate(){return this._config.animations===!1?!1:!(typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._pulseTimer),clearTimeout(this._confettiTimer)}shouldUpdate(e){if(!e.has("hass")||e.size>1)return!0;let t=e.get("hass");return t?[this._config.entity,this._standingsId(),this._statsId()].some(s=>s&&t.states[s]!==this.hass.states[s]):!0}_state(e){return e?this.hass?.states?.[e]:void 0}_findSibling(e,t){let n=`${this._config.entity.replace(/_game$/,"")}${e}`;if(this._state(n))return n;let r=this._state(this._config.entity)?.attributes?.team_abbr;return Object.keys(this.hass?.states??{}).find(l=>{let o=this.hass.states[l].attributes??{};return l.startsWith("sensor.")&&t in o&&o.team_abbr===r&&o.competition!==void 0})}_standingsId(){return this._config.standings_entity||this._findSibling("_standings_position","table")}_statsId(){return this._config.stats_entity||this._findSibling("_season_stats","per_game")}_teamColor(e){let t=this._config.team_color||e.team_color||e.team_colors?.[0];return/^#[0-9a-f]{3,8}$/i.test(String(t??""))?t:"#C62828"}_locale(){let e=this.hass?.locale?.language||this.hass?.language||"en",t=this.hass?.locale?.time_zone==="local"?void 0:this.hass?.config?.time_zone,s=this.hass?.locale?.time_format;return{lang:e,tz:t,hour12:s==="12"?!0:s==="24"?!1:void 0}}_fmtDay(e){let{lang:t,tz:s}=this._locale();return new Intl.DateTimeFormat(t,{weekday:"short",day:"numeric",month:"short",timeZone:s}).format(new Date(e))}_fmtTime(e){let{lang:t,tz:s,hour12:n}=this._locale();return new Intl.DateTimeFormat(t,{hour:"numeric",minute:"2-digit",timeZone:s,hour12:n}).format(new Date(e))}_crest(e,t,s="crest"){return!e||this._broken.has(e)?p`<div class="crest-fallback" role="img" aria-label=${t}>
        ${t}
      </div>`:p`<span class="plate ${s?"":"small"}"
      ><img
        class=${s}
        src=${e}
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
        @error=${()=>{this._broken=new Set([...this._broken,e])}}
    /></span>`}_form(e,t=!1){return e?.length?p`<span
      class="form"
      aria-label=${`Last ${e.length}, oldest first: ${e.join(" ")}`}
    >
      ${e.map(s=>p`<span class="chip ${s} ${t?"small":""}">${s}</span>`)}
    </span>`:u}render(){if(!this._config||!this.hass)return u;let e=this._state(this._config.entity);if(!e)return p`<ha-card
        ><div class="warning">
          Entity not found: ${this._config.entity}
        </div></ha-card
      >`;let t=e.attributes??{},s=this._config.theme??"auto",n=jt(s,this._teamColor(t)),r=Object.entries(n).map(([o,i])=>`${o}:${i}`).join(";"),l=this._config.view==="tabs"?this._tab:this._config.view??"game";return this._config.view==="compact"?p`<ha-card
        style=${r}
        class="compact-card"
        @click=${this._moreInfo}
        tabindex="0"
        role="button"
        aria-label=${`${t.team_name??"Game"}: more details`}
        @keydown=${o=>(o.key==="Enter"||o.key===" ")&&this._moreInfo()}
        >${this._renderCompact(e.state,t)}</ha-card
      >`:p`<ha-card style=${r} class=${this._pulse?"pulse":""}>
      ${this._confetti?this._renderConfetti():u}
      ${s==="team"&&t.team_logo&&!this._broken.has(t.team_logo)?p`<img
              class="watermark"
              src=${t.team_logo}
              alt=""
              referrerpolicy="no-referrer"
              @error=${()=>this._broken=new Set([...this._broken,t.team_logo])}
            />`:u}
      <div class="content">
        ${this._config.view==="tabs"?this._renderTabs():u}
        ${l==="standings"?this._renderStandings(t):l==="stats"?this._renderStats(t):l==="round"?this._renderRound(t):this._renderGame(e.state,t)}
      </div>
    </ha-card>`}_renderTabs(){let e=[["game","Game"],["standings","Standings"],["stats","Stats"]];return this._config.show_round_tab!==!1&&e.push(["round","Round"]),p`<div class="tabs" role="tablist">
      ${e.map(([t,s])=>p`<button
            role="tab"
            aria-selected=${this._tab===t?"true":"false"}
            @click=${()=>this._tab=t}
          >
            ${s}
          </button>`)}
    </div>`}_renderGame(e,t){if(e==="NOT_FOUND"||!t.team_abbr)return p`<div class="empty-state">
        ${t.api_message??"No game found for this team."}
      </div>`;let s=t.competition??"EuroLeague",n=t.round_name??(t.round?`Round ${t.round}`:""),r;if(e==="IN")r=p`<span class="pill live"
        ><span class="dot"></span>LIVE${t.clock?` \xB7 ${t.clock}`:""}</span
      >`;else if(e==="POST"){let l=t.team_winner===!0;r=p`<span class="pill ${l?"win":"loss"}"
        >${t.clock??"Final"} · ${l?"W":"L"}</span
      >`}else r=p`<span class="pill countdown">${t.kickoff_in??""}</span>`;return p`
      <div class="head">
        <span class="eyebrow"
          >${It.includes(t.phase_code)&&n?n:`${s}${n?` \xB7 ${n}`:""}`}</span
        >
        ${r}
      </div>
      ${this._renderMatchup(e,t)} ${this._renderSeries(e,t)}
      ${e==="PRE"?t.phase_code==="FF"?this._renderRoad(t):this._renderPreCompare(t):this._renderQuarters(e,t)}
      ${e==="PRE"?this._renderH2H(t):this._renderFlow(e,t)}
      ${e==="IN"?this._renderSituation(t):u}
      ${e==="IN"?this._renderPlays(t):u}
      ${e!=="PRE"?this._renderPlayers(e,t):u}
      ${e==="POST"?this._renderBars(t):u}
      ${e==="POST"&&this._config.show_shot_chart!==!1?this._renderShots(t):u}
      ${e==="POST"?this._renderOfficials(t):u}
      ${this._renderFoot(e,t)}
    `}_side(e,t){return{code:e[`${t}_abbr`],name:e[`${t}_name`],logo:e[`${t}_logo`],record:e[`${t}_record`],position:e[`${t}_position`],homeaway:e[`${t}_homeaway`],score:e[`${t}_score`],seed:e[`${t}_seed`]}}_renderMatchup(e,t){let s=this._side(t,"team"),n=this._side(t,"opponent"),[r,l]=s.homeaway==="away"?[n,s]:[s,n],o=h=>{if(h.seed&&It.includes(t.phase_code)){let g=`${h.seed}${T(h.seed)} seed`;return t.neutral_site?g:[g,h.homeaway==="home"?"Home":"Away"].join(" \xB7 ")}return e==="PRE"?[h.position?`${h.position}${T(h.position)}`:null,h.record].filter(Boolean).join(" \xB7 "):[h.record,h.homeaway==="home"?"Home":"Away"].filter(Boolean).join(" \xB7 ")},i=h=>p`<div class="team">
        ${this._crest(h.logo,h.code)}
        <div class="team-name" title=${h.name}>${h.name}</div>
        <div class="team-sub">${o(h)}</div>
      </div>`,c;if(e==="PRE"&&t.date)c=p`<div class="when">
        <span class="day">${this._fmtDay(t.date)}</span>
        <span class="time">${this._fmtTime(t.date)}</span>
      </div>`;else{let h=r.score??0,g=l.score??0,m=r===s?"left":"right",_=f=>this._pulse&&f===m?"pop":"";c=p`<div
        class="score"
        aria-label=${`${r.name} ${h}, ${l.name} ${g}`}
      >
        <span class="${h<g?"trailing":""} ${_("left")}">${h}</span
        ><span class="sep">–</span
        ><span class="${g<h?"trailing":""} ${_("right")}">${g}</span>
        ${this._pulse?p`<span class="plus ${m}" aria-hidden="true">+${this._pulse}</span>`:u}
      </div>`}return p`<div class="matchup">
      ${i(r)}${c}${i(l)}
    </div>`}_renderQuarters(e,t){let s=t.quarter_scores;if(!s?.team?.length&&!s?.opponent?.length)return u;let n=Math.max(4,s.team?.length??0,s.opponent?.length??0),r=Array.from({length:n},(g,m)=>m<4?`Q${m+1}`:n>5?`OT${m-3}`:"OT"),l=e==="IN"?(t.quarter??0)-1:-1,o=this._side(t,"team"),i=this._side(t,"opponent"),c=o.homeaway==="away"?[[i,s.opponent],[o,s.team]]:[[o,s.team],[i,s.opponent]],h=`grid-template-columns: 1.3fr repeat(${n}, minmax(0, 1fr))`;return p`<div class="panel quarters" style=${h}>
      <span></span>
      ${r.map((g,m)=>p`<span class="label ${m===l?"current":""}">${g}</span>`)}
      ${c.map(([g,m])=>p`<span class="name">${g.code}</span> ${r.map((_,f)=>m?.[f]===void 0||m?.[f]===null?p`<span class="empty">–</span>`:p`<span class=${f===l?"current":""}
                    >${m[f]}</span
                  >`)}`)}
    </div>`}_renderPreCompare(e){let t=this._state(this._standingsId())?.attributes?.table??[],s=x=>t.find(w=>w.code===x)??{},n=this._side(e,"team"),r=this._side(e,"opponent"),[l,o]=n.homeaway==="away"?[r,n]:[n,r],i=s(l.code),c=s(o.code),h=i.last5??(l===n?e.team_form:e.opponent_form),g=c.last5??(o===n?e.team_form:e.opponent_form);if(!h&&!t.length)return u;let m=(x,w)=>x==null||w==null||x===w?["",""]:x>w?["lead","trail"]:["trail","lead"],_=x=>{let w=/^(\d+)-(\d+)$/.exec(x??"");if(!w)return null;let y=Number(w[1])+Number(w[2]);return y?Number(w[1])/y:null},f=x=>(Array.isArray(x)?x:String(x??"").split("")).filter(w=>w==="W").length,v=m(h?f(h):null,g?f(g):null),b=m(_(i.home_record),_(c.away_record)),$=m(_(i.last10),_(c.last10)),k=m(i.point_diff??null,c.point_diff??null);return p`<div class="panel compare">
      <span class=${v[0]}>${this._form(h)}</span
      ><span class="mid">Last 5</span
      ><span class="r ${v[1]}">${this._form(g)}</span>
      ${t.length?p`<span class=${b[0]}>${i.home_record??"\u2013"}</span
              ><span class="mid">Home / Away</span
              ><span class="r ${b[1]}">${c.away_record??"\u2013"}</span>
              <span class=${$[0]}>${i.last10??"\u2013"}</span
              ><span class="mid">Last 10</span
              ><span class="r ${$[1]}">${c.last10??"\u2013"}</span>
              <span class=${k[0]}>${E(i.point_diff)}</span
              ><span class="mid">Point diff</span
              ><span class="r ${k[1]}">${E(c.point_diff)}</span>`:u}
    </div>`}_renderPlays(e){let t=this._config.play_by_play_rows??4,s=(e.play_by_play??[]).slice(0,t);if(!t||!s.length)return u;let n=e.run,r=n?.points?`${n.side==="team"?e.team_abbr:e.opponent_abbr} on a ${n.points}-0 run`:"";return p`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0">Play-by-play</span>
        ${r?p`<span class="run">${r}</span>`:u}
      </div>
      <div class="plays">
        ${s.map(l=>p`<div class="play ${l.scoring?"scoring":""}">
              <span class="t">${l.clock??""}</span
              ><span class="text">${l.text}</span
              ><span class="sc">${l.scoring&&l.score?l.score:""}</span>
            </div>`)}
      </div>
    </div>`}_renderPlayers(e,t){let s=t.top_players?.team??[];if(!s.length)return u;let n=s.slice(0,e==="IN"?3:4);return p`<div>
      <div class="section-title">
        ${e==="IN"?"Leaders":"Top performers"} (PIR)
      </div>
      <div class="players">
        <span class="h">Player</span><span class="h">PTS</span
        ><span class="h">REB</span><span class="h">AST</span
        ><span class="h">PIR</span>
        ${n.map(r=>p`<span class="pname"
                ><b>${r.name}</b> <span class="num">#${r.number}</span></span
              >
              <span class="n">${r.points??"\u2013"}</span
              ><span class="n">${r.rebounds??"\u2013"}</span
              ><span class="n">${r.assists??"\u2013"}</span
              ><span class="n">${r.pir??"\u2013"}</span>`)}
      </div>
    </div>`}_renderBars(e){let t=e.game_stats?.team,s=e.game_stats?.opponent;if(!t||!s)return u;let r=[["2P%",t.fg2_pct,s.fg2_pct,`${t.fg2} vs ${s.fg2}`,1],["3P%",t.fg3_pct,s.fg3_pct,`${t.fg3} vs ${s.fg3}`,1],["FT%",t.ft_pct,s.ft_pct,`${t.ft} vs ${s.ft}`,1],["Rebounds",t.rebounds,s.rebounds,"",0],["Assists",t.assists,s.assists,"",0],["Turnovers",t.turnovers,s.turnovers,"",0]].filter(([,l,o])=>typeof l=="number"&&typeof o=="number");return r.length?p`<div>
      <div class="section-title">${e.team_abbr} vs ${e.opponent_abbr}</div>
      <div class="bars">
        ${r.map(([l,o,i,c,h])=>{let g=o+i>0?100*o/(o+i):50;return p`<span class="l">${o.toFixed(h)}</span>
            <div title=${c}>
              <div class="bar-label">${l}</div>
              <div class="bar">
                <span class="us" style=${`width:${g.toFixed(1)}%`}></span
                ><span class="them"></span>
              </div>
            </div>
            <span>${i.toFixed(h)}</span>`})}
      </div>
    </div>`:u}_renderFoot(e,t){let s=[];return t.neutral_site&&s.push("Neutral venue"),t.venue&&s.push(Y(t.venue)),e!=="PRE"&&t.attendance&&s.push(`${Number(t.attendance).toLocaleString(this._locale().lang)} fans`),e==="PRE"&&t.capacity&&s.push(`${Number(t.capacity).toLocaleString(this._locale().lang)} seats`),e==="IN"&&(t.team_fouls??null)!==null&&s.push(`Fouls ${t.team_fouls}\u2013${t.opponent_fouls}`),e==="POST"&&t.next_game?.date&&s.push(`Next: ${t.next_game.homeaway==="home"?"vs":"@"} ${t.next_game.opponent_abbr}, ${this._fmtDay(t.next_game.date)}`),s.length?p`<div class="foot">${s.join(" \xB7 ")}</div>`:u}_renderCompact(e,t){if(e==="NOT_FOUND"||!t.team_abbr)return p`<div class="compact">
        <div class="cm">
          <span class="cs">${t.api_message??"No game found."}</span>
        </div>
      </div>`;let s=this._side(t,"team"),n=this._side(t,"opponent"),[r,l]=s.homeaway==="away"?[n,s]:[s,n],o=m=>m.logo&&!this._broken.has(m.logo)?p`<img
            class="c-crest"
            src=${m.logo}
            alt=""
            referrerpolicy="no-referrer"
            @error=${()=>this._broken=new Set([...this._broken,m.logo])}
          />`:p`<span class="c-crest fallback">${m.code}</span>`,i,c,h,g=t.round_name??(t.round?`Round ${t.round}`:"");if(e==="PRE")i=p`<span class="cmain">${r.code} vs ${l.code}</span>`,c=[t.date?`${this._fmtDay(t.date)} \xB7 ${this._fmtTime(t.date)}`:"",g].filter(Boolean).join(" \xB7 "),h=p`<span class="pill countdown">${t.kickoff_in??""}</span>`;else{let m=r.score??0,_=l.score??0;if(i=p`<span class="cmain score-line"
        >${r.code} <b class=${m<_?"trailing":""}>${m}</b> –
        <b class=${_<m?"trailing":""}>${_}</b> ${l.code}</span
      >`,e==="IN")c=t.last_play??g,h=p`<span class="pill live"
          ><span class="dot"></span>${t.clock??"LIVE"}</span
        >`;else{let f=t.team_winner===!0;c=t.series?.status??(t.next_game?.date?`Next: ${t.next_game.homeaway==="home"?"vs":"@"} ${t.next_game.opponent_abbr}, ${this._fmtDay(t.next_game.date)}`:g),t.series?.status&&(c=`${g} \xB7 ${c}`),h=p`<span class="pill ${f?"win":"loss"}"
          >Final · ${f?"W":"L"}</span
        >`}}return p`<div class="compact">
      <div class="crests">${o(r)}${o(l)}</div>
      <div class="cm">${i}<span class="cs">${c}</span></div>
      ${h}
    </div>`}_renderSituation(e){let t=e.timeouts_left??null,s=e.quarter_fouls??null;if(!t&&!s)return u;let n=this._side(e,"team"),[r,l]=n.homeaway==="away"?["opponent","team"]:["team","opponent"],o=Number(e.quarter)||0,i=o>=5?1:o>=3?3:2,c=(m,_)=>{let f=t?.[m]??0;return p`<span
        class="tdots ${_}"
        role="img"
        aria-label=${`${f} of ${i} timeouts left`}
        >${Array.from({length:i},(v,b)=>p`<span class="tdot ${b<f?"on":""}"></span>`)}</span
      >`},h=m=>e.bonus===m||e.bonus==="both"?p`<span class="bonus">BONUS</span>`:u,g=o>=5?"OT":o?`Q${o}`:"";return p`<div class="panel situation">
      ${t?p`${c(r,"start")}<span class="mid">Timeouts left</span
              >${c(l,"end")}`:u}
      ${s?p`<span class="fl"><b>${s[r]??0}</b>${h(r)}</span
              ><span class="mid">Team fouls${g?` \xB7 ${g}`:""}</span
              ><span class="fl end">${h(l)}<b>${s[l]??0}</b></span>`:u}
    </div>`}_renderOfficials(e){let t=e.coaches,s=e.referees??[];if(!t&&!s.length)return u;let r=this._side(e,"team").homeaway==="away"?["opponent","team"]:["team","opponent"],l=t?r.map(o=>t[o]).filter(Boolean):[];return p`<div class="officials">
      ${l.length?p`<span class="k">Coaches</span><span>${l.join(" \xB7 ")}</span>`:u}
      ${s.length?p`<span class="k">Referees</span><span>${s.join(", ")}</span>`:u}
    </div>`}_renderConfetti(){return p`<div class="confetti" aria-hidden="true">
      ${[[6,0,7,0],[14,.15,5,1],[23,.05,8,0],[31,.3,6,1],[40,.1,7,0],[48,.25,5,1],[57,0,8,0],[65,.2,6,1],[73,.35,7,0],[81,.1,5,1],[89,.28,8,0],[95,.05,6,1],[10,.45,6,0],[36,.5,5,1],[61,.42,7,0],[86,.55,6,1]].map(([t,s,n,r])=>p`<i
            class=${r?"alt":""}
            style=${`left:${t}%;animation-delay:${s}s;width:${n}px;height:${n*(r?1:1.6)}px`}
          ></i>`)}
    </div>`}_renderSeries(e,t){let s=t.series;if(!s?.games?.length)return u;let n=s.best_of??5,r=Array.from({length:n},(l,o)=>s.games[o]);return p`<div class="panel series">
      <div class="head">
        <b class="series-status">${s.status}</b>
        <span class="eyebrow">Best of ${n}</span>
      </div>
      <div class="series-games">
        ${r.map((l,o)=>{if(!l)return p`<div class="sg none">
              <span class="n">G${o+1}</span
              ><span class="r">${s.decided?"not needed":"if needed"}</span>
            </div>`;if(!l.played){let i=l.game_number===s.game_number&&e!=="POST";return p`<div class="sg ${i?"current":""}">
              <span class="n">G${o+1}</span
              ><span class="r">${l.date?this._fmtDay(l.date):""}</span>
            </div>`}return p`<div
            class="sg ${l.game_number===s.game_number?"current":""}"
          >
            <span class="n">G${o+1}</span
            ><span class="r"
              ><span class="chip small ${l.won?"W":"L"}"
                >${l.won?"W":"L"}</span
              >${l.team_score}-${l.opponent_score}</span
            >
          </div>`})}
      </div>
    </div>`}_renderRoad(e){let t=this._state(this._standingsId())?.attributes??{},s=t.bracket??null,n=t.table??[];if(!s)return u;let r=this._side(e,"team"),l=this._side(e,"opponent"),[o,i]=r.homeaway==="away"?[l,r]:[r,l],c=(v,b)=>{if(!b?.played)return"\u2013";let $=b.home===v,k=$?b.away:b.home,[x,w]=$?[b.home_score,b.away_score]:[b.away_score,b.home_score];return`${x>w?"W":"L"} ${x}-${w} ${k}`},h=v=>s.final_four?.semifinals?.find(b=>b.home===v||b.away===v),g=v=>{let b=(s.playoffs??[]).find(x=>x.top?.code===v||x.bottom?.code===v);if(!b)return"\u2013";let[$,k]=b.top.code===v?[b.top,b.bottom]:[b.bottom,b.top];return`${$.wins}-${k?.wins??0} ${k?.code??""}`},m=v=>{let b=n.find($=>$.code===v);return b?`${b.wins}-${b.losses}`:"\u2013"},f=[.../Championship/.test(e.round_name??"")?[["Semifinal",c(o.code,h(o.code)),c(i.code,h(i.code))]]:[],["Playoffs",g(o.code),g(i.code)],["Regular season",m(o.code),m(i.code)]];return p`<div class="panel compare">
      ${f.map(([v,b,$])=>p`<span>${b}</span><span class="mid">${v}</span><span class="r">${$}</span>`)}
    </div>`}_renderBracket(e){let t=e.bracket,s=e.team_abbr,n=t.seeds??{},r=(i,c,h,g)=>p`<div class="bside ${h?"w":"dim"}">
        <span class="seed">${g??n[i]??""}</span
        >${this._mini(i,e)}<span class="c">${i}</span
        ><span class="s">${c??""}</span>
      </div>`,l=(i,c)=>p`<div class="bbox ${i.home===s||i.away===s?"me":""}">
        <div class="bl">${c}</div>
        ${r(i.home,i.played?i.home_score:null,i.winner===i.home)}
        ${r(i.away,i.played?i.away_score:null,i.winner===i.away)}
      </div>`,o=t.final_four??{};return p`
      ${t.play_in?.length?p`<div>
              <div class="section-title">Play-in</div>
              <div class="bgrid three">
                ${t.play_in.map(i=>l(i,i.label??"Play-in"))}
              </div>
            </div>`:u}
      ${t.playoffs?.length?p`<div>
              <div class="section-title">
                Playoffs · best of ${t.playoffs[0].best_of??5}
              </div>
              <div class="bgrid">
                ${t.playoffs.map(i=>{let c=i.top?.code===s||i.bottom?.code===s,h=i.winner?`${i.winner} win ${Math.max(i.top.wins,i.bottom?.wins??0)}-${Math.min(i.top.wins,i.bottom?.wins??0)}`:i.top.wins===(i.bottom?.wins??0)?`Tied ${i.top.wins}-${i.top.wins}`:`${i.top.wins>(i.bottom?.wins??0)?i.top.code:i.bottom.code} lead ${Math.max(i.top.wins,i.bottom?.wins??0)}-${Math.min(i.top.wins,i.bottom?.wins??0)}`;return p`<div class="bbox ${c?"me":""}">
                    <div class="bl">Playoff ${i.group} · ${h}</div>
                    ${r(i.top.code,i.top.wins,i.winner===i.top.code,i.top.seed)}
                    ${i.bottom?r(i.bottom.code,i.bottom.wins,i.winner===i.bottom.code,i.bottom.seed):u}
                  </div>`})}
              </div>
            </div>`:u}
      ${o.semifinals?.length||o.final?p`<div>
              <div class="head" style="margin-bottom:6px">
                <span class="section-title" style="margin:0">Final Four</span>
                <span class="foot">${o.venue?Y(o.venue):""}</span>
              </div>
              <div class="bgrid">
                ${(o.semifinals??[]).map(i=>l(i,`Semifinal${i.date?` \xB7 ${this._fmtShort(i.date)}`:""}`))}
              </div>
              ${o.final?p`<div style="margin-top:6px">${l(o.final,`Championship game${o.final.date?` \xB7 ${this._fmtShort(o.final.date)}`:""}`)}</div>`:u}
              ${o.third_place?p`<div style="margin-top:6px">${l(o.third_place,"Third place")}</div>`:u}
            </div>`:u}
    `}_roundDays(e){let{lang:t,tz:s}=this._locale(),n=new Intl.DateTimeFormat(t,{weekday:"long",day:"numeric",month:"short",timeZone:s}),r=[];for(let l of e){let o=l.date?n.format(new Date(l.date)):"",i=r.at(-1);i&&i[0]===o?i[1].push(l):r.push([o,[l]])}return r}_fmtRange(e){if(!e.length)return"";let t=[...e].sort(),{lang:s,tz:n}=this._locale(),r=new Intl.DateTimeFormat(s,{day:"numeric",month:"short",timeZone:n}),l=new Date(t.at(0)),o=new Date(t.at(-1));return r.format(l)===r.format(o)?r.format(l):typeof r.formatRange=="function"?r.formatRange(l,o):`${r.format(l)} \u2013 ${r.format(o)}`}_fmtShort(e){let{lang:t,tz:s}=this._locale();return new Intl.DateTimeFormat(t,{day:"numeric",month:"short",timeZone:s}).format(new Date(e))}_mini(e,t){let s=(t.table??[]).find(n=>n.code===e)?.crest??t.scoreboard?.crests?.[e];return s&&!this._broken.has(s)?p`<img
          class="mini-crest"
          src=${s}
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          @error=${()=>this._broken=new Set([...this._broken,s])}
        />`:p`<span class="mini-crest fallback" aria-hidden="true"></span>`}_renderRace(e){let t=e.playoff_race??null;if(!t?.playoffs)return u;let s=(n,r)=>{if(!r)return u;let l=r.games,o=`${Number.isInteger(l)?l:l.toFixed(1)} game${l===1?"":"s"}`,i=r.status==="clinched"?"Clinched":r.status==="eliminated"?"Out of reach":r.inside?l===0?"On the line":`${o} clear`:`${o} behind`,c=r.status==="clinched"||r.status==="eliminated"?"":`${r.inside?"of":""} ${r.line+(r.inside?1:0)}${T(r.line+(r.inside?1:0))} (${r.rival})`;return p`<div class="tile small race ${r.status}">
        <div class="k">${n}</div>
        <div class="v">${i}</div>
        <div class="note">${c.trim()}</div>
      </div>`};return p`<div class="facts" style="margin-top:0">
      ${s("Playoff line",t.playoffs)}
      ${s("Play-in line",t.play_in)}
      <div class="tile small">
        <div class="k">Games left</div>
        <div class="v">${t.games_remaining}</div>
        <div class="note">
          ${t.last_game_date?`until ${this._fmtShort(t.last_game_date)}`:""}
        </div>
      </div>
    </div>`}_renderStandings(e){let s=this._state(this._standingsId())?.attributes??{},n=s.table??[],r=s.bracket?.playoffs?.length||s.bracket?.play_in?.length?s.bracket:null;if(!n.length&&!r)return p`<div class="empty-state">
        Standings aren't available yet.
      </div>`;let l=r&&this._standingsTab==="bracket",o=r?.champion;return p`
      <div class="head">
        <span class="eyebrow"
          >${s.competition??"EuroLeague"}
          ${r?`${gt(s.season)} \xB7 postseason`:"standings"}</span
        >
        ${o?p`<span class="pill live">Champion ${o}</span>`:p`<span class="pill"
                >${s.round?`After round ${s.round}`:""}</span
              >`}
      </div>
      ${r?p`<div class="subtabs" role="tablist">
              ${["bracket","table"].map(i=>p`<button
                    role="tab"
                    aria-selected=${this._standingsTab===i?"true":"false"}
                    @click=${()=>this._standingsTab=i}
                  >
                    ${i==="bracket"?"Bracket":"Table"}
                  </button>`)}
            </div>`:this._renderRace(s)}
      ${l?this._renderBracket({...s,team_abbr:e.team_abbr??s.team_abbr}):this._renderTable(e,s,n)}
    `}_renderTable(e,t,s){let n=e.team_abbr??t.team_abbr,r=s,l=this._config.standings_rows;if(l&&l<s.length){let i=Math.max(0,s.findIndex(h=>h.code===n)),c=Math.min(Math.max(0,i-Math.floor(l/2)),s.length-l);r=s.slice(c,c+l)}let o=(i,c)=>!r[c+1]||![6,10].includes(i.position)?u:p`<div class="cutline" role="presentation">
        <span></span>${i.position===6?"Playoff line":"Play-in line"}<span
        ></span>
      </div>`;return p`
      <div class="standings" role="table">
        <div class="srow header" role="row">
          <span>#</span><span>Team</span><span class="num">W-L</span
          ><span class="num">+/−</span><span class="num">Last 5</span>
        </div>
        ${r.map((i,c)=>p`<div class="srow ${i.code===n?"me":""}" role="row">
                <span class="pos ${i.zone??""}">${i.position}</span>
                <span class="tn"
                  >${i.crest&&!this._broken.has(i.crest)?this._crest(i.crest,i.code,""):u}<span
                    >${i.name}</span
                  ></span
                >
                <span class="num">${i.wins}-${i.losses}</span>
                <span class="num">${E(i.point_diff)}</span>
                ${this._form(i.last5,!0)}
              </div>
              ${o(i,c)}`)}
      </div>
      <div class="legend">
        <span
          ><i style="background:var(--elt-zone-playoffs)"></i>Playoffs
          (1–6)</span
        >
        <span
          ><i style="background:var(--elt-zone-playin)"></i>Play-in (7–10)</span
        >
      </div>
    `}_renderH2H(e){let t=e.head_to_head;if(!t?.meetings?.length)return u;let s=t.wins===t.losses?`Level ${t.wins}-${t.losses}`:`${t.wins>t.losses?e.team_abbr:t.opponent_abbr} leads ${Math.max(t.wins,t.losses)}-${Math.min(t.wins,t.losses)}`;return p`<div>
      <div class="head" style="margin-bottom:4px">
        <span class="section-title" style="margin:0"
          >Head to head · last ${t.meetings.length}</span
        >
        <span style="font-size:13px">${s}</span>
      </div>
      <div class="h2h">
        ${t.meetings.map(n=>{let[r,l,o,i]=n.homeaway==="home"?[e.team_abbr,n.team_score,t.opponent_abbr,n.opponent_score]:[t.opponent_abbr,n.opponent_score,e.team_abbr,n.team_score];return p`<div class="h2h-row">
            <span class="d">${n.date?this._fmtDate(n.date):""}</span>
            <span
              ><span class=${l>i?"w":"dim"}>${r} ${l}</span> –
              <span class=${i>l?"w":"dim"}>${i} ${o}</span></span
            >
            <span class="chip ${n.won?"W":"L"}">${n.won?"W":"L"}</span>
          </div>`})}
      </div>
      <div class="foot" style="margin-top:6px">
        Average margin ${E(t.average_margin)}
      </div>
    </div>`}_fmtDate(e){let{lang:t,tz:s}=this._locale();return new Intl.DateTimeFormat(t,{day:"numeric",month:"short",year:"numeric",timeZone:s}).format(new Date(e))}_renderFlow(e,t){let s=t.score_flow,n=s?.team??[],r=s?.opponent??[];if(n.length<2)return u;let l=n.map((y,A)=>y-(r[A]??0)),o=Math.max(40,l.length-1),i=400,c=140,h=Math.max(5,...l),g=Math.max(5,...l.map(y=>-y)),m=8+(c-16)*h/(h+g),_=(c-16)/(h+g),f=y=>(y/o*i).toFixed(1),v=y=>(m-y*_).toFixed(1),b=l.map((y,A)=>`${f(A)},${v(y)}`).join(" "),$=`M 0,${m.toFixed(1)} L ${l.map((y,A)=>`${f(A)},${v(y)}`).join(" L ")} L ${f(l.length-1)},${m.toFixed(1)} Z`,k=[10,20,30,...o>40?[40]:[]],x=`flow-${t.game_code??"x"}`,w=`Score flow: largest ${t.team_abbr} lead ${s.largest_lead??0}, largest ${t.opponent_abbr} lead ${s.largest_deficit??0}`;return p`<div>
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
        viewBox="0 0 ${i} ${c+14}"
        role="img"
        aria-label=${w}
      >
        <defs>
          <clipPath id="${x}-up">
            <rect x="0" y="0" width=${i} height=${m}></rect>
          </clipPath>
          <clipPath id="${x}-dn">
            <rect x="0" y=${m} width=${i} height=${c}></rect>
          </clipPath>
        </defs>
        ${k.map(y=>z`<line class="grid" x1=${f(y)} y1="4" x2=${f(y)} y2=${c-4}></line>`)}
        <path d=${$} class="area-up" clip-path="url(#${x}-up)"></path>
        <path d=${$} class="area-down" clip-path="url(#${x}-dn)"></path>
        <line class="zero" x1="0" y1=${m} x2=${i} y2=${m}></line>
        <polyline class="flow" points=${b}></polyline>
        ${[1,2,3,4].map(y=>z`<text class="axis" x=${f(y*10-5)} y=${c+12} text-anchor="middle">Q${y}</text>`)}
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
          <div class="v">${E(l[l.length-1])}</div>
        </div>
      </div>
    </div>`}_renderStats(e){let s=this._state(this._statsId())?.attributes??{},n=s.per_game??{},l=((this._state(this._standingsId())?.attributes??{}).table??[]).find(c=>c.code===(e.team_abbr??s.team_abbr)),o=this._statsTab==="shots"&&s.shot_zones?s.shot_zones.total_games>s.shot_zones.games?`${s.shot_zones.games} of ${s.shot_zones.total_games} games \xB7 ${s.shot_zones.attempts} shots`:`${s.shot_zones.games} games \xB7 ${s.shot_zones.attempts} shots`:this._statsTab==="form"&&l?`${l.wins}-${l.losses} \xB7 ${l.position}${T(l.position)}`:n.games_played?`Per game \xB7 ${n.games_played} GP`:"",i=[["team","Team"],["form","Form"],["players","Players"],["shots","Shots"]];return p`
      <div class="head">
        <span class="eyebrow"
          >${e.team_name??""} · ${gt(s.season)}</span
        >
        <span class="pill">${o}</span>
      </div>
      <div class="subtabs" role="tablist">
        ${i.map(([c,h])=>p`<button
              role="tab"
              aria-selected=${this._statsTab===c?"true":"false"}
              @click=${()=>this._statsTab=c}
            >
              ${h}
            </button>`)}
      </div>
      ${this._statsTab==="form"?this._statsForm(s):this._statsTab==="players"?this._statsPlayers(s):this._statsTab==="shots"?this._statsShots(s):this._statsTeam(s)}
    `}_statsTeam(e){let t=e.per_game??{},s=e.league_ranks??{},n=e.attack_defence??null;if(!Object.keys(t).length&&!Object.keys(s).length)return p`<div class="empty-state">
        Season stats aren't available yet.
      </div>`;let r=[];if(n){let o=Math.min(n.allowed,n.scored,n.league_average)-8,i=Math.max(n.allowed,n.scored,n.league_average)+8,c=f=>((f-o)/(i-o)*380+10).toFixed(1),h=n.scored>=n.allowed,g=f=>f?` \xB7 ${f}${T(f)}`:"",m=`${n.scored} scored${g(n.scored_rank)}`,_=`${n.allowed} allowed${g(n.allowed_rank)}`;r.push(p`<div>
          <div class="head" style="margin-bottom:2px">
            <span class="section-title" style="margin:0">Points per game</span>
            <span style="font-size:13px">Net <b>${E(n.net)}</b></span>
          </div>
          <svg
            class="chart"
            viewBox="0 0 400 60"
            role="img"
            aria-label=${`Points per game: ${m}, ${_}, league average ${n.league_average}`}
          >
            <line class="track" x1="10" y1="32" x2="390" y2="32"></line>
            <line
              class="avg"
              x1=${c(n.league_average)}
              y1="20"
              x2=${c(n.league_average)}
              y2="44"
            ></line>
            <text
              class="axis"
              x=${c(n.league_average)}
              y="58"
              text-anchor="middle"
            >
              avg ${n.league_average}
            </text>
            <line
              class="span"
              x1=${c(n.allowed)}
              y1="32"
              x2=${c(n.scored)}
              y2="32"
            ></line>
            <circle class="ring" cx=${c(n.allowed)} cy="32" r="6"></circle>
            <circle class="dot" cx=${c(n.scored)} cy="32" r="6"></circle>
            <text
              class="label"
              x=${c(n.allowed)}
              y="16"
              text-anchor=${h?"end":"start"}
              dx=${h?8:-8}
            >
              ${_}
            </text>
            <text
              class="label"
              x=${c(n.scored)}
              y="16"
              text-anchor=${h?"start":"end"}
              dx=${h?-8:8}
            >
              ${m}
            </text>
          </svg>
        </div>`)}let l=Object.keys(tt).filter(o=>s[o]);if(l.length)r.push(p`<div>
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
            ${l.map(o=>{let i=s[o],c=i.best-i.worst||1,h=Math.max(0,Math.min(100,(i.value-i.worst)/c*100)),g=Math.max(0,Math.min(100,(i.average-i.worst)/c*100)),m=i.rank<=3?"top":i.rank<=Math.ceil(i.teams/2)?"":"low",_=o==="pir"?0:1;return p`<span class="k">${tt[o]}</span>
                <span class="v">${Number(i.value).toFixed(_)}</span>
                <span
                  class="rb"
                  role="img"
                  aria-label=${`${tt[o]} ${i.value}, ${i.rank}${T(i.rank)} of ${i.teams}`}
                  ><span class="t"></span
                  ><span class="a" style=${`left:${g.toFixed(1)}%`}></span
                  ><span class="p" style=${`left:${h.toFixed(1)}%`}></span
                ></span>
                <span class="r ${m}"
                  >${i.rank}${T(i.rank)}</span
                >`})}
          </div>
          <div class="foot" style="margin-top:6px">
            Each bar runs from the league's worst to best; turnovers and fouls
            are flipped so right is always better.
          </div>
        </div>`);else if(Object.keys(t).length){let o=(i,c,h=1)=>p`<div class="tile">
          <div class="k">${i}</div>
          <div class="v">
            ${typeof c=="number"?c.toFixed(h):"\u2013"}
          </div>
        </div>`;r.push(p`<div class="tiles">
          ${o("Points",t.points)} ${o("Rebounds",t.rebounds)}
          ${o("Assists",t.assists)} ${o("2P%",t.fg2_pct)}
          ${o("3P%",t.fg3_pct)} ${o("PIR",t.pir,0)}
        </div>`)}return r}_statsPlayers(e){let t=e.team_leader_ranks??[],s=e.league_leaders??{},n=[];return t.length&&n.push(p`<div>
          <div class="section-title">Your players in the league leaders</div>
          <div class="leaders">
            ${t.slice(0,6).map(r=>{let l=s[r.category]?.[0],o=r.rank===1||!l?"League leader":`Leader: ${l.name} (${l.team}) ${l.value}`;return p`<div class="leader">
                ${r.image&&!this._broken.has(r.image)?p`<img
                        class="head-shot"
                        src=${r.image}
                        alt=""
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        @error=${()=>this._broken=new Set([...this._broken,r.image])}
                      />`:p`<span class="head-shot fallback" aria-hidden="true"
                        >${re(r.name)}</span
                      >`}
                <span class="who"
                  ><b>${r.name}</b
                  ><span
                    >${tt[r.category]??Y(r.category)} ·
                    ${o}</span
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
        </div>`),n.length?n:p`<div class="empty-state">
          None of your players are in the league leaders yet.
        </div>`}_statsForm(e){let t=e.form??[];if(!t.length)return p`<div class="empty-state">No games played yet.</div>`;let s=[],n=i=>`${i.filter(c=>c.margin>0).length}-${i.filter(c=>c.margin<0).length}`,r=t.at(-1),l=0;for(let i of[...t].reverse()){if(i.margin>0!=r.margin>0)break;l+=1}let o=(i,c)=>p`<div class="tile">
        <div class="k">${i}</div>
        <div class="v">${c}</div>
      </div>`;if(s.push(p`<div class="tiles">
          ${o("Streak",`${r.margin>0?"W":"L"}${l}`)}
          ${o("Last 5",n(t.slice(-5)))}
          ${o("Last 10",n(t.slice(-10)))}
        </div>
        <div class="facts two" style="margin-top:-6px">
          ${o("Home",n(t.filter(i=>i.homeaway==="home")))}
          ${o("Away",n(t.filter(i=>i.homeaway!=="home")))}
        </div>`),t.length){let c=Math.max(5,...t.map($=>$.margin)),h=Math.max(5,...t.map($=>-$.margin)),g=110/(c+h),m=16+c*g,_=m+h*g+16,f=400/t.length,v=t.reduce(($,k)=>$+k.margin,0)/t.length,b=t.length<=20;s.push(p`<div>
          <div class="head" style="margin-bottom:6px">
            <span class="section-title" style="margin:0"
              >Season form · point margin</span
            >
            <span style="font-size:13px"
              >Avg <b>${E(Math.round(v*10)/10)}</b></span
            >
          </div>
          <svg
            class="chart"
            viewBox="0 0 ${400} ${_+(b?14:0)}"
            role="img"
            aria-label=${`Point margin in ${t.length} games: ${t.filter($=>$.margin>0).length} wins, ${t.filter($=>$.margin<0).length} losses`}
          >
            <line class="zero" x1="0" y1=${m} x2=${400} y2=${m}></line>
            ${t.map(($,k)=>{let x=Math.max(1.5,Math.abs($.margin)*g),w=k*f+f*.15,y=f*.7,A=$.margin>0?m-x:m,bt=w+y/2;return z`<rect class="${$.margin>0?"win":"loss"} ${$.homeaway==="home"?"":"away"}" x=${w.toFixed(1)} y=${A.toFixed(1)} width=${y.toFixed(1)} height=${x.toFixed(1)} rx="2"><title>${`R${$.round} ${$.homeaway==="home"?"vs":"@"} ${$.opponent_abbr} ${$.team_score}-${$.opponent_score}`}</title></rect>
              ${t.length<=24?z`<text class="val" x=${bt.toFixed(1)} y=${($.margin>0?A-4:A+x+11).toFixed(1)} text-anchor="middle">${E($.margin)}</text>`:u}
              ${b?z`<text class="axis" x=${bt.toFixed(1)} y=${_+12} text-anchor="middle">${$.opponent_abbr}</text>`:u}`})}
          </svg>
          <div class="legend" style="margin-top:4px">
            <span><i class="home-key"></i>Home</span>
            <span><i class="away-key"></i>Away</span>
          </div>
        </div>`)}return s}_statsShots(e){let t=e.shot_zones??null;if(!t?.zones)return p`<div class="empty-state">
        Shot locations aren't available yet.
      </div>`;let s=c=>t.zones[c]?.points_per_shot??0,n=c=>(.15+.75*Math.max(0,Math.min(1,(s(c)-.8)/.85))).toFixed(2),r=c=>t.zones[c]?.pct==null?"\u2013":`${Math.round(t.zones[c].pct)}%`,l=(c,h,g,m)=>z`<g>
        <rect class="tag" x=${c-120} y=${h-58} width="240" height="96" rx="18"></rect>
        <text class="tag-v" x=${c} y=${h-12} text-anchor="middle">${r(g)}</text>
        <text class="tag-k" x=${c} y=${h+26} text-anchor="middle">${t.zones[g]?.made??0}/${t.zones[g]?.attempts??0} · ${m}</text>
      </g>`,o="M -660 -157 L -660 141.5 A 675 675 0 0 0 660 141.5 L 660 -157 Z",i=Ut.map(([c,h])=>`${h} ${r(c)}`).join(", ");return p`<div>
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
              style=${`fill-opacity:${n("above_break_three")}`}
            ></rect>
            <path class="bg" d=${o}></path>
            <path
              class="z"
              d=${o}
              style=${`fill-opacity:${n("mid_range")}`}
            ></path>
            <rect class="bg" x="-750" y="-157" width="90" height="298.5"></rect>
            <rect class="bg" x="660" y="-157" width="90" height="298.5"></rect>
            <rect
              class="z"
              x="-750"
              y="-157"
              width="90"
              height="298.5"
              style=${`fill-opacity:${n("corner_three")}`}
            ></rect>
            <rect
              class="z"
              x="660"
              y="-157"
              width="90"
              height="298.5"
              style=${`fill-opacity:${n("corner_three")}`}
            ></rect>
            <rect class="bg" x="-245" y="-157" width="490" height="580"></rect>
            <rect
              class="z"
              x="-245"
              y="-157"
              width="490"
              height="580"
              style=${`fill-opacity:${n("paint")}`}
            ></rect>
            <circle class="bg" cx="0" cy="0" r="125"></circle>
            <circle
              class="z"
              cx="0"
              cy="0"
              r="125"
              style=${`fill-opacity:${n("rim")}`}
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
          ${l(0,60,"rim","rim")} ${l(0,330,"paint","paint")}
          ${l(-450,330,"mid_range","mid")}
          ${l(0,820,"above_break_three","above break")}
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
        ${Ut.map(([c,h])=>p`<span class="sw" style=${`opacity:${n(c)}`}></span
              ><span>${h}</span
              ><span class="r dim"
                >${t.zones[c]?.made??0}/${t.zones[c]?.attempts??0}</span
              ><b class="r"
                >${t.zones[c]?.pct==null?"\u2013":`${t.zones[c].pct.toFixed(1)}%`}</b
              ><span class="r dim"
                >${t.zones[c]?.points_per_shot?.toFixed(2)??"\u2013"}</span
              >`)}
      </div>`}_renderRound(e){let t=this._state(this._standingsId())?.attributes??{},s=t.scoreboard??{},n=s.rounds??[];if(!n.length)return p`<div class="empty-state">
        The round's games aren't available yet.
      </div>`;let r=e.team_abbr??t.team_abbr,l=n.find(f=>f.round===e.round)??n[Math.floor(n.length/2)],o=n.find(f=>f.round===this._round)??l,i=n.indexOf(o),c=o.games.filter(f=>f.played).length,h=c===o.games.length?"results":c?"in progress":"fixtures",g=f=>{let v=s.crests?.[f];return v&&!this._broken.has(v)?p`<img
            class="mini-crest"
            src=${v}
            alt=""
            loading="lazy"
            referrerpolicy="no-referrer"
            @error=${()=>this._broken=new Set([...this._broken,v])}
          />`:p`<span class="mini-crest fallback" aria-hidden="true"></span>`},m=(f,v,b,$)=>p`<div
        class="side ${$.played&&!b?"dim":""} ${$.played&&b?"w":""}"
      >
        ${g(f)}<span class="c">${f}</span
        ><span class="s">${$.played?v:""}</span>
      </div>`,_=f=>{let v=n[i+f];return p`<button
        class="nav"
        aria-label=${f<0?"Previous round":"Next round"}
        ?disabled=${!v}
        @click=${()=>v&&(this._round=v.round)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d=${f<0?"M10 3 L5 8 L10 13":"M6 3 L11 8 L6 13"}></path>
        </svg>
      </button>`};return p`
      <div class="head">
        <div class="round-nav">
          ${_(-1)}<span class="round-title"
            >Round ${o.round} · ${h}</span
          >${_(1)}
        </div>
        <span class="pill"
          >${this._fmtRange(o.games.map(f=>f.date).filter(Boolean))}</span
        >
      </div>
      ${this._roundDays(o.games).map(([f,v])=>p`${f?p`<div class="round-day">${f}</div>`:u}
            <div class="board">
              ${v.map(b=>{let $=b.home===r||b.away===r,k=$&&b.game_code===e.game_code&&this._state(this._config.entity)?.state==="IN",x=k?{...b,played:!0,home_score:b.home===r?e.team_score:e.opponent_score,away_score:b.home===r?e.opponent_score:e.team_score}:b,w=(x.home_score??0)>(x.away_score??0),y=b.date&&Date.parse(b.date)<=Date.now(),A=b.played?u:k?p`<span class="t live">${e.clock??"Live"}</span>`:y?p`<span class="t live">Live</span>`:b.date?p`<span class="t">${this._fmtTime(b.date)}</span>`:u;return p`<div class="bgame timed ${$?"me":""}">
                  ${m(b.home,x.home_score,w,x)}
                  ${m(b.away,x.away_score,!w,x)} ${A}
                </div>`})}
            </div>`)}
    `}_renderShots(e){let t=e.shots?.team??[];if(!t.length)return u;let s=t.filter(i=>i[2]).length,n=t.filter(i=>i[3]===2),r=t.filter(i=>i[3]===3),l=i=>`${i.filter(c=>c[2]).length}/${i.length}`,o=`${e.team_name} shot chart vs ${e.opponent_name}: ${s} of ${t.length} field goals, ${l(n)} twos, ${l(r)} threes`;return p`<div>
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
        aria-label=${o}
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
        ${t.map(([i,c,h])=>h?z`<circle class="made" cx=${i} cy=${c} r="26"></circle>`:z`<circle class="miss" cx=${i} cy=${c} r="22"></circle>`)}
      </svg>
      <div class="shot-legend">
        <span><span class="m"></span>Made</span
        ><span><span class="x"></span>Missed</span>
        <span class="sum">2P ${l(n)} · 3P ${l(r)}</span>
      </div>
    </div>`}};F.styles=Nt,F.properties={hass:{attribute:!1},_config:{state:!0},_tab:{state:!0},_statsTab:{state:!0},_standingsTab:{state:!0},_round:{state:!0},_broken:{state:!0},_pulse:{state:!0},_confetti:{state:!0}};customElements.get("euroleague-tracker-card")||customElements.define("euroleague-tracker-card",F);var ft=class extends F{setConfig(a){super.setConfig({...a,view:"compact"})}getCardSize(){return 1}getGridOptions(){return{columns:12,min_columns:6,rows:1,min_rows:1}}static getConfigForm(){let a=F.getConfigForm(),e=new Set(["entity","theme","team_color"]),t=[],s=n=>n.forEach(r=>r.schema?s(r.schema):e.has(r.name)&&t.push(r));return s(a.schema),{schema:t,computeLabel:a.computeLabel}}static getStubConfig(a){let{entity:e,theme:t}=F.getStubConfig(a);return{entity:e,theme:t}}};customElements.get("euroleague-tracker-compact-card")||customElements.define("euroleague-tracker-compact-card",ft);window.customCards=window.customCards||[];window.customCards.some(d=>d.type==="euroleague-tracker-card")||window.customCards.push({type:"euroleague-tracker-card",name:"EuroLeague Tracker",description:"Live score, next game, standings and stats for your EuroLeague team.",preview:!0,documentationURL:"https://github.com/Big-Edge2297/ha-euroleague-tracker"});window.customCards.some(d=>d.type==="euroleague-tracker-compact-card")||window.customCards.push({type:"euroleague-tracker-compact-card",name:"EuroLeague Tracker (compact)",description:"Next game, live score or result on one line. Tap for the details.",preview:!0,documentationURL:"https://github.com/Big-Edge2297/ha-euroleague-tracker"});console.info(`%c EUROLEAGUE-TRACKER-CARD %c ${se} `,"background:#C62828;color:#fff","");export{F as EuroLeagueTrackerCard,ft as EuroLeagueTrackerCompactCard};

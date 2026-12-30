var ft=globalThis,gt=ft.ShadowRoot&&(ft.ShadyCSS===void 0||ft.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,St=Symbol(),Qt=new WeakMap,tt=class{constructor(n,e,t){if(this._$cssResult$=!0,t!==St)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=n,this.t=e}get styleSheet(){let n=this.o,e=this.t;if(gt&&n===void 0){let t=e!==void 0&&e.length===1;t&&(n=Qt.get(e)),n===void 0&&((this.o=n=new CSSStyleSheet).replaceSync(this.cssText),t&&Qt.set(e,n))}return n}toString(){return this.cssText}},Xt=c=>new tt(typeof c=="string"?c:c+"",void 0,St),et=(c,...n)=>{let e=c.length===1?c[0]:n.reduce((t,s,a)=>t+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+c[a+1],c[0]);return new tt(e,c,St)},Yt=(c,n)=>{if(gt)c.adoptedStyleSheets=n.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of n){let t=document.createElement("style"),s=ft.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,c.appendChild(t)}},Tt=gt?c=>c:c=>c instanceof CSSStyleSheet?(n=>{let e="";for(let t of n.cssRules)e+=t.cssText;return Xt(e)})(c):c;var{is:Re,defineProperty:Le,getOwnPropertyDescriptor:Me,getOwnPropertyNames:Oe,getOwnPropertySymbols:Ne,getPrototypeOf:Ie}=Object,bt=globalThis,Jt=bt.trustedTypes,je=Jt?Jt.emptyScript:"",De=bt.reactiveElementPolyfillSupport,st=(c,n)=>c,zt={toAttribute(c,n){switch(n){case Boolean:c=c?je:null;break;case Object:case Array:c=c==null?c:JSON.stringify(c)}return c},fromAttribute(c,n){let e=c;switch(n){case Boolean:e=c!==null;break;case Number:e=c===null?null:Number(c);break;case Object:case Array:try{e=JSON.parse(c)}catch{e=null}}return e}},ee=(c,n)=>!Re(c,n),te={attribute:!0,type:String,converter:zt,reflect:!1,useDefault:!1,hasChanged:ee};Symbol.metadata??=Symbol("metadata"),bt.litPropertyMetadata??=new WeakMap;var O=class extends HTMLElement{static addInitializer(n){this._$Ei(),(this.l??=[]).push(n)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(n,e=te){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(n)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(n,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(n,t,e);s!==void 0&&Le(this.prototype,n,s)}}static getPropertyDescriptor(n,e,t){let{get:s,set:a}=Me(this.prototype,n)??{get(){return this[e]},set(r){this[e]=r}};return{get:s,set(r){let i=s?.call(this);a?.call(this,r),this.requestUpdate(n,i,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(n){return this.elementProperties.get(n)??te}static _$Ei(){if(this.hasOwnProperty(st("elementProperties")))return;let n=Ie(this);n.finalize(),n.l!==void 0&&(this.l=[...n.l]),this.elementProperties=new Map(n.elementProperties)}static finalize(){if(this.hasOwnProperty(st("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(st("properties"))){let e=this.properties,t=[...Oe(e),...Ne(e)];for(let s of t)this.createProperty(s,e[s])}let n=this[Symbol.metadata];if(n!==null){let e=litPropertyMetadata.get(n);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(n){let e=[];if(Array.isArray(n)){let t=new Set(n.flat(1/0).reverse());for(let s of t)e.unshift(Tt(s))}else n!==void 0&&e.push(Tt(n));return e}static _$Eu(n,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof n=="string"?n.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(n=>this.enableUpdating=n),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(n=>n(this))}addController(n){(this._$EO??=new Set).add(n),this.renderRoot!==void 0&&this.isConnected&&n.hostConnected?.()}removeController(n){this._$EO?.delete(n)}_$E_(){let n=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(n.set(t,this[t]),delete this[t]);n.size>0&&(this._$Ep=n)}createRenderRoot(){let n=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Yt(n,this.constructor.elementStyles),n}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(n=>n.hostConnected?.())}enableUpdating(n){}disconnectedCallback(){this._$EO?.forEach(n=>n.hostDisconnected?.())}attributeChangedCallback(n,e,t){this._$AK(n,t)}_$ET(n,e){let t=this.constructor.elementProperties.get(n),s=this.constructor._$Eu(n,t);if(s!==void 0&&t.reflect===!0){let a=(t.converter?.toAttribute!==void 0?t.converter:zt).toAttribute(e,t.type);this._$Em=n,a==null?this.removeAttribute(s):this.setAttribute(s,a),this._$Em=null}}_$AK(n,e){let t=this.constructor,s=t._$Eh.get(n);if(s!==void 0&&this._$Em!==s){let a=t.getPropertyOptions(s),r=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:zt;this._$Em=s;let i=r.fromAttribute(e,a.type);this[s]=i??this._$Ej?.get(s)??i,this._$Em=null}}requestUpdate(n,e,t,s=!1,a){if(n!==void 0){let r=this.constructor;if(s===!1&&(a=this[n]),t??=r.getPropertyOptions(n),!((t.hasChanged??ee)(a,e)||t.useDefault&&t.reflect&&a===this._$Ej?.get(n)&&!this.hasAttribute(r._$Eu(n,t))))return;this.C(n,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(n,e,{useDefault:t,reflect:s,wrapped:a},r){t&&!(this._$Ej??=new Map).has(n)&&(this._$Ej.set(n,r??e??this[n]),a!==!0||r!==void 0)||(this._$AL.has(n)||(this.hasUpdated||t||(e=void 0),this._$AL.set(n,e)),s===!0&&this._$Em!==n&&(this._$Eq??=new Set).add(n))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let n=this.scheduleUpdate();return n!=null&&await n,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,a]of this._$Ep)this[s]=a;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,a]of t){let{wrapped:r}=a,i=this[s];r!==!0||this._$AL.has(s)||i===void 0||this.C(s,void 0,a,i)}}let n=!1,e=this._$AL;try{n=this.shouldUpdate(e),n?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw n=!1,this._$EM(),t}n&&this._$AE(e)}willUpdate(n){}_$AE(n){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(n)),this.updated(n)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(n){return!0}update(n){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(n){}firstUpdated(n){}};O.elementStyles=[],O.shadowRootOptions={mode:"open"},O[st("elementProperties")]=new Map,O[st("finalized")]=new Map,De?.({ReactiveElement:O}),(bt.reactiveElementVersions??=[]).push("2.1.2");var Mt=globalThis,se=c=>c,vt=Mt.trustedTypes,ne=vt?vt.createPolicy("lit-html",{createHTML:c=>c}):void 0,ce="$lit$",j=`lit$${Math.random().toFixed(9).slice(2)}$`,pe="?"+j,Be=`<${pe}>`,V=document,at=()=>V.createComment(""),rt=c=>c===null||typeof c!="object"&&typeof c!="function",Ot=Array.isArray,Ue=c=>Ot(c)||typeof c?.[Symbol.iterator]=="function",Et=`[ 	
\f\r]`,nt=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ae=/-->/g,re=/>/g,U=RegExp(`>|${Et}(?:([^\\s"'>=/]+)(${Et}*=${Et}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ie=/'/g,oe=/"/g,de=/^(?:script|style|textarea|title)$/i,Nt=c=>(n,...e)=>({_$litType$:c,strings:n,values:e}),p=Nt(1),L=Nt(2),os=Nt(3),W=Symbol.for("lit-noChange"),v=Symbol.for("lit-nothing"),le=new WeakMap,H=V.createTreeWalker(V,129);function he(c,n){if(!Ot(c)||!c.hasOwnProperty("raw"))throw Error("invalid template strings array");return ne!==void 0?ne.createHTML(n):n}var He=(c,n)=>{let e=c.length-1,t=[],s,a=n===2?"<svg>":n===3?"<math>":"",r=nt;for(let i=0;i<e;i++){let o=c[i],l,d,u=-1,m=0;for(;m<o.length&&(r.lastIndex=m,d=r.exec(o),d!==null);)m=r.lastIndex,r===nt?d[1]==="!--"?r=ae:d[1]!==void 0?r=re:d[2]!==void 0?(de.test(d[2])&&(s=RegExp("</"+d[2],"g")),r=U):d[3]!==void 0&&(r=U):r===U?d[0]===">"?(r=s??nt,u=-1):d[1]===void 0?u=-2:(u=r.lastIndex-d[2].length,l=d[1],r=d[3]===void 0?U:d[3]==='"'?oe:ie):r===oe||r===ie?r=U:r===ae||r===re?r=nt:(r=U,s=void 0);let h=r===U&&c[i+1].startsWith("/>")?" ":"";a+=r===nt?o+Be:u>=0?(t.push(l),o.slice(0,u)+ce+o.slice(u)+j+h):o+j+(u===-2?i:h)}return[he(c,a+(c[e]||"<?>")+(n===2?"</svg>":n===3?"</math>":"")),t]},it=class c{constructor({strings:n,_$litType$:e},t){let s;this.parts=[];let a=0,r=0,i=n.length-1,o=this.parts,[l,d]=He(n,e);if(this.el=c.createElement(l,t),H.currentNode=this.el.content,e===2||e===3){let u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(s=H.nextNode())!==null&&o.length<i;){if(s.nodeType===1){if(s.hasAttributes())for(let u of s.getAttributeNames())if(u.endsWith(ce)){let m=d[r++],h=s.getAttribute(u).split(j),_=/([.?@])?(.*)/.exec(m);o.push({type:1,index:a,name:_[2],strings:h,ctor:_[1]==="."?Pt:_[1]==="?"?Ft:_[1]==="@"?Rt:K}),s.removeAttribute(u)}else u.startsWith(j)&&(o.push({type:6,index:a}),s.removeAttribute(u));if(de.test(s.tagName)){let u=s.textContent.split(j),m=u.length-1;if(m>0){s.textContent=vt?vt.emptyScript:"";for(let h=0;h<m;h++)s.append(u[h],at()),H.nextNode(),o.push({type:2,index:++a});s.append(u[m],at())}}}else if(s.nodeType===8)if(s.data===pe)o.push({type:2,index:a});else{let u=-1;for(;(u=s.data.indexOf(j,u+1))!==-1;)o.push({type:7,index:a}),u+=j.length-1}a++}}static createElement(n,e){let t=V.createElement("template");return t.innerHTML=n,t}};function Z(c,n,e=c,t){if(n===W)return n;let s=t!==void 0?e._$Co?.[t]:e._$Cl,a=rt(n)?void 0:n._$litDirective$;return s?.constructor!==a&&(s?._$AO?.(!1),a===void 0?s=void 0:(s=new a(c),s._$AT(c,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(n=Z(c,s._$AS(c,n.values),s,t)),n}var Ct=class{constructor(n,e){this._$AV=[],this._$AN=void 0,this._$AD=n,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(n){let{el:{content:e},parts:t}=this._$AD,s=(n?.creationScope??V).importNode(e,!0);H.currentNode=s;let a=H.nextNode(),r=0,i=0,o=t[0];for(;o!==void 0;){if(r===o.index){let l;o.type===2?l=new ot(a,a.nextSibling,this,n):o.type===1?l=new o.ctor(a,o.name,o.strings,this,n):o.type===6&&(l=new Lt(a,this,n)),this._$AV.push(l),o=t[++i]}r!==o?.index&&(a=H.nextNode(),r++)}return H.currentNode=V,s}p(n){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(n,t,e),e+=t.strings.length-2):t._$AI(n[e])),e++}},ot=class c{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(n,e,t,s){this.type=2,this._$AH=v,this._$AN=void 0,this._$AA=n,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let n=this._$AA.parentNode,e=this._$AM;return e!==void 0&&n?.nodeType===11&&(n=e.parentNode),n}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(n,e=this){n=Z(this,n,e),rt(n)?n===v||n==null||n===""?(this._$AH!==v&&this._$AR(),this._$AH=v):n!==this._$AH&&n!==W&&this._(n):n._$litType$!==void 0?this.$(n):n.nodeType!==void 0?this.T(n):Ue(n)?this.k(n):this._(n)}O(n){return this._$AA.parentNode.insertBefore(n,this._$AB)}T(n){this._$AH!==n&&(this._$AR(),this._$AH=this.O(n))}_(n){this._$AH!==v&&rt(this._$AH)?this._$AA.nextSibling.data=n:this.T(V.createTextNode(n)),this._$AH=n}$(n){let{values:e,_$litType$:t}=n,s=typeof t=="number"?this._$AC(n):(t.el===void 0&&(t.el=it.createElement(he(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let a=new Ct(s,this),r=a.u(this.options);a.p(e),this.T(r),this._$AH=a}}_$AC(n){let e=le.get(n.strings);return e===void 0&&le.set(n.strings,e=new it(n)),e}k(n){Ot(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let a of n)s===e.length?e.push(t=new c(this.O(at()),this.O(at()),this,this.options)):t=e[s],t._$AI(a),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(n=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);n!==this._$AB;){let t=se(n).nextSibling;se(n).remove(),n=t}}setConnected(n){this._$AM===void 0&&(this._$Cv=n,this._$AP?.(n))}},K=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(n,e,t,s,a){this.type=1,this._$AH=v,this._$AN=void 0,this.element=n,this.name=e,this._$AM=s,this.options=a,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=v}_$AI(n,e=this,t,s){let a=this.strings,r=!1;if(a===void 0)n=Z(this,n,e,0),r=!rt(n)||n!==this._$AH&&n!==W,r&&(this._$AH=n);else{let i=n,o,l;for(n=a[0],o=0;o<a.length-1;o++)l=Z(this,i[t+o],e,o),l===W&&(l=this._$AH[o]),r||=!rt(l)||l!==this._$AH[o],l===v?n=v:n!==v&&(n+=(l??"")+a[o+1]),this._$AH[o]=l}r&&!s&&this.j(n)}j(n){n===v?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,n??"")}},Pt=class extends K{constructor(){super(...arguments),this.type=3}j(n){this.element[this.name]=n===v?void 0:n}},Ft=class extends K{constructor(){super(...arguments),this.type=4}j(n){this.element.toggleAttribute(this.name,!!n&&n!==v)}},Rt=class extends K{constructor(n,e,t,s,a){super(n,e,t,s,a),this.type=5}_$AI(n,e=this){if((n=Z(this,n,e,0)??v)===W)return;let t=this._$AH,s=n===v&&t!==v||n.capture!==t.capture||n.once!==t.once||n.passive!==t.passive,a=n!==v&&(t===v||s);s&&this.element.removeEventListener(this.name,this,t),a&&this.element.addEventListener(this.name,this,n),this._$AH=n}handleEvent(n){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,n):this._$AH.handleEvent(n)}},Lt=class{constructor(n,e,t){this.element=n,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(n){Z(this,n)}};var Ve=Mt.litHtmlPolyfillSupport;Ve?.(it,ot),(Mt.litHtmlVersions??=[]).push("3.3.3");var ue=(c,n,e)=>{let t=e?.renderBefore??n,s=t._$litPart$;if(s===void 0){let a=e?.renderBefore??null;t._$litPart$=s=new ot(n.insertBefore(at(),a),a,void 0,e??{})}return s._$AI(c),s};var It=globalThis,F=class extends O{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let n=super.createRenderRoot();return this.renderOptions.renderBefore??=n.firstChild,n}update(n){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(n),this._$Do=ue(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};F._$litElement$=!0,F.finalized=!0,It.litElementHydrateSupport?.({LitElement:F});var We=It.litElementPolyfillSupport;We?.({LitElement:F});(It.litElementVersions??=[]).push("4.2.2");function E(c){return c%100>=11&&c%100<=13?"th":{1:"st",2:"nd",3:"rd"}[c%10]??"th"}function jt(c){let n=/^[A-Z](\d{4})$/.exec(c??"");if(!n)return c??"";let e=Number(n[1]);return`${e}-${String((e+1)%100).padStart(2,"0")}`}function lt(c){return c!==c.toUpperCase()?c:c.toLowerCase().replace(/(^|[\s\-/(])(\p{L})/gu,(n,e,t)=>e+t.toUpperCase())}function D(c){return typeof c!="number"?"\u2013":c>0?`+${c}`:`${c}`.replace("-","\u2212")}function me(c,n){let[e,t,s]=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:n}).format(c).split("-").map(Number);return Date.UTC(e,t-1,s)/864e5}function $t(c,n,e){let t=new Date(c),s=(t.getTime()-n.getTime())/1e3;if(Number.isNaN(s)||s<0)return"";if(s<90)return"in a minute";if(s<3600)return`in ${Math.round(s/60)} minutes`;if(s<12*3600){let r=Math.round(s/3600);return r===1?"in an hour":`in ${r} hours`}let a=me(t,e)-me(n,e);return a<=0?"today":a===1?"tomorrow":`in ${a} days`}var fe=et`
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
  /* The box score, in the club's colour (--c text, --c-fill shapes, --c-on on them). */
  .sbox.bs {
    border-top: 3px solid var(--c-fill);
  }
  .seg.clubs button {
    min-height: 44px;
    font-size: 14px;
    color: var(--c);
  }
  .seg.clubs button[aria-selected="true"] {
    background: var(--c-fill);
    color: var(--c-on);
    box-shadow: none;
  }
  .seg.clubs .pts {
    font-weight: 500;
    margin-left: 4px;
    font-variant-numeric: tabular-nums;
  }
  .bs-row {
    display: grid;
    grid-template-columns: 30px minmax(0, 1fr) 32px 32px 32px 36px;
    column-gap: 6px;
    align-items: center;
    font-size: 15px;
    font-variant-numeric: tabular-nums;
  }
  .bs-row > span:not(.bs-name, .bs-no, .bs-group) {
    text-align: right;
  }
  .bs-row.h {
    font-size: 12px;
    color: var(--elt-fg2);
    padding: 10px 0 6px;
  }
  .bs-group {
    grid-column: 1 / 3;
  }
  .bs-row.h .bs-group {
    font-weight: 700;
    color: var(--c);
  }
  .bs-row .b {
    font-weight: 700;
  }
  .bs-row .top {
    font-weight: 700;
    color: var(--c);
  }
  .bs-no {
    display: flex;
    align-items: center;
    justify-content: center;
    height: 28px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 700;
    color: var(--c);
    box-shadow: inset 0 0 0 1.5px var(--c-fill);
  }
  .bs-no.started {
    background: var(--c-fill);
    color: var(--c-on);
  }
  .bs-line {
    padding: 9px 0;
    border-top: 1px solid var(--elt-divider);
  }
  .bs-line.total .bs-row {
    font-weight: 700;
  }
  .bs-name {
    min-width: 0;
    font-weight: 500;
    line-height: 1.25;
    text-align: left;
    overflow-wrap: anywhere;
  }
  .bs-name.link {
    font: inherit;
    font-weight: 500;
    line-height: 1.25;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
  }
  .bs-name.link:focus-visible {
    outline: 2px solid var(--elt-accent);
  }
  .bs-more {
    margin-left: 36px;
  }
  .bs-bar {
    height: 3px;
    margin: 5px 0;
    border-radius: 2px;
    background: var(--elt-divider);
  }
  .bs-bar span {
    display: block;
    height: 3px;
    border-radius: 2px;
    background: var(--c-fill);
  }
  .bs-sub {
    font-size: 12px;
    line-height: 1.5;
    color: var(--elt-fg2);
    font-variant-numeric: tabular-nums;
  }
  .bs-sub b {
    font-weight: 500;
    color: var(--elt-fg);
  }
  /* The plays: home on the left, away on the right, the clock between them. */
  .pls {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .chips {
    display: flex;
    gap: 6px;
  }
  .chips button {
    flex: 1;
    min-width: 0;
    min-height: 36px;
    padding: 0 4px;
    border: 0;
    border-radius: 999px;
    background: var(--elt-surface);
    color: var(--elt-fg2);
    font: inherit;
    font-size: 13px;
    font-weight: 700;
    cursor: pointer;
  }
  .chips button[aria-selected="true"] {
    background: var(--elt-fg);
    color: var(--elt-bg);
  }
  .pl-box {
    display: flex;
    flex-direction: column;
    gap: 5px;
    padding: 8px 5px;
    margin: 0 -8px;
  }
  .pl-row {
    display: grid;
    grid-template-columns: minmax(0, 1fr) 58px minmax(0, 1fr);
    gap: 4px;
    align-items: center;
  }
  .pl-row.mid {
    display: block;
    text-align: center;
    padding: 4px 0;
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .pl-cell {
    grid-row: 1;
    padding: 6px 7px;
    border-radius: 8px;
    line-height: 1.35;
    overflow-wrap: anywhere;
  }
  .pl-row.home .pl-cell {
    grid-column: 1;
    text-align: right;
    border-right: 3px solid var(--c-fill);
  }
  .pl-row.away .pl-cell {
    grid-column: 3;
    border-left: 3px solid var(--c-fill);
  }
  .pl-row.basket .pl-cell {
    background: color-mix(in srgb, var(--c-fill) 24%, transparent);
  }
  .pl-who {
    display: block;
    font-size: 13.5px;
    font-weight: 500;
  }
  .basket .pl-who {
    font-weight: 700;
  }
  .pl-what {
    display: block;
    font-size: 12px;
    color: var(--elt-fg2);
  }
  .pl-mid {
    grid-column: 2;
    grid-row: 1;
    text-align: center;
    line-height: 1.3;
    font-variant-numeric: tabular-nums;
  }
  .pl-sc {
    display: block;
    font-size: 14px;
    white-space: nowrap;
  }
  .pl-sc b {
    font-weight: 400;
    color: var(--elt-fg2);
  }
  .pl-sc b.on {
    font-weight: 700;
    color: var(--c);
  }
  .pl-sc i {
    font-style: normal;
    color: var(--elt-muted);
    margin: 0 2px;
  }
  .pl-t {
    font-size: 12px;
    color: var(--elt-fg2);
  }
  button.wide {
    min-height: 44px;
    border: 0;
    border-radius: 10px;
    background: var(--elt-surface);
    color: var(--elt-fg);
    font: inherit;
    font-size: 14px;
    font-weight: 700;
    cursor: pointer;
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
`;var qe={PAM:"VBC",ULK:"FBT",IST:"EFS",TEL:"MTA",MAD:"RMB"};function T(c){let n=typeof c=="string"?c:c==null?"":String(c);return qe[n]??n}var X="euroleague_tracker",ve="Data provided by the EuroLeague API";function Ut(c,n){if(!n?.startsWith("sensor."))return!1;let e=c?.entities?.[n];if(e?.platform)return e.platform===X&&e.translation_key==="game";let t=c?.states?.[n]?.attributes??{};return String(t.attribution??"").startsWith(ve)&&"game_code"in t}function ge(c){return c.context?.entity_id??c.stateObj?.entity_id}function Ge(c,n){if(c==="IN"||c==="POST"){if(n.team_score==null||n.opponent_score==null)return null;let e=n.team_homeaway!=="away",[t,s,a,r]=e?[T(n.team_abbr),n.team_score,T(n.opponent_abbr),n.opponent_score]:[T(n.opponent_abbr),n.opponent_score,T(n.team_abbr),n.team_score],i=c==="IN"?n.clock??"Live":`${n.team_winner?"Won":"Lost"} \xB7 ${n.clock??"Final"}`;return{main:`${t} ${s} \u2013 ${r} ${a}`,sub:i}}return null}function Ze(c,n,e,t,s,a){let r=c==="PRE"?{opponent_abbr:n.opponent_abbr,homeaway:n.team_homeaway,date:n.date}:n.next_game??{};if(!r.opponent_abbr||!r.date)return null;let i=Ke(t,s,a).format(new Date(r.date));return{main:`${r.homeaway==="away"?"@":"vs"} ${T(r.opponent_abbr)} \xB7 ${i}`,sub:$t(r.date,e,s)}}var be=new Map;function Ke(c,n,e){let t=`${c}|${n??""}|${e??""}`,s=be.get(t);return s||(s=new Intl.DateTimeFormat(c,{weekday:"short",hour:"numeric",minute:"2-digit",timeZone:n,hour12:e==="12"?!0:e==="24"?!1:void 0}),be.set(t,s)),s}var Q=class extends F{setConfig(n){if(!n)throw new Error("Invalid configuration")}static getStubConfig(){return{}}shouldUpdate(n){if(n.size!==1||!n.has("hass"))return!0;let e=ge(this),t=n.get("hass");return!t||!e||t.states?.[e]!==this.hass?.states?.[e]||t.locale!==this.hass?.locale||t.config!==this.hass?.config}render(){let n=ge(this),e=n?this.hass?.states?.[n]:void 0;if(!e)return v;let t=this.line(e.state,e.attributes??{});if(!t)return v;let s=e.state==="IN"&&this.localName==="euroleague-tracker-score-feature";return p`<div class="row">
      ${s?p`<span class="dot" aria-hidden="true"></span>`:v}
      <span class="main">${t.main}</span>
      ${t.sub?p`<span class="sub">${t.sub}</span>`:v}
    </div>`}};Q.properties={hass:{attribute:!1},context:{attribute:!1},stateObj:{attribute:!1}},Q.styles=et`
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
  `;var Dt=class extends Q{line(n,e){return Ge(n,e)}},Bt=class extends Q{line(n,e){let t=this.hass?.locale??{},s=t.time_zone==="local"?void 0:this.hass?.config?.time_zone;return Ze(n,e,new Date,t.language||this.hass?.language||"en",s,t.time_format)}},$e=[["euroleague-tracker-score-feature","EuroLeague score",Dt],["euroleague-tracker-next-feature","EuroLeague next game",Bt]];for(let[c,,n]of $e)customElements.get(c)||customElements.define(c,n);var xt=window;xt.customCardFeatures=xt.customCardFeatures||[];for(let[c,n]of $e)xt.customCardFeatures.some(e=>e.type===c)||xt.customCardFeatures.push({type:c,name:n,configurable:!1,supported:(e,t)=>t?Ut(e,t.entity_id):String(e?.attributes?.attribution??"").startsWith(ve)&&"game_code"in(e?.attributes??{})});var Ht=30,Qe=/^(.*?)([0-9]{1,2}):([0-9]{2})$/,_t=class extends F{constructor(){super(...arguments);this.running=!1;this.exact=!1;this.prefix="";this.fallback="";this._key="";this._received=0}createRenderRoot(){return this}willUpdate(e){let t=`${this.readAt??""}|${this.clock??""}|${this.running}`;t!==this._key&&(this._key=t,this._received=Date.now()),super.willUpdate(e)}shown(){let e=this.clock??void 0,t=this._now();if(!e||!t)return[e,!1];let{m:s,left:a,again:r}=t,i=String(Math.floor(a/60)).padStart(s[2].length,"0");return[`${s[1]}${i}:${String(a%60).padStart(2,"0")}`,r]}_now(){let e=Qe.exec(this.clock??"");if(!e)return;let t=Number(e[2])*60+Number(e[3]),s=this.running?Math.max(0,Math.floor((Date.now()-this._received)/1e3)):0,a=Math.max(0,t-Math.min(s,Ht)),r=this._last;return!this.exact&&r&&r.game===this.game&&r.period===e[1]&&a>r.left&&a-r.left<=Ht&&(a=r.left),{m:e,left:a,again:this.running&&a>0&&s<Ht}}render(){let[e]=this.shown();return e?`${this.prefix}${e}`:this.fallback}updated(){clearTimeout(this._timer);let e=this._now();this._last=e&&{game:this.game,period:e.m[1],left:e.left},e?.again&&this.isConnected&&(this._timer=window.setTimeout(()=>this.requestUpdate(),1e3))}connectedCallback(){super.connectedCallback(),this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._timer)}};_t.properties={clock:{attribute:!1},running:{attribute:!1},readAt:{attribute:!1},game:{attribute:!1},exact:{attribute:!1},prefix:{attribute:!1},fallback:{attribute:!1}};customElements.get("elt-live-clock")||customElements.define("elt-live-clock",_t);function J(c){let n=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(c.trim());if(!n)return null;let e=n[1];e.length===3&&(e=e.split("").map(s=>s+s).join(""));let t=parseInt(e,16);return[t>>16&255,t>>8&255,t&255]}function wt(c){let n=J(c);if(!n)return .2;let[e,t,s]=n.map(a=>{let r=a/255;return r<=.03928?r/12.92:((r+.055)/1.055)**2.4});return .2126*e+.7152*t+.0722*s}function ct(c){let n=wt(c),e=1.05/(n+.05),t=(n+.05)/.0625;return e>=t?"#FFFFFF":"#111111"}function Y(c,n){let e=J(c)??[128,128,128];return`rgba(${e[0]}, ${e[1]}, ${e[2]}, ${n})`}function pt(c,n,e){let t=J(c)??[128,128,128],s=J(n)??[128,128,128];return`#${t.map((r,i)=>Math.round(r+(s[i]-r)*e)).map(r=>r.toString(16).padStart(2,"0")).join("")}`}function _e(c,n){return(Math.max(c,n)+.05)/(Math.min(c,n)+.05)}function yt(c,n,e=3){if(!J(c))return c;let t=n<.5,s=t?"#FFFFFF":"#000000",a=wt(c),r=Math.max(e,(t?a<.05:a>.7)?4.5:3);for(let i=0;i<=20;i++){let o=i?pt(c,s,i*.05):c;if(_e(wt(o),n)>=r)return o.toUpperCase()}return s}var dt=.012,ht=1;function ye(c,n,e){let t={"--elt-crest-plate":"rgba(255, 255, 255, 0.92)","--elt-win-bg":"#2E7D32","--elt-win-fg":"#FFFFFF","--elt-zone-playoffs":"#3F63A8","--elt-zone-playin":"#93681C","--elt-zone-fg":"#FFFFFF"};switch(c){case"dark":{let s=yt(n,dt);return{...t,"--elt-bg":"#1C1C1C","--elt-fg":"#E8E8E8","--elt-fg2":"#A8A8A8","--elt-muted":"#6E6E6E","--elt-surface":"#262626","--elt-divider":"#333333","--elt-loss-bg":"#424242","--elt-loss-fg":"#E0E0E0","--elt-bar-other":"#5A5A5A","--elt-other":"#5B8DEF","--elt-surface-solid":"#262626","--elt-accent":s,"--elt-accent-fg":ct(s)}}case"light":{let s=yt(n,ht);return{...t,"--elt-crest-plate":"transparent","--elt-bg":"#FFFFFF","--elt-fg":"#1F1F1F","--elt-fg2":"#5C5C5C","--elt-muted":"#8A8A8A","--elt-surface":"#F2F2F2","--elt-divider":"#E3E3E3","--elt-loss-bg":"#DDDDDD","--elt-loss-fg":"#333333","--elt-bar-other":"#C7C7C7","--elt-other":"#2F6BD9","--elt-surface-solid":"#F2F2F2","--elt-accent":s,"--elt-accent-fg":ct(s)}}case"team":{let s=ct(n);return{...t,"--elt-bg":n,"--elt-fg":s,"--elt-fg2":Y(s,.8),"--elt-muted":Y(s,.55),"--elt-surface":Y(s,.12),"--elt-divider":Y(s,.22),"--elt-loss-bg":Y(s,.22),"--elt-loss-fg":s,"--elt-win-bg":s,"--elt-win-fg":n,"--elt-bar-other":Y(s,.3),"--elt-other":s==="#FFFFFF"?"rgba(0, 0, 0, 0.38)":"rgba(255, 255, 255, 0.55)","--elt-surface-solid":pt(n,s,.12),"--elt-accent":s,"--elt-accent-fg":n}}default:{let s=e===void 0?n:yt(n,e?dt:ht);return{...t,"--elt-bg":"var(--ha-card-background, var(--card-background-color, #fff))","--elt-fg":"var(--primary-text-color, #212121)","--elt-fg2":"var(--secondary-text-color, #727272)","--elt-muted":"var(--disabled-text-color, #9e9e9e)","--elt-surface":"color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent)","--elt-divider":"var(--divider-color, rgba(0,0,0,.12))","--elt-loss-bg":"color-mix(in srgb, var(--primary-text-color, #212121) 20%, transparent)","--elt-loss-fg":"var(--primary-text-color, #212121)","--elt-bar-other":"color-mix(in srgb, var(--primary-text-color, #212121) 30%, transparent)","--elt-other":"var(--info-color, #2F6BD9)","--elt-surface-solid":"color-mix(in srgb, var(--primary-text-color, #212121) 7%, var(--ha-card-background, var(--card-background-color, #fff)))","--elt-accent":s,"--elt-accent-fg":ct(s)}}}}var Xe=/^#[0-9a-f]{3,8}$/i;function q(c){return typeof c=="string"&&Xe.test(c)?c:void 0}var Ye=["media-cdn.incrowdsports.com","media-cdn.cortextech.io"];function N(c){if(typeof c=="string"){if(/^\/api\/euroleague_tracker\/(crest\/[A-Z0-9]{2,5}|player\/[A-Z0-9]{1,12})$/.test(c))return c;try{let n=new URL(c);return n.protocol==="https:"&&Ye.includes(n.hostname)?c:void 0}catch{return}}}function we(c,n,e,t){let s=q(n),a=Vt(c,s,t);if(!s||!a)return e?{text:"var(--elt-accent)",fill:"var(--elt-accent)",on:"var(--elt-accent-fg)"}:{text:"var(--elt-fg)",fill:"var(--elt-other)",on:"var(--elt-fg)"};let i=c==="dark"||c==="auto"&&t!==!1?dt:ht,o=xe(s,i,2);return{text:xe(s,i,4.5),fill:o,on:ct(o)}}function xe(c,n,e){let t=o=>_e(wt(o),n)>=e;if(t(c))return c;if(n>=.5){let o=c;for(let l=1;l<=20&&!t(o);l++)o=pt(c,"#000000",l*.05);return o}let s=J(c)??[128,128,128],a=Math.max(...s,1),r=`#${s.map(o=>Math.round(o*255/a).toString(16).padStart(2,"0")).join("")}`,i=c;for(let o=1;o<=20&&!t(i);o++)i=pt(c,r,o*.05);for(let o=1;o<=20&&!t(i);o++)i=pt(r,"#FFFFFF",o*.05);return i}function Vt(c,n,e){if(!n||!q(n)||c==="team")return;let t=s=>yt(n,s,4.5);return c==="dark"?t(dt):c==="light"?t(ht):e===void 0?n:t(e?dt:ht)}var Je=(()=>{try{return new URL(import.meta.url).searchParams.get("v")??"dev"}catch{return"dev"}})(),Zt={view:"tabs",theme:"auto",play_by_play_rows:12,show_shot_chart:!0,show_round_tab:!0,animations:!0};function ke(c){return Object.values(c?.states??{}).filter(n=>Ut(c,n?.entity_id))}var Ae=new Map;function G(c,n){let e=`${c}|${JSON.stringify(n)}`,t=Ae.get(e);return t||(t=new Intl.DateTimeFormat(c,n),Ae.set(e,t)),t}var ut=c=>String(c?.attributes?.league??c?.attributes?.competition??"").toUpperCase(),Se=["PI","PO","FF"],ts={entity:"Team",second_entity:"Second team (optional)",third_entity:"Third team (optional)",view:"What to show",theme:"Theme",team_color:"Team colour (e.g. #007A33)",play_by_play_rows:"Plays shown (0 hides Plays)",standings_rows:"Standings rows",standings_entity:"Standings sensor (optional, found automatically)",stats_entity:"Stats sensor (optional, found automatically)",show_shot_chart:"Show the shot chart after a game",show_round_tab:"Show the Round tab",animations:"Animate baskets and wins"},Te={points:"Points",rebounds:"Rebounds",assists:"Assists",steals:"Steals",turnovers:"Turnovers",blocks:"Blocks",pir:"PIR",fg2_pct:"2P%",fg3_pct:"3P%",ft_pct:"FT%",fta:"FT attempted",fouls:"Fouls committed",fouls_drawn:"Fouls drawn"},mt=[["Summary",[["points","Points"],["allowed","Points allowed"],["assists","Assists"],["ast_to","Assists per turnover"],["pir","PIR"]]],["Offence",[["fg2m","2-pointers made"],["fg2a","2-pointers attempted"],["fg2_pct","2-point %"],["fg3m","3-pointers made"],["fg3a","3-pointers attempted"],["fg3_pct","3-point %"],["ftm","Free throws made"],["fta","Free throws attempted"],["ft_pct","Free throw %"],["efg_pct","Effective field goal %"],["ts_pct","True shooting %"]]],["Rebounds",[["oreb","Offensive"],["dreb","Defensive"],["rebounds","Total"],["oreb_pct","Offensive rebound %"],["dreb_pct","Defensive rebound %"],["reb_pct","Rebound %"]]],["Defence",[["steals","Steals"],["blocks","Blocks"],["forced_turnovers","Turnovers forced"],["opp_fg2_pct","Opponents' 2-point %"],["opp_fg3_pct","Opponents' 3-point %"]]],["Other",[["turnovers","Turnovers"],["tov_ratio","Turnover ratio"],["ast_ratio","Assist ratio"],["fouls","Fouls committed"],["fouls_drawn","Fouls drawn"],["blocks_against","Blocks against"]]]],ze=[["Summary",[["points","Points"],["pir","PIR"],["minutes","Minutes"],["assists","Assists"],["ast_to","Assists per turnover"]]],mt[1],mt[2],["Defence",[["steals","Steals"],["blocks","Blocks"]]],mt[4]],Ee=[["points","Points"],["rebounds","Rebounds"],["assists","Assists"],["pir","PIR"]];function es(c,n=!1){return`${c.name}${n&&c.team?` (${T(c.team)})`:""} \xB7 ${c.pir} PIR \xB7 ${c.points} pts, ${c.rebounds} reb, ${c.assists} ast`}function B(c,n){return c.endsWith("_pct")||c==="tov_ratio"||c==="ast_ratio"?`${Number.isInteger(n)?n:n.toFixed(1)}%`:c==="pir"&&Number.isInteger(n)?String(n):n.toFixed(1)}function Wt(c,n,e){let t=c?.clubs??{},s=t[n]?.[e];if(typeof s!="number")return null;let a=(c.lower_is_better??[]).includes(e);return 1+Object.values(t).filter(r=>typeof r[e]=="number"&&(a?r[e]<s:r[e]>s)).length}var Ce=8,qt=[["points","PTS"],["rebounds","REB"],["assists","AST"],["pir","PIR"]],Pe={points:"points",rebounds:"rebounds",assists:"assists",pir:"PIR"},ss=10,Fe=[["rim","At the rim"],["paint","Paint"],["mid_range","Mid-range"],["corner_three","Corner three"],["above_break_three","Above-break three"]],Gt=c=>c.split(/\s+/).filter(Boolean).map(n=>n[0]).slice(0,2).join("").toUpperCase(),I=class extends F{constructor(){super(...arguments);this._tab="game";this._statsTab="team";this._standingsTab="bracket";this._pulse=null;this._confetti=!1;this._round=null;this._broken=new Set;this._vsCode=null;this._vsOpen=!1;this._siblings=new Map;this._rosterSort="pir";this._rosterAll=!1;this._team=null;this._boxSide="team";this._gameView="stats";this._playsQuarter=null;this._playsAll=!1;this._playsBaskets=!1;this._playsAsked="";this._player=null;this._playersView="roster";this._onFormScroll=e=>{let t=e.currentTarget;t.classList.toggle("more",t.scrollLeft>2)};this._moreInfo=()=>this._moreInfoFor(this._entity)}setConfig(e){if(!e||!e.entity)throw new Error("Choose the game sensor created by EuroLeague Tracker (entity).");this._config={...Zt,...e},this._config.view&&this._config.view!=="tabs"&&(this._tab=this._config.view)}getCardSize(){return this._tab==="standings"||this._tab==="stats"?12:this._tab==="round"?9:8}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}static formSchema(e,t={}){let s=h=>({select:{mode:"dropdown",options:h.map(([_,x])=>({value:_,label:x}))}}),a={entity:{domain:"sensor",integration:X}},r=e?ke(e):[],o=new Map(r.map(h=>[h.entity_id,h])).get(t.entity??""),l=new Set(r.map(ut)),d=h=>{let _=h.attributes??{},x=_.team_name??_.friendly_name??h.entity_id;return l.size>1&&_.competition?`${x} \xB7 ${_.competition}`:x},u=h=>{if(!r.length)return a;let _=r;if(h!=="entity"){let $=h==="second_entity"?t.third_entity:t.second_entity;_=r.filter(A=>A.entity_id!==t.entity&&A.entity_id!==$&&(!o||ut(A)===ut(o)))}let x=_.map($=>({value:$.entity_id,label:d($)})).sort(($,A)=>$.label.localeCompare(A.label)),w=t[h];if(w&&!x.some($=>$.value===w)){let $=e.states[w];x.push({value:w,label:$?`${d($)} (another competition)`:w})}return{select:{mode:"dropdown",options:x}}},m=h=>{let _=e?.entities;if(!_)return a;let x=_[t.entity??""]?.device_id,w=Object.values(_).filter($=>$.platform===X&&$.translation_key===h&&(!x||$.device_id===x)).map($=>$.entity_id);return w.length?{entity:{domain:"sensor",include_entities:w}}:a};return{schema:[{name:"entity",required:!0,selector:u("entity")},{type:"grid",name:"",schema:[{name:"second_entity",selector:u("second_entity")},{name:"third_entity",selector:u("third_entity")}]},{type:"grid",name:"",schema:[{name:"view",selector:s([["tabs","Tabs: game, standings, stats, round"],["game","Game only"],["standings","Standings only"],["stats","Stats only"],["round","Round scoreboard only"]])},{name:"theme",selector:s([["auto","Follow Home Assistant theme"],["dark","Dark"],["light","Light"],["team","Team colours"]])}]},{name:"team_color",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"play_by_play_rows",selector:{number:{min:0,max:15,mode:"box"}}},{name:"standings_rows",selector:{number:{min:4,max:20,mode:"box"}}}]},{type:"grid",name:"",schema:[{name:"show_shot_chart",selector:{boolean:{}}},{name:"show_round_tab",selector:{boolean:{}}},{name:"animations",selector:{boolean:{}}}]},{name:"standings_entity",selector:m("standings")},{name:"stats_entity",selector:m("stats")}],computeLabel:h=>ts[h.name]??h.name}}static getConfigElement(){return document.createElement("euroleague-tracker-card-editor")}static getStubConfig(e){return{entity:ke(e)[0]?.entity_id??"",view:"tabs",theme:"auto",show_shot_chart:!0,show_round_tab:!0,animations:!0}}willUpdate(e){let t=e.get("hass");if(!t||!this.hass||!this._config)return;let s=t.states?.[this._entity],a=this.hass.states[this._entity];if(!s||!a||s===a||!this._animate())return;let r=s.attributes??{},i=a.attributes??{};if(r.game_code!==i.game_code)return;let o=(i.team_score??0)-(r.team_score??0);a.state==="IN"&&o>0&&o<=3&&(this._pulse=o,clearTimeout(this._pulseTimer),this._pulseTimer=setTimeout(()=>this._pulse=null,1200)),s.state==="IN"&&a.state==="POST"&&i.team_winner===!0&&(this._confetti=!0,clearTimeout(this._confettiTimer),this._confettiTimer=setTimeout(()=>this._confetti=!1,2400))}_animate(){return this._config.animations===!1?!1:!(typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}updated(e){if(super.updated?.(e),this._scheduleTick(),this._loadPlays(),e.has("_statsTab")||e.has("_tab")||e.has("_config")){let t=this.renderRoot?.querySelector?.(".fscroll");t&&(t.scrollLeft=t.scrollWidth)}}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._tick),clearTimeout(this._pulseTimer),clearTimeout(this._confettiTimer)}shouldUpdate(e){if(!e.has("hass")||e.size>1)return!0;let t=e.get("hass");return t?[...this._teams(),this._standingsId(),this._statsId()].some(s=>s&&t.states[s]!==this.hass.states[s]):!0}_state(e){return e?this.hass?.states?.[e]:void 0}_teams(){let e=[this._config.entity,this._config.second_entity,this._config.third_entity],t=[];for(let s of e)s&&!t.includes(s)&&(s===this._config.entity||this._state(s))&&t.push(s);return t}get _entity(){let e=this._teams();return this._team&&e.includes(this._team)?this._team:this._config.entity}_findSibling(e,t,s){let a=this._entity,r=`${a.replace(/_game$/,"")}${e}`;if(this._state(r))return r;let i=this.hass?.entities,o=`${a}|${t}`,l=this._siblings.get(o);if(l&&l.reg===i&&(l.id===void 0||this._state(l.id)))return l.id;let d,u=i?.[a]?.device_id;if(u&&(d=Object.values(i).find(m=>m.device_id===u&&m.platform===X&&m.translation_key===t)?.entity_id),!d&&!i){let m=this._state(a)?.attributes?.team_abbr;d=Object.keys(this.hass?.states??{}).find(h=>{let _=this.hass.states[h].attributes??{};return h.startsWith("sensor.")&&s in _&&_.team_abbr===m&&_.competition!==void 0})}return this._siblings.set(o,{reg:i,id:d}),d}_standingsId(){return(this._entity===this._config.entity?this._config.standings_entity:void 0)||this._findSibling("_standings_position","standings","table")}_statsId(){return(this._entity===this._config.entity?this._config.stats_entity:void 0)||this._findSibling("_season_stats","stats","per_game")}_teamColor(e){return q(this._config.team_color)??q(e.team_color)??q(e.team_colors?.[0])??"#C62828"}_locale(){let e=this.hass?.locale?.language||this.hass?.language||"en",t=this.hass?.locale?.time_zone==="local"?void 0:this.hass?.config?.time_zone,s=this.hass?.locale?.time_format;return{lang:e,tz:t,hour12:s==="12"?!0:s==="24"?!1:void 0}}_kickoffIn(e){return e.date&&$t(e.date,new Date,this._locale().tz)||(e.kickoff_in??"")}_scheduleTick(){if(clearTimeout(this._tick),!this.isConnected||!this.hass)return;let e=Date.now();this._teams().some(s=>{let a=this._state(s),r=a?.state==="PRE"&&a.attributes?.date?Date.parse(a.attributes.date)-e:NaN;return r>0&&r<36e5})&&(this._tick=window.setTimeout(()=>this.requestUpdate(),6e4))}_clockEl(e,t="",s=""){return p`<elt-live-clock
      .clock=${e.clock??null}
      .running=${!!e.clock_running&&!e.timeout&&!e.period_break}
      .readAt=${e.clock_at??null}
      .game=${`${e.team_abbr??""}|${e.game_code??""}`}
      .exact=${!!e.timeout}
      .prefix=${t}
      .fallback=${s}
    ></elt-live-clock>`}_breakLabel(e){let t=e.period_break?.after;if(t)return t===2?"Halftime":t>=4?"Before overtime":`End of Q${t}`}_timeoutLabel(e){let t=this._breakLabel(e);if(t)return t;let s=e.timeout;if(!s)return;if(s.tv)return"TV timeout";let a=s.challenge?"Challenge":"Timeout",r=s.side==="team"?e.team_abbr:s.side==="opponent"?e.opponent_abbr:void 0;return r?`${a} \xB7 ${T(r)}`:a}_timeoutPill(e){let t=this._timeoutLabel(e);return t?p`<span class="pill timeout" role="status">${t}</span>`:v}_fmtDay(e){let{lang:t,tz:s}=this._locale();return G(t,{weekday:"short",day:"numeric",month:"short",timeZone:s}).format(new Date(e))}_fmtTime(e){let{lang:t,tz:s,hour12:a}=this._locale();return G(t,{hour:"numeric",minute:"2-digit",timeZone:s,hour12:a}).format(new Date(e))}_crest(e,t,s="crest"){return!e||!N(e)||this._broken.has(e)?p`<div class="crest-fallback" role="img" aria-label=${T(t)}>
        ${T(t)}
      </div>`:p`<span class="plate ${s?"":"small"}"
      ><img
        class=${s}
        src=${e}
        alt=""
        loading="lazy"
        referrerpolicy="no-referrer"
        @error=${()=>{this._broken=new Set([...this._broken,e])}}
    /></span>`}_compactSummary(e,t){let s=t.team_name??T(t.team_abbr)??"Game",a=t.opponent_name??T(t.opponent_abbr);if(e==="IN"||e==="POST"){let r=e==="IN"?this._timeoutLabel(t)??t.clock??"live":t.clock??"Final";return`${s} ${t.team_score??0}, ${a} ${t.opponent_score??0}, ${r}`}return e==="PRE"&&a?`${s} ${t.team_homeaway==="away"?"at":"vs"} ${a}, ${this._kickoffIn(t)}`:s}_form(e,t=!1,s="img"){return e?.length?p`<span
      class="form"
      role=${s}
      aria-label=${`Last ${e.length}, oldest first: ${e.join(" ")}`}
    >
      ${e.map(a=>p`<span class="chip ${a} ${t?"small":""}">${a}</span>`)}
    </span>`:v}render(){if(!this._config||!this.hass)return v;let e=this._state(this._entity);if(!e)return p`<ha-card
        ><div class="warning">Entity not found: ${this._entity}</div></ha-card
      >`;let t=e.attributes??{},s=this._config.theme??"auto",a=ye(s,this._teamColor(t),this.hass?.themes?.darkMode),r=Object.entries(a).map(([l,d])=>`${l}:${d}`).join(";"),i=this._config.view==="tabs"?this._tab:this._config.view??"game",o=this._teams();return this._config.view==="compact"&&o.length>1?p`<ha-card style=${r} class="compact-card multi"
        >${this._compactOrder(o).map(l=>{let d=this._state(l);if(!d)return v;let u=()=>this._moreInfoFor(l);return p`<div
            class="compact-row"
            tabindex="0"
            role="button"
            aria-label=${`${this._compactSummary(d.state,d.attributes??{})}. More details`}
            @click=${u}
            @keydown=${m=>(m.key==="Enter"||m.key===" ")&&u()}
          >
            ${this._renderCompact(d.state,d.attributes??{})}
          </div>`})}</ha-card
      >`:this._config.view==="compact"?p`<ha-card
        style=${r}
        class="compact-card"
        @click=${this._moreInfo}
        tabindex="0"
        role="button"
        aria-label=${`${this._compactSummary(e.state,t)}. More details`}
        @keydown=${l=>(l.key==="Enter"||l.key===" ")&&this._moreInfo()}
        >${this._renderCompact(e.state,t)}</ha-card
      >`:p`<ha-card style=${r} class=${this._pulse?"pulse":""}>
      ${this._confetti?this._renderConfetti():v}
      ${s==="team"&&N(t.team_logo)&&!this._broken.has(t.team_logo)?p`<img
              class="watermark"
              src=${t.team_logo}
              alt=""
              referrerpolicy="no-referrer"
              @error=${()=>this._broken=new Set([...this._broken,t.team_logo])}
            />`:v}
      <div class="content">
        ${o.length>1?this._renderTeamChips(o):v}
        ${this._config.view==="tabs"?this._renderTabs():v}
        ${i==="standings"?this._renderStandings(t):i==="stats"?this._renderStats(t):i==="round"?this._renderRound(t):this._renderGame(e.state,t)}
      </div>
    </ha-card>`}_renderTeamChips(e){let t=this._entity,s=a=>{let r=a?.attributes??{};if(a?.state==="IN"){let i=Number(r.quarter)||0;return[`${r.team_score??0}-${r.opponent_score??0}${i?` \xB7 ${i>=5?"OT":`Q${i}`}`:""}`,!0]}if(a?.state==="PRE"&&r.date){let{lang:i,tz:o}=this._locale();return[`${G(i,{weekday:"short",timeZone:o}).format(new Date(r.date))} ${this._fmtTime(r.date)}`,!1]}return a?.state==="POST"&&r.team_score!=null?[`${r.team_winner?"W":"L"} ${r.team_score}-${r.opponent_score}`,!1]:["No game",!1]};return p`<div
      class="teams n${e.length}"
      role="tablist"
      aria-label="Teams"
    >
      ${e.map(a=>{let r=this._state(a),i=r?.attributes??{},[o,l]=s(r),d=a===t;return p`<button
          role="tab"
          class="team-chip ${d?"on":""}"
          aria-selected=${d?"true":"false"}
          @click=${()=>{a!==this._entity&&(this._team=a,this._player=null,this._round=null,this._vsCode=null)}}
        >
          ${this._crest(i.team_logo,i.team_abbr??"?","")}
          <span class="tc-text">
            <span class="tc-code">${T(i.team_abbr)||"?"}</span>
            <span class="tc-status ${l?"live":""}"
              >${l?p`<span class="dot"></span>`:v}${o}</span
            >
          </span>
        </button>`})}
    </div>`}_compactOrder(e){let t=s=>{let a=this._state(s),r=a?.attributes?.date?Date.parse(a.attributes.date):1/0;return[a?.state==="IN"?0:a?.state==="PRE"?1:2,r]};return[...e].sort((s,a)=>{let[r,i]=t(s),[o,l]=t(a);return r-o||i-l})}_renderTabs(){let e=[["game","Game"],["standings","Standings"],["stats","Stats"]];return this._config.show_round_tab!==!1&&e.push(["round","Round"]),p`<div class="tabs" role="tablist" aria-label="Card sections">
      ${e.map(([t,s])=>p`<button
            role="tab"
            aria-selected=${this._tab===t?"true":"false"}
            @click=${()=>this._tab=t}
          >
            ${s}
          </button>`)}
    </div>`}_renderGame(e,t){if(e==="unavailable"||e==="unknown")return p`<div class="empty-state">
        EuroLeague data is unavailable right now. It comes back on its own.
      </div>`;if(e==="NOT_FOUND"||!t.team_abbr)return p`<div class="empty-state">
        ${t.api_message??"No game found for this team."}
      </div>`;let s=t.competition??"EuroLeague",a=t.round_name??(t.round?`Round ${t.round}`:""),r;if(e==="IN"){let i=this._breakLabel(t);r=p`<span class="pill live"
        ><span class="dot"></span>${i??this._clockEl(t,"LIVE \xB7 ","LIVE")}</span
      >`}else if(e==="POST"){let i=t.team_winner===!0;r=p`<span class="pill ${i?"win":"loss"}"
        >${t.clock??"Final"} · ${i?"W":"L"}</span
      >`}else r=p`<span class="pill countdown">${this._kickoffIn(t)}</span>`;return p`
      <div class="head">
        <span class="eyebrow"
          >${Se.includes(t.phase_code)&&a?a:`${s}${a?` \xB7 ${a}`:""}`}</span
        >
        ${r}
      </div>
      ${this._renderMatchup(e,t)}
      ${e==="IN"&&!this._breakLabel(t)&&this._timeoutLabel(t)?p`<div class="pause-line">${this._timeoutPill(t)}</div>`:v}
      ${this._renderSeries(e,t)}
      ${e==="PRE"?t.phase_code==="FF"?this._renderRoad(t):this._renderPreCompare(t):this._renderQuarters(e,t)}
      ${e==="PRE"?this._renderH2H(t):this._renderGameViews(e,t)}
      ${e==="POST"?this._renderOfficials(t):v}
      ${this._renderFoot(e,t)}
    `}_renderGameViews(e,t){let s=!!(t.game_stats?.team&&t.game_stats?.opponent),a=!!(t.box_score?.team?.length||t.box_score?.opponent?.length||t.top_players?.team?.length),r=(this._config.play_by_play_rows??12)>0&&!!t.plays?.length,i=[["stats","Team stats",s],["box","Box score",a],["plays","Plays",r],["flow","Flow",!0]].filter(([,,d])=>d),o=i.some(([d])=>d===this._gameView)?this._gameView:i[0][0],l=o==="stats"?this._renderMatchStats(e,t):o==="box"?this._renderPlayers(e,t):o==="plays"?this._renderPlays(e,t):p`${this._renderFlow(e,t)}
              ${e==="IN"?this._renderSituation(t):v}
              ${e==="POST"&&this._config.show_shot_chart!==!1?this._renderShots(t):v}`;return p`${i.length>1?p`<div class="seg game-views" role="tablist" aria-label="Game">
            ${i.map(([d,u])=>p`<button
                  role="tab"
                  aria-selected=${o===d?"true":"false"}
                  @click=${()=>this._gameView=d}
                >
                  ${u}
                </button>`)}
          </div>`:v}
      ${l}`}_renderMatchStats(e,t){let s=t.game_stats?.team,a=t.game_stats?.opponent;if(!s||!a)return v;let r=t.team_homeaway==="away",[i,o]=r?[a,s]:[s,a],[l,d]=r?["var(--elt-other)","var(--elt-accent)"]:["var(--elt-accent)","var(--elt-other)"],[u,m]=r?["them","us"]:["us","them"],h=f=>{let g=/^(\d+)\/(\d+)$/.exec(String(f??""));return g?[Number(g[1]),Number(g[2])]:void 0},_=([f,g])=>g?Math.floor(100*f/g+.5):void 0,x=(f,g,k)=>{let S=2*Math.PI*17;return L`<svg class="ms-ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="17" class="track"></circle>
        ${f?L`<circle cx="22" cy="22" r="17" class="arc" style=${`stroke:${k?g:"var(--elt-muted)"}`}
              stroke-dasharray=${`${(S*f/100).toFixed(1)} ${S.toFixed(1)}`} transform="rotate(-90 22 22)"></circle>`:v}
        <text x="22" y="26" text-anchor="middle" class=${k?"lead":""}>${f===void 0?"\u2013":`${f}%`}</text>
      </svg>`},$=[["Field goals","fg"],["2-pointers","fg2"],["3-pointers","fg3"],["Free throws","ft"]].map(([f,g])=>[f,h(i[g]),h(o[g])]).filter(([,f,g])=>f&&g).map(([f,g,k])=>{let S=_(g),y=_(k),C=S!==void 0&&S>=(y??-1),R=y!==void 0&&y>=(S??-1),P=(M,Kt)=>`${M[0]}/${M[1]}${Kt===void 0?"":`, ${Kt}%`}`;return p`<div class="ms-shot" role="group" aria-label=${`${f}: ${P(g,S)}; ${P(k,y)}`}>
        <span class=${C?"v lead":"v"}>${g[0]}/${g[1]}</span>${x(S,l,C)}
        <span class="k">${f}</span>
        ${x(y,d,R)}<span class=${R?"v r lead":"v r"}>${k[0]}/${k[1]}</span>
      </div>`}),A=[["Rebounds",[["Total","rebounds",!1],["Defensive","def_rebounds",!1],["Offensive","off_rebounds",!1]]],["Ball",[["Assists","assists",!1],["Steals","steals",!1],["Blocks","blocks",!1],["Turnovers","turnovers",!0]]],["Game",[["Fouls","fouls",!0],["Timeouts used","timeouts",!0],["Bench points","bench_points",!1],["Biggest run","max_run",!1],["Biggest lead","max_lead",!1]]]],z=([f,g,k])=>{let S=i[g],y=o[g];if(typeof S!="number"||typeof y!="number")return v;let C=S+y,R=C?100*S/C:50,P=k?S<y:S>y,M=k?y<S:y>S;return p`<div class="ms-row" role="group" aria-label=${`${f}: ${S} \u2013 ${y}`}>
        <div class="ms-vals">
          <span class=${P?"lead":""}>${S}</span><span class="k">${f}</span
          ><span class=${M?"r lead":"r"}>${y}</span>
        </div>
        <div class=${C?"ms-bar":"ms-bar empty"}>
          <span class=${`${u}${P||S===y?"":" dim"}`} style=${`flex-grow:${R.toFixed(1)}`}></span
          ><span class=${`${m}${M||S===y?"":" dim"}`} style=${`flex-grow:${(100-R).toFixed(1)}`}></span>
        </div>
      </div>`},b=r?`${T(t.opponent_abbr)} \xB7 ${T(t.team_abbr)}`:`${T(t.team_abbr)} \xB7 ${T(t.opponent_abbr)}`;return p`<div class="ms">
      ${$.length?p`<div class="sbox">
            <div class="ms-h"><span class="t">Shooting</span><span class="dim">${b}</span></div>
            ${$}
          </div>`:v}
      ${A.map(([f,g])=>{let k=g.filter(([,S])=>typeof i[S]=="number"&&typeof o[S]=="number");return k.length?p`<div class="sbox">
              <div class="ms-h"><span class="t">${f}</span></div>
              ${k.map(z)}
            </div>`:v})}
      ${e==="IN"?p`<div class="foot">Updates with the live score.</div>`:v}
    </div>`}_side(e,t){return{code:e[`${t}_abbr`],name:e[`${t}_name`],logo:e[`${t}_logo`],record:e[`${t}_record`],position:e[`${t}_position`],homeaway:e[`${t}_homeaway`],score:e[`${t}_score`],seed:e[`${t}_seed`]}}_renderMatchup(e,t){let s=this._side(t,"team"),a=this._side(t,"opponent"),[r,i]=s.homeaway==="away"?[a,s]:[s,a],o=u=>{if(u.seed&&Se.includes(t.phase_code)){let m=`${u.seed}${E(u.seed)} seed`;return t.neutral_site?m:[m,u.homeaway==="home"?"Home":"Away"].join(" \xB7 ")}return e==="PRE"?[u.position?`${u.position}${E(u.position)}`:null,u.record].filter(Boolean).join(" \xB7 "):[u.record,u.homeaway==="home"?"Home":"Away"].filter(Boolean).join(" \xB7 ")},l=u=>p`<div class="team">
        ${this._crest(u.logo,u.code)}
        <div class="team-name" title=${u.name}>${u.name}</div>
        <div class="team-sub">${o(u)}</div>
      </div>`,d;if(e==="PRE"&&t.date)d=p`<div class="when">
        <span class="day">${this._fmtDay(t.date)}</span>
        <span class="time">${this._fmtTime(t.date)}</span>
      </div>`;else{let u=r.score??0,m=i.score??0,h=r===s?"left":"right",_=x=>this._pulse&&x===h?"pop":"";d=p`<div
        class="score"
        aria-label=${`${r.name} ${u}, ${i.name} ${m}`}
      >
        <span class="${u<m?"trailing":""} ${_("left")}">${u}</span
        ><span class="sep">–</span
        ><span class="${m<u?"trailing":""} ${_("right")}">${m}</span>
        ${this._pulse?p`<span class="plus ${h}" aria-hidden="true">+${this._pulse}</span>`:v}
      </div>`}return p`<div class="matchup">
      ${l(r)}${d}${l(i)}
    </div>`}_renderQuarters(e,t){let s=t.quarter_scores;if(!s?.team?.length&&!s?.opponent?.length)return v;let a=Math.max(4,s.team?.length??0,s.opponent?.length??0),r=Array.from({length:a},(m,h)=>h<4?`Q${h+1}`:a>5?`OT${h-3}`:"OT"),i=e==="IN"?(t.quarter??0)-1:-1,o=this._side(t,"team"),l=this._side(t,"opponent"),d=o.homeaway==="away"?[[l,s.opponent],[o,s.team]]:[[o,s.team],[l,s.opponent]],u=`grid-template-columns: 1.3fr repeat(${a}, minmax(0, 1fr))`;return p`<div class="panel quarters" style=${u}>
      <span></span>
      ${r.map((m,h)=>p`<span class="label ${h===i?"current":""}">${m}</span>`)}
      ${d.map(([m,h])=>p`<span class="name">${T(m.code)}</span> ${r.map((_,x)=>h?.[x]===void 0||h?.[x]===null?p`<span class="empty">–</span>`:p`<span class=${x===i?"current":""}
                    >${h[x]}</span
                  >`)}`)}
    </div>`}_renderPreCompare(e){let t=this._state(this._standingsId())?.attributes?.table??[],s=b=>t.find(f=>f.code===b)??{},a=this._side(e,"team"),r=this._side(e,"opponent"),[i,o]=a.homeaway==="away"?[r,a]:[a,r],l=s(i.code),d=s(o.code),u=l.last5??(i===a?e.team_form:e.opponent_form),m=d.last5??(o===a?e.team_form:e.opponent_form);if(!u&&!t.length)return v;let h=(b,f)=>b==null||f==null||b===f?["",""]:b>f?["lead","trail"]:["trail","lead"],_=b=>{let f=/^(\d+)-(\d+)$/.exec(b??"");if(!f)return null;let g=Number(f[1])+Number(f[2]);return g?Number(f[1])/g:null},x=b=>(Array.isArray(b)?b:String(b??"").split("")).filter(f=>f==="W").length,w=h(u?x(u):null,m?x(m):null),$=h(_(l.home_record),_(d.away_record)),A=h(_(l.last10),_(d.last10)),z=h(l.point_diff??null,d.point_diff??null);return p`<div class="panel compare">
      <span class=${w[0]}>${this._form(u)}</span
      ><span class="mid">Last 5</span
      ><span class="r ${w[1]}">${this._form(m)}</span>
      ${t.length?p`<span class=${$[0]}>${l.home_record??"\u2013"}</span
              ><span class="mid">Home / Away</span
              ><span class="r ${$[1]}">${d.away_record??"\u2013"}</span>
              <span class=${A[0]}>${l.last10??"\u2013"}</span
              ><span class="mid">Last 10</span
              ><span class="r ${A[1]}">${d.last10??"\u2013"}</span>
              <span class=${z[0]}>${D(l.point_diff)}</span
              ><span class="mid">Point diff</span
              ><span class="r ${z[1]}">${D(d.point_diff)}</span>`:v}
    </div>`}_tones(e,t){let s=this._config.theme??"auto",a=t==="team"?this._teamColor(e):e.opponent_colors?.[0];return we(s,a,t==="team",this.hass?.themes?.darkMode)}_toneStyle(e,t){let s=this._tones(e,t);return`--c:${s.text};--c-fill:${s.fill};--c-on:${s.on}`}_playWords(e){let t=e.with?` \xB7 assist ${e.with}`:"",s=e.total?` \xB7 ${e.total} pts`:"",a=e.with?` on ${e.with}`:"";switch(e.kind){case"fg2":return`2-pointer${s}${t}`;case"fg3":return`3-pointer${s}${t}`;case"miss2":case"miss3":return`missed ${e.kind==="miss2"?2:3}-pointer${e.with?` \xB7 blocked by ${e.with}`:""}`;case"ft":return e.of===1?`${e.made?"":"missed "}free throw${e.made?s:""}`:`${e.made} of ${e.of} free throws${e.made?s:""}`;case"oreb":return"offensive rebound";case"dreb":return"defensive rebound";case"turnover":return`turnover${e.with?` \xB7 stolen by ${e.with}`:""}`;case"steal":return"steal";case"block":return"block";case"foul":return`foul${a}`;case"offensive_foul":return`offensive foul${a}`;case"unsportsmanlike":return`unsportsmanlike foul${a}`;case"disruptive":return`disruptive foul${a}`;case"disqualifying":return`disqualifying foul${a}`;case"technical":return"technical foul";case"coach_technical":return"coach's technical foul";case"bench_technical":return"bench technical foul";case"challenge":return"coach's challenge";case"timeout":return"timeout";case"tv_timeout":return"TV timeout";default:return""}}_playsWanted(e,t){let s=t.plays?.[0]?.q;if(!s)return;let a=Math.min(this._playsQuarter??s,s);if(a===s&&!this._playsAll&&!this._playsBaskets)return;let r=`${this._entity}|${t.game_code??""}|${a}`,i=a===s?JSON.stringify(t.plays[0]):"";return{of:r,key:`${r}|${e}|${i}`,quarter:a}}async _loadPlays(){let e=this._state(this._entity),s=this._gameView==="plays"&&["game","tabs"].includes(this._config?.view??"tabs")&&!!e?.attributes?this._playsWanted(e.state,e.attributes):void 0;if(!s){this._playsAsked="";return}if(s.key===this._playsAsked)return;this._playsAsked=s.key;let a;try{a=(await this.hass.callWS({type:`${X}/plays`,entity_id:this._entity,quarter:s.quarter}))?.plays}catch{a=void 0}if(this._playsAsked!==s.key)return;let r=this._playsFull?.of===s.of?this._playsFull.plays:void 0;this._playsFull={of:s.of,plays:a??r,failed:!a&&!r}}_renderPlays(e,t){let s=this._config.play_by_play_rows??12,a=t.plays?.[0]?.q;if(!s||!a)return v;let r=Math.min(this._playsQuarter??a,a),i=this._playsWanted(e,t),o=i&&this._playsFull?.of===i.of?this._playsFull:void 0,l=o?.plays??(r===a?t.plays:void 0),d=(l??[]).filter(f=>!this._playsBaskets||f.score),u=this._playsAll||this._playsBaskets,m=u?d:d.slice(0,s),h=!u&&(d.length>s||!o&&t.plays.length>s),_=t.team_homeaway==="away"?"opponent":"team",x=_==="team"?"opponent":"team",w=f=>f<=4?`Q${f}`:f===5?"OT":`${f-4}OT`,$=f=>{let[g,...k]=f.split(" ");return k.length?`${g[0]}. ${k.join(" ")}`:f},A=t.run,z=r===a&&A?.points?`${T(A.side==="team"?t.team_abbr:t.opponent_abbr)} on a ${A.points}-0 run`:"",b=f=>{let g=this._playWords(f),k=f.score?p`<span class="pl-sc"
            ><b class=${f.home?"on":""}>${f.score[0]}</b><i>–</i><b class=${f.home?"":"on"}>${f.score[1]}</b></span
          >`:v;if(f.home===null||f.home===void 0)return p`<div class="pl-row mid" role="listitem"><span class="pl-both">${g} · ${f.clock}</span></div>`;let S=f.home?_:x,y=f.who?$(f.who):t[`${S}_name`]??T(t[`${S}_abbr`]);return p`<div
        class="pl-row ${f.home?"home":"away"} ${f.score?"basket":""}"
        role="listitem"
        style=${this._toneStyle(t,S)}
      >
        <span class="pl-cell"><b class="pl-who">${y}</b><span class="pl-what">${g}</span></span>
        <span class="pl-mid">${k}<span class="pl-t">${f.clock}</span></span>
      </div>`};return p`<div class="pls">
      ${a>1?p`<div class="chips" role="tablist" aria-label="Quarter">
              ${Array.from({length:a},(f,g)=>a-g).map(f=>p`<button
                    role="tab"
                    aria-selected=${f===r?"true":"false"}
                    @click=${()=>{this._playsQuarter=f===a?null:f,this._playsAll=!1}}
                  >
                    ${w(f)}
                  </button>`)}
            </div>`:v}
      <div class="chips" role="tablist" aria-label="Which plays">
        ${[!1,!0].map(f=>p`<button
              role="tab"
              aria-selected=${this._playsBaskets===f?"true":"false"}
              @click=${()=>this._playsBaskets=f}
            >
              ${f?"Baskets only":"All plays"}
            </button>`)}
      </div>
      ${z?p`<span class="run">${z}</span>`:v}
      <div class="sbox pl-box" role="list" aria-label="Plays">
        ${m.map(b)}
        ${m.length?v:p`<div class="foot">
                ${o?.failed?"These plays couldn't be loaded. Try again in a moment.":l?"No baskets yet.":"Loading\u2026"}
              </div>`}
      </div>
      ${h||this._playsAll?p`<button class="wide" @click=${()=>this._playsAll=!this._playsAll}>
              ${this._playsAll?"Show fewer":"Show the whole quarter"}
            </button>`:v}
    </div>`}_renderPlayers(e,t){let s=t.box_score;if(s?.team?.length||s?.opponent?.length)return this._renderBoxScore(e,t);let a=t.top_players?.team??[];if(!a.length)return v;let r=a.slice(0,e==="IN"?3:4);return p`<div>
      <div class="section-title">
        ${e==="IN"?"Leaders":"Top performers"} (PIR)
      </div>
      <div class="players">
        <span class="h">Player</span><span class="h">PTS</span
        ><span class="h">REB</span><span class="h">AST</span
        ><span class="h">PIR</span>
        ${r.map(i=>p`<span class="pname"
                ><b>${i.name}</b> <span class="num">#${i.number}</span></span
              >
              <span class="n">${i.points??"\u2013"}</span
              ><span class="n">${i.rebounds??"\u2013"}</span
              ><span class="n">${i.assists??"\u2013"}</span
              ><span class="n">${i.pir??"\u2013"}</span>`)}
      </div>
    </div>`}_renderBoxScore(e,t){let s=this._boxSide,a=t.box_score?.[s]??[],r=a.filter(b=>b.minutes).sort((b,f)=>Number(f.starter)-Number(b.starter)||f.pir-b.pir),i=a.filter(b=>!b.minutes),o=t.game_stats?.[s],l=this._state(this._statsId()),d=new Set((l?.attributes?.roster?.players??[]).map(b=>b.code)),u=b=>{this._player=b,this._tab="stats",this._statsTab="players",this._playersView="roster"},m=b=>Math.max(0,...r.map(f=>f[b]??0)),h=Object.fromEntries(["points","rebounds","assists","pir"].map(b=>[b,m(b)])),_=(b,f,g=!1)=>p`<span class="${g?"b":""} ${b[f]>0&&b[f]===h[f]?"top":""}">${b[f]}</span>`,x=b=>(this._config.view??"tabs")==="tabs"&&s==="team"&&b.code&&d.has(b.code)?p`<button class="bs-name link" @click=${()=>u(b.code)}>${b.name}</button>`:p`<span class="bs-name">${b.name}</span>`,w=b=>{let f=[["2P",b.fg2],["3P",b.fg3],["FT",b.ft]].filter(([,k])=>k?.[1]),g=[["stl",b.steals],["blk",b.blocks],["to",b.turnovers],["pf",b.fouls]].filter(([,k])=>k);return p`${b.minutes}${f.map(([k,S])=>p` · ${k} <b>${S[0]}/${S[1]}</b>`)}${g.map(([k,S])=>` \xB7 ${S} ${k}`)}`},$=b=>p`<div class="bs-line">
        <div class="bs-row">
          <span class="bs-no ${b.starter?"started":""}">${b.number}</span>${x(b)}${_(b,"points",!0)}${_(b,"rebounds")}${_(b,"assists")}${_(b,"pir",!0)}
        </div>
        <div class="bs-more">
          <div class="bs-bar" aria-hidden="true">
            <span style=${`width:${h.points?Math.round(100*(b.points??0)/h.points):0}%`}></span>
          </div>
          <div class="bs-sub">${w(b)}</div>
        </div>
      </div>`,A=(b,f)=>f.length?p`<div class="bs-row h">
              <span class="bs-group">${b}</span><span>PTS</span><span>REB</span><span>AST</span><span>PIR</span>
            </div>
            ${f.map($)}`:v,z=b=>t[`${b}_name`]??t[`${b}_abbr`]??b;return p`<div class="sbox bs" role="group" aria-label="Box score" style=${this._toneStyle(t,s)}>
      <div class="seg clubs" role="tablist" aria-label="Team">
        ${["team","opponent"].map(b=>p`<button
              role="tab"
              aria-selected=${s===b?"true":"false"}
              style=${this._toneStyle(t,b)}
              @click=${()=>this._boxSide=b}
            >
              ${z(b)} <span class="pts">${t[`${b}_score`]??""}</span>
            </button>`)}
      </div>
      ${A("Starters",r.filter(b=>b.starter))}
      ${A("Bench",r.filter(b=>!b.starter))}
      ${o?p`<div class="bs-line total">
              <div class="bs-row">
                <span class="bs-group">Team</span><span>${o.points??"\u2013"}</span
                ><span>${o.rebounds??"\u2013"}</span
                ><span>${o.assists??"\u2013"}</span><span>${o.pir??"\u2013"}</span>
              </div>
              <div class="bs-sub">
                2P ${o.fg2} · 3P ${o.fg3} · FT ${o.ft} · ${o.steals??0}
                stl · ${o.turnovers??0} to · ${o.fouls??0} pf
              </div>
            </div>`:v}
      ${i.length?p`<div class="foot">
              Did not play: ${i.map(b=>b.name).join(", ")}
            </div>`:v}
      ${e==="IN"?p`<div class="foot">Updates with the live score.</div>`:v}
    </div>`}_renderFoot(e,t){let s=[];return t.neutral_site&&s.push("Neutral venue"),t.venue&&s.push(lt(t.venue)),e!=="PRE"&&t.attendance&&s.push(`${Number(t.attendance).toLocaleString(this._locale().lang)} fans`),e==="PRE"&&t.capacity&&s.push(`${Number(t.capacity).toLocaleString(this._locale().lang)} seats`),e==="IN"&&(t.team_fouls??null)!==null&&s.push(`Fouls ${t.team_fouls}\u2013${t.opponent_fouls}`),e==="POST"&&t.next_game?.date&&s.push(`Next: ${t.next_game.homeaway==="home"?"vs":"@"} ${T(t.next_game.opponent_abbr)}, ${this._fmtDay(t.next_game.date)}`),s.length?p`<div class="foot">${s.join(" \xB7 ")}</div>`:v}_moreInfoFor(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}_renderCompact(e,t){if(e==="NOT_FOUND"||!t.team_abbr)return p`<div class="compact">
        <div class="cm">
          <span class="cs">${t.api_message??"No game found."}</span>
        </div>
      </div>`;let s=this._side(t,"team"),a=this._side(t,"opponent"),[r,i]=s.homeaway==="away"?[a,s]:[s,a],o=h=>N(h.logo)&&!this._broken.has(h.logo)?p`<img
            class="c-crest"
            src=${h.logo}
            alt=""
            referrerpolicy="no-referrer"
            @error=${()=>this._broken=new Set([...this._broken,h.logo])}
          />`:p`<span class="c-crest fallback">${T(h.code)}</span>`,l,d,u,m=t.round_name??(t.round?`Round ${t.round}`:"");if(e==="PRE")l=p`<span class="cmain">${T(r.code)} vs ${T(i.code)}</span>`,d=[t.date?`${this._fmtDay(t.date)} \xB7 ${this._fmtTime(t.date)}`:"",m].filter(Boolean).join(" \xB7 "),u=p`<span class="pill countdown">${this._kickoffIn(t)}</span>`;else{let h=r.score??0,_=i.score??0;if(l=p`<span class="cmain score-line"
        >${T(r.code)} <b class=${h<_?"trailing":""}>${h}</b> –
        <b class=${_<h?"trailing":""}>${_}</b> ${T(i.code)}</span
      >`,e==="IN")d=t.last_play??m,u=p`<span class="pill live"
          ><span class="dot"></span>${this._timeoutLabel(t)??this._clockEl(t,"","LIVE")}</span
        >`;else{let x=t.team_winner===!0;d=t.series?.status??(t.next_game?.date?`Next: ${t.next_game.homeaway==="home"?"vs":"@"} ${T(t.next_game.opponent_abbr)}, ${this._fmtDay(t.next_game.date)}`:m),t.series?.status&&(d=`${m} \xB7 ${d}`),u=p`<span class="pill ${x?"win":"loss"}"
          >Final · ${x?"W":"L"}</span
        >`}}return p`<div class="compact">
      <div class="crests">${o(r)}${o(i)}</div>
      <div class="cm">${l}<span class="cs">${d}</span></div>
      ${u}
    </div>`}_renderSituation(e){let t=e.timeouts_left??null,s=e.quarter_fouls??null;if(!t&&!s)return v;let a=this._side(e,"team"),[r,i]=a.homeaway==="away"?["opponent","team"]:["team","opponent"],o=Number(e.quarter)||0,l=o>=5?1:o>=3?3:2,d=(h,_)=>{let x=t?.[h]??0;return p`<span
        class="tdots ${_}"
        role="img"
        aria-label=${`${x} of ${l} timeouts left`}
        >${Array.from({length:l},(w,$)=>p`<span class="tdot ${$<x?"on":""}"></span>`)}</span
      >`},u=h=>e.bonus===h||e.bonus==="both"?p`<span class="bonus">BONUS</span>`:v,m=o>=5?"OT":o?`Q${o}`:"";return p`<div class="panel situation">
      ${t?p`${d(r,"start")}<span class="mid">Timeouts left</span
              >${d(i,"end")}`:v}
      ${s?p`<span class="fl"><b>${s[r]??0}</b>${u(r)}</span
              ><span class="mid">Team fouls${m?` \xB7 ${m}`:""}</span
              ><span class="fl end">${u(i)}<b>${s[i]??0}</b></span>`:v}
    </div>`}_renderOfficials(e){let t=e.coaches,s=e.referees??[];if(!t&&!s.length)return v;let r=this._side(e,"team").homeaway==="away"?["opponent","team"]:["team","opponent"],i=t?r.map(o=>t[o]).filter(Boolean):[];return p`<div class="officials">
      ${i.length?p`<span class="k">Coaches</span><span>${i.join(" \xB7 ")}</span>`:v}
      ${s.length?p`<span class="k">Referees</span><span>${s.join(", ")}</span>`:v}
    </div>`}_renderConfetti(){return p`<div class="confetti" aria-hidden="true">
      ${[[6,0,7,0],[14,.15,5,1],[23,.05,8,0],[31,.3,6,1],[40,.1,7,0],[48,.25,5,1],[57,0,8,0],[65,.2,6,1],[73,.35,7,0],[81,.1,5,1],[89,.28,8,0],[95,.05,6,1],[10,.45,6,0],[36,.5,5,1],[61,.42,7,0],[86,.55,6,1]].map(([t,s,a,r])=>p`<i
            class=${r?"alt":""}
            style=${`left:${t}%;animation-delay:${s}s;width:${a}px;height:${a*(r?1:1.6)}px`}
          ></i>`)}
    </div>`}_renderSeries(e,t){let s=t.series;if(!s?.games?.length)return v;let a=s.best_of??5,r=Array.from({length:a},(i,o)=>s.games[o]);return p`<div class="panel series">
      <div class="head">
        <b class="series-status">${s.status}</b>
        <span class="eyebrow">Best of ${a}</span>
      </div>
      <div class="series-games">
        ${r.map((i,o)=>{if(!i)return p`<div class="sg none">
              <span class="n">G${o+1}</span
              ><span class="r">${s.decided?"not needed":"if needed"}</span>
            </div>`;if(!i.played){let l=i.game_number===s.game_number&&e!=="POST";return p`<div class="sg ${l?"current":""}">
              <span class="n">G${o+1}</span
              ><span class="r">${i.date?this._fmtDay(i.date):""}</span>
            </div>`}return p`<div
            class="sg ${i.game_number===s.game_number?"current":""}"
          >
            <span class="n">G${o+1}</span
            ><span class="r"
              ><span class="chip small ${i.won?"W":"L"}"
                >${i.won?"W":"L"}</span
              >${i.team_score}-${i.opponent_score}</span
            >
          </div>`})}
      </div>
    </div>`}_renderRoad(e){let t=this._state(this._standingsId())?.attributes??{},s=t.bracket??null,a=t.table??[];if(!s)return v;let r=this._side(e,"team"),i=this._side(e,"opponent"),[o,l]=r.homeaway==="away"?[i,r]:[r,i],d=(w,$)=>{if(!$?.played)return"\u2013";let A=$.home===w,z=A?$.away:$.home,[b,f]=A?[$.home_score,$.away_score]:[$.away_score,$.home_score];return`${b>f?"W":"L"} ${b}-${f} ${T(z)}`},u=w=>s.final_four?.semifinals?.find($=>$.home===w||$.away===w),m=w=>{let $=(s.playoffs??[]).find(b=>b.top?.code===w||b.bottom?.code===w);if(!$)return"\u2013";let[A,z]=$.top.code===w?[$.top,$.bottom]:[$.bottom,$.top];return`${A.wins}-${z?.wins??0} ${T(z?.code)}`},h=w=>{let $=a.find(A=>A.code===w);return $?`${$.wins}-${$.losses}`:"\u2013"},x=[.../Championship/.test(e.round_name??"")?[["Semifinal",d(o.code,u(o.code)),d(l.code,u(l.code))]]:[],["Playoffs",m(o.code),m(l.code)],["Regular season",h(o.code),h(l.code)]];return p`<div class="panel compare">
      ${x.map(([w,$,A])=>p`<span>${$}</span><span class="mid">${w}</span><span class="r">${A}</span>`)}
    </div>`}_renderBracket(e){let t=e.bracket;if(t.knockout?.length)return this._renderKnockout(e);let s=e.team_abbr,a=t.seeds??{},r=(l,d,u,m)=>p`<div class="bside ${u?"w":"dim"}">
        <span class="seed">${m??a[l]??""}</span
        >${this._mini(l,e)}<span class="c">${T(l)}</span
        ><span class="s">${d??""}</span>
      </div>`,i=(l,d)=>p`<div class="bbox ${l.home===s||l.away===s?"me":""}">
        <div class="bl">${d}</div>
        ${r(l.home,l.played?l.home_score:null,l.winner===l.home)}
        ${r(l.away,l.played?l.away_score:null,l.winner===l.away)}
      </div>`,o=t.final_four??{};return p`
      ${t.play_in?.length?p`<div>
              <div class="section-title">Play-in</div>
              <div class="bgrid three">
                ${t.play_in.map(l=>i(l,l.label??"Play-in"))}
              </div>
            </div>`:v}
      ${t.playoffs?.length?p`<div>
              <div class="section-title">
                Playoffs · best of ${t.playoffs[0].best_of??5}
              </div>
              <div class="bgrid">
                ${t.playoffs.map(l=>{let d=l.top?.code===s||l.bottom?.code===s,u=l.winner?`${T(l.winner)} win ${Math.max(l.top.wins,l.bottom?.wins??0)}-${Math.min(l.top.wins,l.bottom?.wins??0)}`:l.top.wins===(l.bottom?.wins??0)?`Tied ${l.top.wins}-${l.top.wins}`:`${T(l.top.wins>(l.bottom?.wins??0)?l.top.code:l.bottom.code)} lead ${Math.max(l.top.wins,l.bottom?.wins??0)}-${Math.min(l.top.wins,l.bottom?.wins??0)}`;return p`<div class="bbox ${d?"me":""}">
                    <div class="bl">Playoff ${l.group} · ${u}</div>
                    ${r(l.top.code,l.top.wins,l.winner===l.top.code,l.top.seed)}
                    ${l.bottom?r(l.bottom.code,l.bottom.wins,l.winner===l.bottom.code,l.bottom.seed):v}
                  </div>`})}
              </div>
            </div>`:v}
      ${o.semifinals?.length||o.final?p`<div>
              <div class="head" style="margin-bottom:6px">
                <span class="section-title" style="margin:0">Final Four</span>
                <span class="foot">${o.venue?lt(o.venue):""}</span>
              </div>
              <div class="bgrid">
                ${(o.semifinals??[]).map(l=>i(l,`Semifinal${l.date?` \xB7 ${this._fmtShort(l.date)}`:""}`))}
              </div>
              ${o.final?p`<div style="margin-top:6px">${i(o.final,`Championship game${o.final.date?` \xB7 ${this._fmtShort(o.final.date)}`:""}`)}</div>`:v}
              ${o.third_place?p`<div style="margin-top:6px">${i(o.third_place,"Third place")}</div>`:v}
            </div>`:v}
    `}_renderKnockout(e){let t=e.team_abbr,s=e.bracket.knockout,a=(i,o)=>p`<div class="bside ${o?"w":"dim"}">
        <span class="seed">${i.seed??""}</span>${this._mini(i.code,e)}<span
          class="c"
          >${T(i.code)}</span
        ><span class="s">${i.wins}</span>
      </div>`,r=i=>{let o=i.top.wins,l=i.bottom?.wins??0;return i.winner?`${T(i.winner)} win ${Math.max(o,l)}-${Math.min(o,l)}`:o===l?o?`Tied ${o}-${l}`:`Best of ${i.best_of}`:`${T(o>l?i.top.code:i.bottom.code)} lead ${Math.max(o,l)}-${Math.min(o,l)}`};return p`${s.map(i=>{let o=Math.max(0,(i.size??0)-i.series.length),l=[...i.series.map((d,u)=>{let m=d.top?.code===t||d.bottom?.code===t;return p`<div class="bbox ${m?"me":""}">
            <div class="bl">${i.size>1?`${u+1} \xB7 `:""}${r(d)}</div>
            ${a(d.top,d.winner===d.top.code)}
            ${d.bottom?a(d.bottom,d.winner===d.bottom.code):v}
          </div>`}),...Array.from({length:o},()=>p`<div class="bbox tbd">
              <div class="bl">To be decided</div>
            </div>`)];return p`<div>
        <div class="section-title">${i.name} · best of ${i.best_of}</div>
        <div class="bgrid ${i.size===1?"one":""}">${l}</div>
      </div>`})}`}_roundDays(e){let{lang:t,tz:s}=this._locale(),a=G(t,{weekday:"long",day:"numeric",month:"short",timeZone:s}),r=[];for(let i of e){let o=i.date?a.format(new Date(i.date)):"",l=r.at(-1);l&&l[0]===o?l[1].push(i):r.push([o,[i]])}return r}_fmtRange(e){if(!e.length)return"";let t=[...e].sort(),{lang:s,tz:a}=this._locale(),r=G(s,{day:"numeric",month:"short",timeZone:a}),i=new Date(t.at(0)),o=new Date(t.at(-1));return r.format(i)===r.format(o)?r.format(i):typeof r.formatRange=="function"?r.formatRange(i,o):`${r.format(i)} \u2013 ${r.format(o)}`}_fmtShort(e){let{lang:t,tz:s}=this._locale();return G(t,{day:"numeric",month:"short",timeZone:s}).format(new Date(e))}_mini(e,t){let s=(t.table??[]).find(a=>a.code===e)?.crest??t.scoreboard?.crests?.[e];return N(s)&&!this._broken.has(s)?p`<img
          class="mini-crest"
          src=${s}
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          @error=${()=>this._broken=new Set([...this._broken,s])}
        />`:p`<span class="mini-crest fallback" aria-hidden="true"></span>`}_renderStandings(e){let s=this._state(this._standingsId())?.attributes??{},a=s.table??[],r=s.bracket?.playoffs?.length||s.bracket?.play_in?.length||s.bracket?.knockout?.length?s.bracket:null;if(!a.length&&!r)return p`<div class="empty-state">
        Standings aren't available yet.
      </div>`;let i=r&&this._standingsTab==="bracket",o=r?.champion;return p`
      <div class="head">
        <span class="eyebrow"
          >${s.competition??"EuroLeague"}
          ${r?`${jt(s.season)} \xB7 postseason`:s.group?`Group ${s.group}`:"standings"}</span
        >
        ${o?p`<span class="pill live">Champion ${o}</span>`:p`<span class="pill"
                >${s.round?`After round ${s.round}`:""}</span
              >`}
      </div>
      ${r?p`<div class="subtabs" role="tablist">
              ${["bracket","table"].map(l=>p`<button
                    role="tab"
                    aria-selected=${this._standingsTab===l?"true":"false"}
                    @click=${()=>this._standingsTab=l}
                  >
                    ${l==="bracket"?"Bracket":"Table"}
                  </button>`)}
            </div>`:v}
      ${i?this._renderBracket({...s,team_abbr:e.team_abbr??s.team_abbr}):this._renderTable(e,s,a)}
    `}_renderTable(e,t,s){let a=e.team_abbr??t.team_abbr,r=t.group??null,i=r?s.filter(h=>h.group===r):s,o=t.lines?.playoffs??6,l=t.lines?t.lines.play_in??null:10,d=i,u=this._config.standings_rows;if(u&&u<i.length){let h=Math.max(0,i.findIndex(x=>x.code===a)),_=Math.min(Math.max(0,h-Math.floor(u/2)),i.length-u);d=i.slice(_,_+u)}let m=(h,_)=>!d[_+1]||h.position!==o&&h.position!==l?v:p`<div class="cutline" role="presentation">
        <span></span
        >${h.position===o?"Playoff line":"Play-in line"}<span
        ></span>
      </div>`;return p`
      <div class="standings" role="table">
        <div class="srow header" role="row">
          <span role="columnheader">#</span><span role="columnheader">Team</span
          ><span class="num" role="columnheader">W-L</span
          ><span class="num" role="columnheader" aria-label="Point difference">+/−</span
          ><span class="num" role="columnheader">Last 5</span>
        </div>
        ${d.map((h,_)=>p`<div class="srow ${h.code===a?"me":""}" role="row">
                <span class="pos ${h.zone??""}" role="cell">${h.position}</span>
                <span class="tn" role="cell"
                  >${h.crest&&!this._broken.has(h.crest)?this._crest(h.crest,h.code,""):v}<span
                    >${h.name}</span
                  ></span
                >
                <span class="num" role="cell">${h.wins}-${h.losses}</span>
                <span class="num" role="cell">${D(h.point_diff)}</span>
                ${h.last5?.length?this._form(h.last5,!0,"cell"):p`<span role="cell"></span>`}
              </div>
              ${m(h,_)}`)}
      </div>
      <div class="legend">
        <span
          ><i style="background:var(--elt-zone-playoffs)"></i>Playoffs
          (1–${o})</span
        >
        ${l?p`<span
                ><i style="background:var(--elt-zone-playin)"></i>Play-in
                (${o+1}–${l})</span
              >`:v}
      </div>
    `}_renderH2H(e){let t=e.head_to_head;if(!t?.meetings?.length)return v;let s=t.wins===t.losses?`Level ${t.wins}-${t.losses}`:`${T(t.wins>t.losses?e.team_abbr:t.opponent_abbr)} leads ${Math.max(t.wins,t.losses)}-${Math.min(t.wins,t.losses)}`;return p`<div>
      <div class="head" style="margin-bottom:4px">
        <span class="section-title" style="margin:0"
          >Head to head · last ${t.meetings.length}</span
        >
        <span style="font-size:13px">${s}</span>
      </div>
      <div class="h2h">
        ${t.meetings.map(a=>{let[r,i,o,l]=a.homeaway==="home"?[e.team_abbr,a.team_score,t.opponent_abbr,a.opponent_score]:[t.opponent_abbr,a.opponent_score,e.team_abbr,a.team_score];return p`<div class="h2h-row">
            <span class="d">${a.date?this._fmtDate(a.date):""}</span>
            <span
              ><span class=${i>l?"w":"dim"}>${T(r)} ${i}</span> –
              <span class=${l>i?"w":"dim"}>${l} ${T(o)}</span></span
            >
            <span class="chip ${a.won?"W":"L"}">${a.won?"W":"L"}</span>
          </div>`})}
      </div>
      <div class="foot" style="margin-top:6px">
        Average margin ${D(t.average_margin)}
      </div>
    </div>`}_fmtDate(e){let{lang:t,tz:s}=this._locale();return G(t,{day:"numeric",month:"short",year:"numeric",timeZone:s}).format(new Date(e))}_renderFlow(e,t){let s=t.score_flow,a=s?.team??[],r=s?.opponent??[];if(a.length<2)return v;let i=a.map((g,k)=>g-(r[k]??0)),o=Math.max(40,i.length-1),l=400,d=140,u=Math.max(5,...i),m=Math.max(5,...i.map(g=>-g)),h=8+(d-16)*u/(u+m),_=(d-16)/(u+m),x=g=>(g/o*l).toFixed(1),w=g=>(h-g*_).toFixed(1),$=i.map((g,k)=>`${x(k)},${w(g)}`).join(" "),A=`M 0,${h.toFixed(1)} L ${i.map((g,k)=>`${x(k)},${w(g)}`).join(" L ")} L ${x(i.length-1)},${h.toFixed(1)} Z`,z=[10,20,30,...o>40?[40]:[]],b=`flow-${t.game_code??"x"}`,f=`Score flow: largest ${T(t.team_abbr)} lead ${s.largest_lead??0}, largest ${T(t.opponent_abbr)} lead ${s.largest_deficit??0}`;return p`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0">Score flow</span>
        <span class="legend">
          <span
            ><i style="background:var(--elt-accent)"></i>${T(t.team_abbr)}
            ahead</span
          >
          <span
            ><i style="background:var(--elt-other)"></i>${T(t.opponent_abbr)}
            ahead</span
          >
        </span>
      </div>
      <svg
        class="chart"
        viewBox="0 0 ${l} ${d+14}"
        role="img"
        aria-label=${f}
      >
        <defs>
          <clipPath id="${b}-up">
            <rect x="0" y="0" width=${l} height=${h}></rect>
          </clipPath>
          <clipPath id="${b}-dn">
            <rect x="0" y=${h} width=${l} height=${d}></rect>
          </clipPath>
        </defs>
        ${z.map(g=>L`<line class="grid" x1=${x(g)} y1="4" x2=${x(g)} y2=${d-4}></line>`)}
        <path d=${A} class="area-up" clip-path="url(#${b}-up)"></path>
        <path d=${A} class="area-down" clip-path="url(#${b}-dn)"></path>
        <line class="zero" x1="0" y1=${h} x2=${l} y2=${h}></line>
        <polyline class="flow" points=${$}></polyline>
        ${[1,2,3,4].map(g=>L`<text class="axis" x=${x(g*10-5)} y=${d+12} text-anchor="middle">Q${g}</text>`)}
      </svg>
      <div class="facts">
        <div class="tile small">
          <div class="k">Biggest lead</div>
          <div class="v">
            ${s.largest_lead?`+${s.largest_lead} \xB7 ${s.largest_lead_minute}'`:"\u2013"}
          </div>
        </div>
        <div class="tile small">
          <div class="k">${T(t.opponent_abbr)} biggest</div>
          <div class="v">
            ${s.largest_deficit?`+${s.largest_deficit} \xB7 ${s.largest_deficit_minute}'`:"\u2013"}
          </div>
        </div>
        <div class="tile small">
          <div class="k">${e==="IN"?"Now":"Final margin"}</div>
          <div class="v">
            ${D(e==="IN"&&t.team_score!=null&&t.opponent_score!=null?Number(t.team_score)-Number(t.opponent_score):i[i.length-1])}
          </div>
        </div>
      </div>
    </div>`}_renderStats(e){let s=this._state(this._statsId())?.attributes??{},a=s.per_game??{},r=this._state(this._standingsId())?.attributes??{},i=(r.table??[]).find(d=>d.code===(e.team_abbr??s.team_abbr)),o=this._statsTab==="shots"&&s.shot_zones?s.shot_zones.total_games>s.shot_zones.games?`${s.shot_zones.games} of ${s.shot_zones.total_games} games \xB7 ${s.shot_zones.attempts} shots`:`${s.shot_zones.games} games \xB7 ${s.shot_zones.attempts} shots`:this._statsTab==="players"&&s.roster?.players?.length?`${s.roster.players.length} players`:this._statsTab==="form"&&i?`${i.wins}-${i.losses} \xB7 ${i.position}${E(i.position)}`:(this._statsTab==="team"||this._statsTab==="vs")&&r.round?`After round ${r.round}`:a.games_played?`Per game \xB7 ${a.games_played} GP`:"",l=[["team","Team"],["form","Form"],["players","Players"],["shots","Shots"],["vs","Vs"]];return p`
      <div class="head">
        <span class="eyebrow"
          >${e.team_name??""} · ${jt(s.season)}</span
        >
        <span class="pill">${o}</span>
      </div>
      <div class="subtabs" role="tablist">
        ${l.map(([d,u])=>p`<button
              role="tab"
              aria-selected=${this._statsTab===d?"true":"false"}
              @click=${()=>this._statsTab=d}
            >
              ${u}
            </button>`)}
      </div>
      ${this._statsTab==="form"?this._statsForm(s,r.table??[]):this._statsTab==="vs"?this._statsVs(s,e,r.table??[]):this._statsTab==="players"?this._statsPlayers(s):this._statsTab==="shots"?this._statsShots(s):this._statsTeam(s)}
    `}_statsVs(e,t,s){let a=e.league_table??{},r=a.clubs??{},i=t.team_abbr??e.team_abbr;if(!i||!r[i]||Object.keys(r).length<2)return p`<div class="empty-state">
        The league table isn't available yet.
      </div>`;let o=new Set(a.lower_is_better??[]),l=g=>s.find(k=>k.code===g),d=Object.keys(r).filter(g=>g!==i).sort((g,k)=>(l(g)?.position??99)-(l(k)?.position??99)||g.localeCompare(k)),u=this._state(this._entity)?.state==="POST"?t.next_game??{}:t,m=u.opponent_abbr&&u.opponent_abbr!==i&&r[u.opponent_abbr]?u.opponent_abbr:null,h=this._vsCode&&this._vsCode!==i&&r[this._vsCode]?this._vsCode:m??d[0],_=g=>l(g)?.name??g,x=g=>{let k=l(g);return k?`${k.position}${E(k.position)} \xB7 ${k.wins}-${k.losses}`:""},w=(g,k)=>g?p`<span class="rk ${g<=3?`top ${k}`:""}">${g}</span>`:p`<span></span>`,$=(g,k)=>{let S=r[i][g],y=r[h][g];if(typeof S!="number"||typeof y!="number")return null;let C=o.has(g)?S<y:S>y,R=o.has(g)?y<S:y>S,P=Wt(a,i,g),M=Wt(a,h,g);return p`<div
        class="vsrow"
        role="group"
        aria-label=${`${k}: ${T(i)} ${B(g,S)}${P?`, ${P}${E(P)}`:""}; ${T(h)} ${B(g,y)}${M?`, ${M}${E(M)}`:""}`}
      >
        <span class="vv ${C?"b":""}">${B(g,S)}</span
        >${w(P,"l")}<span class="vk">${k}</span>${w(M,"r")}<span
          class="vv r ${R?"b":""}"
          >${B(g,y)}</span
        >
      </div>`},A=mt.map(([g,k])=>{let S=k.map(([y,C])=>$(y,C)).filter(Boolean);return S.length?p`<div class="sbox" role="group" aria-label=${g}>
            <div class="sbox-h vs3">
              <span>${T(i)}</span><span class="t">${g}</span
              ><span class="r">${T(h)}</span>
            </div>
            ${S}
          </div>`:v}),z=g=>{this._vsCode=g,this._vsOpen=!1},b=(g,k,S="")=>p`<button
        role="option"
        aria-selected=${g===h?"true":"false"}
        class=${g===h?"on":""}
        @click=${()=>z(g)}
      >
        <span class="pos">${k}</span
        >${this._crest(l(g)?.crest,g,"")}<span class="nm"
          >${_(g)}</span
        >${S?p`<span class="when">${S}</span>`:v}
      </button>`,f=Vt(this._config.theme??"auto",a.colors?.[h],this.hass?.themes?.darkMode);return p`<div
      class="vs"
      style=${q(f)?`--elt-vs-other:${f}`:""}
    >
      <div class="vs-teams">
        <div class="vs-side">
          ${this._crest(l(i)?.crest,i)}
          <div>
            <div class="vs-name">${_(i)}</div>
            <div class="vs-sub">${x(i)}</div>
          </div>
        </div>
        <span class="vs-mid">VS</span>
        <div class="vs-pick">
          <button
            class="vs-side right"
            aria-haspopup="listbox"
            aria-expanded=${this._vsOpen?"true":"false"}
            aria-label=${`Compare with ${_(h)}. Change club`}
            @click=${()=>this._vsOpen=!this._vsOpen}
          >
            <div>
              <div class="vs-name">
                <span class="nm">${_(h)}</span
                ><span class="caret" aria-hidden="true">▾</span>
              </div>
              <div class="vs-sub">${x(h)}</div>
            </div>
            ${this._crest(l(h)?.crest,h)}
          </button>
          ${this._vsOpen?p`<div
                    class="vs-scrim"
                    @click=${()=>this._vsOpen=!1}
                  ></div>
                  <div
                    class="vs-list"
                    role="listbox"
                    aria-label="Clubs"
                    @keydown=${g=>g.key==="Escape"&&(this._vsOpen=!1)}
                  >
                    ${m?p`<div class="vs-group">Next opponent</div>
                            ${b(m,"",u.date?this._fmtDay(u.date):"")}`:v}
                    <div class="vs-group">By table position</div>
                    ${d.map(g=>b(g,String(l(g)?.position??"")))}
                  </div>`:v}
        </div>
      </div>
      ${this._renderH2H({team_abbr:i,head_to_head:e.head_to_head?.[h]})}
      ${A}
      <div class="foot">
        The better side of each row is bold; for points allowed, opponents'
        shooting, turnovers, turnover ratio, fouls committed and blocks
        against, lower is better.
      </div>
    </div>`}_statsTeam(e){let t=e.per_game??{},s=e.league_table??{},a=e.team_abbr,r=a?s.clubs?.[a]:void 0;if(r)return mt.map(([o,l])=>{let d=l.filter(([u])=>typeof r[u]=="number").map(([u,m])=>{let h=Wt(s,a,u),_=Object.values(s.clubs).filter(x=>typeof x[u]=="number").length;return p`<div
              class="sbox-r"
              role="group"
              aria-label=${`${m} ${B(u,r[u])}${h?`, ${h}${E(h)} of ${_}`:""}`}
            >
              <span class="k">${m}</span
              ><span class="v">${B(u,r[u])}</span
              >${h?p`<span class="rk ${h<=3?"top":""}">${h}</span>`:p`<span></span>`}
            </div>`});return d.length?p`<div class="sbox" role="group" aria-label=${o}>
              <div class="sbox-h">
                <span class="t">${o}</span><span class="c v">Value</span
                ><span class="c n">#</span>
              </div>
              ${d}
            </div>`:v});if(!Object.keys(t).length)return p`<div class="empty-state">
        Season stats aren't available yet.
      </div>`;let i=(o,l,d=1)=>p`<div class="tile">
        <div class="k">${o}</div>
        <div class="v">${typeof l=="number"?l.toFixed(d):"\u2013"}</div>
      </div>`;return p`<div class="tiles">
      ${i("Points",t.points)} ${i("Rebounds",t.rebounds)}
      ${i("Assists",t.assists)} ${i("2P%",t.fg2_pct)}
      ${i("3P%",t.fg3_pct)} ${i("PIR",t.pir,0)}
    </div>`}_statsPlayer(e,t){let s=e.stats??{},a=e.season??{},r=[e.number!=null?`#${e.number}`:null,e.position,e.country,e.height?`${e.height} cm`:null].filter(Boolean).join(" \xB7 "),i=s.games?[`${s.games} games`,s.starts!=null?`${s.starts} starts`:null,s.minutes!=null?`${s.minutes} min`:null].filter(Boolean).join(" \xB7 "):"",o=ze.map(([d,u])=>{let m=u.filter(([h])=>Array.isArray(a[h])).map(([h,_])=>{let[x,w]=a[h];return p`<div
            class="sbox-r"
            role="group"
            aria-label=${`${_} ${B(h,x)}, ${w}${E(w)}${t?` of ${t}`:""}`}
          >
            <span class="k">${_}</span><span class="v">${B(h,x)}</span
            ><span class="rk ${w<=3?"top":""}">${w}</span>
          </div>`});return m.length?p`<div class="sbox" role="group" aria-label=${d}>
            <div class="sbox-h">
              <span class="t">${d}</span><span class="c v">Value</span
              ><span class="c n">#</span>
            </div>
            ${m}
          </div>`:v}),l=ze.some(([,d])=>d.some(([u])=>Array.isArray(a[u])));return p`<button class="back" @click=${()=>this._player=null}>
        ‹ Roster
      </button>
      <div class="phead">
        ${N(e.headshot)&&!this._broken.has(e.headshot)?p`<img
                class="head-shot big"
                src=${e.headshot}
                alt=""
                referrerpolicy="no-referrer"
                @error=${()=>this._broken=new Set([...this._broken,e.headshot])}
              />`:p`<span class="head-shot big fallback" aria-hidden="true"
                >${Gt(e.name)}</span
              >`}
        <div>
          <div class="pname-big">${e.name}</div>
          ${r?p`<div class="rsub">${r}</div>`:v}
          ${i?p`<div class="rsub">${i}</div>`:v}
        </div>
      </div>
      ${o}
      <div class="foot">
        ${l?`Every figure from EuroLeague's player tables, ranked among the ${t??"league's"} players they list. Ranks 1\u20133 in the team colour.`:"His season figures aren't available yet."}
      </div>`}_statsLeaders(e,t){return p`${Ee.map(([s,a])=>{let r=(e[s]??[]).slice(0,5);return r.length?p`<div class="sbox" role="group" aria-label=${a}>
            <div class="sbox-h row">
              <span class="t">${a}</span><span class="r dim">per game</span>
            </div>
            ${r.map(i=>p`<div class="lrow ${i.team===t?"me":""}">
                  <span class="lr">${i.rank}</span
                  ><span class="lteam">${T(i.team)}</span
                  ><span class="lname">${i.name}</span
                  ><span class="lv">${Number(i.value).toFixed(1)}</span>
                </div>`)}
          </div>`:v})}
    <div class="foot">EuroLeague's league leaders table.</div>`}_statsRoster(e,t){let s=e.players,a=this._rosterSort,r=[...s].sort((m,h)=>(h.stats?.[a]??-1/0)-(m.stats?.[a]??-1/0)),i=this._rosterAll?r:r.slice(0,Ce),o=m=>t.filter(h=>h.name===m).sort((h,_)=>h.rank-_.rank).slice(0,2).map(h=>`${Te[h.category]??lt(h.category)} ${h.rank}${E(h.rank)}`).join(" \xB7 "),l=(m,h=!1)=>p`<span class="rv ${h?"b":""} ${m==null?"none":""}"
        >${m==null?"\u2013":m.toFixed(1)}</span
      >`,d=m=>{let h=m.stats??{},_=[m.number!=null?`#${m.number}`:null,m.position?String(m.position)[0]:null,m.country,m.height?`${m.height} cm`:null].filter(Boolean).join(" \xB7 "),x=[h.games?`${h.games} GP \xB7 ${h.minutes??"\u2013"} min`:"\u2013",m.joined?`joined ${this._fmtShort(m.joined)}`:null].filter(Boolean).join(" \xB7 "),w=o(m.name),$=()=>this._player=m.code;return p`<div
        class="rrow tap"
        role="button"
        tabindex="0"
        aria-label=${`${m.name}, ${qt.filter(([A])=>typeof h[A]=="number").map(([A])=>`${Number(h[A]).toFixed(1)} ${Pe[A]}`).join(", ")}. Open his page`}
        @click=${$}
        @keydown=${A=>(A.key==="Enter"||A.key===" ")&&(A.preventDefault(),$())}
      >
        ${N(m.headshot)&&!this._broken.has(m.headshot)?p`<img
                class="head-shot"
                src=${m.headshot}
                alt=""
                loading="lazy"
                referrerpolicy="no-referrer"
                @error=${()=>this._broken=new Set([...this._broken,m.headshot])}
              />`:p`<span class="head-shot fallback" aria-hidden="true"
                >${Gt(m.name)}</span
              >`}
        <div class="rwho">
          <div class="rname">
            <span>${m.name}</span>${m.followed?p`<span class="star" role="img" aria-label="Followed"
                    >★</span
                  >`:v}${m.joined?p`<span class="new">NEW</span>`:v}
          </div>
          <div class="rsub">${_}</div>
          <div class="rsub">${x}</div>
          ${w?p`<div class="rbadge">${w}</div>`:v}
        </div>
        ${qt.map(([A])=>l(h[A],A===a))}
      </div>`},u=[e.head_coach?["Head coach",e.head_coach]:null,e.assistants?.length?["Assistants",e.assistants.join(", ")]:null].filter(Boolean);return p`<div class="roster">
        <div class="rrow rhead">
          <span></span><span></span>
          ${qt.map(([m,h])=>p`<button
                class=${m===a?"on":""}
                aria-pressed=${m===a?"true":"false"}
                aria-label=${`Sort by ${Pe[m]}`}
                @click=${()=>this._rosterSort=m}
              >
                ${h}${m===a?" \u25BE":""}
              </button>`)}
        </div>
        ${i.map(d)}
        ${s.length>Ce?p`<button
                class="rmore"
                @click=${()=>this._rosterAll=!this._rosterAll}
              >
                ${this._rosterAll?"Show fewer":`Show all ${s.length} players`}
              </button>`:v}
      </div>
      ${u.length?p`<div>
              <div class="section-title">Coaching staff</div>
              <div class="officials staff">
                ${u.map(([m,h])=>p`<span class="k">${m}</span><span>${h}</span>`)}
              </div>
            </div>`:v}`}_statsPlayers(e){let t=e.team_leader_ranks??[];if(e.roster?.players?.length){let r=this._player?e.roster.players.find(d=>d.code===this._player):void 0;if(r)return this._statsPlayer(r,e.roster.pool);let i=e.league_leaders??{},o=Ee.some(([d])=>i[d]?.length),l=o?this._playersView:"roster";return p`${o?p`<div class="seg" role="tablist" aria-label="Players">
              ${[["roster","Roster"],["leaders","League leaders"]].map(([d,u])=>p`<button
                    role="tab"
                    aria-selected=${l===d?"true":"false"}
                    @click=${()=>this._playersView=d}
                  >
                    ${u}
                  </button>`)}
            </div>`:v}
      ${l==="leaders"?this._statsLeaders(i,e.team_abbr):this._statsRoster(e.roster,t)}`}let s=e.league_leaders??{},a=[];return t.length&&a.push(p`<div>
          <div class="section-title">Your players in the league leaders</div>
          <div class="leaders">
            ${t.slice(0,6).map(r=>{let i=s[r.category]?.[0],o=r.rank===1||!i?"League leader":`Leader: ${i.name} (${T(i.team)}) ${i.value}`;return p`<div class="leader">
                ${N(r.image)&&!this._broken.has(r.image)?p`<img
                        class="head-shot"
                        src=${r.image}
                        alt=""
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        @error=${()=>this._broken=new Set([...this._broken,r.image])}
                      />`:p`<span class="head-shot fallback" aria-hidden="true"
                        >${Gt(r.name)}</span
                      >`}
                <span class="who"
                  ><b>${r.name}</b
                  ><span
                    >${Te[r.category]??lt(r.category)} ·
                    ${o}</span
                  ></span
                >
                <span class="num"
                  ><b>${r.value}</b
                  ><span class="rank ${r.rank<=3?"top":""}"
                    >${r.rank}${E(r.rank)}</span
                  ></span
                >
              </div>`})}
          </div>
        </div>`),a.length?a:p`<div class="empty-state">
          None of your players are in the league leaders yet.
        </div>`}_statsForm(e,t=[]){let s=e.form??[];if(!s.length)return p`<div class="empty-state">No games played yet.</div>`;let a=[],r=u=>`${u.filter(m=>m.margin>0).length}-${u.filter(m=>m.margin<0).length}`,i=s.at(-1),o=0;for(let u of[...s].reverse()){if(u.margin>0!=i.margin>0)break;o+=1}let l=(u,m)=>p`<div class="fs">
        <div class="k">${u}</div>
        <div class="v">${m}</div>
      </div>`;if(a.push(p`<div class="sbox" role="group" aria-label="Form">
        <div class="sbox-h row"><span class="t">Form</span></div>
        <div class="fstrip">
          ${l("Streak",`${i.margin>0?"W":"L"}${o}`)}
          ${l("Last 5",r(s.slice(-5)))}
          ${l("Last 10",r(s.slice(-10)))}
          ${l("Home",r(s.filter(u=>u.homeaway==="home")))}
          ${l("Away",r(s.filter(u=>u.homeaway!=="home")))}
        </div>
      </div>`),s.length){let u=Math.min(s.length,ss),m=400/u,h=m*s.length,_=s.length-u,x=Math.max(5,...s.map(f=>f.margin)),w=Math.max(5,...s.map(f=>-f.margin)),$=110/(x+w),A=16+x*$,z=A+w*$+16,b=s.reduce((f,g)=>f+g.margin,0)/s.length;a.push(p`<div class="sbox" role="group" aria-label="Point margin">
          <div class="sbox-h row">
            <span class="t">Point margin</span>
            <span class="r"
              >Avg <b>${D(Math.round(b*10)/10)}</b></span
            >
          </div>
          <div
            class="fscroll ${_?"more":""}"
            @scroll=${this._onFormScroll}
          >
            <svg
              class="chart"
              viewBox="0 0 ${h.toFixed(1)} ${z+14}"
              style=${`width:${(s.length/u*100).toFixed(2)}%`}
              role="img"
              aria-label=${`Point margin in ${s.length} games: ${s.filter(f=>f.margin>0).length} wins, ${s.filter(f=>f.margin<0).length} losses`}
            >
              <line class="zero" x1="0" y1=${A} x2=${h} y2=${A}></line>
              ${s.map((f,g)=>{let k=f.homeaway!=="home",S=Math.max(k?5:1.5,Math.abs(f.margin)*$),y=g*m+m*.15+(k?1:0),C=m*.7-(k?2:0),R=f.margin>0?A-S:A,P=y+C/2;return L`<rect class="${f.margin>0?"win":"loss"} ${k?"away":""}" x=${y.toFixed(1)} y=${R.toFixed(1)} width=${C.toFixed(1)} height=${S.toFixed(1)} rx="2"><title>${`R${f.round} ${f.homeaway==="home"?"vs":"@"} ${T(f.opponent_abbr)} ${f.team_score}-${f.opponent_score}`}</title></rect>
              <text class="val" x=${P.toFixed(1)} y=${(f.margin>0?R-4:R+S+11).toFixed(1)} text-anchor="middle">${D(f.margin)}</text>
              <text class="axis" x=${P.toFixed(1)} y=${z+12} text-anchor="middle">${T(f.opponent_abbr)}</text>`})}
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
            ${_?p`<span class="earlier">‹ ${_} earlier · swipe</span>`:v}
          </div>
        </div>`)}let d=this._positionChart(e.position_history??[],t,e.team_abbr);return d&&a.push(d),a}_positionChart(e,t,s){let a=e.filter(y=>typeof y.position=="number");if(a.length<2)return null;let r=t.find(y=>y.code===s)?.group,i=r?t.filter(y=>y.group===r):t,o=Math.max(i.length,...a.map(y=>y.position),2),l=i.filter(y=>y.zone==="playoffs").length,d=l+i.filter(y=>y.zone==="play_in").length,u=a[0].round,m=a.at(-1).round,h=400,_=150,x=26,w=34,$=10,A=22,z=y=>x+(m===u?0:(y-u)/(m-u)*(h-x-w)),b=y=>$+(y-1)/(o-1)*(_-$-A),f=y=>y>0&&y<o?L`<line class="grid" x1=${x} x2=${h-w} y1=${b(y+.5).toFixed(1)} y2=${b(y+.5).toFixed(1)}></line>
          <text class="axis" x=${x-8} y=${(b(y)+4).toFixed(1)} text-anchor="end">${y}</text>`:v,g=a.at(-1),k=Math.min(...a.map(y=>y.position)),S=a.map((y,C)=>`${C?"L":"M"}${z(y.round).toFixed(1)} ${b(y.position).toFixed(1)}`).join(" ");return p`<div class="sbox" role="group" aria-label="Position by round">
      <div class="sbox-h row">
        <span class="t">Position by round</span>
        <span class="r"
          ><b>${g.position}${E(g.position)}</b> after round
          ${g.round}</span
        >
      </div>
      <svg
        class="chart pos"
        viewBox="0 0 ${h} ${_}"
        role="img"
        aria-label=${`Position by round: ${a.map(y=>`round ${y.round} ${y.position}${E(y.position)}`).join(", ")}`}
      >
        ${f(l)} ${f(d)}
        <text class="axis" x=${x-8} y=${b(1)+4} text-anchor="end">1</text>
        <text class="axis" x=${x-8} y=${b(o)+4} text-anchor="end">
          ${o}
        </text>
        <path class="flow" d=${S}></path>
        ${a.map(y=>L`<circle class="dot" cx=${z(y.round).toFixed(1)} cy=${b(y.position).toFixed(1)} r="3"><title>${`Round ${y.round}: ${y.position}${E(y.position)}${y.wins!=null?` (${y.wins}-${y.losses})`:""}`}</title></circle>`)}
        <text class="label" x=${z(g.round)+8} y=${b(g.position)+4}>
          ${g.position}${E(g.position)}
        </text>
        <text class="axis" x=${z(u)} y=${_-4} text-anchor="middle">
          R${u}
        </text>
        <text class="axis" x=${z(m)} y=${_-4} text-anchor="middle">
          R${m}
        </text>
      </svg>
      <div class="foot" style="margin-top:4px">
        From EuroLeague's table after each round${l?"; dashed: the playoff and play-in lines":""}. Best: ${k}${E(k)}.
      </div>
    </div>`}_statsShots(e){let t=e.shot_zones??null;if(!t?.zones)return p`<div class="empty-state">
        Shot locations aren't available yet.
      </div>`;let s=d=>t.zones[d]?.points_per_shot??0,a=d=>(.15+.75*Math.max(0,Math.min(1,(s(d)-.8)/.85))).toFixed(2),r=d=>t.zones[d]?.pct==null?"\u2013":`${Math.round(t.zones[d].pct)}%`,i=(d,u,m,h)=>L`<g>
        <rect class="tag" x=${d-120} y=${u-58} width="240" height="96" rx="18"></rect>
        <text class="tag-v" x=${d} y=${u-12} text-anchor="middle">${r(m)}</text>
        <text class="tag-k" x=${d} y=${u+26} text-anchor="middle">${t.zones[m]?.made??0}/${t.zones[m]?.attempts??0} · ${h}</text>
      </g>`,o="M -660 -157 L -660 141.5 A 675 675 0 0 0 660 141.5 L 660 -157 Z",l=Fe.map(([d,u])=>`${u} ${r(d)}`).join(", ");return p`<div>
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
          aria-label=${`Season shooting by zone: ${l}`}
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
            <path class="bg" d=${o}></path>
            <path
              class="z"
              d=${o}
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
          ${i(0,60,"rim","rim")} ${i(0,330,"paint","paint")}
          ${i(-450,330,"mid_range","mid")}
          ${i(0,820,"above_break_three","above break")}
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
        ${Fe.map(([d,u])=>p`<span class="sw" style=${`opacity:${a(d)}`}></span
              ><span>${u}</span
              ><span class="r dim"
                >${t.zones[d]?.made??0}/${t.zones[d]?.attempts??0}</span
              ><b class="r"
                >${t.zones[d]?.pct==null?"\u2013":`${t.zones[d].pct.toFixed(1)}%`}</b
              ><span class="r dim"
                >${t.zones[d]?.points_per_shot?.toFixed(2)??"\u2013"}</span
              >`)}
      </div>`}_renderRound(e){let t=this._state(this._standingsId())?.attributes??{},s=t.scoreboard??{},a=s.rounds??[];if(!a.length)return p`<div class="empty-state">
        The round's games aren't available yet.
      </div>`;let r=e.team_abbr??t.team_abbr,i=a.find(x=>x.round===e.round)??a.find(x=>x.round===s.current)??a[Math.floor(a.length/2)],o=a.find(x=>x.round===this._round)??i,l=a.indexOf(o),d=o.games.filter(x=>x.played).length,u=d===o.games.length?"results":d?"in progress":"fixtures",m=x=>{let w=s.crests?.[x];return N(w)&&!this._broken.has(w)?p`<img
            class="mini-crest"
            src=${w}
            alt=""
            loading="lazy"
            referrerpolicy="no-referrer"
            @error=${()=>this._broken=new Set([...this._broken,w])}
          />`:p`<span class="mini-crest fallback" aria-hidden="true"></span>`},h=(x,w,$,A)=>p`<div
        class="side ${A.played&&!$?"dim":""} ${A.played&&$?"w":""}"
      >
        ${m(x)}<span class="c">${T(x)}</span
        ><span class="s">${A.played?w:""}</span>
      </div>`,_=x=>{let w=a[l+x];return p`<button
        class="nav"
        aria-label=${x<0?"Previous round":"Next round"}
        ?disabled=${!w}
        @click=${()=>w&&(this._round=w.round)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d=${x<0?"M10 3 L5 8 L10 13":"M6 3 L11 8 L6 13"}></path>
        </svg>
      </button>`};return p`
      <div class="head">
        <div class="round-nav">
          ${_(-1)}<span class="round-title">Round ${o.round} · ${u}</span>${_(1)}
        </div>
        <span class="pill"
          >${this._fmtRange(o.games.map(x=>x.date).filter(Boolean))}</span
        >
      </div>
      ${o===i?v:p`<button class="round-back" @click=${()=>this._round=null}>
            <svg viewBox="0 0 16 16" aria-hidden="true">
              <path d="M6 4 L2 8 L6 12 M2 8 H11 A3 3 0 0 1 14 11 V13"></path></svg
            >Back to round ${i.round}
          </button>`}
      ${this._roundDays(o.games).map(([x,w])=>p`${x?p`<div class="round-day">${x}</div>`:v}
            <div class="board">
              ${w.map($=>{let A=$.home===r||$.away===r,z=A&&$.game_code===e.game_code&&this._state(this._entity)?.state==="IN",b=!z&&!$.played?$.live:void 0,f=b?{...$,played:!0,home_score:b.home_score,away_score:b.away_score}:z?{...$,played:!0,home_score:$.home===r?e.team_score:e.opponent_score,away_score:$.home===r?e.opponent_score:e.team_score}:$,g=(f.home_score??0)>(f.away_score??0),k=$.date&&Date.parse($.date)<=Date.now(),S=$.played?v:z?p`<span class="t live">${this._clockEl(e,"","Live")}</span>`:b?b.final?p`<span class="t">${b.clock??"Final"}</span>`:p`<span class="t live">${b.clock??"Live"}</span>`:k?p`<span class="t live">Live</span>`:$.date?p`<span class="t">${this._fmtTime($.date)}</span>`:v;return p`<div class="bgame timed ${A?"me":""}">
                  ${h($.home,f.home_score,g,f)}
                  ${h($.away,f.away_score,!g,f)} ${S}
                </div>`})}
            </div>`)}
      ${o.top_pir?p`<div class="officials round-top">
              <span class="k">Top PIR</span
              ><span
                >${es(o.top_pir,!0)}${o.top_pir.complete?v:p`<span class="so-far">
                        · so far, ${o.top_pir.games} of
                        ${o.games.length} games</span
                      >`}</span
              >
            </div>`:v}
    `}_renderShots(e){let t=e.shots?.team??[];if(!t.length)return v;let s=t.filter(l=>l[2]).length,a=t.filter(l=>l[3]===2),r=t.filter(l=>l[3]===3),i=l=>`${l.filter(d=>d[2]).length}/${l.length}`,o=`${e.team_name} shot chart vs ${e.opponent_name}: ${s} of ${t.length} field goals, ${i(a)} twos, ${i(r)} threes`;return p`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0"
          >Shot chart · ${e.team_homeaway==="away"?"@":"vs"}
          ${T(e.opponent_abbr)}</span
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
        ${t.map(([l,d,u])=>u?L`<circle class="made" cx=${l} cy=${d} r="26"></circle>`:L`<circle class="miss" cx=${l} cy=${d} r="22"></circle>`)}
      </svg>
      <div class="shot-legend">
        <span><span class="m"></span>Made</span
        ><span><span class="x"></span>Missed</span>
        <span class="sum">2P ${i(a)} · 3P ${i(r)}</span>
      </div>
    </div>`}};I.styles=fe,I.properties={hass:{attribute:!1},_config:{state:!0},_tab:{state:!0},_statsTab:{state:!0},_standingsTab:{state:!0},_round:{state:!0},_broken:{state:!0},_pulse:{state:!0},_confetti:{state:!0},_vsCode:{state:!0},_vsOpen:{state:!0},_rosterSort:{state:!0},_rosterAll:{state:!0},_team:{state:!0},_boxSide:{state:!0},_gameView:{state:!0},_playsQuarter:{state:!0},_playsAll:{state:!0},_playsBaskets:{state:!0},_playsFull:{state:!0},_player:{state:!0},_playersView:{state:!0}};customElements.get("euroleague-tracker-card")||customElements.define("euroleague-tracker-card",I);var At=class extends I{setConfig(n){super.setConfig({...n,view:"compact"})}getCardSize(){return this._config?Math.max(1,this._teams().length):1}getGridOptions(){let n=this._config?Math.max(1,this._teams().length):1;return{columns:12,min_columns:6,rows:n,min_rows:n}}static getConfigElement(){let n=document.createElement("euroleague-tracker-card-editor");return n.compact=!0,n}static formSchema(n,e={}){let t=I.formSchema(n,e),s=new Set(["entity","second_entity","third_entity","theme","team_color"]),a=[],r=i=>i.forEach(o=>o.schema?r(o.schema):s.has(o.name)&&a.push(o));return r(t.schema),{schema:a,computeLabel:t.computeLabel}}static getStubConfig(n){let{entity:e,theme:t}=I.getStubConfig(n);return{entity:e,theme:t}}},kt=class extends F{constructor(){super(...arguments);this.compact=!1}setConfig(e){this._config=e}connectedCallback(){super.connectedCallback(),customElements.get("ha-form")||window.loadCardHelpers?.().then(e=>e.createCardElement({type:"entities",entities:[]})).then(e=>e?.constructor?.getConfigElement?.()).then(()=>this.requestUpdate()).catch(()=>{})}render(){if(!this.hass||!this._config)return v;let t=(this.compact?At:I).formSchema(this.hass,this._config);return p`<ha-form
      .hass=${this.hass}
      .data=${{...this.compact?{theme:Zt.theme}:Zt,...this._config}}
      .schema=${t.schema}
      .computeLabel=${t.computeLabel}
      @value-changed=${this._changed}
    ></ha-form>`}_changed(e){e.stopPropagation();let t={...e.detail.value},s=this.hass?.states??{},a=s[t.entity];for(let r of["second_entity","third_entity"]){let i=s[t[r]];(!t[r]||t[r]===t.entity||a&&i&&ut(i)!==ut(a))&&delete t[r]}t.third_entity&&t.third_entity===t.second_entity&&delete t.third_entity;for(let r of["standings_entity","stats_entity","team_color"])t[r]||delete t[r];this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}};kt.properties={hass:{attribute:!1},_config:{state:!0}};customElements.get("euroleague-tracker-card-editor")||customElements.define("euroleague-tracker-card-editor",kt);customElements.get("euroleague-tracker-compact-card")||customElements.define("euroleague-tracker-compact-card",At);window.customCards=window.customCards||[];window.customCards.some(c=>c.type==="euroleague-tracker-card")||window.customCards.push({type:"euroleague-tracker-card",name:"EuroLeague Tracker",description:"Live score, next game, standings and stats for your EuroLeague or EuroCup team.",preview:!0,documentationURL:"https://github.com/Big-Edge2297/ha-euroleague-tracker"});window.customCards.some(c=>c.type==="euroleague-tracker-compact-card")||window.customCards.push({type:"euroleague-tracker-compact-card",name:"EuroLeague Tracker (compact)",description:"Next game, live score or result on one line. Tap for the details.",preview:!0,documentationURL:"https://github.com/Big-Edge2297/ha-euroleague-tracker"});console.info(`%c EUROLEAGUE-TRACKER-CARD %c ${Je} `,"background:#C62828;color:#fff","");export{I as EuroLeagueTrackerCard,kt as EuroLeagueTrackerCardEditor,At as EuroLeagueTrackerCompactCard,Wt as boxRank,B as boxValue,G as dateFormat,ke as gameSensors,es as playerLine};

var lt=globalThis,ct=lt.ShadowRoot&&(lt.ShadyCSS===void 0||lt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,_t=Symbol(),Ht=new WeakMap,Q=class{constructor(n,e,t){if(this._$cssResult$=!0,t!==_t)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=n,this.t=e}get styleSheet(){let n=this.o,e=this.t;if(ct&&n===void 0){let t=e!==void 0&&e.length===1;t&&(n=Ht.get(e)),n===void 0&&((this.o=n=new CSSStyleSheet).replaceSync(this.cssText),t&&Ht.set(e,n))}return n}toString(){return this.cssText}},Vt=p=>new Q(typeof p=="string"?p:p+"",void 0,_t),X=(p,...n)=>{let e=p.length===1?p[0]:n.reduce((t,s,r)=>t+(a=>{if(a._$cssResult$===!0)return a.cssText;if(typeof a=="number")return a;throw Error("Value passed to 'css' function must be a 'css' function result: "+a+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(s)+p[r+1],p[0]);return new Q(e,p,_t)},Wt=(p,n)=>{if(ct)p.adoptedStyleSheets=n.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(let e of n){let t=document.createElement("style"),s=lt.litNonce;s!==void 0&&t.setAttribute("nonce",s),t.textContent=e.cssText,p.appendChild(t)}},yt=ct?p=>p:p=>p instanceof CSSStyleSheet?(n=>{let e="";for(let t of n.cssRules)e+=t.cssText;return Vt(e)})(p):p;var{is:we,defineProperty:ke,getOwnPropertyDescriptor:Ae,getOwnPropertyNames:Se,getOwnPropertySymbols:Te,getPrototypeOf:ze}=Object,pt=globalThis,qt=pt.trustedTypes,Ee=qt?qt.emptyScript:"",Ce=pt.reactiveElementPolyfillSupport,Y=(p,n)=>p,wt={toAttribute(p,n){switch(n){case Boolean:p=p?Ee:null;break;case Object:case Array:p=p==null?p:JSON.stringify(p)}return p},fromAttribute(p,n){let e=p;switch(n){case Boolean:e=p!==null;break;case Number:e=p===null?null:Number(p);break;case Object:case Array:try{e=JSON.parse(p)}catch{e=null}}return e}},Zt=(p,n)=>!we(p,n),Gt={attribute:!0,type:String,converter:wt,reflect:!1,useDefault:!1,hasChanged:Zt};Symbol.metadata??=Symbol("metadata"),pt.litPropertyMetadata??=new WeakMap;var M=class extends HTMLElement{static addInitializer(n){this._$Ei(),(this.l??=[]).push(n)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(n,e=Gt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(n)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(n,e),!e.noAccessor){let t=Symbol(),s=this.getPropertyDescriptor(n,t,e);s!==void 0&&ke(this.prototype,n,s)}}static getPropertyDescriptor(n,e,t){let{get:s,set:r}=Ae(this.prototype,n)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){let i=s?.call(this);r?.call(this,a),this.requestUpdate(n,i,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(n){return this.elementProperties.get(n)??Gt}static _$Ei(){if(this.hasOwnProperty(Y("elementProperties")))return;let n=ze(this);n.finalize(),n.l!==void 0&&(this.l=[...n.l]),this.elementProperties=new Map(n.elementProperties)}static finalize(){if(this.hasOwnProperty(Y("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Y("properties"))){let e=this.properties,t=[...Se(e),...Te(e)];for(let s of t)this.createProperty(s,e[s])}let n=this[Symbol.metadata];if(n!==null){let e=litPropertyMetadata.get(n);if(e!==void 0)for(let[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(let[e,t]of this.elementProperties){let s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(n){let e=[];if(Array.isArray(n)){let t=new Set(n.flat(1/0).reverse());for(let s of t)e.unshift(yt(s))}else n!==void 0&&e.push(yt(n));return e}static _$Eu(n,e){let t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof n=="string"?n.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(n=>this.enableUpdating=n),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(n=>n(this))}addController(n){(this._$EO??=new Set).add(n),this.renderRoot!==void 0&&this.isConnected&&n.hostConnected?.()}removeController(n){this._$EO?.delete(n)}_$E_(){let n=new Map,e=this.constructor.elementProperties;for(let t of e.keys())this.hasOwnProperty(t)&&(n.set(t,this[t]),delete this[t]);n.size>0&&(this._$Ep=n)}createRenderRoot(){let n=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Wt(n,this.constructor.elementStyles),n}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(n=>n.hostConnected?.())}enableUpdating(n){}disconnectedCallback(){this._$EO?.forEach(n=>n.hostDisconnected?.())}attributeChangedCallback(n,e,t){this._$AK(n,t)}_$ET(n,e){let t=this.constructor.elementProperties.get(n),s=this.constructor._$Eu(n,t);if(s!==void 0&&t.reflect===!0){let r=(t.converter?.toAttribute!==void 0?t.converter:wt).toAttribute(e,t.type);this._$Em=n,r==null?this.removeAttribute(s):this.setAttribute(s,r),this._$Em=null}}_$AK(n,e){let t=this.constructor,s=t._$Eh.get(n);if(s!==void 0&&this._$Em!==s){let r=t.getPropertyOptions(s),a=typeof r.converter=="function"?{fromAttribute:r.converter}:r.converter?.fromAttribute!==void 0?r.converter:wt;this._$Em=s;let i=a.fromAttribute(e,r.type);this[s]=i??this._$Ej?.get(s)??i,this._$Em=null}}requestUpdate(n,e,t,s=!1,r){if(n!==void 0){let a=this.constructor;if(s===!1&&(r=this[n]),t??=a.getPropertyOptions(n),!((t.hasChanged??Zt)(r,e)||t.useDefault&&t.reflect&&r===this._$Ej?.get(n)&&!this.hasAttribute(a._$Eu(n,t))))return;this.C(n,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(n,e,{useDefault:t,reflect:s,wrapped:r},a){t&&!(this._$Ej??=new Map).has(n)&&(this._$Ej.set(n,a??e??this[n]),r!==!0||a!==void 0)||(this._$AL.has(n)||(this.hasUpdated||t||(e=void 0),this._$AL.set(n,e)),s===!0&&this._$Em!==n&&(this._$Eq??=new Set).add(n))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}let n=this.scheduleUpdate();return n!=null&&await n,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(let[s,r]of this._$Ep)this[s]=r;this._$Ep=void 0}let t=this.constructor.elementProperties;if(t.size>0)for(let[s,r]of t){let{wrapped:a}=r,i=this[s];a!==!0||this._$AL.has(s)||i===void 0||this.C(s,void 0,r,i)}}let n=!1,e=this._$AL;try{n=this.shouldUpdate(e),n?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw n=!1,this._$EM(),t}n&&this._$AE(e)}willUpdate(n){}_$AE(n){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(n)),this.updated(n)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(n){return!0}update(n){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(n){}firstUpdated(n){}};M.elementStyles=[],M.shadowRootOptions={mode:"open"},M[Y("elementProperties")]=new Map,M[Y("finalized")]=new Map,Ce?.({ReactiveElement:M}),(pt.reactiveElementVersions??=[]).push("2.1.2");var Ct=globalThis,Kt=p=>p,dt=Ct.trustedTypes,Qt=dt?dt.createPolicy("lit-html",{createHTML:p=>p}):void 0,se="$lit$",D=`lit$${Math.random().toFixed(9).slice(2)}$`,ne="?"+D,Pe=`<${ne}>`,V=document,tt=()=>V.createComment(""),et=p=>p===null||typeof p!="object"&&typeof p!="function",Pt=Array.isArray,Fe=p=>Pt(p)||typeof p?.[Symbol.iterator]=="function",kt=`[ 	
\f\r]`,J=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,Xt=/-->/g,Yt=/>/g,U=RegExp(`>|${kt}(?:([^\\s"'>=/]+)(${kt}*=${kt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Jt=/'/g,te=/"/g,ae=/^(?:script|style|textarea|title)$/i,Ft=p=>(n,...e)=>({_$litType$:p,strings:n,values:e}),c=Ft(1),R=Ft(2),ts=Ft(3),W=Symbol.for("lit-noChange"),f=Symbol.for("lit-nothing"),ee=new WeakMap,H=V.createTreeWalker(V,129);function re(p,n){if(!Pt(p)||!p.hasOwnProperty("raw"))throw Error("invalid template strings array");return Qt!==void 0?Qt.createHTML(n):n}var Re=(p,n)=>{let e=p.length-1,t=[],s,r=n===2?"<svg>":n===3?"<math>":"",a=J;for(let i=0;i<e;i++){let o=p[i],l,d,h=-1,u=0;for(;u<o.length&&(a.lastIndex=u,d=a.exec(o),d!==null);)u=a.lastIndex,a===J?d[1]==="!--"?a=Xt:d[1]!==void 0?a=Yt:d[2]!==void 0?(ae.test(d[2])&&(s=RegExp("</"+d[2],"g")),a=U):d[3]!==void 0&&(a=U):a===U?d[0]===">"?(a=s??J,h=-1):d[1]===void 0?h=-2:(h=a.lastIndex-d[2].length,l=d[1],a=d[3]===void 0?U:d[3]==='"'?te:Jt):a===te||a===Jt?a=U:a===Xt||a===Yt?a=J:(a=U,s=void 0);let m=a===U&&p[i+1].startsWith("/>")?" ":"";r+=a===J?o+Pe:h>=0?(t.push(l),o.slice(0,h)+se+o.slice(h)+D+m):o+D+(h===-2?i:m)}return[re(p,r+(p[e]||"<?>")+(n===2?"</svg>":n===3?"</math>":"")),t]},st=class p{constructor({strings:n,_$litType$:e},t){let s;this.parts=[];let r=0,a=0,i=n.length-1,o=this.parts,[l,d]=Re(n,e);if(this.el=p.createElement(l,t),H.currentNode=this.el.content,e===2||e===3){let h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(s=H.nextNode())!==null&&o.length<i;){if(s.nodeType===1){if(s.hasAttributes())for(let h of s.getAttributeNames())if(h.endsWith(se)){let u=d[a++],m=s.getAttribute(h).split(D),$=/([.?@])?(.*)/.exec(u);o.push({type:1,index:r,name:$[2],strings:m,ctor:$[1]==="."?St:$[1]==="?"?Tt:$[1]==="@"?zt:G}),s.removeAttribute(h)}else h.startsWith(D)&&(o.push({type:6,index:r}),s.removeAttribute(h));if(ae.test(s.tagName)){let h=s.textContent.split(D),u=h.length-1;if(u>0){s.textContent=dt?dt.emptyScript:"";for(let m=0;m<u;m++)s.append(h[m],tt()),H.nextNode(),o.push({type:2,index:++r});s.append(h[u],tt())}}}else if(s.nodeType===8)if(s.data===ne)o.push({type:2,index:r});else{let h=-1;for(;(h=s.data.indexOf(D,h+1))!==-1;)o.push({type:7,index:r}),h+=D.length-1}r++}}static createElement(n,e){let t=V.createElement("template");return t.innerHTML=n,t}};function q(p,n,e=p,t){if(n===W)return n;let s=t!==void 0?e._$Co?.[t]:e._$Cl,r=et(n)?void 0:n._$litDirective$;return s?.constructor!==r&&(s?._$AO?.(!1),r===void 0?s=void 0:(s=new r(p),s._$AT(p,e,t)),t!==void 0?(e._$Co??=[])[t]=s:e._$Cl=s),s!==void 0&&(n=q(p,s._$AS(p,n.values),s,t)),n}var At=class{constructor(n,e){this._$AV=[],this._$AN=void 0,this._$AD=n,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(n){let{el:{content:e},parts:t}=this._$AD,s=(n?.creationScope??V).importNode(e,!0);H.currentNode=s;let r=H.nextNode(),a=0,i=0,o=t[0];for(;o!==void 0;){if(a===o.index){let l;o.type===2?l=new nt(r,r.nextSibling,this,n):o.type===1?l=new o.ctor(r,o.name,o.strings,this,n):o.type===6&&(l=new Et(r,this,n)),this._$AV.push(l),o=t[++i]}a!==o?.index&&(r=H.nextNode(),a++)}return H.currentNode=V,s}p(n){let e=0;for(let t of this._$AV)t!==void 0&&(t.strings!==void 0?(t._$AI(n,t,e),e+=t.strings.length-2):t._$AI(n[e])),e++}},nt=class p{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(n,e,t,s){this.type=2,this._$AH=f,this._$AN=void 0,this._$AA=n,this._$AB=e,this._$AM=t,this.options=s,this._$Cv=s?.isConnected??!0}get parentNode(){let n=this._$AA.parentNode,e=this._$AM;return e!==void 0&&n?.nodeType===11&&(n=e.parentNode),n}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(n,e=this){n=q(this,n,e),et(n)?n===f||n==null||n===""?(this._$AH!==f&&this._$AR(),this._$AH=f):n!==this._$AH&&n!==W&&this._(n):n._$litType$!==void 0?this.$(n):n.nodeType!==void 0?this.T(n):Fe(n)?this.k(n):this._(n)}O(n){return this._$AA.parentNode.insertBefore(n,this._$AB)}T(n){this._$AH!==n&&(this._$AR(),this._$AH=this.O(n))}_(n){this._$AH!==f&&et(this._$AH)?this._$AA.nextSibling.data=n:this.T(V.createTextNode(n)),this._$AH=n}$(n){let{values:e,_$litType$:t}=n,s=typeof t=="number"?this._$AC(n):(t.el===void 0&&(t.el=st.createElement(re(t.h,t.h[0]),this.options)),t);if(this._$AH?._$AD===s)this._$AH.p(e);else{let r=new At(s,this),a=r.u(this.options);r.p(e),this.T(a),this._$AH=r}}_$AC(n){let e=ee.get(n.strings);return e===void 0&&ee.set(n.strings,e=new st(n)),e}k(n){Pt(this._$AH)||(this._$AH=[],this._$AR());let e=this._$AH,t,s=0;for(let r of n)s===e.length?e.push(t=new p(this.O(tt()),this.O(tt()),this,this.options)):t=e[s],t._$AI(r),s++;s<e.length&&(this._$AR(t&&t._$AB.nextSibling,s),e.length=s)}_$AR(n=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);n!==this._$AB;){let t=Kt(n).nextSibling;Kt(n).remove(),n=t}}setConnected(n){this._$AM===void 0&&(this._$Cv=n,this._$AP?.(n))}},G=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(n,e,t,s,r){this.type=1,this._$AH=f,this._$AN=void 0,this.element=n,this.name=e,this._$AM=s,this.options=r,t.length>2||t[0]!==""||t[1]!==""?(this._$AH=Array(t.length-1).fill(new String),this.strings=t):this._$AH=f}_$AI(n,e=this,t,s){let r=this.strings,a=!1;if(r===void 0)n=q(this,n,e,0),a=!et(n)||n!==this._$AH&&n!==W,a&&(this._$AH=n);else{let i=n,o,l;for(n=r[0],o=0;o<r.length-1;o++)l=q(this,i[t+o],e,o),l===W&&(l=this._$AH[o]),a||=!et(l)||l!==this._$AH[o],l===f?n=f:n!==f&&(n+=(l??"")+r[o+1]),this._$AH[o]=l}a&&!s&&this.j(n)}j(n){n===f?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,n??"")}},St=class extends G{constructor(){super(...arguments),this.type=3}j(n){this.element[this.name]=n===f?void 0:n}},Tt=class extends G{constructor(){super(...arguments),this.type=4}j(n){this.element.toggleAttribute(this.name,!!n&&n!==f)}},zt=class extends G{constructor(n,e,t,s,r){super(n,e,t,s,r),this.type=5}_$AI(n,e=this){if((n=q(this,n,e,0)??f)===W)return;let t=this._$AH,s=n===f&&t!==f||n.capture!==t.capture||n.once!==t.once||n.passive!==t.passive,r=n!==f&&(t===f||s);s&&this.element.removeEventListener(this.name,this,t),r&&this.element.addEventListener(this.name,this,n),this._$AH=n}handleEvent(n){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,n):this._$AH.handleEvent(n)}},Et=class{constructor(n,e,t){this.element=n,this.type=6,this._$AN=void 0,this._$AM=e,this.options=t}get _$AU(){return this._$AM._$AU}_$AI(n){q(this,n)}};var Le=Ct.litHtmlPolyfillSupport;Le?.(st,nt),(Ct.litHtmlVersions??=[]).push("3.3.3");var ie=(p,n,e)=>{let t=e?.renderBefore??n,s=t._$litPart$;if(s===void 0){let r=e?.renderBefore??null;t._$litPart$=s=new nt(n.insertBefore(tt(),r),r,void 0,e??{})}return s._$AI(p),s};var Rt=globalThis,L=class extends M{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){let n=super.createRenderRoot();return this.renderOptions.renderBefore??=n.firstChild,n}update(n){let e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(n),this._$Do=ie(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return W}};L._$litElement$=!0,L.finalized=!0,Rt.litElementHydrateSupport?.({LitElement:L});var Oe=Rt.litElementPolyfillSupport;Oe?.({LitElement:L});(Rt.litElementVersions??=[]).push("4.2.2");function E(p){return p%100>=11&&p%100<=13?"th":{1:"st",2:"nd",3:"rd"}[p%10]??"th"}function Lt(p){let n=/^[A-Z](\d{4})$/.exec(p??"");if(!n)return p??"";let e=Number(n[1]);return`${e}-${String((e+1)%100).padStart(2,"0")}`}function at(p){return p!==p.toUpperCase()?p:p.toLowerCase().replace(/(^|[\s\-/(])(\p{L})/gu,(n,e,t)=>e+t.toUpperCase())}function j(p){return typeof p!="number"?"\u2013":p>0?`+${p}`:`${p}`.replace("-","\u2212")}function oe(p,n){let[e,t,s]=new Intl.DateTimeFormat("en-CA",{year:"numeric",month:"2-digit",day:"2-digit",timeZone:n}).format(p).split("-").map(Number);return Date.UTC(e,t-1,s)/864e5}function ht(p,n,e){let t=new Date(p),s=(t.getTime()-n.getTime())/1e3;if(Number.isNaN(s)||s<0)return"";if(s<90)return"in a minute";if(s<3600)return`in ${Math.round(s/60)} minutes`;if(s<12*3600){let a=Math.round(s/3600);return a===1?"in an hour":`in ${a} hours`}let r=oe(t,e)-oe(n,e);return r<=0?"today":r===1?"tomorrow":`in ${r} days`}var le=X`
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
  /* Away from the team's round, the title takes you back to it (it looks the same). */
  button.round-title.back {
    font: inherit;
    color: inherit;
    background: none;
    border: 0;
    padding: 0;
    cursor: pointer;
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
`;var Me={PAM:"VBC",ULK:"FBT",IST:"EFS",TEL:"MTA",MAD:"RMB"};function w(p){let n=typeof p=="string"?p:p==null?"":String(p);return Me[n]??n}var Ne="euroleague_tracker",ce="Data provided by the EuroLeague API";function Ie(p,n){if(!n?.startsWith("sensor."))return!1;let e=p?.entities?.[n];if(e?.platform)return e.platform===Ne&&e.translation_key==="game";let t=p?.states?.[n]?.attributes??{};return String(t.attribution??"").startsWith(ce)&&"game_code"in t}function De(p){return p.context?.entity_id??p.stateObj?.entity_id}function je(p,n){if(p==="IN"||p==="POST"){if(n.team_score==null||n.opponent_score==null)return null;let e=n.team_homeaway!=="away",[t,s,r,a]=e?[w(n.team_abbr),n.team_score,w(n.opponent_abbr),n.opponent_score]:[w(n.opponent_abbr),n.opponent_score,w(n.team_abbr),n.team_score],i=p==="IN"?n.clock??"Live":`${n.team_winner?"Won":"Lost"} \xB7 ${n.clock??"Final"}`;return{main:`${t} ${s} \u2013 ${a} ${r}`,sub:i}}return null}function Be(p,n,e,t,s,r){let a=p==="PRE"?{opponent_abbr:n.opponent_abbr,homeaway:n.team_homeaway,date:n.date}:n.next_game??{};if(!a.opponent_abbr||!a.date)return null;let i=new Intl.DateTimeFormat(t,{weekday:"short",hour:"numeric",minute:"2-digit",timeZone:s,hour12:r==="12"?!0:r==="24"?!1:void 0}).format(new Date(a.date));return{main:`${a.homeaway==="away"?"@":"vs"} ${w(a.opponent_abbr)} \xB7 ${i}`,sub:ht(a.date,e,s)}}var Z=class extends L{setConfig(n){if(!n)throw new Error("Invalid configuration")}static getStubConfig(){return{}}render(){let n=De(this),e=n?this.hass?.states?.[n]:void 0;if(!e)return f;let t=this.line(e.state,e.attributes??{});if(!t)return f;let s=e.state==="IN"&&this.localName==="euroleague-tracker-score-feature";return c`<div class="row" role="status">
      ${s?c`<span class="dot" aria-hidden="true"></span>`:f}
      <span class="main">${t.main}</span>
      ${t.sub?c`<span class="sub">${t.sub}</span>`:f}
    </div>`}};Z.properties={hass:{attribute:!1},context:{attribute:!1},stateObj:{attribute:!1}},Z.styles=X`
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
  `;var Ot=class extends Z{line(n,e){return je(n,e)}},Mt=class extends Z{line(n,e){let t=this.hass?.locale??{},s=t.time_zone==="local"?void 0:this.hass?.config?.time_zone;return Be(n,e,new Date,t.language||this.hass?.language||"en",s,t.time_format)}},pe=[["euroleague-tracker-score-feature","EuroLeague score",Ot],["euroleague-tracker-next-feature","EuroLeague next game",Mt]];for(let[p,,n]of pe)customElements.get(p)||customElements.define(p,n);var mt=window;mt.customCardFeatures=mt.customCardFeatures||[];for(let[p,n]of pe)mt.customCardFeatures.some(e=>e.type===p)||mt.customCardFeatures.push({type:p,name:n,configurable:!1,supported:(e,t)=>t?Ie(e,t.entity_id):String(e?.attributes?.attribution??"").startsWith(ce)&&"game_code"in(e?.attributes??{})});function rt(p){let n=/^#?([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(p.trim());if(!n)return null;let e=n[1];e.length===3&&(e=e.split("").map(s=>s+s).join(""));let t=parseInt(e,16);return[t>>16&255,t>>8&255,t&255]}function Nt(p){let n=rt(p);if(!n)return .2;let[e,t,s]=n.map(r=>{let a=r/255;return a<=.03928?a/12.92:((a+.055)/1.055)**2.4});return .2126*e+.7152*t+.0722*s}function ut(p){let n=Nt(p),e=1.05/(n+.05),t=(n+.05)/.0625;return e>=t?"#FFFFFF":"#111111"}function K(p,n){let e=rt(p)??[128,128,128];return`rgba(${e[0]}, ${e[1]}, ${e[2]}, ${n})`}function de(p,n,e){let t=rt(p)??[128,128,128],s=rt(n)??[128,128,128];return`#${t.map((a,i)=>Math.round(a+(s[i]-a)*e)).map(a=>a.toString(16).padStart(2,"0")).join("")}`}function Ue(p,n){return(Math.max(p,n)+.05)/(Math.min(p,n)+.05)}function gt(p,n,e=3){if(!rt(p))return p;let t=n<.5,s=t?"#FFFFFF":"#000000",r=Nt(p),a=Math.max(e,(t?r<.05:r>.7)?4.5:3);for(let i=0;i<=20;i++){let o=i?de(p,s,i*.05):p;if(Ue(Nt(o),n)>=a)return o.toUpperCase()}return s}var ft=.012,bt=1;function he(p,n,e){let t={"--elt-crest-plate":"rgba(255, 255, 255, 0.92)","--elt-win-bg":"#2E7D32","--elt-win-fg":"#FFFFFF","--elt-zone-playoffs":"#3F63A8","--elt-zone-playin":"#93681C","--elt-zone-fg":"#FFFFFF"};switch(p){case"dark":{let s=gt(n,ft);return{...t,"--elt-bg":"#1C1C1C","--elt-fg":"#E8E8E8","--elt-fg2":"#A8A8A8","--elt-muted":"#6E6E6E","--elt-surface":"#262626","--elt-divider":"#333333","--elt-loss-bg":"#424242","--elt-loss-fg":"#E0E0E0","--elt-bar-other":"#5A5A5A","--elt-other":"#5B8DEF","--elt-surface-solid":"#262626","--elt-accent":s,"--elt-accent-fg":ut(s)}}case"light":{let s=gt(n,bt);return{...t,"--elt-crest-plate":"transparent","--elt-bg":"#FFFFFF","--elt-fg":"#1F1F1F","--elt-fg2":"#5C5C5C","--elt-muted":"#8A8A8A","--elt-surface":"#F2F2F2","--elt-divider":"#E3E3E3","--elt-loss-bg":"#DDDDDD","--elt-loss-fg":"#333333","--elt-bar-other":"#C7C7C7","--elt-other":"#2F6BD9","--elt-surface-solid":"#F2F2F2","--elt-accent":s,"--elt-accent-fg":ut(s)}}case"team":{let s=ut(n);return{...t,"--elt-bg":n,"--elt-fg":s,"--elt-fg2":K(s,.8),"--elt-muted":K(s,.55),"--elt-surface":K(s,.12),"--elt-divider":K(s,.22),"--elt-loss-bg":K(s,.22),"--elt-loss-fg":s,"--elt-win-bg":s,"--elt-win-fg":n,"--elt-bar-other":K(s,.3),"--elt-other":s==="#FFFFFF"?"rgba(0, 0, 0, 0.38)":"rgba(255, 255, 255, 0.55)","--elt-surface-solid":de(n,s,.12),"--elt-accent":s,"--elt-accent-fg":n}}default:{let s=e===void 0?n:gt(n,e?ft:bt);return{...t,"--elt-bg":"var(--ha-card-background, var(--card-background-color, #fff))","--elt-fg":"var(--primary-text-color, #212121)","--elt-fg2":"var(--secondary-text-color, #727272)","--elt-muted":"var(--disabled-text-color, #9e9e9e)","--elt-surface":"color-mix(in srgb, var(--primary-text-color, #212121) 7%, transparent)","--elt-divider":"var(--divider-color, rgba(0,0,0,.12))","--elt-loss-bg":"color-mix(in srgb, var(--primary-text-color, #212121) 20%, transparent)","--elt-loss-fg":"var(--primary-text-color, #212121)","--elt-bar-other":"color-mix(in srgb, var(--primary-text-color, #212121) 30%, transparent)","--elt-other":"var(--info-color, #2F6BD9)","--elt-surface-solid":"color-mix(in srgb, var(--primary-text-color, #212121) 7%, var(--ha-card-background, var(--card-background-color, #fff)))","--elt-accent":s,"--elt-accent-fg":ut(s)}}}}var He=/^#[0-9a-f]{3,8}$/i;function vt(p){return typeof p=="string"&&He.test(p)?p:void 0}var Ve=["media-cdn.incrowdsports.com","media-cdn.cortextech.io"];function N(p){if(typeof p=="string"){if(/^\/api\/euroleague_tracker\/crest\/[A-Z0-9]{2,5}$/.test(p))return p;try{let n=new URL(p);return n.protocol==="https:"&&Ve.includes(n.hostname)?p:void 0}catch{return}}}function me(p,n,e){if(!n||!vt(n)||p==="team")return;let t=s=>gt(n,s,4.5);return p==="dark"?t(ft):p==="light"?t(bt):e===void 0?n:t(e?ft:bt)}var ue=30,We=(()=>{try{return new URL(import.meta.url).searchParams.get("v")??"dev"}catch{return"dev"}})(),qe="Data provided by the EuroLeague API",jt="euroleague_tracker",Bt={view:"tabs",theme:"auto",play_by_play_rows:4,show_shot_chart:!0,show_round_tab:!0,animations:!0};function ge(p){return Object.values(p?.states??{}).filter(n=>{let e=n?.entity_id??"";if(!e.startsWith("sensor."))return!1;let t=p.entities?.[e];if(t?.platform)return t.platform===jt&&t.translation_key==="game";let s=n.attributes??{};return String(s.attribution??"").startsWith(qe)&&"game_code"in s})}var it=p=>String(p?.attributes?.league??p?.attributes?.competition??"").toUpperCase(),fe=["PI","PO","FF"],Ge={entity:"Team",second_entity:"Second team (optional)",third_entity:"Third team (optional)",view:"What to show",theme:"Theme",team_color:"Team colour (hex, optional)",play_by_play_rows:"Play-by-play rows",standings_rows:"Standings rows",standings_entity:"Standings sensor (optional, found automatically)",stats_entity:"Stats sensor (optional, found automatically)",show_shot_chart:"Show the shot chart after a game",show_round_tab:"Show the Round tab",animations:"Animate baskets and wins"},be={points:"Points",rebounds:"Rebounds",assists:"Assists",steals:"Steals",turnovers:"Turnovers",blocks:"Blocks",pir:"PIR",fg2_pct:"2P%",fg3_pct:"3P%",ft_pct:"FT%",fta:"FT attempted",fouls:"Fouls committed",fouls_drawn:"Fouls drawn"},ot=[["Summary",[["points","Points"],["allowed","Points allowed"],["assists","Assists"],["ast_to","Assists per turnover"],["pir","PIR"]]],["Offence",[["fg2m","2-pointers made"],["fg2a","2-pointers attempted"],["fg2_pct","2-point %"],["fg3m","3-pointers made"],["fg3a","3-pointers attempted"],["fg3_pct","3-point %"],["ftm","Free throws made"],["fta","Free throws attempted"],["ft_pct","Free throw %"],["efg_pct","Effective field goal %"],["ts_pct","True shooting %"]]],["Rebounds",[["oreb","Offensive"],["dreb","Defensive"],["rebounds","Total"],["oreb_pct","Offensive rebound %"],["dreb_pct","Defensive rebound %"],["reb_pct","Rebound %"]]],["Defence",[["steals","Steals"],["blocks","Blocks"],["forced_turnovers","Turnovers forced"],["opp_fg2_pct","Opponents' 2-point %"],["opp_fg3_pct","Opponents' 3-point %"]]],["Other",[["turnovers","Turnovers"],["tov_ratio","Turnover ratio"],["ast_ratio","Assist ratio"],["fouls","Fouls committed"],["fouls_drawn","Fouls drawn"],["blocks_against","Blocks against"]]]],ve=[["Summary",[["points","Points"],["pir","PIR"],["minutes","Minutes"],["assists","Assists"],["ast_to","Assists per turnover"]]],ot[1],ot[2],["Defence",[["steals","Steals"],["blocks","Blocks"]]],ot[4]],$e=[["points","Points"],["rebounds","Rebounds"],["assists","Assists"],["pir","PIR"]];function Ze(p,n=!1){return`${p.name}${n&&p.team?` (${w(p.team)})`:""} \xB7 ${p.pir} PIR \xB7 ${p.points} pts, ${p.rebounds} reb, ${p.assists} ast`}function B(p,n){return p.endsWith("_pct")||p==="tov_ratio"||p==="ast_ratio"?`${Number.isInteger(n)?n:n.toFixed(1)}%`:p==="pir"&&Number.isInteger(n)?String(n):n.toFixed(1)}function It(p,n,e){let t=p?.clubs??{},s=t[n]?.[e];if(typeof s!="number")return null;let r=(p.lower_is_better??[]).includes(e);return 1+Object.values(t).filter(a=>typeof a[e]=="number"&&(r?a[e]<s:a[e]>s)).length}var xe=8,_e=[["points","PTS"],["rebounds","REB"],["assists","AST"],["pir","PIR"]],Ke=10,ye=[["rim","At the rim"],["paint","Paint"],["mid_range","Mid-range"],["corner_three","Corner three"],["above_break_three","Above-break three"]],Dt=p=>p.split(/\s+/).filter(Boolean).map(n=>n[0]).slice(0,2).join("").toUpperCase(),I=class extends L{constructor(){super(...arguments);this._tab="game";this._statsTab="team";this._standingsTab="bracket";this._pulse=null;this._confetti=!1;this._round=null;this._broken=new Set;this._vsCode=null;this._vsOpen=!1;this._rosterSort="pir";this._rosterAll=!1;this._team=null;this._boxSide="team";this._gameView="stats";this._player=null;this._playersView="roster";this._onFormScroll=e=>{let t=e.currentTarget;t.classList.toggle("more",t.scrollLeft>2)};this._moreInfo=()=>this._moreInfoFor(this._entity)}setConfig(e){if(!e||!e.entity)throw new Error("Choose the game sensor created by EuroLeague Tracker (entity).");this._config={...Bt,...e},this._config.view&&this._config.view!=="tabs"&&(this._tab=this._config.view)}getCardSize(){return this._tab==="standings"||this._tab==="stats"?12:this._tab==="round"?9:8}getGridOptions(){return{columns:12,min_columns:6,rows:"auto"}}static formSchema(e,t={}){let s=m=>({select:{mode:"dropdown",options:m.map(([$,g])=>({value:$,label:g}))}}),r={entity:{domain:"sensor",integration:jt}},a=e?ge(e):[],o=new Map(a.map(m=>[m.entity_id,m])).get(t.entity??""),l=new Set(a.map(it)),d=m=>{let $=m.attributes??{},g=$.team_name??$.friendly_name??m.entity_id;return l.size>1&&$.competition?`${g} \xB7 ${$.competition}`:g},h=m=>{if(!a.length)return r;let $=a;if(m!=="entity"){let v=m==="second_entity"?t.third_entity:t.second_entity;$=a.filter(A=>A.entity_id!==t.entity&&A.entity_id!==v&&(!o||it(A)===it(o)))}let g=$.map(v=>({value:v.entity_id,label:d(v)})).sort((v,A)=>v.label.localeCompare(A.label)),y=t[m];if(y&&!g.some(v=>v.value===y)){let v=e.states[y];g.push({value:y,label:v?`${d(v)} (another competition)`:y})}return{select:{mode:"dropdown",options:g}}},u=m=>{let $=e?.entities;if(!$)return r;let g=$[t.entity??""]?.device_id,y=Object.values($).filter(v=>v.platform===jt&&v.translation_key===m&&(!g||v.device_id===g)).map(v=>v.entity_id);return y.length?{entity:{domain:"sensor",include_entities:y}}:r};return{schema:[{name:"entity",required:!0,selector:h("entity")},{type:"grid",name:"",schema:[{name:"second_entity",selector:h("second_entity")},{name:"third_entity",selector:h("third_entity")}]},{type:"grid",name:"",schema:[{name:"view",selector:s([["tabs","Tabs: game, standings, stats, round"],["game","Game only"],["standings","Standings only"],["stats","Stats only"],["round","Round scoreboard only"]])},{name:"theme",selector:s([["auto","Follow Home Assistant theme"],["dark","Dark"],["light","Light"],["team","Team colours"]])}]},{name:"team_color",selector:{text:{}}},{type:"grid",name:"",schema:[{name:"play_by_play_rows",selector:{number:{min:0,max:10,mode:"box"}}},{name:"standings_rows",selector:{number:{min:4,max:20,mode:"box"}}}]},{type:"grid",name:"",schema:[{name:"show_shot_chart",selector:{boolean:{}}},{name:"show_round_tab",selector:{boolean:{}}},{name:"animations",selector:{boolean:{}}}]},{name:"standings_entity",selector:u("standings")},{name:"stats_entity",selector:u("stats")}],computeLabel:m=>Ge[m.name]??m.name}}static getConfigElement(){return document.createElement("euroleague-tracker-card-editor")}static getStubConfig(e){return{entity:ge(e)[0]?.entity_id??"",view:"tabs",theme:"auto",show_shot_chart:!0,show_round_tab:!0,animations:!0}}willUpdate(e){let t=e.get("hass");if(!t||!this.hass||!this._config)return;let s=t.states?.[this._entity],r=this.hass.states[this._entity];if(!s||!r||s===r||!this._animate())return;let a=s.attributes??{},i=r.attributes??{};if(a.game_code!==i.game_code)return;let o=(i.team_score??0)-(a.team_score??0);r.state==="IN"&&o>0&&o<=3&&(this._pulse=o,clearTimeout(this._pulseTimer),this._pulseTimer=setTimeout(()=>this._pulse=null,1200)),s.state==="IN"&&r.state==="POST"&&i.team_winner===!0&&(this._confetti=!0,clearTimeout(this._confettiTimer),this._confettiTimer=setTimeout(()=>this._confetti=!1,2400))}_animate(){return this._config.animations===!1?!1:!(typeof window.matchMedia=="function"&&window.matchMedia("(prefers-reduced-motion: reduce)").matches)}updated(e){if(super.updated?.(e),e.has("_statsTab")||e.has("_tab")||e.has("_config")){let t=this.renderRoot?.querySelector?.(".fscroll");t&&(t.scrollLeft=t.scrollWidth)}}disconnectedCallback(){super.disconnectedCallback(),clearTimeout(this._tick),clearTimeout(this._clockTimer),clearTimeout(this._pulseTimer),clearTimeout(this._confettiTimer)}shouldUpdate(e){if(!e.has("hass")||e.size>1)return!0;let t=e.get("hass");return t?[...this._teams(),this._standingsId(),this._statsId()].some(s=>s&&t.states[s]!==this.hass.states[s]):!0}_state(e){return e?this.hass?.states?.[e]:void 0}_teams(){let e=[this._config.entity,this._config.second_entity,this._config.third_entity],t=[];for(let s of e)s&&!t.includes(s)&&(s===this._config.entity||this._state(s))&&t.push(s);return t}get _entity(){let e=this._teams();return this._team&&e.includes(this._team)?this._team:this._defaultTeam(e)}_defaultTeam(e){return this._config.entity}_findSibling(e,t){let r=`${this._entity.replace(/_game$/,"")}${e}`;if(this._state(r))return r;let a=this._state(this._entity)?.attributes?.team_abbr;return Object.keys(this.hass?.states??{}).find(i=>{let o=this.hass.states[i].attributes??{};return i.startsWith("sensor.")&&t in o&&o.team_abbr===a&&o.competition!==void 0})}_standingsId(){return(this._entity===this._config.entity?this._config.standings_entity:void 0)||this._findSibling("_standings_position","table")}_statsId(){return(this._entity===this._config.entity?this._config.stats_entity:void 0)||this._findSibling("_season_stats","per_game")}_teamColor(e){let t=this._config.team_color||e.team_color||e.team_colors?.[0];return vt(t)??"#C62828"}_locale(){let e=this.hass?.locale?.language||this.hass?.language||"en",t=this.hass?.locale?.time_zone==="local"?void 0:this.hass?.config?.time_zone,s=this.hass?.locale?.time_format;return{lang:e,tz:t,hour12:s==="12"?!0:s==="24"?!1:void 0}}_kickoffIn(e){if(!e.date)return e.kickoff_in??"";let t=new Date,s=Date.parse(e.date)-t.getTime();return clearTimeout(this._tick),s>0&&s<36e5&&this.isConnected&&(this._tick=window.setTimeout(()=>this.requestUpdate(),6e4)),ht(e.date,t,this._locale().tz)||(e.kickoff_in??"")}_liveClock(e){let t=e.clock??void 0;if(!t||!e.clock_running||e.timeout||e.period_break||!e.clock_at)return t;let s=/^(.*?)(\d{1,2}):(\d{2})$/.exec(t),r=Math.floor((Date.now()-Date.parse(e.clock_at))/1e3);if(!s||!(r>0))return this._scheduleClock(r<=0),t;let a=Math.min(r,ue),i=Math.max(0,Number(s[2])*60+Number(s[3])-a);this._scheduleClock(i>0&&r<ue);let o=String(Math.floor(i/60)).padStart(s[2].length,"0");return`${s[1]}${o}:${String(i%60).padStart(2,"0")}`}_scheduleClock(e){clearTimeout(this._clockTimer),e&&this.isConnected&&(this._clockTimer=window.setTimeout(()=>this.requestUpdate(),1e3))}_breakLabel(e){let t=e.period_break?.after;if(t)return t===2?"Halftime":t>=4?"Before overtime":`End of Q${t}`}_timeoutLabel(e){let t=this._breakLabel(e);if(t)return t;let s=e.timeout;if(!s)return;if(s.tv)return"TV timeout";let r=s.challenge?"Challenge":"Timeout",a=s.side==="team"?e.team_abbr:s.side==="opponent"?e.opponent_abbr:void 0;return a?`${r} \xB7 ${w(a)}`:r}_timeoutPill(e){let t=this._timeoutLabel(e);return t?c`<span class="pill timeout" role="status">${t}</span>`:f}_fmtDay(e){let{lang:t,tz:s}=this._locale();return new Intl.DateTimeFormat(t,{weekday:"short",day:"numeric",month:"short",timeZone:s}).format(new Date(e))}_fmtTime(e){let{lang:t,tz:s,hour12:r}=this._locale();return new Intl.DateTimeFormat(t,{hour:"numeric",minute:"2-digit",timeZone:s,hour12:r}).format(new Date(e))}_crest(e,t,s="crest"){return!e||!N(e)||this._broken.has(e)?c`<div class="crest-fallback" role="img" aria-label=${w(t)}>
        ${w(t)}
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
    </span>`:f}render(){if(!this._config||!this.hass)return f;let e=this._state(this._entity);if(!e)return c`<ha-card
        ><div class="warning">Entity not found: ${this._entity}</div></ha-card
      >`;let t=e.attributes??{},s=this._config.theme??"auto",r=he(s,this._teamColor(t),this.hass?.themes?.darkMode),a=Object.entries(r).map(([l,d])=>`${l}:${d}`).join(";"),i=this._config.view==="tabs"?this._tab:this._config.view??"game",o=this._teams();return this._config.view==="compact"&&o.length>1?c`<ha-card style=${a} class="compact-card multi"
        >${this._compactOrder(o).map(l=>{let d=this._state(l);if(!d)return f;let h=()=>this._moreInfoFor(l);return c`<div
            class="compact-row"
            tabindex="0"
            role="button"
            aria-label=${`${d.attributes?.team_name??"Game"}: more details`}
            @click=${h}
            @keydown=${u=>(u.key==="Enter"||u.key===" ")&&h()}
          >
            ${this._renderCompact(d.state,d.attributes??{})}
          </div>`})}</ha-card
      >`:this._config.view==="compact"?c`<ha-card
        style=${a}
        class="compact-card"
        @click=${this._moreInfo}
        tabindex="0"
        role="button"
        aria-label=${`${t.team_name??"Game"}: more details`}
        @keydown=${l=>(l.key==="Enter"||l.key===" ")&&this._moreInfo()}
        >${this._renderCompact(e.state,t)}</ha-card
      >`:c`<ha-card style=${a} class=${this._pulse?"pulse":""}>
      ${this._confetti?this._renderConfetti():f}
      ${s==="team"&&N(t.team_logo)&&!this._broken.has(t.team_logo)?c`<img
              class="watermark"
              src=${t.team_logo}
              alt=""
              referrerpolicy="no-referrer"
              @error=${()=>this._broken=new Set([...this._broken,t.team_logo])}
            />`:f}
      <div class="content">
        ${o.length>1?this._renderTeamChips(o):f}
        ${this._config.view==="tabs"?this._renderTabs():f}
        ${i==="standings"?this._renderStandings(t):i==="stats"?this._renderStats(t):i==="round"?this._renderRound(t):this._renderGame(e.state,t)}
      </div>
    </ha-card>`}_renderTeamChips(e){let t=this._entity,s=r=>{let a=r?.attributes??{};if(r?.state==="IN"){let i=Number(a.quarter)||0;return[`${a.team_score??0}-${a.opponent_score??0}${i?` \xB7 ${i>=5?"OT":`Q${i}`}`:""}`,!0]}if(r?.state==="PRE"&&a.date){let{lang:i,tz:o}=this._locale();return[`${new Intl.DateTimeFormat(i,{weekday:"short",timeZone:o}).format(new Date(a.date))} ${this._fmtTime(a.date)}`,!1]}return r?.state==="POST"&&a.team_score!=null?[`${a.team_winner?"W":"L"} ${a.team_score}-${a.opponent_score}`,!1]:["No game",!1]};return c`<div
      class="teams n${e.length}"
      role="tablist"
      aria-label="Teams"
    >
      ${e.map(r=>{let a=this._state(r),i=a?.attributes??{},[o,l]=s(a),d=r===t;return c`<button
          role="tab"
          class="team-chip ${d?"on":""}"
          aria-selected=${d?"true":"false"}
          @click=${()=>{r!==this._entity&&(this._team=r,this._player=null,this._round=null,this._vsCode=null)}}
        >
          ${this._crest(i.team_logo,i.team_abbr??"?","")}
          <span class="tc-text">
            <span class="tc-code">${w(i.team_abbr)||"?"}</span>
            <span class="tc-status ${l?"live":""}"
              >${l?c`<span class="dot"></span>`:f}${o}</span
            >
          </span>
        </button>`})}
    </div>`}_compactOrder(e){let t=s=>{let r=this._state(s),a=r?.attributes?.date?Date.parse(r.attributes.date):1/0;return[r?.state==="IN"?0:r?.state==="PRE"?1:2,a]};return[...e].sort((s,r)=>{let[a,i]=t(s),[o,l]=t(r);return a-o||i-l})}_renderTabs(){let e=[["game","Game"],["standings","Standings"],["stats","Stats"]];return this._config.show_round_tab!==!1&&e.push(["round","Round"]),c`<div class="tabs" role="tablist">
      ${e.map(([t,s])=>c`<button
            role="tab"
            aria-selected=${this._tab===t?"true":"false"}
            @click=${()=>this._tab=t}
          >
            ${s}
          </button>`)}
    </div>`}_renderGame(e,t){if(e==="NOT_FOUND"||!t.team_abbr)return c`<div class="empty-state">
        ${t.api_message??"No game found for this team."}
      </div>`;let s=t.competition??"EuroLeague",r=t.round_name??(t.round?`Round ${t.round}`:""),a;if(e==="IN"){let i=this._breakLabel(t),o=this._liveClock(t);a=c`<span class="pill live"
        ><span class="dot"></span>${i??`LIVE${o?` \xB7 ${o}`:""}`}</span
      >`}else if(e==="POST"){let i=t.team_winner===!0;a=c`<span class="pill ${i?"win":"loss"}"
        >${t.clock??"Final"} · ${i?"W":"L"}</span
      >`}else a=c`<span class="pill countdown">${this._kickoffIn(t)}</span>`;return c`
      <div class="head">
        <span class="eyebrow"
          >${fe.includes(t.phase_code)&&r?r:`${s}${r?` \xB7 ${r}`:""}`}</span
        >
        ${a}
      </div>
      ${this._renderMatchup(e,t)}
      ${e==="IN"&&!this._breakLabel(t)&&this._timeoutLabel(t)?c`<div class="pause-line">${this._timeoutPill(t)}</div>`:f}
      ${this._renderSeries(e,t)}
      ${e==="PRE"?t.phase_code==="FF"?this._renderRoad(t):this._renderPreCompare(t):this._renderQuarters(e,t)}
      ${e==="PRE"?this._renderH2H(t):this._renderGameViews(e,t)}
      ${e==="POST"?this._renderOfficials(t):f}
      ${this._renderFoot(e,t)}
    `}_renderGameViews(e,t){let s=!!(t.game_stats?.team&&t.game_stats?.opponent),r=!!(t.box_score?.team?.length||t.box_score?.opponent?.length||t.top_players?.team?.length),a=(this._config.play_by_play_rows??4)>0&&!!t.play_by_play?.length,i=[["stats","Stats",s],["box","Box score",r],["plays","Plays",a],["flow","Flow",!0]].filter(([,,d])=>d),o=i.some(([d])=>d===this._gameView)?this._gameView:i[0][0],l=o==="stats"?this._renderMatchStats(e,t):o==="box"?this._renderPlayers(e,t):o==="plays"?this._renderPlays(t):c`${this._renderFlow(e,t)}
              ${e==="IN"?this._renderSituation(t):f}
              ${e==="POST"&&this._config.show_shot_chart!==!1?this._renderShots(t):f}`;return c`${i.length>1?c`<div class="seg game-views" role="tablist" aria-label="Game">
            ${i.map(([d,h])=>c`<button
                  role="tab"
                  aria-selected=${o===d?"true":"false"}
                  @click=${()=>this._gameView=d}
                >
                  ${h}
                </button>`)}
          </div>`:f}
      ${l}`}_renderMatchStats(e,t){let s=t.game_stats?.team,r=t.game_stats?.opponent;if(!s||!r)return f;let a=t.team_homeaway==="away",[i,o]=a?[r,s]:[s,r],[l,d]=a?["var(--elt-other)","var(--elt-accent)"]:["var(--elt-accent)","var(--elt-other)"],[h,u]=a?["them","us"]:["us","them"],m=x=>{let b=/^(\d+)\/(\d+)$/.exec(String(x??""));return b?[Number(b[1]),Number(b[2])]:void 0},$=([x,b])=>b?Math.floor(100*x/b+.5):void 0,g=(x,b,k)=>{let T=2*Math.PI*17;return R`<svg class="ms-ring" viewBox="0 0 44 44" aria-hidden="true">
        <circle cx="22" cy="22" r="17" class="track"></circle>
        ${x?R`<circle cx="22" cy="22" r="17" class="arc" style=${`stroke:${k?b:"var(--elt-muted)"}`}
              stroke-dasharray=${`${(T*x/100).toFixed(1)} ${T.toFixed(1)}`} transform="rotate(-90 22 22)"></circle>`:f}
        <text x="22" y="26" text-anchor="middle" class=${k?"lead":""}>${x===void 0?"\u2013":`${x}%`}</text>
      </svg>`},v=[["Field goals","fg"],["2 pointers","fg2"],["3 pointers","fg3"],["Free throws","ft"]].map(([x,b])=>[x,m(i[b]),m(o[b])]).filter(([,x,b])=>x&&b).map(([x,b,k])=>{let T=$(b),_=$(k),C=T!==void 0&&T>=(_??-1),F=_!==void 0&&_>=(T??-1),P=(O,Ut)=>`${O[0]}/${O[1]}${Ut===void 0?"":`, ${Ut}%`}`;return c`<div class="ms-shot" role="group" aria-label=${`${x}: ${P(b,T)}; ${P(k,_)}`}>
        <span class=${C?"v lead":"v"}>${b[0]}/${b[1]}</span>${g(T,l,C)}
        <span class="k">${x}</span>
        ${g(_,d,F)}<span class=${F?"v r lead":"v r"}>${k[0]}/${k[1]}</span>
      </div>`}),A=[["Rebounds",[["Total","rebounds",!1],["Defensive","def_rebounds",!1],["Offensive","off_rebounds",!1]]],["Ball",[["Assists","assists",!1],["Steals","steals",!1],["Blocks","blocks",!1],["Turnovers","turnovers",!0]]],["Game",[["Fouls","fouls",!0],["Timeouts used","timeouts",!0],["Bench points","bench_points",!1],["Biggest run","max_run",!1],["Biggest lead","max_lead",!1]]]],z=([x,b,k])=>{let T=i[b],_=o[b];if(typeof T!="number"||typeof _!="number")return f;let C=T+_,F=C?100*T/C:50,P=k?T<_:T>_,O=k?_<T:_>T;return c`<div class="ms-row" role="group" aria-label=${`${x}: ${T} \u2013 ${_}`}>
        <div class="ms-vals">
          <span class=${P?"lead":""}>${T}</span><span class="k">${x}</span
          ><span class=${O?"r lead":"r"}>${_}</span>
        </div>
        <div class=${C?"ms-bar":"ms-bar empty"}>
          <span class=${`${h}${P||T===_?"":" dim"}`} style=${`flex-grow:${F.toFixed(1)}`}></span
          ><span class=${`${u}${O||T===_?"":" dim"}`} style=${`flex-grow:${(100-F).toFixed(1)}`}></span>
        </div>
      </div>`},S=a?`${w(t.opponent_abbr)} \xB7 ${w(t.team_abbr)}`:`${w(t.team_abbr)} \xB7 ${w(t.opponent_abbr)}`;return c`<div class="ms">
      ${v.length?c`<div class="sbox">
            <div class="ms-h"><span class="t">Shooting</span><span class="dim">${S}</span></div>
            ${v}
          </div>`:f}
      ${A.map(([x,b])=>{let k=b.filter(([,T])=>typeof i[T]=="number"&&typeof o[T]=="number");return k.length?c`<div class="sbox">
              <div class="ms-h"><span class="t">${x}</span></div>
              ${k.map(z)}
            </div>`:f})}
      ${e==="IN"?c`<div class="foot">Updates with the live score.</div>`:f}
    </div>`}_side(e,t){return{code:e[`${t}_abbr`],name:e[`${t}_name`],logo:e[`${t}_logo`],record:e[`${t}_record`],position:e[`${t}_position`],homeaway:e[`${t}_homeaway`],score:e[`${t}_score`],seed:e[`${t}_seed`]}}_renderMatchup(e,t){let s=this._side(t,"team"),r=this._side(t,"opponent"),[a,i]=s.homeaway==="away"?[r,s]:[s,r],o=h=>{if(h.seed&&fe.includes(t.phase_code)){let u=`${h.seed}${E(h.seed)} seed`;return t.neutral_site?u:[u,h.homeaway==="home"?"Home":"Away"].join(" \xB7 ")}return e==="PRE"?[h.position?`${h.position}${E(h.position)}`:null,h.record].filter(Boolean).join(" \xB7 "):[h.record,h.homeaway==="home"?"Home":"Away"].filter(Boolean).join(" \xB7 ")},l=h=>c`<div class="team">
        ${this._crest(h.logo,h.code)}
        <div class="team-name" title=${h.name}>${h.name}</div>
        <div class="team-sub">${o(h)}</div>
      </div>`,d;if(e==="PRE"&&t.date)d=c`<div class="when">
        <span class="day">${this._fmtDay(t.date)}</span>
        <span class="time">${this._fmtTime(t.date)}</span>
      </div>`;else{let h=a.score??0,u=i.score??0,m=a===s?"left":"right",$=g=>this._pulse&&g===m?"pop":"";d=c`<div
        class="score"
        aria-label=${`${a.name} ${h}, ${i.name} ${u}`}
      >
        <span class="${h<u?"trailing":""} ${$("left")}">${h}</span
        ><span class="sep">–</span
        ><span class="${u<h?"trailing":""} ${$("right")}">${u}</span>
        ${this._pulse?c`<span class="plus ${m}" aria-hidden="true">+${this._pulse}</span>`:f}
      </div>`}return c`<div class="matchup">
      ${l(a)}${d}${l(i)}
    </div>`}_renderQuarters(e,t){let s=t.quarter_scores;if(!s?.team?.length&&!s?.opponent?.length)return f;let r=Math.max(4,s.team?.length??0,s.opponent?.length??0),a=Array.from({length:r},(u,m)=>m<4?`Q${m+1}`:r>5?`OT${m-3}`:"OT"),i=e==="IN"?(t.quarter??0)-1:-1,o=this._side(t,"team"),l=this._side(t,"opponent"),d=o.homeaway==="away"?[[l,s.opponent],[o,s.team]]:[[o,s.team],[l,s.opponent]],h=`grid-template-columns: 1.3fr repeat(${r}, minmax(0, 1fr))`;return c`<div class="panel quarters" style=${h}>
      <span></span>
      ${a.map((u,m)=>c`<span class="label ${m===i?"current":""}">${u}</span>`)}
      ${d.map(([u,m])=>c`<span class="name">${w(u.code)}</span> ${a.map(($,g)=>m?.[g]===void 0||m?.[g]===null?c`<span class="empty">–</span>`:c`<span class=${g===i?"current":""}
                    >${m[g]}</span
                  >`)}`)}
    </div>`}_renderPreCompare(e){let t=this._state(this._standingsId())?.attributes?.table??[],s=S=>t.find(x=>x.code===S)??{},r=this._side(e,"team"),a=this._side(e,"opponent"),[i,o]=r.homeaway==="away"?[a,r]:[r,a],l=s(i.code),d=s(o.code),h=l.last5??(i===r?e.team_form:e.opponent_form),u=d.last5??(o===r?e.team_form:e.opponent_form);if(!h&&!t.length)return f;let m=(S,x)=>S==null||x==null||S===x?["",""]:S>x?["lead","trail"]:["trail","lead"],$=S=>{let x=/^(\d+)-(\d+)$/.exec(S??"");if(!x)return null;let b=Number(x[1])+Number(x[2]);return b?Number(x[1])/b:null},g=S=>(Array.isArray(S)?S:String(S??"").split("")).filter(x=>x==="W").length,y=m(h?g(h):null,u?g(u):null),v=m($(l.home_record),$(d.away_record)),A=m($(l.last10),$(d.last10)),z=m(l.point_diff??null,d.point_diff??null);return c`<div class="panel compare">
      <span class=${y[0]}>${this._form(h)}</span
      ><span class="mid">Last 5</span
      ><span class="r ${y[1]}">${this._form(u)}</span>
      ${t.length?c`<span class=${v[0]}>${l.home_record??"\u2013"}</span
              ><span class="mid">Home / Away</span
              ><span class="r ${v[1]}">${d.away_record??"\u2013"}</span>
              <span class=${A[0]}>${l.last10??"\u2013"}</span
              ><span class="mid">Last 10</span
              ><span class="r ${A[1]}">${d.last10??"\u2013"}</span>
              <span class=${z[0]}>${j(l.point_diff)}</span
              ><span class="mid">Point diff</span
              ><span class="r ${z[1]}">${j(d.point_diff)}</span>`:f}
    </div>`}_renderPlays(e){let t=this._config.play_by_play_rows??4,s=(e.play_by_play??[]).slice(0,t);if(!t||!s.length)return f;let r=e.run,a=r?.points?`${w(r.side==="team"?e.team_abbr:e.opponent_abbr)} on a ${r.points}-0 run`:"";return c`<div>
      <div class="head" style="margin-bottom:6px">
        <span class="section-title" style="margin:0">Play-by-play</span>
        ${a?c`<span class="run">${a}</span>`:f}
      </div>
      <div class="plays">
        ${s.map(i=>c`<div class="play ${i.scoring?"scoring":""}">
              <span class="t">${i.clock??""}</span
              ><span class="text">${i.text}</span
              ><span class="sc">${i.scoring&&i.score?i.score:""}</span>
            </div>`)}
      </div>
    </div>`}_renderPlayers(e,t){let s=t.box_score;if(s?.team?.length||s?.opponent?.length)return this._renderBoxScore(e,t);let r=t.top_players?.team??[];if(!r.length)return f;let a=r.slice(0,e==="IN"?3:4);return c`<div>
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
    </div>`}_renderBoxScore(e,t){let s=this._boxSide,r=t.box_score?.[s]??[],a=r.filter(g=>g.minutes).sort((g,y)=>Number(y.starter)-Number(g.starter)||y.pir-g.pir),i=r.filter(g=>!g.minutes),o=t.game_stats?.[s],l=this._state(this._statsId()),d=new Set((l?.attributes?.roster?.players??[]).map(g=>g.code)),h=g=>{this._player=g,this._tab="stats",this._statsTab="players",this._playersView="roster"},u=g=>`${g[0]}/${g[1]}`,m=g=>{let y=c`<span class="no">#${g.number}</span>${g.name}${g.starter?c`<span class="s" title="Started">S</span>`:f}`;return(this._config.view??"tabs")==="tabs"&&s==="team"&&g.code&&d.has(g.code)?c`<button class="bs-name link" @click=${()=>h(g.code)}>
            ${y}
          </button>`:c`<span class="bs-name">${y}</span>`},$=g=>t[`${g}_name`]??t[`${g}_abbr`]??g;return c`<div class="sbox" role="group" aria-label="Box score">
      <div class="sbox-h row">
        <span class="t">Box score</span><span class="r dim">S = started</span>
      </div>
      <div class="seg" role="tablist">
        ${["team","opponent"].map(g=>c`<button
              role="tab"
              aria-selected=${s===g?"true":"false"}
              @click=${()=>this._boxSide=g}
            >
              ${$(g)}
            </button>`)}
      </div>
      <div class="bs-row h">
        <span class="bs-name">Player</span><span>PTS</span><span>REB</span><span>AST</span
        ><span>PIR</span>
      </div>
      ${a.map(g=>c`<div class="bs-line">
            <div class="bs-row">
              ${m(g)}<span class="b">${g.points}</span><span
                >${g.rebounds}</span
              ><span>${g.assists}</span><span class="b">${g.pir}</span>
            </div>
            <div class="bs-sub">
              ${g.minutes} · 2P ${u(g.fg2)} · 3P ${u(g.fg3)} · FT
              ${u(g.ft)} · ${g.steals} stl · ${g.turnovers} to ·
              ${g.blocks} blk · ${g.fouls} pf
            </div>
          </div>`)}
      ${o?c`<div class="bs-line total">
              <div class="bs-row">
                <span class="bs-name">Team</span><span>${o.points??"\u2013"}</span
                ><span>${o.rebounds??"\u2013"}</span
                ><span>${o.assists??"\u2013"}</span><span>${o.pir??"\u2013"}</span>
              </div>
              <div class="bs-sub">
                2P ${o.fg2} · 3P ${o.fg3} · FT ${o.ft} · ${o.steals??0}
                stl · ${o.turnovers??0} to · ${o.fouls??0} pf
              </div>
            </div>`:f}
      ${i.length?c`<div class="foot">
              Did not play: ${i.map(g=>g.name).join(", ")}
            </div>`:f}
      ${e==="IN"?c`<div class="foot">Updates with the live score.</div>`:f}
    </div>`}_renderBars(e){let t=e.game_stats?.team,s=e.game_stats?.opponent;if(!t||!s)return f;let a=[["2P%",t.fg2_pct,s.fg2_pct,`${t.fg2} vs ${s.fg2}`,1],["3P%",t.fg3_pct,s.fg3_pct,`${t.fg3} vs ${s.fg3}`,1],["FT%",t.ft_pct,s.ft_pct,`${t.ft} vs ${s.ft}`,1],["Rebounds",t.rebounds,s.rebounds,"",0],["Assists",t.assists,s.assists,"",0],["Turnovers",t.turnovers,s.turnovers,"",0]].filter(([,i,o])=>typeof i=="number"&&typeof o=="number");return a.length?c`<div>
      <div class="section-title">${w(e.team_abbr)} vs ${w(e.opponent_abbr)}</div>
      <div class="bars">
        ${a.map(([i,o,l,d,h])=>{let u=o+l>0?100*o/(o+l):50;return c`<span class="l">${o.toFixed(h)}</span>
            <div title=${d}>
              <div class="bar-label">${i}</div>
              <div class="bar">
                <span class="us" style=${`width:${u.toFixed(1)}%`}></span
                ><span class="them"></span>
              </div>
            </div>
            <span>${l.toFixed(h)}</span>`})}
      </div>
    </div>`:f}_renderFoot(e,t){let s=[];return t.neutral_site&&s.push("Neutral venue"),t.venue&&s.push(at(t.venue)),e!=="PRE"&&t.attendance&&s.push(`${Number(t.attendance).toLocaleString(this._locale().lang)} fans`),e==="PRE"&&t.capacity&&s.push(`${Number(t.capacity).toLocaleString(this._locale().lang)} seats`),e==="IN"&&(t.team_fouls??null)!==null&&s.push(`Fouls ${t.team_fouls}\u2013${t.opponent_fouls}`),e==="POST"&&t.next_game?.date&&s.push(`Next: ${t.next_game.homeaway==="home"?"vs":"@"} ${w(t.next_game.opponent_abbr)}, ${this._fmtDay(t.next_game.date)}`),s.length?c`<div class="foot">${s.join(" \xB7 ")}</div>`:f}_moreInfoFor(e){this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:e},bubbles:!0,composed:!0}))}_renderCompact(e,t){if(e==="NOT_FOUND"||!t.team_abbr)return c`<div class="compact">
        <div class="cm">
          <span class="cs">${t.api_message??"No game found."}</span>
        </div>
      </div>`;let s=this._side(t,"team"),r=this._side(t,"opponent"),[a,i]=s.homeaway==="away"?[r,s]:[s,r],o=m=>N(m.logo)&&!this._broken.has(m.logo)?c`<img
            class="c-crest"
            src=${m.logo}
            alt=""
            referrerpolicy="no-referrer"
            @error=${()=>this._broken=new Set([...this._broken,m.logo])}
          />`:c`<span class="c-crest fallback">${w(m.code)}</span>`,l,d,h,u=t.round_name??(t.round?`Round ${t.round}`:"");if(e==="PRE")l=c`<span class="cmain">${w(a.code)} vs ${w(i.code)}</span>`,d=[t.date?`${this._fmtDay(t.date)} \xB7 ${this._fmtTime(t.date)}`:"",u].filter(Boolean).join(" \xB7 "),h=c`<span class="pill countdown">${this._kickoffIn(t)}</span>`;else{let m=a.score??0,$=i.score??0;if(l=c`<span class="cmain score-line"
        >${w(a.code)} <b class=${m<$?"trailing":""}>${m}</b> –
        <b class=${$<m?"trailing":""}>${$}</b> ${w(i.code)}</span
      >`,e==="IN")d=t.last_play??u,h=c`<span class="pill live"
          ><span class="dot"></span>${this._timeoutLabel(t)??this._liveClock(t)??"LIVE"}</span
        >`;else{let g=t.team_winner===!0;d=t.series?.status??(t.next_game?.date?`Next: ${t.next_game.homeaway==="home"?"vs":"@"} ${w(t.next_game.opponent_abbr)}, ${this._fmtDay(t.next_game.date)}`:u),t.series?.status&&(d=`${u} \xB7 ${d}`),h=c`<span class="pill ${g?"win":"loss"}"
          >Final · ${g?"W":"L"}</span
        >`}}return c`<div class="compact">
      <div class="crests">${o(a)}${o(i)}</div>
      <div class="cm">${l}<span class="cs">${d}</span></div>
      ${h}
    </div>`}_renderSituation(e){let t=e.timeouts_left??null,s=e.quarter_fouls??null;if(!t&&!s)return f;let r=this._side(e,"team"),[a,i]=r.homeaway==="away"?["opponent","team"]:["team","opponent"],o=Number(e.quarter)||0,l=o>=5?1:o>=3?3:2,d=(m,$)=>{let g=t?.[m]??0;return c`<span
        class="tdots ${$}"
        role="img"
        aria-label=${`${g} of ${l} timeouts left`}
        >${Array.from({length:l},(y,v)=>c`<span class="tdot ${v<g?"on":""}"></span>`)}</span
      >`},h=m=>e.bonus===m||e.bonus==="both"?c`<span class="bonus">BONUS</span>`:f,u=o>=5?"OT":o?`Q${o}`:"";return c`<div class="panel situation">
      ${t?c`${d(a,"start")}<span class="mid">Timeouts left</span
              >${d(i,"end")}`:f}
      ${s?c`<span class="fl"><b>${s[a]??0}</b>${h(a)}</span
              ><span class="mid">Team fouls${u?` \xB7 ${u}`:""}</span
              ><span class="fl end">${h(i)}<b>${s[i]??0}</b></span>`:f}
    </div>`}_renderOfficials(e){let t=e.coaches,s=e.referees??[];if(!t&&!s.length)return f;let a=this._side(e,"team").homeaway==="away"?["opponent","team"]:["team","opponent"],i=t?a.map(o=>t[o]).filter(Boolean):[];return c`<div class="officials">
      ${i.length?c`<span class="k">Coaches</span><span>${i.join(" \xB7 ")}</span>`:f}
      ${s.length?c`<span class="k">Referees</span><span>${s.join(", ")}</span>`:f}
    </div>`}_renderConfetti(){return c`<div class="confetti" aria-hidden="true">
      ${[[6,0,7,0],[14,.15,5,1],[23,.05,8,0],[31,.3,6,1],[40,.1,7,0],[48,.25,5,1],[57,0,8,0],[65,.2,6,1],[73,.35,7,0],[81,.1,5,1],[89,.28,8,0],[95,.05,6,1],[10,.45,6,0],[36,.5,5,1],[61,.42,7,0],[86,.55,6,1]].map(([t,s,r,a])=>c`<i
            class=${a?"alt":""}
            style=${`left:${t}%;animation-delay:${s}s;width:${r}px;height:${r*(a?1:1.6)}px`}
          ></i>`)}
    </div>`}_renderSeries(e,t){let s=t.series;if(!s?.games?.length)return f;let r=s.best_of??5,a=Array.from({length:r},(i,o)=>s.games[o]);return c`<div class="panel series">
      <div class="head">
        <b class="series-status">${s.status}</b>
        <span class="eyebrow">Best of ${r}</span>
      </div>
      <div class="series-games">
        ${a.map((i,o)=>{if(!i)return c`<div class="sg none">
              <span class="n">G${o+1}</span
              ><span class="r">${s.decided?"not needed":"if needed"}</span>
            </div>`;if(!i.played){let l=i.game_number===s.game_number&&e!=="POST";return c`<div class="sg ${l?"current":""}">
              <span class="n">G${o+1}</span
              ><span class="r">${i.date?this._fmtDay(i.date):""}</span>
            </div>`}return c`<div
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
    </div>`}_renderRoad(e){let t=this._state(this._standingsId())?.attributes??{},s=t.bracket??null,r=t.table??[];if(!s)return f;let a=this._side(e,"team"),i=this._side(e,"opponent"),[o,l]=a.homeaway==="away"?[i,a]:[a,i],d=(y,v)=>{if(!v?.played)return"\u2013";let A=v.home===y,z=A?v.away:v.home,[S,x]=A?[v.home_score,v.away_score]:[v.away_score,v.home_score];return`${S>x?"W":"L"} ${S}-${x} ${w(z)}`},h=y=>s.final_four?.semifinals?.find(v=>v.home===y||v.away===y),u=y=>{let v=(s.playoffs??[]).find(S=>S.top?.code===y||S.bottom?.code===y);if(!v)return"\u2013";let[A,z]=v.top.code===y?[v.top,v.bottom]:[v.bottom,v.top];return`${A.wins}-${z?.wins??0} ${w(z?.code)}`},m=y=>{let v=r.find(A=>A.code===y);return v?`${v.wins}-${v.losses}`:"\u2013"},g=[.../Championship/.test(e.round_name??"")?[["Semifinal",d(o.code,h(o.code)),d(l.code,h(l.code))]]:[],["Playoffs",u(o.code),u(l.code)],["Regular season",m(o.code),m(l.code)]];return c`<div class="panel compare">
      ${g.map(([y,v,A])=>c`<span>${v}</span><span class="mid">${y}</span><span class="r">${A}</span>`)}
    </div>`}_renderBracket(e){let t=e.bracket;if(t.knockout?.length)return this._renderKnockout(e);let s=e.team_abbr,r=t.seeds??{},a=(l,d,h,u)=>c`<div class="bside ${h?"w":"dim"}">
        <span class="seed">${u??r[l]??""}</span
        >${this._mini(l,e)}<span class="c">${w(l)}</span
        ><span class="s">${d??""}</span>
      </div>`,i=(l,d)=>c`<div class="bbox ${l.home===s||l.away===s?"me":""}">
        <div class="bl">${d}</div>
        ${a(l.home,l.played?l.home_score:null,l.winner===l.home)}
        ${a(l.away,l.played?l.away_score:null,l.winner===l.away)}
      </div>`,o=t.final_four??{};return c`
      ${t.play_in?.length?c`<div>
              <div class="section-title">Play-in</div>
              <div class="bgrid three">
                ${t.play_in.map(l=>i(l,l.label??"Play-in"))}
              </div>
            </div>`:f}
      ${t.playoffs?.length?c`<div>
              <div class="section-title">
                Playoffs · best of ${t.playoffs[0].best_of??5}
              </div>
              <div class="bgrid">
                ${t.playoffs.map(l=>{let d=l.top?.code===s||l.bottom?.code===s,h=l.winner?`${w(l.winner)} win ${Math.max(l.top.wins,l.bottom?.wins??0)}-${Math.min(l.top.wins,l.bottom?.wins??0)}`:l.top.wins===(l.bottom?.wins??0)?`Tied ${l.top.wins}-${l.top.wins}`:`${w(l.top.wins>(l.bottom?.wins??0)?l.top.code:l.bottom.code)} lead ${Math.max(l.top.wins,l.bottom?.wins??0)}-${Math.min(l.top.wins,l.bottom?.wins??0)}`;return c`<div class="bbox ${d?"me":""}">
                    <div class="bl">Playoff ${l.group} · ${h}</div>
                    ${a(l.top.code,l.top.wins,l.winner===l.top.code,l.top.seed)}
                    ${l.bottom?a(l.bottom.code,l.bottom.wins,l.winner===l.bottom.code,l.bottom.seed):f}
                  </div>`})}
              </div>
            </div>`:f}
      ${o.semifinals?.length||o.final?c`<div>
              <div class="head" style="margin-bottom:6px">
                <span class="section-title" style="margin:0">Final Four</span>
                <span class="foot">${o.venue?at(o.venue):""}</span>
              </div>
              <div class="bgrid">
                ${(o.semifinals??[]).map(l=>i(l,`Semifinal${l.date?` \xB7 ${this._fmtShort(l.date)}`:""}`))}
              </div>
              ${o.final?c`<div style="margin-top:6px">${i(o.final,`Championship game${o.final.date?` \xB7 ${this._fmtShort(o.final.date)}`:""}`)}</div>`:f}
              ${o.third_place?c`<div style="margin-top:6px">${i(o.third_place,"Third place")}</div>`:f}
            </div>`:f}
    `}_renderKnockout(e){let t=e.team_abbr,s=e.bracket.knockout,r=(i,o)=>c`<div class="bside ${o?"w":"dim"}">
        <span class="seed">${i.seed??""}</span>${this._mini(i.code,e)}<span
          class="c"
          >${w(i.code)}</span
        ><span class="s">${i.wins}</span>
      </div>`,a=i=>{let o=i.top.wins,l=i.bottom?.wins??0;return i.winner?`${w(i.winner)} win ${Math.max(o,l)}-${Math.min(o,l)}`:o===l?o?`Tied ${o}-${l}`:`Best of ${i.best_of}`:`${w(o>l?i.top.code:i.bottom.code)} lead ${Math.max(o,l)}-${Math.min(o,l)}`};return c`${s.map(i=>{let o=Math.max(0,(i.size??0)-i.series.length),l=[...i.series.map((d,h)=>{let u=d.top?.code===t||d.bottom?.code===t;return c`<div class="bbox ${u?"me":""}">
            <div class="bl">${i.size>1?`${h+1} \xB7 `:""}${a(d)}</div>
            ${r(d.top,d.winner===d.top.code)}
            ${d.bottom?r(d.bottom,d.winner===d.bottom.code):f}
          </div>`}),...Array.from({length:o},()=>c`<div class="bbox tbd">
              <div class="bl">To be decided</div>
            </div>`)];return c`<div>
        <div class="section-title">${i.name} · best of ${i.best_of}</div>
        <div class="bgrid ${i.size===1?"one":""}">${l}</div>
      </div>`})}`}_roundDays(e){let{lang:t,tz:s}=this._locale(),r=new Intl.DateTimeFormat(t,{weekday:"long",day:"numeric",month:"short",timeZone:s}),a=[];for(let i of e){let o=i.date?r.format(new Date(i.date)):"",l=a.at(-1);l&&l[0]===o?l[1].push(i):a.push([o,[i]])}return a}_fmtRange(e){if(!e.length)return"";let t=[...e].sort(),{lang:s,tz:r}=this._locale(),a=new Intl.DateTimeFormat(s,{day:"numeric",month:"short",timeZone:r}),i=new Date(t.at(0)),o=new Date(t.at(-1));return a.format(i)===a.format(o)?a.format(i):typeof a.formatRange=="function"?a.formatRange(i,o):`${a.format(i)} \u2013 ${a.format(o)}`}_fmtShort(e){let{lang:t,tz:s}=this._locale();return new Intl.DateTimeFormat(t,{day:"numeric",month:"short",timeZone:s}).format(new Date(e))}_mini(e,t){let s=(t.table??[]).find(r=>r.code===e)?.crest??t.scoreboard?.crests?.[e];return N(s)&&!this._broken.has(s)?c`<img
          class="mini-crest"
          src=${s}
          alt=""
          loading="lazy"
          referrerpolicy="no-referrer"
          @error=${()=>this._broken=new Set([...this._broken,s])}
        />`:c`<span class="mini-crest fallback" aria-hidden="true"></span>`}_renderStandings(e){let s=this._state(this._standingsId())?.attributes??{},r=s.table??[],a=s.bracket?.playoffs?.length||s.bracket?.play_in?.length||s.bracket?.knockout?.length?s.bracket:null;if(!r.length&&!a)return c`<div class="empty-state">
        Standings aren't available yet.
      </div>`;let i=a&&this._standingsTab==="bracket",o=a?.champion;return c`
      <div class="head">
        <span class="eyebrow"
          >${s.competition??"EuroLeague"}
          ${a?`${Lt(s.season)} \xB7 postseason`:s.group?`Group ${s.group}`:"standings"}</span
        >
        ${o?c`<span class="pill live">Champion ${o}</span>`:c`<span class="pill"
                >${s.round?`After round ${s.round}`:""}</span
              >`}
      </div>
      ${a?c`<div class="subtabs" role="tablist">
              ${["bracket","table"].map(l=>c`<button
                    role="tab"
                    aria-selected=${this._standingsTab===l?"true":"false"}
                    @click=${()=>this._standingsTab=l}
                  >
                    ${l==="bracket"?"Bracket":"Table"}
                  </button>`)}
            </div>`:f}
      ${i?this._renderBracket({...s,team_abbr:e.team_abbr??s.team_abbr}):this._renderTable(e,s,r)}
    `}_renderTable(e,t,s){let r=e.team_abbr??t.team_abbr,a=t.group??null,i=a?s.filter(m=>m.group===a):s,o=t.lines?.playoffs??6,l=t.lines?t.lines.play_in??null:10,d=i,h=this._config.standings_rows;if(h&&h<i.length){let m=Math.max(0,i.findIndex(g=>g.code===r)),$=Math.min(Math.max(0,m-Math.floor(h/2)),i.length-h);d=i.slice($,$+h)}let u=(m,$)=>!d[$+1]||m.position!==o&&m.position!==l?f:c`<div class="cutline" role="presentation">
        <span></span
        >${m.position===o?"Playoff line":"Play-in line"}<span
        ></span>
      </div>`;return c`
      <div class="standings" role="table">
        <div class="srow header" role="row">
          <span>#</span><span>Team</span><span class="num">W-L</span
          ><span class="num">+/−</span><span class="num">Last 5</span>
        </div>
        ${d.map((m,$)=>c`<div class="srow ${m.code===r?"me":""}" role="row">
                <span class="pos ${m.zone??""}">${m.position}</span>
                <span class="tn"
                  >${m.crest&&!this._broken.has(m.crest)?this._crest(m.crest,m.code,""):f}<span
                    >${m.name}</span
                  ></span
                >
                <span class="num">${m.wins}-${m.losses}</span>
                <span class="num">${j(m.point_diff)}</span>
                ${this._form(m.last5,!0)}
              </div>
              ${u(m,$)}`)}
      </div>
      <div class="legend">
        <span
          ><i style="background:var(--elt-zone-playoffs)"></i>Playoffs
          (1–${o})</span
        >
        ${l?c`<span
                ><i style="background:var(--elt-zone-playin)"></i>Play-in
                (${o+1}–${l})</span
              >`:f}
      </div>
    `}_renderH2H(e){let t=e.head_to_head;if(!t?.meetings?.length)return f;let s=t.wins===t.losses?`Level ${t.wins}-${t.losses}`:`${w(t.wins>t.losses?e.team_abbr:t.opponent_abbr)} leads ${Math.max(t.wins,t.losses)}-${Math.min(t.wins,t.losses)}`;return c`<div>
      <div class="head" style="margin-bottom:4px">
        <span class="section-title" style="margin:0"
          >Head to head · last ${t.meetings.length}</span
        >
        <span style="font-size:13px">${s}</span>
      </div>
      <div class="h2h">
        ${t.meetings.map(r=>{let[a,i,o,l]=r.homeaway==="home"?[e.team_abbr,r.team_score,t.opponent_abbr,r.opponent_score]:[t.opponent_abbr,r.opponent_score,e.team_abbr,r.team_score];return c`<div class="h2h-row">
            <span class="d">${r.date?this._fmtDate(r.date):""}</span>
            <span
              ><span class=${i>l?"w":"dim"}>${w(a)} ${i}</span> –
              <span class=${l>i?"w":"dim"}>${l} ${w(o)}</span></span
            >
            <span class="chip ${r.won?"W":"L"}">${r.won?"W":"L"}</span>
          </div>`})}
      </div>
      <div class="foot" style="margin-top:6px">
        Average margin ${j(t.average_margin)}
      </div>
    </div>`}_fmtDate(e){let{lang:t,tz:s}=this._locale();return new Intl.DateTimeFormat(t,{day:"numeric",month:"short",year:"numeric",timeZone:s}).format(new Date(e))}_renderFlow(e,t){let s=t.score_flow,r=s?.team??[],a=s?.opponent??[];if(r.length<2)return f;let i=r.map((b,k)=>b-(a[k]??0)),o=Math.max(40,i.length-1),l=400,d=140,h=Math.max(5,...i),u=Math.max(5,...i.map(b=>-b)),m=8+(d-16)*h/(h+u),$=(d-16)/(h+u),g=b=>(b/o*l).toFixed(1),y=b=>(m-b*$).toFixed(1),v=i.map((b,k)=>`${g(k)},${y(b)}`).join(" "),A=`M 0,${m.toFixed(1)} L ${i.map((b,k)=>`${g(k)},${y(b)}`).join(" L ")} L ${g(i.length-1)},${m.toFixed(1)} Z`,z=[10,20,30,...o>40?[40]:[]],S=`flow-${t.game_code??"x"}`,x=`Score flow: largest ${w(t.team_abbr)} lead ${s.largest_lead??0}, largest ${w(t.opponent_abbr)} lead ${s.largest_deficit??0}`;return c`<div>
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
        viewBox="0 0 ${l} ${d+14}"
        role="img"
        aria-label=${x}
      >
        <defs>
          <clipPath id="${S}-up">
            <rect x="0" y="0" width=${l} height=${m}></rect>
          </clipPath>
          <clipPath id="${S}-dn">
            <rect x="0" y=${m} width=${l} height=${d}></rect>
          </clipPath>
        </defs>
        ${z.map(b=>R`<line class="grid" x1=${g(b)} y1="4" x2=${g(b)} y2=${d-4}></line>`)}
        <path d=${A} class="area-up" clip-path="url(#${S}-up)"></path>
        <path d=${A} class="area-down" clip-path="url(#${S}-dn)"></path>
        <line class="zero" x1="0" y1=${m} x2=${l} y2=${m}></line>
        <polyline class="flow" points=${v}></polyline>
        ${[1,2,3,4].map(b=>R`<text class="axis" x=${g(b*10-5)} y=${d+12} text-anchor="middle">Q${b}</text>`)}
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
    </div>`}_renderStats(e){let s=this._state(this._statsId())?.attributes??{},r=s.per_game??{},a=this._state(this._standingsId())?.attributes??{},i=(a.table??[]).find(d=>d.code===(e.team_abbr??s.team_abbr)),o=this._statsTab==="shots"&&s.shot_zones?s.shot_zones.total_games>s.shot_zones.games?`${s.shot_zones.games} of ${s.shot_zones.total_games} games \xB7 ${s.shot_zones.attempts} shots`:`${s.shot_zones.games} games \xB7 ${s.shot_zones.attempts} shots`:this._statsTab==="players"&&s.roster?.players?.length?`${s.roster.players.length} players`:this._statsTab==="form"&&i?`${i.wins}-${i.losses} \xB7 ${i.position}${E(i.position)}`:(this._statsTab==="team"||this._statsTab==="vs")&&a.round?`After round ${a.round}`:r.games_played?`Per game \xB7 ${r.games_played} GP`:"",l=[["team","Team"],["form","Form"],["players","Players"],["shots","Shots"],["vs","Vs"]];return c`
      <div class="head">
        <span class="eyebrow"
          >${e.team_name??""} · ${Lt(s.season)}</span
        >
        <span class="pill">${o}</span>
      </div>
      <div class="subtabs" role="tablist">
        ${l.map(([d,h])=>c`<button
              role="tab"
              aria-selected=${this._statsTab===d?"true":"false"}
              @click=${()=>this._statsTab=d}
            >
              ${h}
            </button>`)}
      </div>
      ${this._statsTab==="form"?this._statsForm(s,a.table??[]):this._statsTab==="vs"?this._statsVs(s,e,a.table??[]):this._statsTab==="players"?this._statsPlayers(s):this._statsTab==="shots"?this._statsShots(s):this._statsTeam(s)}
    `}_statsVs(e,t,s){let r=e.league_table??{},a=r.clubs??{},i=t.team_abbr??e.team_abbr;if(!i||!a[i]||Object.keys(a).length<2)return c`<div class="empty-state">
        The league table isn't available yet.
      </div>`;let o=new Set(r.lower_is_better??[]),l=b=>s.find(k=>k.code===b),d=Object.keys(a).filter(b=>b!==i).sort((b,k)=>(l(b)?.position??99)-(l(k)?.position??99)||b.localeCompare(k)),h=this._state(this._entity)?.state==="POST"?t.next_game??{}:t,u=h.opponent_abbr&&h.opponent_abbr!==i&&a[h.opponent_abbr]?h.opponent_abbr:null,m=this._vsCode&&this._vsCode!==i&&a[this._vsCode]?this._vsCode:u??d[0],$=b=>l(b)?.name??b,g=b=>{let k=l(b);return k?`${k.position}${E(k.position)} \xB7 ${k.wins}-${k.losses}`:""},y=(b,k)=>b?c`<span class="rk ${b<=3?`top ${k}`:""}">${b}</span>`:c`<span></span>`,v=(b,k)=>{let T=a[i][b],_=a[m][b];if(typeof T!="number"||typeof _!="number")return null;let C=o.has(b)?T<_:T>_,F=o.has(b)?_<T:_>T,P=It(r,i,b),O=It(r,m,b);return c`<div
        class="vsrow"
        role="row"
        aria-label=${`${k}: ${w(i)} ${B(b,T)}${P?`, ${P}${E(P)}`:""}; ${w(m)} ${B(b,_)}${O?`, ${O}${E(O)}`:""}`}
      >
        <span class="vv ${C?"b":""}">${B(b,T)}</span
        >${y(P,"l")}<span class="vk">${k}</span>${y(O,"r")}<span
          class="vv r ${F?"b":""}"
          >${B(b,_)}</span
        >
      </div>`},A=ot.map(([b,k])=>{let T=k.map(([_,C])=>v(_,C)).filter(Boolean);return T.length?c`<div class="sbox" role="table" aria-label=${b}>
            <div class="sbox-h vs3">
              <span>${w(i)}</span><span class="t">${b}</span
              ><span class="r">${w(m)}</span>
            </div>
            ${T}
          </div>`:f}),z=b=>{this._vsCode=b,this._vsOpen=!1},S=(b,k,T="")=>c`<button
        role="option"
        aria-selected=${b===m?"true":"false"}
        class=${b===m?"on":""}
        @click=${()=>z(b)}
      >
        <span class="pos">${k}</span
        >${this._crest(l(b)?.crest,b,"")}<span class="nm"
          >${$(b)}</span
        >${T?c`<span class="when">${T}</span>`:f}
      </button>`,x=me(this._config.theme??"auto",r.colors?.[m],this.hass?.themes?.darkMode);return c`<div
      class="vs"
      style=${vt(x)?`--elt-vs-other:${x}`:""}
    >
      <div class="vs-teams">
        <div class="vs-side">
          ${this._crest(l(i)?.crest,i)}
          <div>
            <div class="vs-name">${$(i)}</div>
            <div class="vs-sub">${g(i)}</div>
          </div>
        </div>
        <span class="vs-mid">VS</span>
        <div class="vs-pick">
          <button
            class="vs-side right"
            aria-haspopup="listbox"
            aria-expanded=${this._vsOpen?"true":"false"}
            aria-label=${`Compare with ${$(m)}. Change club`}
            @click=${()=>this._vsOpen=!this._vsOpen}
          >
            <div>
              <div class="vs-name">
                <span class="nm">${$(m)}</span
                ><span class="caret" aria-hidden="true">▾</span>
              </div>
              <div class="vs-sub">${g(m)}</div>
            </div>
            ${this._crest(l(m)?.crest,m)}
          </button>
          ${this._vsOpen?c`<div
                    class="vs-scrim"
                    @click=${()=>this._vsOpen=!1}
                  ></div>
                  <div
                    class="vs-list"
                    role="listbox"
                    aria-label="Clubs"
                    @keydown=${b=>b.key==="Escape"&&(this._vsOpen=!1)}
                  >
                    ${u?c`<div class="vs-group">Next opponent</div>
                            ${S(u,"",h.date?this._fmtDay(h.date):"")}`:f}
                    <div class="vs-group">By table position</div>
                    ${d.map(b=>S(b,String(l(b)?.position??"")))}
                  </div>`:f}
        </div>
      </div>
      ${this._renderH2H({team_abbr:i,head_to_head:e.head_to_head?.[m]})}
      ${A}
      <div class="foot">
        The better side of each row is bold; for points allowed, opponents'
        shooting, turnovers, turnover ratio, fouls committed and blocks
        against, lower is better.
      </div>
    </div>`}_statsTeam(e){let t=e.per_game??{},s=e.league_table??{},r=e.team_abbr,a=r?s.clubs?.[r]:void 0;if(a)return ot.map(([o,l])=>{let d=l.filter(([h])=>typeof a[h]=="number").map(([h,u])=>{let m=It(s,r,h),$=Object.values(s.clubs).filter(g=>typeof g[h]=="number").length;return c`<div
              class="sbox-r"
              role="row"
              aria-label=${`${u} ${B(h,a[h])}${m?`, ${m}${E(m)} of ${$}`:""}`}
            >
              <span class="k">${u}</span
              ><span class="v">${B(h,a[h])}</span
              >${m?c`<span class="rk ${m<=3?"top":""}">${m}</span>`:c`<span></span>`}
            </div>`});return d.length?c`<div class="sbox" role="table" aria-label=${o}>
              <div class="sbox-h">
                <span class="t">${o}</span><span class="c v">Value</span
                ><span class="c n">#</span>
              </div>
              ${d}
            </div>`:f});if(!Object.keys(t).length)return c`<div class="empty-state">
        Season stats aren't available yet.
      </div>`;let i=(o,l,d=1)=>c`<div class="tile">
        <div class="k">${o}</div>
        <div class="v">${typeof l=="number"?l.toFixed(d):"\u2013"}</div>
      </div>`;return c`<div class="tiles">
      ${i("Points",t.points)} ${i("Rebounds",t.rebounds)}
      ${i("Assists",t.assists)} ${i("2P%",t.fg2_pct)}
      ${i("3P%",t.fg3_pct)} ${i("PIR",t.pir,0)}
    </div>`}_statsPlayer(e,t){let s=e.stats??{},r=e.season??{},a=[e.number!=null?`#${e.number}`:null,e.position,e.country,e.height?`${e.height} cm`:null].filter(Boolean).join(" \xB7 "),i=s.games?[`${s.games} games`,s.starts!=null?`${s.starts} starts`:null,s.minutes!=null?`${s.minutes} min`:null].filter(Boolean).join(" \xB7 "):"",o=ve.map(([d,h])=>{let u=h.filter(([m])=>Array.isArray(r[m])).map(([m,$])=>{let[g,y]=r[m];return c`<div
            class="sbox-r"
            role="row"
            aria-label=${`${$} ${B(m,g)}, ${y}${E(y)}${t?` of ${t}`:""}`}
          >
            <span class="k">${$}</span><span class="v">${B(m,g)}</span
            ><span class="rk ${y<=3?"top":""}">${y}</span>
          </div>`});return u.length?c`<div class="sbox" role="table" aria-label=${d}>
            <div class="sbox-h">
              <span class="t">${d}</span><span class="c v">Value</span
              ><span class="c n">#</span>
            </div>
            ${u}
          </div>`:f}),l=ve.some(([,d])=>d.some(([h])=>Array.isArray(r[h])));return c`<button class="back" @click=${()=>this._player=null}>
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
                >${Dt(e.name)}</span
              >`}
        <div>
          <div class="pname-big">${e.name}</div>
          ${a?c`<div class="rsub">${a}</div>`:f}
          ${i?c`<div class="rsub">${i}</div>`:f}
        </div>
      </div>
      ${o}
      <div class="foot">
        ${l?`Every figure from the EuroLeague's player tables, ranked among the ${t??"league's"} players they list. Ranks 1\u20133 in the team colour.`:"His season figures aren't available yet."}
      </div>`}_statsLeaders(e,t){return c`${$e.map(([s,r])=>{let a=(e[s]??[]).slice(0,5);return a.length?c`<div class="sbox" role="table" aria-label=${r}>
            <div class="sbox-h row">
              <span class="t">${r}</span><span class="r dim">per game</span>
            </div>
            ${a.map(i=>c`<div class="lrow ${i.team===t?"me":""}" role="row">
                  <span class="lr">${i.rank}</span
                  ><span class="lteam">${w(i.team)}</span
                  ><span class="lname">${i.name}</span
                  ><span class="lv">${Number(i.value).toFixed(1)}</span>
                </div>`)}
          </div>`:f})}
    <div class="foot">The EuroLeague's league leaders table.</div>`}_statsRoster(e,t){let s=e.players,r=this._rosterSort,a=[...s].sort((u,m)=>(m.stats?.[r]??-1/0)-(u.stats?.[r]??-1/0)),i=this._rosterAll?a:a.slice(0,xe),o=u=>t.filter(m=>m.name===u).sort((m,$)=>m.rank-$.rank).slice(0,2).map(m=>`${be[m.category]??at(m.category)} ${m.rank}${E(m.rank)}`).join(" \xB7 "),l=(u,m=!1)=>c`<span class="rv ${m?"b":""} ${u==null?"none":""}"
        >${u==null?"\u2013":u.toFixed(1)}</span
      >`,d=u=>{let m=u.stats??{},$=[u.number!=null?`#${u.number}`:null,u.position?String(u.position)[0]:null,u.country,u.height?`${u.height} cm`:null].filter(Boolean).join(" \xB7 "),g=[m.games?`${m.games} GP \xB7 ${m.minutes??"\u2013"} min`:"\u2013",u.joined?`joined ${this._fmtShort(u.joined)}`:null].filter(Boolean).join(" \xB7 "),y=o(u.name),v=()=>this._player=u.code;return c`<div
        class="rrow tap"
        role="button"
        tabindex="0"
        aria-label=${`${u.name}: open his page`}
        @click=${v}
        @keydown=${A=>(A.key==="Enter"||A.key===" ")&&(A.preventDefault(),v())}
      >
        ${N(u.headshot)&&!this._broken.has(u.headshot)?c`<img
                class="head-shot"
                src=${u.headshot}
                alt=""
                loading="lazy"
                referrerpolicy="no-referrer"
                @error=${()=>this._broken=new Set([...this._broken,u.headshot])}
              />`:c`<span class="head-shot fallback" aria-hidden="true"
                >${Dt(u.name)}</span
              >`}
        <div class="rwho">
          <div class="rname">
            <span>${u.name}</span>${u.followed?c`<span class="star" role="img" aria-label="Followed"
                    >★</span
                  >`:f}${u.joined?c`<span class="new">NEW</span>`:f}
          </div>
          <div class="rsub">${$}</div>
          <div class="rsub">${g}</div>
          ${y?c`<div class="rbadge">${y}</div>`:f}
        </div>
        ${_e.map(([A])=>l(m[A],A===r))}
      </div>`},h=[e.head_coach?["Head coach",e.head_coach]:null,e.assistants?.length?["Assistants",e.assistants.join(", ")]:null].filter(Boolean);return c`<div class="roster">
        <div class="rrow rhead">
          <span></span><span></span>
          ${_e.map(([u,m])=>c`<button
                class=${u===r?"on":""}
                aria-pressed=${u===r?"true":"false"}
                aria-label=${`Sort by ${m}`}
                @click=${()=>this._rosterSort=u}
              >
                ${m}${u===r?" \u25BE":""}
              </button>`)}
        </div>
        ${i.map(d)}
        ${s.length>xe?c`<button
                class="rmore"
                @click=${()=>this._rosterAll=!this._rosterAll}
              >
                ${this._rosterAll?"Show fewer":`Show all ${s.length} players`}
              </button>`:f}
      </div>
      ${h.length?c`<div>
              <div class="section-title">Coaching staff</div>
              <div class="officials staff">
                ${h.map(([u,m])=>c`<span class="k">${u}</span><span>${m}</span>`)}
              </div>
            </div>`:f}`}_statsPlayers(e){let t=e.team_leader_ranks??[];if(e.roster?.players?.length){let a=this._player?e.roster.players.find(d=>d.code===this._player):void 0;if(a)return this._statsPlayer(a,e.roster.pool);let i=e.league_leaders??{},o=$e.some(([d])=>i[d]?.length),l=o?this._playersView:"roster";return c`${o?c`<div class="seg" role="tablist" aria-label="Players">
              ${[["roster","Roster"],["leaders","League leaders"]].map(([d,h])=>c`<button
                    role="tab"
                    aria-selected=${l===d?"true":"false"}
                    @click=${()=>this._playersView=d}
                  >
                    ${h}
                  </button>`)}
            </div>`:f}
      ${l==="leaders"?this._statsLeaders(i,e.team_abbr):this._statsRoster(e.roster,t)}`}let s=e.league_leaders??{},r=[];return t.length&&r.push(c`<div>
          <div class="section-title">Your players in the league leaders</div>
          <div class="leaders">
            ${t.slice(0,6).map(a=>{let i=s[a.category]?.[0],o=a.rank===1||!i?"League leader":`Leader: ${i.name} (${w(i.team)}) ${i.value}`;return c`<div class="leader">
                ${N(a.image)&&!this._broken.has(a.image)?c`<img
                        class="head-shot"
                        src=${a.image}
                        alt=""
                        loading="lazy"
                        referrerpolicy="no-referrer"
                        @error=${()=>this._broken=new Set([...this._broken,a.image])}
                      />`:c`<span class="head-shot fallback" aria-hidden="true"
                        >${Dt(a.name)}</span
                      >`}
                <span class="who"
                  ><b>${a.name}</b
                  ><span
                    >${be[a.category]??at(a.category)} ·
                    ${o}</span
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
        </div>`}_statsForm(e,t=[]){let s=e.form??[];if(!s.length)return c`<div class="empty-state">No games played yet.</div>`;let r=[],a=h=>`${h.filter(u=>u.margin>0).length}-${h.filter(u=>u.margin<0).length}`,i=s.at(-1),o=0;for(let h of[...s].reverse()){if(h.margin>0!=i.margin>0)break;o+=1}let l=(h,u)=>c`<div class="fs">
        <div class="k">${h}</div>
        <div class="v">${u}</div>
      </div>`;if(r.push(c`<div class="sbox" role="group" aria-label="Form">
        <div class="sbox-h row"><span class="t">Form</span></div>
        <div class="fstrip">
          ${l("Streak",`${i.margin>0?"W":"L"}${o}`)}
          ${l("Last 5",a(s.slice(-5)))}
          ${l("Last 10",a(s.slice(-10)))}
          ${l("Home",a(s.filter(h=>h.homeaway==="home")))}
          ${l("Away",a(s.filter(h=>h.homeaway!=="home")))}
        </div>
      </div>`),s.length){let h=Math.min(s.length,Ke),u=400/h,m=u*s.length,$=s.length-h,g=Math.max(5,...s.map(x=>x.margin)),y=Math.max(5,...s.map(x=>-x.margin)),v=110/(g+y),A=16+g*v,z=A+y*v+16,S=s.reduce((x,b)=>x+b.margin,0)/s.length;r.push(c`<div class="sbox" role="group" aria-label="Point margin">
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
              viewBox="0 0 ${m.toFixed(1)} ${z+14}"
              style=${`width:${(s.length/h*100).toFixed(2)}%`}
              role="img"
              aria-label=${`Point margin in ${s.length} games: ${s.filter(x=>x.margin>0).length} wins, ${s.filter(x=>x.margin<0).length} losses`}
            >
              <line class="zero" x1="0" y1=${A} x2=${m} y2=${A}></line>
              ${s.map((x,b)=>{let k=x.homeaway!=="home",T=Math.max(k?5:1.5,Math.abs(x.margin)*v),_=b*u+u*.15+(k?1:0),C=u*.7-(k?2:0),F=x.margin>0?A-T:A,P=_+C/2;return R`<rect class="${x.margin>0?"win":"loss"} ${k?"away":""}" x=${_.toFixed(1)} y=${F.toFixed(1)} width=${C.toFixed(1)} height=${T.toFixed(1)} rx="2"><title>${`R${x.round} ${x.homeaway==="home"?"vs":"@"} ${w(x.opponent_abbr)} ${x.team_score}-${x.opponent_score}`}</title></rect>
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
            ${$?c`<span class="earlier">‹ ${$} earlier · swipe</span>`:f}
          </div>
        </div>`)}let d=this._positionChart(e.position_history??[],t,e.team_abbr);return d&&r.push(d),r}_positionChart(e,t,s){let r=e.filter(_=>typeof _.position=="number");if(r.length<2)return null;let a=t.find(_=>_.code===s)?.group,i=a?t.filter(_=>_.group===a):t,o=Math.max(i.length,...r.map(_=>_.position),2),l=i.filter(_=>_.zone==="playoffs").length,d=l+i.filter(_=>_.zone==="play_in").length,h=r[0].round,u=r.at(-1).round,m=400,$=150,g=26,y=34,v=10,A=22,z=_=>g+(u===h?0:(_-h)/(u-h)*(m-g-y)),S=_=>v+(_-1)/(o-1)*($-v-A),x=_=>_>0&&_<o?R`<line class="grid" x1=${g} x2=${m-y} y1=${S(_+.5).toFixed(1)} y2=${S(_+.5).toFixed(1)}></line>
          <text class="axis" x=${g-8} y=${(S(_)+4).toFixed(1)} text-anchor="end">${_}</text>`:f,b=r.at(-1),k=Math.min(...r.map(_=>_.position)),T=r.map((_,C)=>`${C?"L":"M"}${z(_.round).toFixed(1)} ${S(_.position).toFixed(1)}`).join(" ");return c`<div class="sbox" role="group" aria-label="Position by round">
      <div class="sbox-h row">
        <span class="t">Position by round</span>
        <span class="r"
          ><b>${b.position}${E(b.position)}</b> after round
          ${b.round}</span
        >
      </div>
      <svg
        class="chart pos"
        viewBox="0 0 ${m} ${$}"
        role="img"
        aria-label=${`Position by round: ${r.map(_=>`round ${_.round} ${_.position}${E(_.position)}`).join(", ")}`}
      >
        ${x(l)} ${x(d)}
        <text class="axis" x=${g-8} y=${S(1)+4} text-anchor="end">1</text>
        <text class="axis" x=${g-8} y=${S(o)+4} text-anchor="end">
          ${o}
        </text>
        <path class="flow" d=${T}></path>
        ${r.map(_=>R`<circle class="dot" cx=${z(_.round).toFixed(1)} cy=${S(_.position).toFixed(1)} r="3"><title>${`Round ${_.round}: ${_.position}${E(_.position)}${_.wins!=null?` (${_.wins}-${_.losses})`:""}`}</title></circle>`)}
        <text class="label" x=${z(b.round)+8} y=${S(b.position)+4}>
          ${b.position}${E(b.position)}
        </text>
        <text class="axis" x=${z(h)} y=${$-4} text-anchor="middle">
          R${h}
        </text>
        <text class="axis" x=${z(u)} y=${$-4} text-anchor="middle">
          R${u}
        </text>
      </svg>
      <div class="foot" style="margin-top:4px">
        From the EuroLeague's table after each round${l?"; dashed: the playoff and play-in lines":""}. Best: ${k}${E(k)}.
      </div>
    </div>`}_statsShots(e){let t=e.shot_zones??null;if(!t?.zones)return c`<div class="empty-state">
        Shot locations aren't available yet.
      </div>`;let s=d=>t.zones[d]?.points_per_shot??0,r=d=>(.15+.75*Math.max(0,Math.min(1,(s(d)-.8)/.85))).toFixed(2),a=d=>t.zones[d]?.pct==null?"\u2013":`${Math.round(t.zones[d].pct)}%`,i=(d,h,u,m)=>R`<g>
        <rect class="tag" x=${d-120} y=${h-58} width="240" height="96" rx="18"></rect>
        <text class="tag-v" x=${d} y=${h-12} text-anchor="middle">${a(u)}</text>
        <text class="tag-k" x=${d} y=${h+26} text-anchor="middle">${t.zones[u]?.made??0}/${t.zones[u]?.attempts??0} · ${m}</text>
      </g>`,o="M -660 -157 L -660 141.5 A 675 675 0 0 0 660 141.5 L 660 -157 Z",l=ye.map(([d,h])=>`${h} ${a(d)}`).join(", ");return c`<div>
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
              style=${`fill-opacity:${r("above_break_three")}`}
            ></rect>
            <path class="bg" d=${o}></path>
            <path
              class="z"
              d=${o}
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
        ${ye.map(([d,h])=>c`<span class="sw" style=${`opacity:${r(d)}`}></span
              ><span>${h}</span
              ><span class="r dim"
                >${t.zones[d]?.made??0}/${t.zones[d]?.attempts??0}</span
              ><b class="r"
                >${t.zones[d]?.pct==null?"\u2013":`${t.zones[d].pct.toFixed(1)}%`}</b
              ><span class="r dim"
                >${t.zones[d]?.points_per_shot?.toFixed(2)??"\u2013"}</span
              >`)}
      </div>`}_renderRound(e){let t=this._state(this._standingsId())?.attributes??{},s=t.scoreboard??{},r=s.rounds??[];if(!r.length)return c`<div class="empty-state">
        The round's games aren't available yet.
      </div>`;let a=e.team_abbr??t.team_abbr,i=r.find(g=>g.round===e.round)??r.find(g=>g.round===s.current)??r[Math.floor(r.length/2)],o=r.find(g=>g.round===this._round)??i,l=r.indexOf(o),d=o.games.filter(g=>g.played).length,h=d===o.games.length?"results":d?"in progress":"fixtures",u=g=>{let y=s.crests?.[g];return N(y)&&!this._broken.has(y)?c`<img
            class="mini-crest"
            src=${y}
            alt=""
            loading="lazy"
            referrerpolicy="no-referrer"
            @error=${()=>this._broken=new Set([...this._broken,y])}
          />`:c`<span class="mini-crest fallback" aria-hidden="true"></span>`},m=(g,y,v,A)=>c`<div
        class="side ${A.played&&!v?"dim":""} ${A.played&&v?"w":""}"
      >
        ${u(g)}<span class="c">${w(g)}</span
        ><span class="s">${A.played?y:""}</span>
      </div>`,$=g=>{let y=r[l+g];return c`<button
        class="nav"
        aria-label=${g<0?"Previous round":"Next round"}
        ?disabled=${!y}
        @click=${()=>y&&(this._round=y.round)}
      >
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d=${g<0?"M10 3 L5 8 L10 13":"M6 3 L11 8 L6 13"}></path>
        </svg>
      </button>`};return c`
      <div class="head">
        <div class="round-nav">
          ${$(-1)}${o===i?c`<span class="round-title"
                  >Round ${o.round} · ${h}</span
                >`:c`<button
                  class="round-title back"
                  title="Back to round ${i.round}"
                  @click=${()=>this._round=null}
                >
                  Round ${o.round} · ${h}
                </button>`}${$(1)}
        </div>
        <span class="pill"
          >${this._fmtRange(o.games.map(g=>g.date).filter(Boolean))}</span
        >
      </div>
      ${this._roundDays(o.games).map(([g,y])=>c`${g?c`<div class="round-day">${g}</div>`:f}
            <div class="board">
              ${y.map(v=>{let A=v.home===a||v.away===a,z=A&&v.game_code===e.game_code&&this._state(this._entity)?.state==="IN",S=!z&&!v.played?v.live:void 0,x=S?{...v,played:!0,home_score:S.home_score,away_score:S.away_score}:z?{...v,played:!0,home_score:v.home===a?e.team_score:e.opponent_score,away_score:v.home===a?e.opponent_score:e.team_score}:v,b=(x.home_score??0)>(x.away_score??0),k=v.date&&Date.parse(v.date)<=Date.now(),T=v.played?f:z?c`<span class="t live">${this._liveClock(e)??"Live"}</span>`:S?S.final?c`<span class="t">${S.clock??"Final"}</span>`:c`<span class="t live">${S.clock??"Live"}</span>`:k?c`<span class="t live">Live</span>`:v.date?c`<span class="t">${this._fmtTime(v.date)}</span>`:f;return c`<div class="bgame timed ${A?"me":""}">
                  ${m(v.home,x.home_score,b,x)}
                  ${m(v.away,x.away_score,!b,x)} ${T}
                </div>`})}
            </div>`)}
      ${o.top_pir?c`<div class="officials round-top">
              <span class="k">Top PIR</span
              ><span
                >${Ze(o.top_pir,!0)}${o.top_pir.complete?f:c`<span class="so-far">
                        · so far, ${o.top_pir.games} of
                        ${o.games.length} games</span
                      >`}</span
              >
            </div>`:f}
    `}_renderShots(e){let t=e.shots?.team??[];if(!t.length)return f;let s=t.filter(l=>l[2]).length,r=t.filter(l=>l[3]===2),a=t.filter(l=>l[3]===3),i=l=>`${l.filter(d=>d[2]).length}/${l.length}`,o=`${e.team_name} shot chart vs ${e.opponent_name}: ${s} of ${t.length} field goals, ${i(r)} twos, ${i(a)} threes`;return c`<div>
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
        ${t.map(([l,d,h])=>h?R`<circle class="made" cx=${l} cy=${d} r="26"></circle>`:R`<circle class="miss" cx=${l} cy=${d} r="22"></circle>`)}
      </svg>
      <div class="shot-legend">
        <span><span class="m"></span>Made</span
        ><span><span class="x"></span>Missed</span>
        <span class="sum">2P ${i(r)} · 3P ${i(a)}</span>
      </div>
    </div>`}};I.styles=le,I.properties={hass:{attribute:!1},_config:{state:!0},_tab:{state:!0},_statsTab:{state:!0},_standingsTab:{state:!0},_round:{state:!0},_broken:{state:!0},_pulse:{state:!0},_confetti:{state:!0},_vsCode:{state:!0},_vsOpen:{state:!0},_rosterSort:{state:!0},_rosterAll:{state:!0},_team:{state:!0},_boxSide:{state:!0},_gameView:{state:!0},_player:{state:!0},_playersView:{state:!0}};customElements.get("euroleague-tracker-card")||customElements.define("euroleague-tracker-card",I);var xt=class extends I{setConfig(n){super.setConfig({...n,view:"compact"})}getCardSize(){return this._config?Math.max(1,this._teams().length):1}getGridOptions(){let n=this._config?Math.max(1,this._teams().length):1;return{columns:12,min_columns:6,rows:n,min_rows:n}}static getConfigElement(){let n=document.createElement("euroleague-tracker-card-editor");return n.compact=!0,n}static formSchema(n,e={}){let t=I.formSchema(n,e),s=new Set(["entity","second_entity","third_entity","theme","team_color"]),r=[],a=i=>i.forEach(o=>o.schema?a(o.schema):s.has(o.name)&&r.push(o));return a(t.schema),{schema:r,computeLabel:t.computeLabel}}static getStubConfig(n){let{entity:e,theme:t}=I.getStubConfig(n);return{entity:e,theme:t}}},$t=class extends L{constructor(){super(...arguments);this.compact=!1}setConfig(e){this._config=e}connectedCallback(){super.connectedCallback(),customElements.get("ha-form")||window.loadCardHelpers?.().then(e=>e.createCardElement({type:"entities",entities:[]})).then(e=>e?.constructor?.getConfigElement?.()).then(()=>this.requestUpdate()).catch(()=>{})}render(){if(!this.hass||!this._config)return f;let t=(this.compact?xt:I).formSchema(this.hass,this._config);return c`<ha-form
      .hass=${this.hass}
      .data=${{...this.compact?{theme:Bt.theme}:Bt,...this._config}}
      .schema=${t.schema}
      .computeLabel=${t.computeLabel}
      @value-changed=${this._changed}
    ></ha-form>`}_changed(e){e.stopPropagation();let t={...e.detail.value},s=this.hass?.states??{},r=s[t.entity];for(let a of["second_entity","third_entity"]){let i=s[t[a]];(!t[a]||t[a]===t.entity||r&&i&&it(i)!==it(r))&&delete t[a]}t.third_entity&&t.third_entity===t.second_entity&&delete t.third_entity;for(let a of["standings_entity","stats_entity","team_color"])t[a]||delete t[a];this._config=t,this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:t},bubbles:!0,composed:!0}))}};$t.properties={hass:{attribute:!1},_config:{state:!0}};customElements.get("euroleague-tracker-card-editor")||customElements.define("euroleague-tracker-card-editor",$t);customElements.get("euroleague-tracker-compact-card")||customElements.define("euroleague-tracker-compact-card",xt);window.customCards=window.customCards||[];window.customCards.some(p=>p.type==="euroleague-tracker-card")||window.customCards.push({type:"euroleague-tracker-card",name:"EuroLeague Tracker",description:"Live score, next game, standings and stats for your EuroLeague team.",preview:!0,documentationURL:"https://github.com/Big-Edge2297/ha-euroleague-tracker"});window.customCards.some(p=>p.type==="euroleague-tracker-compact-card")||window.customCards.push({type:"euroleague-tracker-compact-card",name:"EuroLeague Tracker (compact)",description:"Next game, live score or result on one line. Tap for the details.",preview:!0,documentationURL:"https://github.com/Big-Edge2297/ha-euroleague-tracker"});console.info(`%c EUROLEAGUE-TRACKER-CARD %c ${We} `,"background:#C62828;color:#fff","");export{I as EuroLeagueTrackerCard,$t as EuroLeagueTrackerCardEditor,xt as EuroLeagueTrackerCompactCard,It as boxRank,B as boxValue,ge as gameSensors,Ze as playerLine};

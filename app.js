(function(){
'use strict';
const $=s=>document.querySelector(s);
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uiText=interfaceLanguage.text;
$('#jump-main').addEventListener('click',()=>$('#app').focus());
$('#load-update').addEventListener('click',()=>location.reload());
document.querySelectorAll('[data-language]').forEach(button=>button.addEventListener('click',()=>{
  interfaceLanguage.set(button.dataset.language);
  render();
}));
const tl=n=>Number(n).toLocaleString(interfaceLanguage.locale())+' ₺';

const KAT={
  boya:{ad:'Boya & Badana',ikon:'',grup:'Ev & Tadilat',sorunlar:['İç cephe boya','Dış cephe boya','Tek oda boya','Tavan boya','Duvar kağıdı sökme / uygulama','Alçı / sıva tamiri','Rutubet sonrası boya']},
  tesisat:{ad:'Su Tesisatı',ikon:'',grup:'Ev & Tadilat',sorunlar:['Su kaçağı','Tıkanıklık açma','Musluk / batarya','Rezervuar arızası','Lavabo / klozet montajı','Petek / tesisat işi','Kombi bağlantısı']},
  elektrik:{ad:'Elektrik',ikon:'',grup:'Ev & Tadilat',sorunlar:['Sigorta atıyor','Priz / anahtar','Avize / aydınlatma montajı','Kısa devre','Elektrik tesisatı','Pano / sayaç','Diafon / zil']},
  mobilya:{ad:'Mobilya & Montaj',ikon:'',grup:'Ev & Tadilat',sorunlar:['Mobilya montajı','Dolap montajı','Mutfak dolabı','Kapı / menteşe tamiri','Raf / TV ünitesi montajı','Mobilya tamiri','Özel ölçü mobilya']},
  fayans:{ad:'Fayans & Seramik',ikon:'',grup:'Ev & Tadilat',sorunlar:['Fayans döşeme','Seramik döşeme','Derz yenileme','Kırık fayans değişimi','Banyo tadilatı','Mutfak tezgah arası']},
  klima:{ad:'Klima',ikon:'',grup:'Teknik Servis',sorunlar:['Soğutmuyor / ısıtmıyor','Su damlatıyor','Garip ses yapıyor','Açılmıyor','Gaz dolumu','Yıllık bakım / temizlik','Montaj / demontaj']},
  beyaz:{ad:'Beyaz Eşya',ikon:'',grup:'Teknik Servis',sorunlar:['Çamaşır makinesi','Bulaşık makinesi','Buzdolabı','Fırın / ocak','Kurutma makinesi','Derin dondurucu']},
  kombi:{ad:'Kombi & Isıtma',ikon:'',grup:'Teknik Servis',sorunlar:['Kombi arızası','Kombi bakımı','Petek temizliği','Petek ısınmıyor','Termostat montajı','Kombi montajı / değişimi']},
  elektronik:{ad:'TV & Elektronik',ikon:'',grup:'Teknik Servis',sorunlar:['TV arızası','TV duvar montajı','Uydu / anten','İnternet kablolama','Güvenlik kamerası','Modem / ağ kurulumu']},
  lastik:{ad:'Lastik & Jant',ikon:'',grup:'Oto & Yol',sorunlar:['Patlak / delik','Lastik değişimi','Rot balans','Sübap değişimi','Mevsimlik lastik takma','Jant düzeltme','Yerinde lastik hizmeti']},
  oto:{ad:'Oto Servis',ikon:'',grup:'Oto & Yol',sorunlar:['Periyodik bakım','Akü değişimi','Fren bakımı','Yağ / filtre değişimi','Arıza tespiti','Oto elektrik','Yol yardım']},
  temizlik:{ad:'Temizlik',ikon:'',grup:'Ev & Yaşam',sorunlar:['Ev temizliği','Boş ev temizliği','İnşaat sonrası temizlik','Ofis temizliği','Koltuk yıkama','Halı yıkama','Cam temizliği']},
  nakliyat:{ad:'Nakliyat',ikon:'',grup:'Ev & Yaşam',sorunlar:['Evden eve nakliyat','Parça eşya taşıma','Şehirler arası taşıma','Ofis taşıma','Eşya paketleme','Eşya depolama']},
  bahce:{ad:'Bahçe & Peyzaj',ikon:'',grup:'Ev & Yaşam',sorunlar:['Bahçe bakımı','Çim biçme','Ağaç budama','Peyzaj düzenleme','Sulama sistemi','Bahçe temizliği']},
  ozelders:{ad:'Özel Ders & Eğitim',ikon:'',grup:'Eğitim',sorunlar:['Matematik özel ders','Türkçe özel ders','İngilizce özel ders','Fen bilimleri özel ders','İlkokul ders desteği','LGS hazırlık','YKS hazırlık','Okuma yazma desteği','Bilgisayar / yazılım dersi','Müzik / enstrüman dersi']},
  guzellik:{ad:'Güzellik & Bakım',ikon:'',grup:'Kişisel Bakım',sorunlar:['Evde kuaför','Saç kesimi / şekillendirme','Saç boyama','Makyaj','Gelin saçı / makyajı','Manikür / pedikür','Cilt bakımı']},
  kucukisler:{ad:'Küçük İşler & Montaj',ikon:'',grup:'Ev & Tadilat',sorunlar:['Perde / korniş montajı','TV duvar montajı','Tablo / ayna asma','Raf montajı','Mobilya kurulumu','Avize montajı','Duvara montaj / delme','Küçük ev tamiratı']},
  evcilhayvan:{ad:'Evcil Hayvan Hizmetleri',ikon:'',grup:'Ev & Yaşam',sorunlar:['Köpek gezdirme','Evde kedi bakımı','Evde köpek bakımı','Mama / su ziyareti','Pet kuaförü','Tırnak kesimi / bakım','Evcil hayvan taşıma']},
  diger:{ad:'Diğer Hizmet',ikon:'',grup:'Diğer',sorunlar:['Montaj / kurulum','Tamir / bakım','Taşıma','Temizlik','Tadilat','Keşif / danışma','Diğer']}
};
const ICONS={
  boya:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h10a2 2 0 0 1 2 2v2H8a2 2 0 0 1-2-2V6Z"/><path d="M16 9h2a2 2 0 0 1 2 2v1a2 2 0 0 1-2 2h-5"/><path d="M13 14v6"/><path d="M10 20h6"/></svg>',
  tesisat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3s5 5.5 5 10a5 5 0 1 1-10 0c0-4.5 5-10 5-10Z"/></svg>',
  elektrik:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 18h6"/><path d="M10 21h4"/><path d="M8.5 14.5A6 6 0 1 1 15.5 14c-.9.7-1.5 1.7-1.5 2.8h-4c0-1.1-.6-2.1-1.5-2.8Z"/></svg>',
  mobilya:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="8" width="16" height="10" rx="2"/><path d="M8 8V6h8v2"/><path d="M9 12h6"/><path d="M7 18v2M17 18v2"/></svg>',
  fayans:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="7" height="7"/><rect x="13" y="4" width="7" height="7"/><rect x="4" y="13" width="7" height="7"/><rect x="13" y="13" width="7" height="7"/></svg>',
  klima:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M5.6 6.5l12.8 11M18.4 6.5l-12.8 11"/><path d="M8.5 4.8 12 7l3.5-2.2M8.5 19.2 12 17l3.5 2.2M4.8 9l2.2 3-2.2 3M19.2 9 17 12l2.2 3"/></svg>',
  beyaz:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="7" height="16" rx="1.5"/><path d="M3 10h7M7.5 7h.01"/><rect x="13" y="7" width="8" height="13" rx="1.5"/><circle cx="17" cy="14" r="2.5"/><path d="M15 10h4"/></svg>',
  kombi:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3" width="14" height="18" rx="2"/><circle cx="12" cy="8" r="2"/><path d="M9 14c0 1 1 1.5 1 2.5S9 18 9 19M12 14c0 1 1 1.5 1 2.5S12 18 12 19M15 14c0 1 1 1.5 1 2.5S15 18 15 19"/></svg>',
  elektronik:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="13" rx="2"/><path d="M8 21h8M12 18v3"/></svg>',
  lastik:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><path d="M12 4v4M12 16v4M4 12h4M16 12h4M6.3 6.3 9 9M15 15l2.7 2.7M17.7 6.3 15 9M9 15l-2.7 2.7"/></svg>',
  oto:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 14l2-6h12l2 6"/><path d="M3 14h18v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4Z"/><circle cx="7" cy="17" r="1"/><circle cx="17" cy="17" r="1"/></svg>',
  temizlik:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3 8 20"/><path d="M7 14h7l3 6H4l3-6Z"/></svg>',
  nakliyat:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 6h11v11H3z"/><path d="M14 10h4l3 3v4h-7z"/><circle cx="7" cy="19" r="2"/><circle cx="18" cy="19" r="2"/></svg>',
  bahce:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21V10"/><path d="M12 13c-4 0-7-2-7-6 4 0 7 2 7 6ZM12 10c4 0 7-2 7-6-4 0-7 2-7 6Z"/><path d="M6 21h12"/></svg>',
  ozelders:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H11v16H6.5A2.5 2.5 0 0 0 4 21.5v-16Z"/><path d="M20 5.5A2.5 2.5 0 0 0 17.5 3H13v16h4.5a2.5 2.5 0 0 1 2.5 2.5v-16Z"/></svg>',
  guzellik:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4c5 1 8 5 8 10"/><path d="M17 4c-5 1-8 5-8 10"/><path d="M9 14c0 3 1.5 5 3 6 1.5-1 3-3 3-6"/><path d="M6 8c2 0 3-1 4-3M18 8c-2 0-3-1-4-3"/></svg>',
  kucukisler:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 4l6 6-2 2-6-6 2-2Z"/><path d="M12 6 5 13"/><path d="M4 14l6 6"/><path d="M3 18l3 3"/></svg>',
  evcilhayvan:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="8" cy="8" r="2"/><circle cx="16" cy="8" r="2"/><circle cx="6" cy="13" r="2"/><circle cx="18" cy="13" r="2"/><path d="M12 12c-3 0-5 2.5-5 5 0 2 2 3 5 3s5-1 5-3c0-2.5-2-5-5-5Z"/></svg>',
  diger:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M14 5a4 4 0 0 0 5 5l-8 8-4-4 8-8Z"/><path d="M5 16l3 3-2 2-3-3 2-2Z"/></svg>'
};
const iconFor=k=>'<span class="svc-icon">'+(ICONS[k]||ICONS.diger)+'</span>';

const TURKEY_LOCATIONS=window.TAMISIM_LOCATIONS||{};
const ILLER=Object.keys(TURKEY_LOCATIONS);
const districtsFor=city=>Array.isArray(TURKEY_LOCATIONS[city])?TURKEY_LOCATIONS[city]:[];
const SURE=['Bugün, 2 saat içinde','Bugün akşam','Yarın','2-3 gün içinde'];
const ZAMAN=['Bugün','Yarın','Bu hafta'];

/* ---------- bağlantı ---------- */
function readCfg(){
  const c=window.USTATEKLIF_CONFIG||{};
  let url=c.SUPABASE_URL,key=c.SUPABASE_KEY;
  if(!url||!key){try{const s=JSON.parse(localStorage.getItem('ut_cfg')||'null');if(s){url=s.url;key=s.key}}catch(e){}}
  return {url,key};
}
const cfg=readCfg();
let sb=null;
if(cfg.url&&cfg.key&&window.supabase){
  try{sb=window.supabase.createClient(cfg.url,cfg.key,{auth:{persistSession:true,autoRefreshToken:true}})}catch(e){console.error(e)}
}

/* ---------- durum ---------- */
const S={setup:!sb,user:null,profile:null,loading:!!sb,role:'musteri',page:'main',view:'list',sel:null,navSection:'home',
  draft:null,quoteFor:null,q:null,quoteDrafts:new Map(),payPick:{},promoApplied:{},appointmentDrafts:{},workflowRequestIds:{},reviewDrafts:{},reviewRequestIds:{},preThread:null,conversationFeedback:null,preDrafts:{},preRequestIds:{},tab:'acik',filter:'hepsi',catSearch:'',sort:'uygun',busy:false,
  authMode:'in',authErr:'',authInfo:'',confirmationEmail:'',resendBusy:false,recovery:false,guestAuth:false,guestCat:null,guestSearch:'',pendingAction:null,createStep:1,expertPreview:{key:'',loading:false,rows:[],total:0,nearby:0},auth:{name:'',email:'',pass:'',terms:false},acct:null,expertDraft:null,expertEditing:false,cfgDraft:{url:'',key:''},isAdmin:false,admin:null,partnerCtx:null,partnerDash:null,partnerJobs:[],supportRequests:[],supportMore:false,adminOffset:0,supportDraft:{category:'general',subject:'',message:''},bootError:'',menuOpen:false,expertFilter:'hepsi',expertsLoaded:false};

/* ---------- uygulama geçmişi ---------- */
const NAV_STATE_KEY='tamisim-nav-v1';
let navHistoryReady=false,navRestoring=false;
const safeId=v=>Number.isSafeInteger(Number(v))&&Number(v)>0?Number(v):null;
function navSnapshot(){
  const signed=!!S.user;
  if(!signed){
    return {app:NAV_STATE_KEY,signed:false,page:S.page==='legal'?'legal':'main',view:S.view==='new'&&S.draft?'new':'list',createStep:S.view==='new'?Math.min(6,Math.max(1,Number(S.createStep)||1)):1,guestAuth:!!S.guestAuth,guestCat:KAT[S.guestCat]?S.guestCat:null,recovery:!!S.recovery,menuOpen:false};
  }
  return {app:NAV_STATE_KEY,signed:true,page:String(S.page||'main'),role:S.role==='usta'?'usta':'musteri',view:String(S.view||'list'),...(S.view==='new'&&S.draft?{draftOwner:uid()}:{}),createStep:S.view==='new'?Math.min(6,Math.max(1,Number(S.createStep)||1)):1,sel:safeId(S.sel),quoteFor:safeId(S.quoteFor),preThread:safeId(S.preThread),navSection:S.navSection==='jobs'?'jobs':'home',expertEditing:!!S.expertEditing,expertFilter:KAT[S.expertFilter]?S.expertFilter:'hepsi',menuOpen:!!S.menuOpen};
}
function navComparable(x){
  if(!x)return '';
  const y={...x};delete y.depth;delete y.scrollY;
  return JSON.stringify(y);
}
function navState(extra={}){return {...navSnapshot(),depth:Math.max(0,Number(history.state&&history.state.depth)||0),scrollY:Math.max(0,Math.round(window.scrollY||0)),...extra}}
function syncNavigationHistory(){
  if(S.loading||S.setup||navRestoring)return;
  const current=history.state;
  if(!navHistoryReady||!current||current.app!==NAV_STATE_KEY){
    history.replaceState(navState({depth:0}),'',location.href);navHistoryReady=true;return;
  }
  if(!!current.signed!==!!S.user||!!current.recovery!==!!S.recovery){
    history.replaceState(navState({depth:0,scrollY:0}),'',location.href);
  }
}
function replaceNavigationSnapshot(){
  const depth=Math.max(0,Number(history.state&&history.state.depth)||0);
  history.replaceState(navState({depth,scrollY:0}),'',location.href);
  navHistoryReady=true;
}
function resumeListingDraftAfterAuth(rawDraft,step,authHistorySteps,guestSource){
  const current=sessionGuard(),draft=safeDraft(rawDraft);
  if(!uid()||!draft)return false;
  const restoreDraft=()=>{
    S.draft=draft;S.createStep=Math.min(6,Math.max(1,Number(step)||1));
    S.page='main';S.role='musteri';S.view='new';S.sel=null;S.quoteFor=null;S.navSection='home';S.guestAuth=false;
  };
  const finish=()=>{
    if(!current())return;
    restoreDraft();
    if(guestSource)guestTransfers.set(draft,{source:guestSource,current});
    const saved=persistListingDraft();
    render();
    if(authHistorySteps>1){
      const current=history.state||{},depth=Math.max(0,Number(current.depth)||0);
      history.replaceState({...current,scrollY:Math.max(0,Math.round(window.scrollY||0))},'',location.href);
      history.pushState(navState({depth:depth+1,scrollY:0}),'',location.href);
      navHistoryReady=true;
    }else replaceNavigationSnapshot();
    requestAnimationFrame(()=>current()&&toast(saved?'İlanına kaldığın yerden devam ediyorsun.':'Taslak hesabına kaydedilemedi. Yenilersen son değişikliklerin kaybolabilir.'));
  };
  if(authHistorySteps>0){
    window.addEventListener('popstate',finish,{once:true});
    history.go(-authHistorySteps);
  }else finish();
  return true;
}
function restoreNavigation(raw){
  if(!raw||raw.app!==NAV_STATE_KEY)return;
  navRestoring=true;
  try{
    if(!S.user){
      S.page=raw.page==='legal'?'legal':'main';S.view=raw.view==='new'&&S.draft?'new':'list';S.createStep=Math.min(6,Math.max(1,Number(raw.createStep)||1));S.guestAuth=!!raw.guestAuth;S.guestCat=KAT[raw.guestCat]?raw.guestCat:null;S.menuOpen=false;S.recovery=!!(S.recovery&&raw.recovery);
    }else{
      const allowed=new Set(['main','account','notifications','experts','support','legal','admin','partner']);
      S.page=allowed.has(raw.page)?raw.page:'main';
      if(S.page==='admin'&&!S.isAdmin)S.page='account';
      if(S.page==='partner'&&!S.partnerCtx)S.page='account';
      S.role=raw.role==='usta'?'usta':'musteri';
      S.view=['list','detail','prodetail','activejob','appointment','new'].includes(raw.view)?raw.view:'list';
      S.createStep=Math.min(6,Math.max(1,Number(raw.createStep)||1));
      S.navSection=raw.navSection==='jobs'?'jobs':'home';
      S.sel=safeId(raw.sel);S.quoteFor=safeId(raw.quoteFor);S.preThread=safeId(raw.preThread);
      if(S.view==='new'){
        if(!S.draft||raw.draftOwner!==uid())S.view='list';
        else if(S.role==='musteri'&&S.page==='main')persistListingDraft();
      }
      if(['detail','prodetail','activejob','appointment'].includes(S.view)&&!D.listings[S.sel]){S.view='list';S.sel=null}
      S.q=S.quoteDrafts.get(S.quoteFor)||null;
      if(S.quoteFor&&(!S.q||!D.listings[S.quoteFor]))S.quoteFor=null;
      if(S.preThread&&!D.quotes[S.preThread])S.preThread=null;
      S.expertEditing=!!raw.expertEditing&&S.role==='usta'&&expertReady(S.profile||{});
      S.expertFilter=KAT[raw.expertFilter]?raw.expertFilter:'hepsi';
      S.menuOpen=!!raw.menuOpen;
    }
    render();
    requestAnimationFrame(()=>{
      if(S.navSection==='jobs'&&S.page==='main'&&S.role==='musteri'&&S.view==='list'){
        const x=document.getElementById('myjobs');if(x)x.scrollIntoView({block:'start'});
      }else window.scrollTo({top:Math.max(0,Number(raw.scrollY)||0)});
    });
  }finally{navRestoring=false}
}
function restoreGuestNavigationOnLoad(){
  const saved=history.state;
  if(navHistoryReady||S.user||saved?.app!==NAV_STATE_KEY||saved.signed!==false||saved.page!=='main')return false;
  if(saved.guestAuth||saved.recovery)return false;
  if(!Number.isSafeInteger(saved.depth)||saved.depth<0||saved.depth>=history.length)return false;
  if(saved.view==='new'){
    if(!S.draft||!Number.isInteger(saved.createStep)||saved.createStep<1||saved.createStep>6)return false;
  }else if(saved.view!=='list'||(saved.guestCat!==null&&!Object.hasOwn(KAT,saved.guestCat)))return false;

  restoreNavigation(saved);
  history.replaceState(navState({depth:saved.depth,scrollY:saved.scrollY}),'',location.href);
  navHistoryReady=true;
  return true;
}
const NAV_BACK_ACTIONS=new Set(['back','backGuest','guestBack','createPrev','cancelDraft','closeExperts','closeSupport','closeLegal','closeNotifications','closeAcct','closePartnerPanel','closeAdmin','cancelQuote','cancelExpertEdit','closePreThread','closeAppointment']);
const NAV_REPLACE_ACTIONS=new Set(['logout','setNewPass']);
function commitNavigation(before,action){
  if(navRestoring||!navHistoryReady)return;
  const after=navSnapshot(),current=history.state||{};
  if(navComparable(before)===navComparable(after))return;
  const depth=Math.max(0,Number(current.depth)||0);
  if(NAV_REPLACE_ACTIONS.has(action)){
    history.replaceState(navState({depth:0,scrollY:0}),'',location.href);return;
  }
  const closingPanel=action==='closeAdmin'||action==='closePartnerPanel';
  if(closingPanel&&!current.returnToAccount){
    history.replaceState(navState({depth,scrollY:0}),'',location.href);return;
  }
  const returnToAccount=before.page==='account'&&(after.page==='admin'||after.page==='partner');
  const beforeCore={...before,menuOpen:false},afterCore={...after,menuOpen:false};
  const closingOverlay=before.menuOpen&&!after.menuOpen&&navComparable(beforeCore)===navComparable(afterCore);
  if((closingOverlay||NAV_BACK_ACTIONS.has(action))&&depth>0){history.back();return}
  history.replaceState({...current,scrollY:Math.max(0,Math.round(window.scrollY||0))},'',location.href);
  if(before.menuOpen&&!after.menuOpen){history.replaceState(navState({depth,scrollY:0,returnToAccount}),'',location.href);return}
  history.pushState(navState({depth:depth+1,scrollY:0,returnToAccount}),'',location.href);
}
if('scrollRestoration' in history)history.scrollRestoration='manual';
window.addEventListener('popstate',e=>{if(e.state&&e.state.app===NAV_STATE_KEY)restoreNavigation(e.state)});
const emptyD=()=>({listings:{},mine:[],open:[],quotes:{},counts:{},profiles:{},expertAuth:{},stats:{},preMsgs:{},photos:{},paymentChoices:{},paymentRecords:{},appointments:{},workflows:{},snapshots:{},reviews:{},verifications:[],partners:{},notifications:[],blocks:[],sig:'',qMine:undefined});
let D=emptyD();

const uid=()=>S.user&&S.user.id;
let sessionEpoch=0;
const signedPhotos=new Map();
function resetAccountState(){
  signedPhotos.clear();
  sessionEpoch++;
  jobChat=null;offerChat=null;
  clearTimeout(kickT);
  appointmentFeedback=null;
  Object.assign(S,{
    supportDraft:{category:'general',subject:'',message:''},supportRequests:[],supportMore:false,adminOffset:0,
    phonePending:null,admin:null,partnerJobs:[],partnerDash:null,expertDraft:null,expertEditing:false,
    reviewDrafts:{},reviewRequestIds:{},preDrafts:{},preRequestIds:{},preThread:null,
    appointmentDrafts:{},workflowRequestIds:{},messageRetry:null,conversationFeedback:null,
    payPick:{},promoApplied:{},menuOpen:false,sel:null,recovery:false,recoveryUser:null,page:'main',
    auth:{name:'',email:'',pass:'',terms:false}
  });
  document.getElementById('app')?.replaceChildren();
}
function sessionGuard(){
  const epoch=sessionEpoch,owner=uid();
  return ()=>epoch===sessionEpoch&&owner===uid();
}
const qsOf=id=>Object.values(D.quotes).filter(q=>q.listing_id===id);
const prof=id=>D.profiles[id]||{name:'Kullanıcı',title:'',bio:'',services:[],service_categories:[],expert_status:'not_started',service_areas:[],service_city:'',service_districts:[],created_at:null,phone_verified:false,identity_verified:false,vocational_verified:false,business_verified:false,account_status:'active'};
const stat=id=>D.stats[id]||{jobs:0,rating:null};
const csv=s=>String(s||'').split(',').map(x=>x.trim()).filter(Boolean).slice(0,12);
const initials=n=>String(n||'U').trim().charAt(0).toLocaleUpperCase('tr-TR');
function serviceMatch(p,k){
  return Array.isArray(p&&p.service_categories)&&p.service_categories.includes(k);
}
const expertReady=p=>p?.account_status==='active'&&expertCardReady(p);
const expertCardReady=p=>!!(p&&p.expert_status==='active'&&Array.isArray(p.service_categories)&&p.service_categories.length&&String(p.service_city||'').trim()&&String(p.title||'').trim()&&String(p.bio||'').trim());
const expertDraft=p=>({categories:[...((p&&p.service_categories)||[])],city:p&&p.service_city||'',districts:((p&&p.service_districts)||[]).join(', '),title:p&&p.title||'',bio:p&&p.bio||''});
const GUEST_DRAFT_KEY='tamisim-listing-draft-v1';
const LISTING_DRAFT_MAX_AGE=24*60*60*1000;
const listingDraftKey=owner=>owner?GUEST_DRAFT_KEY+':'+owner:GUEST_DRAFT_KEY;
const blankDraft=(kat=null)=>({kat:KAT[kat]?kat:null,sorunlar:[],not:'',city:'',district:'',neighborhood:'',zaman:'Bugün',photos:[]});
function safeDraft(raw){
  if(!raw||typeof raw!=='object')return null;
  const kat=Object.hasOwn(KAT,raw.kat)?raw.kat:null,city=ILLER.includes(raw.city)?raw.city:'',allowed=districtsFor(city);
  const sorunlar=kat&&Array.isArray(raw.sorunlar)
    ? [...new Set(raw.sorunlar.filter(x=>KAT[kat].sorunlar.includes(x)))]
    : [];
  return {kat,sorunlar,not:String(raw.not||'').slice(0,500),city,district:allowed.includes(raw.district)?raw.district:'',neighborhood:String(raw.neighborhood||'').trim().slice(0,100),zaman:ZAMAN.includes(raw.zaman)?raw.zaman:'Bugün',photos:[]};
}
const guestTransfers=new WeakMap();
function guestTransferSource(draft,step){
  try{
    const source=sessionStorage.getItem(GUEST_DRAFT_KEY),record=JSON.parse(source);
    if(record?.step===step&&JSON.stringify(safeDraft(record))===JSON.stringify(draft))return source;
  }catch(e){}
  return null;
}
function finishGuestTransfer(){
  const transfer=guestTransfers.get(S.draft);
  if(!transfer?.current())return;
  try{
    if(sessionStorage.getItem(GUEST_DRAFT_KEY)===transfer.source)sessionStorage.removeItem(GUEST_DRAFT_KEY);
    guestTransfers.delete(S.draft);
  }catch(e){/* Retry cleanup after the next successful write. */}
}
function persistListingDraft(){
  if(!S.draft)return false;
  const {photos,...draft}=safeDraft(S.draft);
  if(uid()){
    S.draft.publishRequest??=crypto.randomUUID();
    draft.publishRequest=S.draft.publishRequest;
  }
  if(uid()&&(S.draft.photos?.length||S.draft.photosNeedReselection))draft.hadPhotos=true;
  try{
    sessionStorage.setItem(listingDraftKey(uid()),JSON.stringify({...draft,step:S.createStep,savedAt:Date.now()}));
    finishGuestTransfer();
    return true;
  }catch(e){return false}
}
function clearListingDraft(owner){try{sessionStorage.removeItem(listingDraftKey(owner))}catch(e){}}
function clearGuestDraft(){clearListingDraft(null)}
function readListingDraft(owner){
  try{
    const raw=JSON.parse(sessionStorage.getItem(listingDraftKey(owner))||'null');
    if(!raw)return null;
    const age=Date.now()-raw.savedAt;
    if(!Number.isFinite(raw.savedAt)||age<0||age>LISTING_DRAFT_MAX_AGE){
      clearListingDraft(owner);return null;
    }
    if(owner&&(!Number.isInteger(raw.step)||raw.step<1||raw.step>6))return null;
    const draft=safeDraft(raw);
    if(draft&&owner&&typeof raw.publishRequest==='string'&&/^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i.test(raw.publishRequest))draft.publishRequest=raw.publishRequest;
    if(draft&&owner&&raw.hadPhotos===true)draft.photosNeedReselection=true;
    return draft?{draft,step:Math.min(6,Math.max(1,Number(raw.step)||1))}:null;
  }catch(e){return null}
}
function loadGuestDraft(){
  const saved=readListingDraft(null);
  if(saved)S.createStep=saved.step;
  return saved?.draft||null;
}
function restoreCustomerDraftOnLoad(owner){
  const saved=readListingDraft(owner),nav=history.state;
  if(!saved||nav?.app!==NAV_STATE_KEY||nav.signed!==true||nav.draftOwner!==owner||
    nav.page!=='main'||nav.role!=='musteri'||nav.view!=='new')return;
  S.draft=saved.draft;S.createStep=saved.step;S.view='new';
  replaceNavigationSnapshot();
}
function startDraft(kat=null,problem=null){
  if(S.user){
    const saved=S.draft?{draft:S.draft,step:S.createStep}:readListingDraft(uid());
    if(saved){
      if(!kat||saved.draft.kat===kat){
        S.draft=saved.draft;S.createStep=saved.step;
        S.page='main';S.role='musteri';S.view='new';
        return;
      }
      if(!confirm('Başka kategoriye geçersen mevcut ilan taslağın silinecek. Devam etmek istiyor musun?'))return false;
      (S.draft?.photos||[]).forEach(x=>URL.revokeObjectURL(x.preview));
    }
  }
  const saved=!S.user&&loadGuestDraft(),d=saved||blankDraft(kat);
  if(kat&&KAT[kat]&&d.kat!==kat)Object.assign(d,blankDraft(kat));
  if(problem&&d.kat&&KAT[d.kat].sorunlar.includes(problem)&&!d.sorunlar.includes(problem))d.sorunlar=[problem];
  S.draft=d;S.createStep=problem?3:kat?2:(saved?S.createStep:1);S.page='main';S.view='new';S.role='musteri';S.guestAuth=false;S.guestCat=null;S.catSearch='';S.expertPreview={key:'',loading:false,rows:[],total:0,nearby:0};persistListingDraft();
}
function draftPreviewKey(d){return d&&d.kat&&d.city?[d.kat,d.city,d.district||''].join('|'):''}
async function loadDraftExpertPreview(){
  const d=S.draft,key=draftPreviewKey(d);if(!sb||!key)return;
  if(S.expertPreview.key===key&&(S.expertPreview.loading||S.expertPreview.rows.length||S.expertPreview.loaded))return;
  S.expertPreview={key,loading:true,rows:[],total:0,nearby:0,loaded:false};render();
  const r=await sb.rpc('preview_matching_experts',{p_category:d.kat,p_city:d.city,p_district:d.district||null});
  if(r.error){S.expertPreview={key,loading:false,rows:[],total:0,nearby:0,loaded:true,error:true};return}
  const rows=r.data||[],first=rows[0]||{};
  S.expertPreview={key,loading:false,rows:rows.slice(0,3),total:Number(first.total_count||0),nearby:Number(first.nearby_count||0),loaded:true};
}
function draftExpertPreview(d){
  const p=S.expertPreview,key=draftPreviewKey(d);
  if(!key)return '';
  if(p.key!==key||p.loading)return `<section class="draft-experts"><div class="draft-experts-head"><div><span class="section-kicker">Uygun uzmanlar</span><h3>${esc(d.city)} için kontrol ediliyor</h3></div><span class="draft-live"><i></i> Canlı</span></div><p class="draft-experts-note">Yalnız aktif, doğru kategori ve şehirde hizmet veren uzmanlar hesaplanıyor.</p></section>`;
  if(p.error)return `<section class="draft-experts"><div class="draft-experts-head"><div><span class="section-kicker">Uygun uzmanlar</span><h3>Önizleme şu anda yüklenemedi</h3></div></div><div class="draft-experts-empty">İlanını yine de yayınlayabilirsin. Uzman eşleştirmesi ilan sonrasında güvenli şekilde çalışmaya devam eder.</div></section>`;
  if(!p.total)return `<section class="draft-experts"><div class="draft-experts-head"><div><span class="section-kicker">Uygun uzmanlar</span><h3>${esc(d.city)} · ${esc(KAT[d.kat].ad)}</h3></div></div><div class="draft-experts-empty">Seçtiğin şehir ve hizmet için şu anda eşleşen uzman bulunamadı. İlanını yine de yayınlayabilirsin; teklif geleceği garanti değildir.</div></section>`;
  return `<section class="draft-experts"><div class="draft-experts-head"><div><span class="section-kicker">Gerçek uygunluk</span><h3>${esc(d.city)} için ${p.total} aktif uzman</h3></div><span class="draft-live"><i></i> Canlı</span></div><div class="draft-experts-summary">${d.district?`<span>${esc(d.district)} yakınında ${p.nearby}</span>`:''}<span>${esc(d.city)} genelinde ${p.total}</span></div><div class="draft-expert-list">${p.rows.map(x=>{const verified=!!(x.identity_verified||x.vocational_verified||x.business_verified);return `<div class="draft-expert"><div class="draft-avatar">${esc(initials(x.name))}</div><div class="draft-expert-main"><b>${esc(x.name||'Uzman')}</b><small>${esc(x.title||KAT[d.kat].ad)} · ${esc(x.service_city)}</small><div class="draft-expert-meta">${x.rating!=null?'<span>★ '+Number(x.rating).toFixed(1)+'</span>':'<span>Yeni uzman</span>'}${Number(x.jobs||0)?'<span>'+Number(x.jobs)+' iş</span>':''}${x.nearby?'<span>Yakındaki</span>':''}${verified?'<span class="verified-mini">✓ Doğrulanmış</span>':''}</div></div></div>`}).join('')}</div></section>`;
}

const profileCards=ids=>sb.rpc('profile_cards',{p_ids:ids});
const visibleListings=ids=>sb.rpc('visible_listings',{p_ids:ids});
let expertLoadP=null;
async function loadExpertDirectory(){
  if(S.expertsLoaded)return;
  if(expertLoadP)return expertLoadP;
  const current=sessionGuard();
  expertLoadP=(async()=>{
    const ar=await sb.rpc('expert_authorizations');
    if(ar.error)throw ar.error;
    const authRows=(ar.data||[]).slice(0,120),ids=authRows.map(x=>x.user_id);
    const pr=ids.length?await profileCards(ids):{data:[]};
    if(pr.error)throw pr.error;
    let stats=[];
    if(ids.length){
      const st=await sb.from('pro_stats').select('*').in('pro_id',ids);
      if(!st.error)stats=st.data||[];
    }
    if(!current())return;
    (pr.data||[]).forEach(p=>{D.profiles[p.id]=p});
    D.expertAuth=Object.fromEntries(authRows.map(x=>[x.user_id,x.categories||[]]));
    stats.forEach(s=>{D.stats[s.pro_id]=s});
    S.expertsLoaded=true;
  })();
  try{return await expertLoadP}finally{expertLoadP=null}
}
function directoryExpertIds(){
  return Object.entries(D.profiles||{}).filter(([id,p])=>{
    return id!==uid()&&expertCardReady(p)&&Array.isArray(D.expertAuth[id]);
  }).filter(([id,p])=>S.expertFilter==='hepsi'||serviceMatch(p,S.expertFilter))
    .sort((a,b)=>{const sa=stat(a[0]),sb=stat(b[0]);return Number(sb.rating||0)-Number(sa.rating||0)||Number(sb.jobs||0)-Number(sa.jobs||0)})
    .map(([id])=>id);
}
function directoryExpertCard(id){
  const p=prof(id),st=stat(id),sv=(p.service_categories||[]).map(k=>KAT[k]&&KAT[k].ad||k),verified=!!(p.identity_verified&&p.vocational_verified);
  const areas=(p.service_districts&&p.service_districts.length?p.service_districts:p.service_areas)||[];
  const loc=[p.service_city,...areas.slice(0,2)].filter(Boolean).join(' · ');
  return `<article class="directory-expert">
    <div class="directory-expert-top"><div class="directory-avatar">${esc(initials(p.name))}</div><div class="directory-main"><h3>${esc(p.name||'Uzman')}</h3><p>${esc(p.title||'Tamİşim uzmanı')}</p></div>${verified?'<span class="directory-verified">✓ Doğrulanmış</span>':''}</div>
    <div class="directory-meta">${st.rating!=null?`<span>★ ${Number(st.rating).toFixed(1)}</span>`:'<span>Yeni uzman</span>'}${Number(st.jobs||0)?`<span>${st.jobs} tamamlanan iş</span>`:''}${loc?`<span>📍 ${esc(loc)}</span>`:''}</div>
    ${sv.length?`<div class="directory-services">${sv.slice(0,4).map(x=>`<span>${esc(x)}</span>`).join('')}</div>`:''}
    <button class="directory-cta" data-a="${S.expertFilter==='hepsi'?'newIlan':'quickCat'}" ${S.expertFilter==='hepsi'?'':'data-v="'+S.expertFilter+'"'}>Bu hizmet için ilan oluştur <span>→</span></button>
  </article>`;
}
function vExperts(){
  const ids=directoryExpertIds();
  return `<div class="service-page expert-directory-page"><button class="page-back" data-a="closeExperts" data-label>← Ana sayfaya dön</button>
    <section class="experts-head"><span class="section-kicker" data-label>Uzmanları keşfet</span><h1>Doğru uzmanı daha kolay bul.</h1><p>Hizmet alanı, tamamlanan işler ve doğrulama bilgilerine göz at. Teklif almak için ilan oluşturman yeterli.</p></section>
    <div class="expert-filter-row"><button data-a="expertFilter" data-v="hepsi" aria-pressed="${S.expertFilter==='hepsi'}">Tümü</button>${Object.entries(KAT).map(([k,v])=>`<button data-a="expertFilter" data-v="${k}" aria-pressed="${S.expertFilter===k}">${esc(uiText(v.ad))}</button>`).join('')}</div>
    <div class="expert-directory">${ids.length?ids.map(directoryExpertCard).join(''):'<div class="empty pro-empty"><span>⌕</span><h3>Bu alanda profil görünmüyor</h3><p>Başka bir hizmet seçebilir veya ilan vererek uzmanlardan teklif bekleyebilirsin.</p></div>'}</div></div>`;
}
function proCard(id){const p=prof(id),st=stat(id),sv=p.services||[],ar=(p.service_districts&&p.service_districts.length?p.service_districts:p.service_areas)||[];const complete=!!(p.bio&&sv.length&&p.service_city);const loc=p.service_city?[p.service_city,...ar.slice(0,3)]:ar.slice(0,3);const fullVerified=!!(p.identity_verified&&p.vocational_verified);const trust=(fullVerified?'<span class="badge verified-pro">✓ Doğrulanmış Uzman</span>':'')+(!fullVerified&&p.identity_verified?'<span class="badge">✓ Kimlik doğrulandı</span>':'')+(!fullVerified&&p.vocational_verified?'<span class="badge">✓ Mesleki belge doğrulandı</span>':'')+(p.business_verified?'<span class="badge">✓ İşletme doğrulandı</span>':'')+(p.phone_verified?'<span class="badge">✓ Telefon doğrulandı</span>':'');const safety=id!==uid()?`<div class="foot"><button class="link" data-a="reportUser" data-v="${id}">Şikâyet et</button><button class="link" data-a="blockUser" data-v="${id}">Engelle</button></div>`:'';return `<div class="procard expert-card"><div class="protop expert-head"><div class="proavatar expert-avatar">${esc(initials(p.name))}</div><div><strong>${esc(p.name)}</strong><div class="muted small">${esc(p.title||'Servis ve tamir')}</div></div></div>${p.bio?`<p class="probio">${esc(p.bio)}</p>`:''}<div class="badges expert-badges">${st.rating!=null?`<span class="badge">★ ${Number(st.rating).toFixed(1)} · ${st.jobs} tamamlanan iş</span>`:`<span class="badge">Yeni uzman</span>`}${trust}${sv.slice(0,4).map(x=>`<span class="badge">${esc(x)}</span>`).join('')}${loc.map(x=>`<span class="badge">📍 ${esc(x)}</span>`).join('')}${complete?'<span class="badge">✓ Profil tamamlandı</span>':''}</div>${safety}</div>`}
const PAYMENTS={
  card:{label:'Kartla ödeme',icon:'💳',desc:'Beta döneminde kart tercihi yalnızca ödeme planına kaydedilir. Kart tahsilatı aktif değildir.'},
  cash:{label:'Nakit / elden',icon:'💵',desc:'Müşteri iş sonunda uzmana doğrudan nakit öder. Uygulamadaki ödeme onayı tarafların beyanına dayanır.'},
  deposit_cash:{label:'Ön ödeme + nakit',icon:'◐',desc:'Ön ödeme oranı ve kalan nakit tutarı yalnızca ödeme planına kaydedilir. Beta döneminde ön ödeme tahsilatı aktif değildir.'}
};
const paymentLabels=a=>(Array.isArray(a)?a:[]).filter(x=>PAYMENTS[x]).map(x=>PAYMENTS[x].label);
const VERIFY_TYPES={
  identity:'Kimlik',
  vocational:'Ustalık / kalfalık / MYK',
  diploma:'Diploma',
  certificate:'Mesleki sertifika',
  business:'İşletme / vergi belgesi'
};
const VERIFY_STATUS={pending:'İncelemede',approved:'Onaylandı',rejected:'Reddedildi',expired:'Süresi doldu'};
const verifyCategoryLabel=k=>k==='general'?'Genel':(KAT[k]&&KAT[k].ad||k);
function partnerCategoryPicker(prefix,selected,allDefault=false){
  const all=selected===null?true:allDefault;
  const picked=Array.isArray(selected)?selected:[];
  const groups=[...new Set(Object.values(KAT).map(v=>v.grup))];
  return `<details class="partner-cat-picker">
    <summary><span><b>Hizmet alanları</b><small>${all?'Tüm hizmetler':picked.length?picked.length+' alan seçili':'Seçim yap'}</small></span><i>＋</i></summary>
    <div class="partner-cat-body">
      <label class="partner-all-choice"><input type="checkbox" id="${prefix}-all" data-partner-all="${prefix}" ${all?'checked':''}><span><b>Tüm hizmetler</b><small>Partner tüm hizmet kategorilerinde çalışabilir</small></span></label>
      ${groups.map(g=>`<div class="partner-cat-group"><b>${esc(g)}</b><div class="partner-cat-grid">${Object.entries(KAT).filter(([,v])=>v.grup===g).map(([k,v])=>`<label><input type="checkbox" data-partner-cat="${prefix}" value="${k}" ${picked.includes(k)?'checked':''}><span>${iconFor(k)} ${esc(uiText(v.ad))}</span></label>`).join('')}</div></div>`).join('')}
    </div>
  </details>`;
}
function readPartnerCategories(prefix){
  const all=document.getElementById(prefix+'-all');
  if(all&&all.checked)return null;
  return [...document.querySelectorAll('[data-partner-cat]')].filter(x=>x.dataset.partnerCat===prefix&&x.checked).map(x=>x.value);
}
function partnerCategoryBadges(p){
  const a=p&&p.service_categories;
  if(a===null||a===undefined)return '<span class="partner-cat-all">Tüm hizmetler</span>';
  if(!Array.isArray(a)||!a.length)return '<span class="partner-cat-empty">Hizmet alanı seçilmemiş</span>';
  return a.slice(0,4).map(k=>`<span>${esc(KAT[k]&&KAT[k].ad||k)}</span>`).join('')+(a.length>4?`<span>+${a.length-4}</span>`:'');
}

function quotePayments(q){
  const out=[];
  const add=x=>{if(PAYMENTS[x]&&!out.includes(x))out.push(x)};
  if(Array.isArray(q&&q.payment_methods))q.payment_methods.forEach(add);
  const n=String(q&&q.note||'');
  if(/Kartla ödeme/i.test(n))add('card');
  if(/Nakit \/ elden/i.test(n))add('cash');
  if(/Ön ödeme \+ nakit/i.test(n))add('deposit_cash');
  return out.length?out:['card'];
}
const paymentBadges=q=>{
  const a=quotePayments(q);
  return '<div class="payment-badges">'+a.map(x=>'<span class="pay-badge">'+PAYMENTS[x].icon+' '+esc(uiText(PAYMENTS[x].label))+'</span>').join('')+'</div>';
};
function quoteDeposit(q){
  if(q&&q.deposit_percent)return +q.deposit_percent;
  const m=String(q&&q.note||'').match(/%([0-9]{1,2}) ön ödeme/i);
  return m?+m[1]:null;
}
function cleanQuoteNote(q){
  return String(q&&q.note||'')
    .replace(/(?:^|\n)Ödeme:\s*[^\n]+/gi,'')
    .replace(/\n{3,}/g,'\n\n')
    .trim();
}
function promoDiscount(q,p){
  // Database prices and percentages have at most two decimal places.
  const price=Math.round((Number(q?.price)||0)*100);
  const value=Math.round((Number(p.discount_value)||0)*100);
  if(!Number.isSafeInteger(price)||!Number.isSafeInteger(value)||price<=0||value<=0)return 0;
  const discount=p.discount_type==='percent'
    ?Number((BigInt(price)*BigInt(value)+5000n)/10000n):value;
  const cap=p.max_discount==null?price:Math.round((Number(p.max_discount)||0)*100);
  return Math.max(0,Math.min(price,cap,discount))/100;
}
const PAYMENT_STATUS={
  planned:'Ödeme planlandı',
  pending_provider:'Kart altyapısı bekleniyor',
  cash_pending:'Nakit ödeme bekleniyor',
  partially_paid:'Kısmen ödendi',
  paid:'Ödeme tamamlandı',
  failed:'Ödeme başarısız',
  cancelled:'Ödeme iptal edildi',
  refunded:'İade edildi'
};
function paymentPlan(l,q,pc,side){
  if(!q||!pc)return '';
  const d=Number(pc.discount_amount)||0,final=Math.max(0,Number(q.price)-d),pm=PAYMENTS[pc.method]||{label:pc.method,icon:'•'};
  const dp=Number(pc.deposit_percent)||0;
  const deposit=pc.method==='deposit_cash'?Math.round(Math.round(final*100)*dp/100)/100:0;
  const cashDue=pc.method==='deposit_cash'?Math.max(0,final-deposit):(pc.method==='cash'?final:0);
  let extra='';
  const tx=D.paymentRecords&&D.paymentRecords[l.id];
  const review=pc.method==='cash'&&tx?.needs_review!==false;
  if(tx&&!review){
    extra+='<div class="payment-ledger"><span data-label>Ödeme durumu</span><b>'+esc(uiText(PAYMENT_STATUS[tx.status]||tx.status))+'</b></div>';
    const amounts=(Number(tx.provider_amount)>0?'<div><span>Kart için planlanan tutar</span><b>'+tl(tx.provider_amount)+'</b></div>':'')
      +(Number(tx.cash_amount)>0?'<div><span>Nakit kısmı</span><b>'+tl(tx.cash_amount)+'</b></div>':'');
    if(amounts)extra+='<details class="payment-breakdown"><summary>Kayıtlı tutar ayrıntıları</summary>'+amounts+'</details>';
    if(Number(tx.provider_amount)>0&&side==='customer'&&!['paid','refunded','cancelled'].includes(tx.status)){
      extra+='<button class="btn block pay-start-btn" data-a="startCardPayment" data-v="'+l.id+'" disabled>Kart tahsilatı beta döneminde kapalı</button>';
    }
  }
  if(pc.method==='deposit_cash'){
    extra+='<div><span>Ön ödeme (%'+dp+')</span><b>'+tl(deposit)+'</b></div><div><span>İş sonunda nakit</span><b>'+tl(cashDue)+'</b></div>';
    extra+='<div class="payment-notice">Ön ödeme oranı ve kalan nakit tutarı plan bilgisi olarak gösterilir. Beta döneminde ön ödeme tahsilatı aktif değildir.</div>';
  }else if(pc.method==='card'){
    extra+='<div class="payment-notice">Kart tercihi ödeme planına kaydedildi. Beta döneminde kart tahsilatı aktif değildir.</div>';
  }
  if(side==='customer'&&d<=0&&l.status==='chosen'){
    extra+='<div class="promo-box selected-promo"><label class="lb" for="selected-promo-'+l.id+'">Promosyon kodun var mı?</label><div class="promo-row"><input class="in" id="selected-promo-'+l.id+'" placeholder="Promosyon kodu" autocomplete="off" autocapitalize="characters"><button type="button" class="btn ghost sm" data-a="applySelectedPromo" data-v="'+l.id+'">Uygula</button></div></div>';
  }
  if(pc.method==='cash'||pc.method==='deposit_cash'){
    const mine=side==='customer'?pc.customer_cash_confirmed_at:pc.pro_cash_confirmed_at;
    const other=side==='customer'?pc.pro_cash_confirmed_at:pc.customer_cash_confirmed_at;
    const done=!!pc.cash_confirmed_at;
    const verb=pc.method==='deposit_cash'?(side==='customer'?'Kalan nakdi ödedim':'Kalan nakdi aldım'):(side==='customer'?uiText('Nakit ödemeyi yaptım'):uiText('Nakit ödemeyi aldım'));
    if(review){
      const notice=tx?.needs_review?'Bu ödeme kaydı inceleme gerektiriyor. Destek ekibiyle iletişime geç.':'Ödeme durumu doğrulanamadı. Sayfayı yenile.';
      extra+='<div role="status" class="cash-state">'+uiText(notice)+'</div>';
    }else if(done&&pc.method==='cash'&&tx?.status==='paid')extra+='<div class="cash-state good" data-label>✓ Nakit ödeme iki tarafça onaylandı.</div>';
    else if(pc.method!=='cash'||!tx||tx.status!=='cash_pending'||Number(tx.cash_amount)<=0){
      extra+='<div class="cash-state">Bu ödeme planında nakit onayı kullanılamıyor.</div>';
    }else if(l.status!=='done'||D.workflows[l.id]?.state!=='completed'){
      extra+='<div class="cash-state">Nakit onayı iş tamamlandıktan sonra açılır.</div>';
    }else if(Math.round(Number(tx.cash_amount)*100)!==Math.round(final*100)){
      extra+='<div class="cash-state">Tutar değişti. Ödeme planını yenile.</div>';
    }else{
      if(mine&&other)extra+='<div class="cash-state good">✓ Nakit ödeme doğrulandı.</div>';
      else if(mine)extra+='<div class="cash-state">Sen onayladın. Karşı tarafın onayı bekleniyor.</div>';
      else if(other)extra+='<div class="cash-state">Karşı taraf onayladı. Sen de doğrula.</div>';
      extra+='<button class="btn ghost sm cash-confirm" data-a="confirmCash" data-v="'+l.id+'|'+Math.round(final*100)+'" '+(mine?'disabled':'')+'>'+verb+'</button>';
    }
  }
  return '<section class="payment-summary service-payment"><h2>Ödeme planı</h2><div><span>Hizmet bedeli</span><b>'+tl(q.price)+'</b></div>'+(d>0?'<div class="discount"><span>Promosyon indirimi</span><b>-'+tl(d)+'</b></div>':'')+'<div class="total"><span>Ödenecek tutar</span><b>'+tl(final)+'</b></div><p>'+pm.icon+' '+esc(uiText(pm.label))+(pc.method==='deposit_cash'&&pc.deposit_percent?' · %'+pc.deposit_percent+' ön ödeme':'')+'</p>'+extra+'</section>';
}
function paymentChoicePanel(l,q){
  if(!l||!q)return '';
  const methods=quotePayments(q),selected=S.payPick[q.id];
  return `<section class="payment-summary service-payment"><div><span>Seçilen uzman</span><b>✓ ${esc(prof(q.pro).name)}</b></div><div class="customer-pay"><h2>Ödeme yöntemini seç</h2><p class="hint">Uzmanın kabul ettiği bir yöntemi seçebilirsin. Beta döneminde kart ve ön ödeme tercihleri yalnızca ödeme planına kaydedilir.</p><div class="customer-pay-options">${methods.map(m=>`<button type="button" class="pay-choice" data-a="choosePay" data-v="${q.id}|${m}" aria-pressed="${selected===m}">${PAYMENTS[m].icon} ${uiText(PAYMENTS[m].label)}${m==='deposit_cash'&&quoteDeposit(q)?` · %${quoteDeposit(q)} ön ödeme`:''}</button>`).join('')}</div></div><button class="btn block" id="save-payment-${l.id}" data-a="savePayment" data-v="${l.id}">Ödeme tercihini kaydet</button></section>`;
}
const myQuote=id=>Object.values(D.quotes).find(q=>q.listing_id===id&&q.pro===uid());
const chosenQ=l=>l.chosen_quote?D.quotes[l.chosen_quote]:null;
function photoStrip(id,detail=false){const a=D.photos[id]||[];return a.length?`<div class="photo-strip ${detail?'detail':''}">${a.map(x=>`<img src="${esc(x.url)}" alt="İlan fotoğrafı" loading="lazy">`).join('')}</div>`:''}
function ago(t){
  const m=Math.floor((Date.now()-new Date(t).getTime())/60000);
  if(m<1)return 'şimdi';if(m<60)return m+' dk önce';
  const h=Math.floor(m/60);if(h<24)return h+' sa önce';
  return Math.floor(h/24)+' gün önce';
}
const canPub=d=>!!(d&&KAT[d.kat]&&d.sorunlar.length&&String(d.not||'').trim().length>=10&&ILLER.includes(d.city)&&districtsFor(d.city).includes(d.district));
const norm=s=>String(s||'').trim().toLocaleLowerCase('tr-TR');
const locText=l=>[l.neighborhood,l.district,l.city].filter(Boolean).join(', ')||l.area||'Konum belirtilmedi';
function locationMatch(l,p){return !!(p&&p.service_city&&norm(l.city)===norm(p.service_city));}

let tt;
function toast(m){const t=$('#toast');t.textContent=uiText(m);t.classList.add('show');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('show'),3400)}
function smoothTo(id,delay=40){
  setTimeout(()=>{
    const x=document.getElementById(id);
    if(x)x.scrollIntoView({behavior:'smooth',block:'start'});
  },delay);
}

function authMsg(e){
  const m=(e&&e.message||'').toLowerCase();
  if(m.includes('invalid login'))return 'E-posta veya şifre hatalı.';
  if(m.includes('already registered')||m.includes('already been registered'))return 'Kayıt işlemi tamamlanamadı. Giriş yapmayı veya doğrulama e-postasını tekrar istemeyi dene.';
  if(m.includes('not confirmed'))return 'E-postanı doğrulaman gerekiyor. Gelen kutusu ve spam klasörünü kontrol et.';
  if(m.includes('signup')&&m.includes('disabled'))return 'Yeni hesap oluşturma şu anda kapalı.';
  if(m.includes('email')&&m.includes('rate')||m.includes('over_email_send_rate_limit'))return 'Çok fazla e-posta istendi. Birkaç dakika sonra tekrar dene.';
  if(m.includes('rate limit')||m.includes('too many'))return 'Çok fazla deneme yapıldı. Birkaç dakika sonra tekrar dene.';
  if(m.includes('already confirmed'))return 'Bu e-posta zaten doğrulanmış olabilir. Giriş yapmayı dene.';
  if(m.includes('fetch')||m.includes('network'))return 'Sunucuya ulaşılamadı. İnternetini ve bağlantı ayarını kontrol et.';
  return 'İşlem yapılamadı. Bilgileri kontrol edip tekrar dene.';
}
const authRedirectUrl=()=>location.origin+location.pathname;
function errMsg(e){
  if(e?.code==='PT429')return uiText('İşlem sınırına ulaşıldı. Bir dakika sonra tekrar dene.');
  const m=(e&&e.message||'').toLowerCase();
  if(e?.code==='23505')return 'Bu kayıt zaten var. Sayfayı yenileyip kontrol et.';
  if(m.includes('fetch')||m.includes('network'))return 'Bağlantı yok gibi görünüyor. İnternetini kontrol et.';
  if(m.includes('row-level security')||m.includes('permission'))return 'Bu işlem için yetkin yok.';
  return 'Bir sorun oluştu. Tekrar dene.';
}

/* ---------- veri ---------- */
async function signListingPhotos(rows,current){
  if(!current())return [];
  const visible=new Map(rows.filter(row=>row.path).map(row=>[row.path,row.id]));
  const now=Date.now();
  const urls=new Map();
  for(const [path,item] of signedPhotos){
    if(!visible.has(path)||visible.get(path)!==item.id||item.until<=now)signedPhotos.delete(path);
    else urls.set(path,item.url);
  }
  const paths=[...visible.keys()].filter(path=>!urls.has(path));
  for(let offset=0;offset<paths.length;offset+=50){
    if(!current())return [];
    const batch=paths.slice(offset,offset+50);
    const {data,error}=await sb.storage.from('listing-photos').createSignedUrls(batch,600);
    if(!current())return [];
    if(error)continue;
    for(const item of data||[]){
      if(!item.error&&item.signedUrl&&batch.includes(item.path)){
        urls.set(item.path,item.signedUrl);
        signedPhotos.set(item.path,{id:visible.get(item.path),url:item.signedUrl,until:now+240000});
      }
    }
  }
  return rows.filter(row=>urls.has(row.path)).map(row=>({...row,url:urls.get(row.path)}));
}
// One request chain per session. A write during a read requires one trailing
// read so callers never treat the pre-write snapshot as their final result.
let refreshFlight=null;
function refresh(){
  const current=sessionGuard(),me=uid();
  if(!sb||!me)return Promise.resolve(false);
  if(refreshFlight?.current()){
    refreshFlight.again=true;
    return refreshFlight.promise;
  }
  const flight={current,again:false};
  refreshFlight=flight;
  flight.promise=(async()=>{
    let changed=false;
    try{
      do{
        flight.again=false;
        changed=await refreshSessionData(me,current)||changed;
      }while(flight.again&&current());
      return changed&&current();
    }catch(e){if(current())throw e;return false}
    finally{if(refreshFlight===flight)refreshFlight=null}
  })();
  return flight.promise;
}
// Counts follow the same RLS policies as message bodies. Each side can send ten.
async function offerCounts(ids,current){
  const rows=[];
  for(let i=0;i<ids.length;i+=40){
    const {data,error}=await sb.from('offer_thread_counts').select('*').in('quote_id',ids.slice(i,i+40));
    if(!current())return [];
    if(error)throw error;
    rows.push(...data);
  }
  return rows;
}
let offerChat=null;
async function mountOffer(){
  const log=$('[data-offer-log]');
  if(!log||!uid()){offerChat=null;return}
  const id=Number(log.dataset.offerLog);
  const info=D.preMsgs[id];
  if(!info){offerChat=null;return}
  const key=[id,info.latest,info.total].join(':');
  const current=sessionGuard();
  if(offerChat?.key!==key){
    offerChat={key,request:sb.from('preselection_messages').select('id,sender_id,body,created_at')
      .eq('quote_id',id).order('id',{ascending:false}).limit(20).then(({data,error})=>error?null:data.reverse(),()=>null)};
  }
  const chat=offerChat;
  const rows=await chat.request;
  if(!current()||offerChat!==chat||!log.isConnected)return;
  if(!rows){
    offerChat=null;
    log.innerHTML='<button type="button" class="btn ghost sm" data-a="openPreThread" data-v="'+id+'">'+uiText('Mesajlar alınamadı.')+' '+uiText('Tekrar dene')+'</button>';
    return;
  }
  log.innerHTML=conversationRows(rows,'sender_id',log.dataset.role,uiText('Henüz mesaj yok. Müşteri teklif hakkında soru sorabilir.'));
  log.scrollTop=log.scrollHeight;
}
async function refreshSessionData(me,current){
  const chk=r=>{if(r.error)throw r.error;return r.data||[]};
  const [mine,open,myq,nr,br]=await Promise.all([
    sb.from('listings').select('*').eq('owner',me).order('created_at',{ascending:false}).then(chk),
    sb.rpc('expert_job_pool').then(chk),
    sb.from('quotes').select('*').eq('pro',me).then(chk),
    sb.from('notifications').select('*').eq('user_id',me).order('created_at',{ascending:false}).limit(50),
    sb.from('user_blocks').select('blocked_id').eq('blocker_id',me)
  ]);
  if(!current())return false;
  const notifications=chk(nr);
  const blocks=chk(br).map(x=>x.blocked_id);
  const mineIds=mine.map(l=>l.id);
  const known=new Set([...mine,...open].map(l=>l.id));
  const extraIds=[...new Set(myq.map(q=>q.listing_id))].filter(i=>!known.has(i));
  const openIds=open.map(l=>l.id);
  const [qMine,extra,cnt]=await Promise.all([
    mineIds.length?sb.from('quotes').select('*').in('listing_id',mineIds).then(chk):[],
    extraIds.length?visibleListings(extraIds).then(chk):[],
    openIds.length?sb.from('quote_counts').select('*').in('listing_id',openIds).then(chk):[]
  ]);
  if(!current())return false;
  const listings={};[...mine,...open,...extra].forEach(l=>{listings[l.id]=l});
  const quotes={};[...qMine,...myq].forEach(q=>{quotes[q.id]=q});
  const quoteIds=Object.keys(quotes).map(Number);
  const counts={};cnt.forEach(c=>{counts[c.listing_id]=c.n});
  const pids=new Set([me,...(S.expertsLoaded?Object.keys(D.expertAuth):[])]);
  Object.values(quotes).forEach(q=>pids.add(q.pro));
  Object.values(listings).forEach(l=>pids.add(l.owner));
  const ids=[...pids];
  const partyIds=Object.values(listings).filter(l=>l.status!=='open'&&(l.owner===me||(quotes[l.chosen_quote]&&quotes[l.chosen_quote].pro===me))).map(l=>l.id);
  const listingIds=Object.keys(listings).map(Number);
  const [pr,st,pm,ph,pc,pt,ap,wf,sn,rv,vr,pa,cashReview]=await Promise.all([
    profileCards(ids).then(chk),
    sb.from('pro_stats').select('*').in('pro_id',ids).then(chk),
    offerCounts(quoteIds,current),
    listingIds.length?sb.from('listing_photos').select('id,listing_id,path,sort_order').in('listing_id',listingIds).order('sort_order').then(chk):[],
    listingIds.length?sb.from('listing_payment_choices').select('listing_id,quote_id,method,deposit_percent,promotion_id,discount_amount,customer_cash_confirmed_at,pro_cash_confirmed_at,cash_confirmed_at,created_at').in('listing_id',listingIds).then(chk):[],
    listingIds.length?sb.from('payment_transactions').select('id,listing_id,method,currency,gross_amount,discount_amount,payable_amount,deposit_percent,provider_amount,cash_amount,commission_percent,platform_commission_amount,partner_promo_contribution,provider,provider_status,status,paid_at,refunded_at,updated_at').in('listing_id',listingIds).then(chk):[],
    partyIds.length?sb.from('listing_appointments').select('id,listing_id,customer_id,professional_id,proposed_at,proposed_by,status,revision,confirmed_at,created_at,updated_at').in('listing_id',partyIds).then(chk):[],
    partyIds.length?sb.from('listing_workflows').select('listing_id,customer_id,professional_id,state,revision,updated_at,completed_at').in('listing_id',partyIds).then(chk):[],
    partyIds.length?sb.from('job_agreement_snapshots').select('listing_id,quote_id,customer_id,professional_id,category,service_problems,listing_description,quote_price,quote_eta,quote_note,quote_created_at,selected_at').in('listing_id',partyIds).then(chk):[],
    partyIds.length?sb.from('job_reviews').select('listing_id,customer_id,professional_id,rating,comment,created_at').in('listing_id',partyIds).then(chk):[],
    sb.from('professional_verifications').select('id,user_id,category,verification_type,document_type,status,review_note,reviewed_at,expires_at,created_at').eq('user_id',me).order('created_at',{ascending:false}).then(chk),
    sb.from('partners').select('id,name,slug,status,created_at,service_categories').eq('status','active').then(chk),
    partyIds.length?sb.rpc('cash_review_state',{p_ids:partyIds}).then(r=>r.error?[]:r.data||[]):[]
  ]);
  if(!current())return false;
  const photos={};
  {
    const signed=await signListingPhotos(ph,current);
    signed.forEach(x=>{(photos[x.listing_id]=photos[x.listing_id]||[]).push(x)});
  }
  if(!current())return false;
  const profiles={};pr.forEach(p=>{profiles[p.id]=p});
  const stats={};st.forEach(s=>{stats[s.pro_id]=s});
  const preMsgs={};pm.forEach(m=>{preMsgs[m.quote_id]=m});
  const paymentChoices={};pc.forEach(x=>{paymentChoices[x.listing_id]=x});
  const flags=new Map(cashReview.map(row=>[String(row.listing_id),row.needs_review]));
  const paymentRecords={};pt.forEach(x=>{paymentRecords[x.listing_id]={...x,needs_review:flags.get(String(x.listing_id))}});
  const appointments={};ap.forEach(x=>{appointments[x.listing_id]=x});
  const workflows={};wf.forEach(x=>{workflows[x.listing_id]=x});
  const snapshots={};sn.forEach(x=>{snapshots[x.listing_id]=x});
  const reviews={};rv.forEach(x=>{reviews[x.listing_id]=x});
  const partners={};pa.forEach(x=>{partners[x.id]=x});
  const sig=JSON.stringify({listings,quotes,counts,profiles,stats,preMsgs,paymentChoices,paymentRecords,appointments,workflows,snapshots,reviews,verifications:vr,partners,notifications,photos:Object.fromEntries(Object.entries(photos).map(([k,v])=>[k,v.map(x=>x.path)]))});
  const changed=sig!==D.sig;
  if(D.qMine!==undefined&&qMine.length>D.qMine)toast('Yeni teklif geldi');
  const mergedStats=S.expertsLoaded?{...(D.stats||{}),...stats}:stats;
  D={listings,mine,open,quotes,counts,profiles,expertAuth:D.expertAuth||{},stats:mergedStats,preMsgs,photos,paymentChoices,paymentRecords,appointments,workflows,snapshots,reviews,verifications:vr,partners,notifications,blocks,sig,qMine:qMine.length};
  if(profiles[me])S.profile=profiles[me];
  return changed;
}
async function boot(){
  const current=sessionGuard();
  S.loading=true;render();
  try{
    await refresh();
    if(!current())return;
    cleanupPhotos(current).catch(()=>{});
    const [ar,pc]=await Promise.all([sb.rpc('is_admin'),sb.rpc('my_partner_context')]);
    if(!current())return;
    S.isAdmin=!ar.error&&ar.data===true;
    S.partnerCtx=!pc.error&&Array.isArray(pc.data)&&pc.data.length?pc.data[0]:null;
  }catch(e){if(!current())return;console.error(e);S.bootError=errMsg(e)}
  S.loading=false;render();if(!S.bootError)subscribe();
}
let kickT;
function kick(){
  const current=sessionGuard();
  clearTimeout(kickT);
  kickT=setTimeout(async()=>{
    if(!current()||!S.user||S.busy||document.hidden||!navigator.onLine||document.activeElement?.matches('[id^="appointment-date-"],[id^="appointment-time-"]'))return;
    if(jobChat)void readChat(jobChat);
    try{if(await refresh()&&current())render()}catch(e){if(current())console.error(e)}
  },400);
}
let chan=null;
function subscribe(){
  if(!sb||!S.user)return;
  try{
    if(chan)sb.removeChannel(chan);
    const current=sessionGuard();
    const onChange=()=>{if(current())kick()};
    chan=sb.channel('ut-live')
      .on('postgres_changes',{event:'*',schema:'public',table:'listings'},onChange)
      .on('postgres_changes',{event:'*',schema:'public',table:'quotes'},onChange)
      .on('postgres_changes',{event:'*',schema:'public',table:'messages'},onChange)
      .on('postgres_changes',{event:'*',schema:'public',table:'notifications',filter:`user_id=eq.${uid()}`},onChange)
      .subscribe();
  }catch(e){console.error(e)}
}
function unsubscribe(){try{if(chan&&sb)sb.removeChannel(chan)}catch(e){}chan=null}

/* ---------- görünümler ---------- */
function pillMine(l){
  const n=qsOf(l.id).length;
  if(l.status==='done')return '<span class="pill">Tamamlandı</span>';
  if(l.status==='chosen')return '<span class="pill good">Uzman seçildi</span>';
  return n?`<span class="pill amber">${n} teklif geldi</span>`:'<span class="pill"><span class="dot sm"></span>Teklif bekleniyor</span>';
}
function ticket(l,o={}){
  const k=KAT[l.category]||{ad:'Diğer',ikon:'🛠️'};
  const title=esc((l.problems||[]).join(', '));
  return `<article class="ticket">
    <div class="stub"><span class="ico" aria-hidden="true">${iconFor(l.category)}</span><span class="kn">${esc(k.ad)}</span></div>
    <div class="tbody">
      <h3>${o.act?`<button class="stretch" data-a="${o.act}" data-v="${l.id}">${title}</button>`:title}</h3>
      ${l.note?`<p class="note">${esc(l.note)}</p>`:''}
      ${photoStrip(l.id)}
      <div class="meta"><span>📍 ${esc(locText(l))}</span><span>🕒 ${esc(l.when_text)}</span><span class="posted">${ago(l.created_at)}</span>${l.partner_id&&D.partners[l.partner_id]?`<span class="pill partner-pill">🤝 ${esc(D.partners[l.partner_id].name)}</span>`:''}${o.pill||''}</div>
      ${o.extra||''}
    </div></article>`;
}
const messageClock=()=>new Intl.DateTimeFormat(interfaceLanguage.locale(),{timeZone:'Europe/Istanbul',day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
function conversationRows(messages,senderKey,otherRole,empty){
  if(!messages.length)return `<p class="conversation-empty">${empty}</p>`;
  return messages.map(message=>{
    const mine=message[senderKey]===uid();
    const date=new Date(message.created_at||NaN);
    const time=Number.isFinite(date.getTime())?`<time datetime="${esc(date.toISOString())}">${esc(messageClock().format(date))}</time>`:'';
    return `<div class="conversation-row${mine?' mine':''}"><div class="conversation-bubble">
      <div class="conversation-meta"><strong>${mine?uiText('Sen'):uiText(otherRole)}</strong>${time}</div>
      <p>${esc(message.body)}</p></div></div>`;
  }).join('');
}
function conversationHeader(kind,partner,role,verified,back){
  return `<header class="conversation-head">${back}
    ${partner?`<span class="conversation-avatar" aria-hidden="true">${esc(initials(partner))}</span>`:''}
    <div><h3>${kind}</h3><p>${partner?`${role} · ${esc(partner)}`:role}</p>
    ${verified?'<small>Kimlik doğrulandı</small>':''}</div></header>`;
}
function conversationFeedback(key){
  const feedback=S.conversationFeedback;
  return feedback?.key===key?`<p class="conversation-error" role="alert">${esc(feedback.message)}</p>`:'';
}
let jobChat=null;
function paintChat(chat,older=false){
  const log=$('#msgs');
  if(!log||chat!==jobChat||log.dataset.job!==String(chat.id))return;
  const offset=log.scrollHeight-log.scrollTop;
  const follow=offset-log.clientHeight<40;
  const button=chat.error||chat.more?'<button type="button" class="btn ghost sm" data-a="chatHistory">'+uiText(chat.error?'Tekrar dene':'Önceki mesajlar')+'</button>':'';
  log.innerHTML=button+conversationRows(chat.rows,'sender',uiText(log.dataset.role),
    uiText(chat.error?'Mesajlar alınamadı.':chat.loaded?'Henüz mesaj yok. İşin ayrıntılarını burada konuşabilirsin.':'Mesajlar yükleniyor…'));
  log.scrollTop=older?Math.max(0,log.scrollHeight-offset):follow?log.scrollHeight:log.scrollTop;
}
async function readChat(chat,older=false){
  if(!chat||chat!==jobChat)return;
  if(chat.busy){if(!older)chat.again=true;return}
  const current=sessionGuard();
  chat.busy=true;
  const cursor=older?chat.rows[0]?.id:null;
  try{
    let q=sb.from('messages').select('id,sender,body,created_at').eq('listing_id',chat.id).order('id',{ascending:false}).limit(51);
    if(cursor)q=q.lt('id',cursor);
    const {data,error}=await q;
    if(!current()||chat!==jobChat)return;
    if(error)throw error;
    const page=data.slice(0,50).reverse();
    const prev=chat.rows;
    const wasError=chat.error;
    chat.error=false;chat.loaded=true;
    if(cursor){
      chat.rows=page.concat(prev);
      chat.more=data.length>50;
    }else{
      const join=page.length?prev.findIndex(x=>x.id===page[0].id):-1;
      chat.rows=join>0&&data.length>50?prev.slice(0,join).concat(page):page;
      if(join<=0||data.length<=50)chat.more=data.length>50;
      if(!wasError&&prev.length&&prev.length===chat.rows.length&&prev.at(-1).id===chat.rows.at(-1).id)return;
    }
    paintChat(chat,!!cursor);
  }catch{
    if(current()&&chat===jobChat){chat.error=true;chat.retryOlder=!!cursor;paintChat(chat)}
  }finally{
    chat.busy=false;
    if(chat.again&&current()&&chat===jobChat){chat.again=false;void readChat(chat)}
  }
}
function mountChat(){
  const log=$('#msgs');
  if(!log||!uid()){jobChat=null;return}
  const id=Number(log.dataset.job);
  if(!Number.isSafeInteger(id))return;
  if(jobChat?.id===id){paintChat(jobChat);return}
  jobChat={id,rows:[],loaded:false,more:false};
  paintChat(jobChat);
  void readChat(jobChat);
}
function chatBox(l,partner,canSend){
  const isCustomer=l.owner===uid();
  const other=D.profiles[isCustomer?chosenQ(l)?.pro:l.owner];
  const role=isCustomer?'Uzman':'Müşteri';
  const back='<button type="button" class="conversation-back" data-conversation-return data-local-aria-label="" aria-label="İş detayına dön">←</button>';
  return `<section class="chat modern-chat conversation" data-local-aria-label="" aria-label="Seçilmiş iş sohbeti">
    ${conversationHeader('İş sohbeti',other?.name?partner:'',role,other?.identity_verified,back)}
    <div class="conversation-log" id="msgs" data-job="${l.id}" data-role="${role}" role="log" data-local-aria-label="" aria-label="İş mesajları" tabindex="0"></div>
    ${canSend?`<div class="conversation-body">
      ${conversationFeedback('job:'+l.id)}
      <div class="conversation-composer"><input class="in" id="chat-input" data-local-aria-label="" aria-label="İş mesajı" data-local-placeholder="" placeholder="Mesajını yaz…" autocomplete="off" maxlength="1000"><button type="button" data-a="send" data-label>Gönder</button></div>
    </div>`:'<p class="conversation-notice" data-label>İş tamamlandı. Bu konuşma salt okunur.</p>'}
  </section>`;
}

function preselectionError(e){
  if(e?.code==='PT429')return errMsg(e);
  const m=String(e&&e.message||'').toLowerCase();
  if(m.includes('contact_forbidden'))return 'Uzman seçilmeden önce telefon, e-posta veya harici bağlantı paylaşamazsın.';
  if(m.includes('message_limit'))return 'Bu konuşmadaki 10 mesaj hakkını kullandın.';
  if(m.includes('message_length'))return 'Mesaj 1–500 karakter arasında olmalı.';
  if(m.includes('customer_must_start'))return 'Bu konuşmayı önce müşterinin başlatması gerekiyor.';
  if(m.includes('thread_closed'))return 'Uzman seçildiği için bu seçim öncesi konuşma kapandı.';
  if(m.includes('blocked'))return 'Bu kullanıcıyla mesajlaşamazsın.';
  if(m.includes('inactive'))return 'Hesap şu anda mesajlaşmaya uygun değil.';
  if(m.includes('forbidden')||m.includes('permission'))return 'Bu konuşmaya mesaj gönderme yetkin yok.';
  return 'Mesaj gönderilemedi. Tekrar dene.';
}
function preselectionThread(q,l){
  const info=D.preMsgs[q.id]||{},total=info.total||0,isCustomer=l.owner===uid(),isPro=q.pro===uid(),active=l.status==='open'&&!l.chosen_quote,opened=S.preThread===q.id;
  const title=active?'Teklif soru-cevap':'Seçim öncesi mesaj geçmişi';
  if(!opened){
    if(!total&&!(isCustomer&&active))return '';
    const label=total?(active?'Konuşmayı aç':title):'Soru sor';
    return `<button class="btn ghost block" data-a="openPreThread" data-v="${q.id}">${uiText(label)}${total?` · ${total.toLocaleString(interfaceLanguage.locale())}`:''}</button>`;
  }
  const started=info.started,canSend=active&&(isCustomer||(isPro&&started)),ownCount=info.own_count||0,remaining=Math.max(0,10-ownCount);
  const role=isCustomer?'Uzman':'Müşteri',other=D.profiles[isCustomer?q.pro:l.owner];
  const closedReason=!active?'Teklif aşaması sona erdi. Bu konuşma salt okunur.':!remaining?'Bu konuşmadaki 10 mesaj hakkını kullandın.':'Müşterinin konuşmayı başlatması bekleniyor.';
  const back='<button type="button" class="conversation-back prechat-close" data-a="closePreThread" data-local-aria-label="" aria-label="Teklife dön">←</button>';
  return `<section class="prechat conversation" aria-label="${uiText(title)}">
    ${conversationHeader(uiText(title),other?.name,uiText(role),other?.identity_verified,back)}
    <div class="conversation-log" data-offer-log="${q.id}" data-role="${role}" role="log" data-local-aria-label="" aria-label="Teklif mesajları" tabindex="0">${uiText(total?'Mesajlar yükleniyor…':'Henüz mesaj yok. Müşteri teklif hakkında soru sorabilir.')}</div>
    <div class="conversation-body">
      ${conversationFeedback('offer:'+q.id)}
      ${canSend&&remaining?`<div class="conversation-composer">
        <input class="in" id="pre-message-${q.id}" maxlength="500" autocomplete="off" data-local-aria-label="" aria-label="Teklif mesajı" aria-describedby="offer-chat-limit-${q.id}" data-local-placeholder="" placeholder="Kısa mesajını yaz…" value="${esc(S.preDrafts[q.id]||'')}"><button type="button" data-a="sendPreMessage" data-v="${q.id}" data-label>Gönder</button>
      </div><p class="conversation-limit" id="offer-chat-limit-${q.id}">${uiText("Kalan mesaj hakkın")} <bdi>${remaining.toLocaleString(interfaceLanguage.locale())}/${(10).toLocaleString(interfaceLanguage.locale())}</bdi></p>`:`<p class="conversation-notice">${uiText(closedReason)}</p>`}
      ${active?'<p class="conversation-help">Telefon, e-posta, sosyal medya hesabı veya harici bağlantı paylaşma.</p>':''}
    </div>
  </section>`;
}

const appointmentParts=d=>Object.fromEntries(new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Istanbul',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).formatToParts(d).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));
function appointmentInputValue(d){const p=appointmentParts(d);return `${p.year}-${p.month}-${p.day}T${p.hour}:${p.minute}`}
function appointmentDraft(id){
  const raw=S.appointmentDrafts[id];
  if(raw&&typeof raw==='object')return {date:String(raw.date||''),time:String(raw.time||'')};
  const m=String(raw||'').match(/^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})$/);
  return m?{date:m[1],time:m[2]}:{date:'',time:''};
}
function appointmentDraftValue(id){const d=appointmentDraft(id);return d.date&&d.time?`${d.date}T${d.time}`:''}
function appointmentIso(v){
  if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(String(v||'')))return null;
  const d=new Date(v+':00+03:00');
  return Number.isNaN(d.getTime())||appointmentInputValue(d)!==v?null:d.toISOString();
}
function appointmentText(v){
  const d=new Date(v);if(Number.isNaN(d.getTime()))return 'Geçersiz tarih';
  return new Intl.DateTimeFormat(interfaceLanguage.locale(),{timeZone:'Europe/Istanbul',dateStyle:'long',timeStyle:'short'}).format(d);
}
function appointmentError(e){
  const m=String(e&&e.message||'').toLocaleLowerCase('tr-TR');
  if(m.includes('değişti'))return 'Randevu bilgisi değişti. Güncel bilgiyi yükleyip tekrar dene.';
  if(m.includes('gelecekte')||m.includes('geçmiş'))return 'Gelecekte bir tarih ve saat seçmelisin.';
  if(m.includes('90 gün'))return 'Randevu en fazla 90 gün sonrası için seçilebilir.';
  if(m.includes('uzman seçilmiş'))return 'Randevu için önce uzman seçilmeli.';
  if(m.includes('yetkin')||m.includes('yalnız'))return 'Bu randevu işlemi için yetkin yok.';
  if(m.includes('bekleniyor'))return 'Diğer tarafın yanıtı bekleniyor.';
  if(m.includes('kesinleşmiş'))return 'Kesinleşmiş randevu bu ekrandan değiştirilemez.';
  return 'Randevu işlemi tamamlanamadı. Tekrar dene.';
}
let appointmentFeedback=null;
function showAppointmentError(id,message){
  appointmentFeedback={id,user:uid(),message};
}
function appointmentPicker(id,submitLabel){
  const draft=appointmentDraft(id),iso=appointmentIso(appointmentDraftValue(id));
  const min=appointmentInputValue(new Date()).slice(0,10);
  const max=appointmentInputValue(new Date(Date.now()+90*24*60*60*1000)).slice(0,10);
  return `<div class="appointment-picker">
    <div class="appointment-picker-grid">
      <label><span data-label>Tarih</span><input id="appointment-date-${id}" type="date" min="${min}" max="${max}" value="${esc(draft.date)}"></label>
      <label><span data-label>Saat</span><input id="appointment-time-${id}" type="time" step="300" value="${esc(draft.time)}"></label>
    </div>
    <p class="appointment-choice" id="appointment-choice-${id}" aria-live="polite">${iso?esc(appointmentText(iso))+' · ':''}${uiText('Türkiye saati')}</p>
    <button type="button" class="appointment-primary" data-a="proposeAppointment" data-v="${id}">${uiText(submitLabel)}</button>
  </div>`;
}
function appointmentSlot(a,label){
  const date=new Date(a.proposed_at);
  if(!a.proposed_at||!Number.isFinite(date.getTime()))return '<p class="appointment-feedback" data-label>Randevu zamanı görüntülenemiyor.</p>';
  const format=options=>new Intl.DateTimeFormat(interfaceLanguage.locale(),{timeZone:'Europe/Istanbul',...options}).format(date);
  return `<div class="appointment-slot">
    <div class="appointment-calendar" aria-hidden="true"><span>${format({month:'short'})}</span><b>${format({day:'numeric'})}</b></div>
    <div><h4>${uiText(label)}</h4><time datetime="${esc(a.proposed_at)}">${format({dateStyle:'long'})}</time>
      <p class="appointment-zone">${format({weekday:'long'})} · <strong>${format({timeStyle:'short'})}</strong> (${uiText('Türkiye saati')})</p></div>
  </div>`;
}
const appointmentIssues={cancel:'İptal talebi',reschedule:'Saat değişikliği',no_show:'Randevuya gelinmedi',dispute:'İşle ilgili uyuşmazlık'};
function appointmentCard(l,standalone=false){
  const a=D.appointments[l.id],q=chosenQ(l),isCustomer=l.owner===uid(),isPro=!!(q&&q.pro===uid());
  if(l.status!=='chosen'||!q||(!isCustomer&&!isPro))return '';
  const title=(l.problems||[]).join(', ')||KAT[l.category]?.ad||'İş detayı';
  let badge='Planlanacak',kind='',body='';
  if(!a||a.status==='released'){
    body=isCustomer?`<div class="appointment-section"><h4 data-label>İlk randevuyu öner</h4><p data-label>Uzmanın yanıtlaması için bir tarih ve saat seç.</p></div>${appointmentPicker(l.id,'Randevu öner')}`
      :'<div class="appointment-section"><h4 data-label>Müşterinin önerisi bekleniyor</h4><p data-label>Tarih ve saat önerildiğinde buradan yanıtlayabilirsin.</p></div>';
    if(a){badge='Randevu iptal edildi';body='<p data-label>İş devam ediyor. Müşteri yeni bir zaman önerebilir.</p>'+(isCustomer?appointmentPicker(l.id,'Randevu öner'):body)}
  }else if(a.status==='confirmed'){
    badge='Kesinleşti';kind='confirmed';
    body=appointmentSlot(a,'Kesinleşen randevu')+`<details class="appointment-alternative">
      <summary data-label>Randevu için destek al</summary>
      <p data-label>Destek talebi randevuyu değiştirmez veya iptal etmez.</p>
      ${Object.entries(appointmentIssues).map(([kind,title])=>`<button type="button" class="btn ghost sm" data-a="appointmentSupport" data-v="${l.id}|${a.revision}|${kind}">${uiText(title)}</button>`).join('')}
    </details>`;
  }else if(a.status==='awaiting_expert'||a.status==='awaiting_customer'){
    const waitingExpert=a.status==='awaiting_expert',canRespond=waitingExpert?isPro:isCustomer;
    kind='waiting';badge=canRespond?'Yanıtın bekleniyor':(waitingExpert?'Uzman yanıtlayacak':'Müşteri yanıtlayacak');
    body=appointmentSlot(a,waitingExpert?'Müşterinin önerdiği zaman':'Uzmanın önerdiği zaman');
    if(canRespond){
      const previous=document.getElementById('appointment-alternative-'+l.id);
      const open=previous?.open&&previous.dataset.user===uid();
      body+=`<div class="appointment-actions">
        <button type="button" class="appointment-primary" data-a="acceptAppointment" data-v="${l.id}|${a.revision}" data-label>Randevuyu kabul et</button>
        <details class="appointment-alternative" id="appointment-alternative-${l.id}" data-user="${esc(uid())}" ${open?'open':''}>
          <summary data-label>Başka zaman öner</summary>${appointmentPicker(l.id,'Öneriyi gönder')}
        </details></div>`;
    }
  }else{
    badge='Durum bilinmiyor';
  }
  const name=D.profiles[isCustomer?q.pro:l.owner]?.name;
  const badgeHtml=`<span class="appointment-status ${kind}">${uiText(badge)}</span>`;
  const header=standalone?`<button type="button" data-a="closeAppointment" data-local-aria-label aria-label="Aktif işime dön">←</button><h1 id="appointment-title-${l.id}" data-label>Randevu detayları</h1>`
    :`<h2 id="appointment-title-${l.id}" data-label>Randevu</h2>${badgeHtml}`;
  const error=appointmentFeedback?.id===l.id&&appointmentFeedback.user===uid()?appointmentFeedback.message:'';
  return `<section class="appointment-card" id="appointment-card-${l.id}" aria-labelledby="appointment-title-${l.id}" tabindex="-1">
    <header class="appointment-head">${header}</header>
    <div class="appointment-body"><div class="appointment-context">${standalone?badgeHtml:''}<h3>${esc(title)}</h3><p>${esc(locText(l))}</p>
      ${name?`<dl><dt data-label>${isCustomer?'Seçilen uzman':'Müşteri'}</dt><dd>${esc(name)}</dd></dl>`:''}
      ${l.when_text?`<dl><dt data-label>İlandaki zaman tercihi</dt><dd>${esc(l.when_text)}</dd></dl>`:''}</div>
      ${body}${error?`<p class="appointment-feedback" role="alert" tabindex="-1">${esc(uiText(error))}</p>`:''}
    </div></section>`;
}

const WORKFLOW_STATES=['awaiting_appointment','scheduled','en_route','in_progress','completion_requested','completed'];
const WORKFLOW_STEPS=['Uzman seçildi','Randevu','Yolda','İş başladı','Tamamlama','Tamamlandı'];
function agreementCard(l){
  const s=D.snapshots[l.id];if(!s)return '';
  return `<section class="agreement-card"><span class="section-kicker">Değiştirilemez kayıt</span><h2>Anlaşılan iş</h2><p class="muted small">Uzman seçildiği andaki ilan ve teklif özeti.</p><div class="agreement-grid"><div><span data-label>Hizmet</span><b>${esc(KAT[s.category]&&KAT[s.category].ad||s.category)}</b></div><div><span>Teklif</span><b>${tl(s.quote_price)}</b></div><div><span>İş kapsamı</span><b>${esc((s.service_problems||[]).join(', ')||'Belirtilmedi')}</b></div><div><span>Tahmini süre</span><b>${esc(s.quote_eta||'Belirtilmedi')}</b></div></div>${s.listing_description?`<p class="agreement-note"><b>İlan notu:</b> ${esc(s.listing_description)}</p>`:''}${s.quote_note?`<p class="agreement-note"><b>Teklif notu:</b> ${esc(s.quote_note)}</p>`:''}</section>`;
}
function workflowError(e){
  const m=String(e&&e.message||'').toLocaleLowerCase('tr-TR');
  if(m.includes('değişti'))return 'İş durumu değişti. Güncel bilgiyi yükleyip tekrar dene.';
  if(m.includes('uygun değil'))return 'İş henüz bu adıma geçmeye uygun değil.';
  if(m.includes('yetkin')||m.includes('taraflar'))return 'Bu işlem için yetkin yok.';
  if(m.includes('kaldırıldı'))return 'Güncel iş adımlarını kullanmalısın.';
  return 'İş durumu güncellenemedi. Tekrar dene.';
}
function reviewBox(l,isCustomer){
  const r=D.reviews[l.id];
  if(r)return `<div class="verified-review"><b>✓ Doğrulanmış iş yorumu · ${'★'.repeat(r.rating)}${'☆'.repeat(5-r.rating)}</b>${r.comment?`<p>${esc(r.comment)}</p>`:''}</div>`;
  if(!isCustomer)return '<p class="muted small">Müşteri henüz puan veya yorum bırakmadı.</p>';
  const d=S.reviewDrafts[l.id]||(S.reviewDrafts[l.id]={rating:0,comment:''});
  return `<div class="review-box"><b>Uzmanı puanla</b><p class="muted small">İş tamamlandı. Puan ve yorum isteğe bağlıdır ve ayrı kaydedilir.</p><div class="review-stars" role="group" data-local-aria-label="" aria-label="Puan seç">${[1,2,3,4,5].map(i=>`<button class="${i<=d.rating?'on':''}" data-a="setReviewRating" data-v="${l.id}|${i}" aria-label="${i} yıldız">★</button>`).join('')}</div><label class="lb" for="review-comment-${l.id}">Yorum (isteğe bağlı)</label><textarea class="in" id="review-comment-${l.id}" maxlength="1000" placeholder="Deneyimini paylaşabilirsin.">${esc(d.comment||'')}</textarea><button class="btn block" data-a="submitReview" data-v="${l.id}" ${d.rating?'':'disabled'}>Puanı ve yorumu gönder</button></div>`;
}
function workflowParts(l,labels=WORKFLOW_STEPS){
  const w=D.workflows[l.id],q=chosenQ(l);if(!w||!q)return '';
  const isCustomer=l.owner===uid(),isPro=q.pro===uid();if(!isCustomer&&!isPro)return '';
  const idx=WORKFLOW_STATES.indexOf(w.state);
  const steps=WORKFLOW_STEPS.map((x,i)=>`<div ${i===idx?'aria-current="step"':''} title="${x}" class="workflow-step ${i<=idx?'done':''}"><b>${i<idx?'✓':i+1}</b>${labels[i]}</div>`).join('');
  const copy={awaiting_appointment:['Randevu bekleniyor','Müşteri ve uzman kesin tarih/saat üzerinde anlaşmalı.'],scheduled:['Randevu kesinleşti','Uzman randevu zamanı geldiğinde yola çıktığını bildirebilir.'],en_route:['Uzman yolda','Uzman adrese doğru yola çıktığını bildirdi.'],in_progress:['İş başladı','Uzman iş üzerinde çalışıyor.'],completion_requested:['Uzman tamamlandığını bildirdi','İş ancak müşterinin onayıyla kesin olarak tamamlanır.'],completed:['İş tamamlandı','Müşteri işin tamamlandığını onayladı.']};
  const c=copy[w.state]||['İş durumu','Güncel durum yükleniyor.'];
  let action='';
  if(isPro&&w.state==='scheduled')action='<button class="btn block workflow-action" data-a="advanceWorkflow" data-v="'+l.id+'|en_route">Yola çıktım</button>';
  else if(isPro&&w.state==='en_route')action='<button class="btn block workflow-action" data-a="advanceWorkflow" data-v="'+l.id+'|in_progress">İşe başladım</button>';
  else if(isPro&&w.state==='in_progress')action='<button class="btn block workflow-action" data-a="advanceWorkflow" data-v="'+l.id+'|completion_requested">İşi tamamladım</button>';
  else if(isCustomer&&w.state==='completion_requested')action='<button class="btn block workflow-action" data-a="advanceWorkflow" data-v="'+l.id+'|completed">İşi tamamlandı olarak onayla</button>';
  return {steps,label:c[0],description:c[1],action,review:w.state==='completed'?reviewBox(l,isCustomer):''};
}
function workflowCard(l){
  const flow=workflowParts(l);
  if(!flow)return '';
  return `<section class="workflow-card"><span class="section-kicker">İş süreci</span><h2>Güncel durum</h2><div class="workflow-steps">${flow.steps}</div><div class="workflow-status"><strong>${esc(flow.label)}</strong>${esc(flow.description)}</div>${flow.action}${flow.review}</section>`;
}

function vSetup(){
  return `<div class="service-page setup-page"><div class="pagehead"><h1>Bağlantı ayarı</h1></div>
  <p class="lede">Uygulama henüz veritabanına bağlı değil. Supabase proje adresini ve genel (anon veya publishable) anahtarını gir.</p>
  <div class="field two">
    <div><label class="lb" for="s-url">Proje adresi</label><input class="in" id="s-url" inputmode="url" autocapitalize="off" autocomplete="off" placeholder="https://xxxx.supabase.co" value="${esc(S.cfgDraft.url)}"></div>
    <div><label class="lb" for="s-key">Genel anahtar</label><input class="in" id="s-key" autocapitalize="off" autocomplete="off" placeholder="eyJ... veya sb_publishable_..." value="${esc(S.cfgDraft.key)}"></div>
  </div>
  <button class="btn block" data-a="saveCfg" data-label>Kaydet</button>
  <p class="muted small">Gizli (service_role veya secret) anahtarı asla girme.</p></div>`;
}
function vGuest(){
  if(S.guestCat&&KAT[S.guestCat]){
    const v=KAT[S.guestCat];
    return `<section class="service-page guest-service-page"><button class="page-back" data-a="guestBack">← Tüm hizmetler</button><section class="create-head"><span class="eyebrow">${esc(v.grup)}</span><h1>${iconFor(S.guestCat)} ${esc(uiText(v.ad))}</h1><p>İhtiyacına uygun hizmeti seç, detayları incele. İlan vermek istediğinde ücretsiz hesap açabilirsin.</p></section><div class="field create-card"><h2 data-label>Hangi hizmete ihtiyacın var?</h2><div class="chips">${v.sorunlar.map(x=>`<button class="chip" data-a="guestService" data-v="${esc(x)}">${esc(uiText(x))}</button>`).join('')}</div></div><section class="trustbox"><div class="trusticon">✓</div><div><h3>${esc(uiText(v.ad))} için teklif al</h3><p>İşini anlat, uygun uzmanlardan gelen teklifleri karşılaştır.</p></div></section><button class="btn block" data-a="requireAuth" data-v="newIlan" data-label>Bu hizmet için ilan ver</button></section>`;
  }
  const q=(S.guestSearch||'').trim().toLocaleLowerCase('tr-TR');
  const matches=Object.entries(KAT).filter(([,v])=>!q||uiText(v.ad).toLocaleLowerCase('tr-TR').includes(q)||v.ad.toLocaleLowerCase('tr-TR').includes(q)||v.grup.toLocaleLowerCase('tr-TR').includes(q)||v.sorunlar.some(x=>uiText(x).toLocaleLowerCase('tr-TR').includes(q)||x.toLocaleLowerCase('tr-TR').includes(q)));
  const groups=[...new Set(matches.map(([,v])=>v.grup))];
  const sections=groups.map(g=>`<section class="home-section guest-group"><div class="home-title"><h2>${esc(uiText(g))}</h2></div><div class="homecats">${matches.filter(([,v])=>v.grup===g).map(([k,v])=>`<button class="homecat" data-a="guestCat" data-v="${k}"><span>${iconFor(k)}</span><b>${esc(uiText(v.ad))}</b><small>${q?esc(v.sorunlar.filter(x=>uiText(x).toLocaleLowerCase('tr-TR').includes(q)||x.toLocaleLowerCase('tr-TR').includes(q)).slice(0,2).join(' · ')):''}</small></button>`).join('')}</div></section>`).join('') || `<div class="empty"><span>⌕</span><h3 data-label>Hizmet bulunamadı</h3><p data-label>Başka bir hizmet adı veya sorun yazarak tekrar ara.</p></div>`;
  return `<div class="home-shell guest-home"><section class="hero"><picture style="display:contents"><source type="image/webp" sizes="(max-width: 767px) 360px, 440px" srcset="hero-person-480.webp 480w, hero-person-840.webp 840w, hero-person.webp 1316w"><img class="guest-hero-person" src="hero-person.png" alt="" aria-hidden="true" decoding="async"></picture><span class="hero-callout" aria-hidden="true">${document.documentElement.lang==='ar'?'قارن<br>العروض':'Teklifleri<br>karşılaştır'}</span><span class="hero-spark" aria-hidden="true"><i></i><i></i><i></i></span><div class="hero-copy"><h1>${uiText('İhtiyacın neyse,')}<br><em data-label>uzmanı burada.</em></h1><p data-label>Hizmetleri keşfet, ihtiyacını bul. İlan vermek istediğinde ücretsiz kayıt ol.</p><div class="hero-actions"><button class="hero-create" data-a="requireAuth" data-v="newIlan" data-label>İlan Oluştur</button></div></div></section><aside class="hero-proof" data-local-aria-label="" aria-label="Tamİşim güven özellikleri"><div><b data-label>Ücretsiz ilan</b><small data-label>İhtiyacını birkaç adımda yayınla.</small></div><div><b data-label>Teklifleri karşılaştır</b><small data-label>Fiyatı ve uzman profilini birlikte incele.</small></div><div><b data-label>Güvenli seçim</b><small data-label>Puan ve doğrulama bilgilerini gör.</small></div></aside>
  <div class="guest-catalog"><section class="home-section guest-catalog-title" id="guest-services"><div class="home-title"><h2>${q?uiText('Arama sonuçları'):uiText('Tüm kategoriler')}</h2><div class="guest-search-panel"><div class="searchbox"><label for="guest-search" data-local-aria-label="" aria-label="Hizmet ara">⌕</label><input id="guest-search" value="${esc(S.guestSearch)}" data-local-placeholder="" placeholder="Hizmet ara: su kaçağı, klima, boya..." autocomplete="off"></div></div></div></section>${sections}</div>
  <section class="steps"><h2 data-label>Nasıl çalışır?</h2><div><b>1</b><span><strong data-label>İhtiyacını anlat</strong><small data-label>Ücretsiz hesap açıp ilanını oluştur.</small></span></div><div><b>2</b><span><strong data-label>Teklifleri karşılaştır</strong><small data-label>Fiyat ve uzman profilini incele.</small></span></div><div><b>3</b><span><strong data-label>Uzmanını seç</strong><small data-label>Mesajlaş ve işini tamamla.</small></span></div></section>
  <section class="guest-convert">
    <span class="guest-convert-kicker" data-label>Başlamaya hazır mısın?</span>
    <h2 data-label>İşini birkaç dakikada yayınla.</h2>
    <p data-label>İlan vermek ücretsiz. Gelen teklifleri karşılaştır, sana uygun uzmanı seç.</p>
    <button class="guest-convert-primary" data-a="requireAuth" data-v="newIlan"><span>＋</span><b data-label>Ücretsiz ilan oluştur</b><i>→</i></button>
    <div class="guest-signin-row"><span data-label>Zaten Tamİşim hesabın var mı?</span><button data-a="showAuth">${uiText('Giriş yap')} <i>→</i></button></div>
  </section><nav class="guest-bottomnav" data-local-aria-label="" aria-label="Misafir alt menüsü"><button type="button" data-a="navHome" aria-current="page"><span aria-hidden="true">⌂</span><small data-label>Ana Sayfa</small></button><button type="button" data-a="showAuth"><span aria-hidden="true">▤</span><small data-label>İlanlarım</small></button><button type="button" data-a="showAuth"><span aria-hidden="true">♢</span><small data-label>Bildirimler</small></button><button type="button" data-a="showAuth"><span aria-hidden="true">○</span><small data-label>Profil</small></button></nav></div>`;
}
function vAuth(){
  const up=S.authMode==='up',fromListing=S.pendingAction==='newIlan',confirming=!!S.confirmationEmail;
  return `<div class="auth-shell ${confirming?'service-page':'auth-entry'}">
    ${confirming?`<button class="auth-back" data-a="backGuest">← <span data-label>Hizmetlere dön</span></button>
    <section class="auth-welcome"><span class="auth-kicker" data-label>E-posta doğrulama</span>
      <h1 data-label>E-postanı kontrol et</h1><p data-label>Hesabını kullanmadan önce e-posta adresini doğrulaman gerekiyor.</p>
    </section>`:`<button type="button" class="auth-close" data-a="backGuest" data-local-aria-label="" aria-label="Hizmetlere dön">×</button>
    <section class="auth-entry-hero">
      <picture style="display:contents"><source type="image/webp" sizes="(max-width: 767px) 360px, 440px" srcset="hero-person-480.webp 480w, hero-person-840.webp 840w, hero-person.webp 1316w"><img decoding="async" src="hero-person.png" alt=""></picture>
      <h1>${up?uiText('Tamİşim’e katıl'):(document.documentElement.lang==='ar'?'أهلاً بعودتك، <span>مختصّك هنا.</span>':'Tekrar<br> hoş geldin, <span data-label>uzmanın burada.</span>')}</h1>
      <p>${fromListing?uiText(up?'Hesabını oluştur; hazırladığın ilana kaldığın yerden devam et.':'İlanını yayınlamak için giriş yap; kaldığın yerden devam et.'):uiText('İlanlarını, tekliflerini ve mesajlarını tek yerden yönet.')}</p>
    </section>`}
    <section class="auth-card">
      ${fromListing?`<div class="auth-context"><span>✓</span><div><b data-label>İlanın hazır</b><small>${document.documentElement.lang==='ar'?'ستعود مباشرة إلى إنشاء الطلب بعد المتابعة.':(up?'Kayıttan':'Girişten')+' sonra doğrudan ilan oluşturma adımına geçeceksin.'}</small></div></div>`:''}
      <div class="auth-card-title"><h2>${confirming?uiText('Doğrulama bekleniyor'):up?uiText('Hesabını oluştur'):uiText('Giriş yap')}</h2></div>
      ${confirming?`<div class="auth-confirm"><p>${document.documentElement.lang==='ar'?'تم إرسال الرابط إلى':'Bağlantı'} <bdi>${esc(S.confirmationEmail)}</bdi>${document.documentElement.lang==='ar'?'.':' adresine gönderildi.'}</p><ul><li data-label>Gelen kutusu ile spam/junk klasörünü kontrol et.</li><li data-label>Bağlantıya tıkladıktan sonra Tamİşim’e dönüp giriş yap.</li></ul>${S.authErr?`<div class="err" role="alert">${esc(uiText(S.authErr))}</div>`:''}${S.authInfo?`<div class="info">${esc(uiText(S.authInfo))}</div>`:''}<button class="auth-primary" data-a="resendConfirmation" ${S.resendBusy?'disabled':''}><b data-label>${S.resendBusy?'Gönderiliyor…':'Doğrulama e-postasını tekrar gönder'}</b><span>↻</span></button><button class="auth-forgot" data-a="confirmationToLogin" data-label>Giriş ekranına dön</button></div>`:`
      <div class="auth-fields">
        ${up?`<label><span data-label>Adın</span><input class="in" id="au-name" autocomplete="name" data-local-placeholder="" placeholder="Adın veya işletme adın" value="${esc(S.auth.name)}"></label>`:''}
        <label for="au-email"><span data-label>E-posta</span><span class="auth-input"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="3"/><path d="m4 7 8 6 8-6"/></svg><input class="in" id="au-email" type="email" inputmode="email" autocapitalize="off" autocomplete="email" placeholder="ornek@email.com" value="${esc(S.auth.email)}"></span></label>
        <div><div class="field-caption"><label for="au-pass" data-label>Şifre</label>${up?'':'<button type="button" class="auth-forgot" data-a="forgotPass" data-label>Şifremi unuttum</button>'}</div>
          <div class="auth-input"><svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg><input class="in" id="au-pass" type="password" autocomplete="${up?'new-password':'current-password'}" data-local-placeholder="" placeholder="${up?'En az 6 karakter':'Şifren'}" value="${esc(S.auth.pass)}"><button type="button" class="auth-eye" data-local-aria-label="" aria-label="Şifreyi göster" aria-controls="au-pass" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="2.5"/><path class="eye-slash" d="m3 3 18 18"/></svg></button></div>
        </div>
      </div>
      ${S.authErr?`<div class="err" role="alert">${esc(uiText(S.authErr))}</div>`:''}
      ${S.authInfo?`<div class="info">${esc(uiText(S.authInfo))}</div>`:''}
      ${up?'<label class="terms-check"><input id="au-terms" type="checkbox" '+(S.auth.terms?'checked':'')+'> <span><button type="button" class="inline-link" data-a="legal" data-label>Kullanım Koşulları</button> '+uiText('ve')+' <button type="button" class="inline-link" data-a="legal" data-label>Gizlilik/KVKK bilgilendirmesini</button> '+uiText('okudum ve kabul ediyorum.')+'</span></label>':''}
      <button class="auth-primary" data-a="authGo"><b>${up?uiText('Ücretsiz kayıt ol'):uiText('Giriş yap')}</b><span>→</span></button>
      `}
    </section>
    ${confirming?'':`<section class="auth-switch">
      <div><b>${up?uiText('Zaten hesabın var mı?'):uiText('Tamİşim’de yeni misin?')}</b><small>${up?uiText('Hesabına güvenli şekilde giriş yap.'):uiText('Ücretsiz hesap aç ve ilan vermeye başla.')}</small></div>
      <button data-a="authMode">${up?uiText('Giriş yap'):uiText('Kayıt ol')} <span>→</span></button>
    </section>`}
    ${confirming?'':`<ul class="auth-benefits" data-local-aria-label="" aria-label="Tamİşim avantajları">
      <li><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 4h9l9 9-8 8-10-10Z"/><circle cx="8" cy="8" r="1"/></svg></i>${uiText('Ücretsiz ilan')}</li>
      <li><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v16m-5 2h10M3 6h18M5 6l-3 7h6L5 6Zm14 0-3 7h6l-3-7Z"/></svg></i>${uiText('Teklifleri karşılaştır')}</li>
      <li><i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 8 3v6c0 5-4 9-8 11-4-2-8-6-8-11V5Z"/><path d="m8.5 12 2.5 2.5 4.5-5"/></svg></i>${uiText('Güvenli seçim')}</li>
    </ul>`}
    ${up?'<p class="auth-beta-note" data-label>Beta döneminde gerçek kart tahsilatı aktif değildir.</p>':''}
  </div>`;
}
function supportTarget(x){
  if(!x.response_due_at)return '';
  const date=new Date(x.response_due_at);
  const formatted=date.toLocaleString(interfaceLanguage.locale(),{dateStyle:'medium',timeStyle:'short',timeZone:'Europe/Istanbul'});
  return '<p class="small"><strong>'+uiText(x.category==='safety'?'Güvenlik':'Destek')+' · '+uiText(date.getTime()<Date.now()?'Yanıt süresi aşıldı':'Yanıt hedefi')+'</strong> <bdi>'+esc(formatted)+'</bdi> · '+uiText('Türkiye saati')+'</p>';
}
function vSupport(){
  const rows=(S.supportRequests||[]).map(x=>`<article class="support-item"><div class="qhead"><div><h3>${esc(x.subject)}</h3>${x.appointment_listing_id?`<small>İş #${esc(x.appointment_listing_id)} · ${esc(uiText(appointmentIssues[x.appointment_issue]))}</small>`:''}<p class="muted small">${esc(uiText({general:'Genel',payment:'Ödeme',account:'Hesap',safety:'Güvenlik',technical:'Teknik',partner:'Partner'}[x.category]||x.category))} · ${ago(x.created_at)}</p></div><span data-label class="pill ${x.status==='resolved'||x.status==='closed'?'good':x.status==='in_progress'?'amber':''}">${x.status==='open'?'Açık':x.status==='in_progress'?'İnceleniyor':x.status==='resolved'?'Çözüldü':'Kapalı'}</span></div><p class="qnote">${esc(x.message)}</p>${x.admin_response?`<div class="support-reply"><b data-label>Tamİşim yanıtı</b><p>${esc(x.admin_response)}</p></div>`:''}</article>`).join('');
  return `<div class="service-page support-page"><button class="page-back" data-a="closeSupport" data-label>← Hesabıma dön</button>
  <div class="pagehead"><div><span class="eyebrow" data-label>Yardım</span><h1 data-label>Destek merkezi</h1><p class="lede" data-label>Teknik sorun, hesap, ödeme veya güvenlik konularını buradan iletebilirsin.</p></div><button class="btn ghost sm" data-a="supportRefresh" data-label>Yenile</button></div>
  <section class="legal-card support-form"><h2 data-label>Yeni destek talebi</h2>
    ${S.supportDraft.context?`<p>İş #${esc(S.supportDraft.context.appointment_listing_id)} · Randevu, destek talebiyle değişmez. <button class="link" data-a="clearSupportContext" data-label>Vazgeç</button></p>`:''}
    <label class="lb" for="sup-category" data-label>Konu</label><select class="in" id="sup-category"><option value="general" data-label>Genel</option><option value="technical" data-label>Teknik sorun</option><option value="account" data-label>Hesap</option><option value="payment" data-label>Ödeme</option><option value="safety" data-label>Güvenlik / şikâyet</option><option value="partner" data-label>Kurumsal partner</option></select>
    <label class="lb" for="sup-subject" data-label>Başlık</label><input class="in" id="sup-subject" maxlength="120" data-local-placeholder="" placeholder="Sorunu kısaca yaz" value="${esc(S.supportDraft.subject)}">
    <label class="lb" for="sup-message" data-label>Açıklama</label><textarea class="in" id="sup-message" maxlength="2000" data-local-placeholder="" placeholder="Ne olduğunu ve mümkünse hangi ekranda olduğunu anlat...">${esc(S.supportDraft.message)}</textarea>
    <button class="btn block" data-a="sendSupport" data-label>Destek talebi gönder</button>
  </section>
  <h2 data-label>Taleplerim</h2>${rows||'<div class="empty" data-label>Henüz destek talebin yok.</div>'}${S.supportMore?'<button class="btn ghost" data-a="moreSupport" data-label>Önceki talepleri göster</button>':''}</div>`;
}
function vLegal(){
  const back=S.user?'Hesabıma dön':'Hizmetlere dön';
  return `<div class="service-page legal-page"><button class="page-back" data-a="closeLegal">← ${back}</button>
  <div class="pagehead"><div><span class="eyebrow">Tamİşim Beta</span><h1 data-label>Yasal bilgiler & gizlilik</h1><p class="lede" data-label>Bu metinler beta kullanımını açıklar. Şirket ve ödeme kuruluşu devreye alındığında ticari unvan, adres ve ödeme hükümleri güncellenecektir.</p></div></div>
  <section class="legal-card"><h2 data-label>Kullanım Koşulları</h2><p data-label>Tamİşim, hizmet arayan kullanıcılarla bağımsız hizmet sağlayıcıları buluşturan bir platformdur. Kullanıcılar ilan, teklif ve mesaj içeriklerinden kendileri sorumludur.</p><p data-label>Beta döneminde kart tahsilatı aktif değildir. Uygulamada görünen kart tutarları yalnızca ödeme planı ve entegrasyon testleri içindir.</p><p data-label>Yanıltıcı ilan, sahte belge, taciz, hukuka aykırı hizmet veya başkasına ait bilgilerin izinsiz kullanımı yasaktır. Güvenlik ve kötüye kullanım halinde hesaplar kısıtlanabilir.</p></section>
  <section class="legal-card"><h2 data-label>Gizlilik / KVKK Bilgilendirmesi</h2><p data-label>Hesap oluşturduğunda e-posta, profil bilgileri, ilan/teklif içeriği, mesajlar, işlem kayıtları ve yüklediğin belgeler hizmetin çalışması, güvenlik, destek ve kötüye kullanımın önlenmesi amaçlarıyla işlenebilir.</p><p data-label>Doğrulama belgeleri müşterilere açık gösterilmez; inceleme amacıyla sınırlı tutulur. Ödeme sağlayıcısı bağlandığında kart verileri Tamİşim veritabanında tutulmayacak şekilde sağlayıcının güvenli altyapısı kullanılacaktır.</p><p data-label>Verilerine erişim, düzeltme ve silme talebini hesap bölümündeki araçlardan iletebilirsin. Yasal saklama yükümlülükleri doğarsa bazı kayıtlar gereken süre boyunca tutulabilir.</p></section>
  <section class="legal-card"><h2 data-label>Beta ve ödeme bilgilendirmesi</h2><p data-label>Tamİşim şu anda test/beta aşamasındadır. Gerçek kart tahsilatı kapalıdır. Nakit işaretlemeleri tarafların beyanına dayalı işlem kayıtlarıdır.</p><p data-label>Şirket ve ticari ödeme hesabı aktif olduğunda uygulamada işletme bilgileri, ödeme sağlayıcısı ve ilgili sözleşmeler güncellenecektir.</p></section></div>`;
}
function accountDraft(){
  const p=S.profile||{};
  return {
    name:p.name||'',title:p.title||'',bio:p.bio||'',
    services:(p.services||[]).join(', '),areas:(p.service_areas||[]).join(', '),
    city:p.service_city||'',districts:(p.service_districts||[]).join(', ')
  };
}
function phoneVerification(profile){
  if(profile.phone_verified)return '<p class="verify-status done" data-label>Telefon doğrulandı</p>';
  if(window.USTATEKLIF_CONFIG?.PHONE_VERIFICATION_ENABLED!==true)return '<p class="muted" data-label>Telefon doğrulama hizmeti şu anda kapalı.</p>';
  return S.phonePending
   ?`<div class="field"><label for="phone-code" data-label>SMS doğrulama kodu</label>
      <input id="phone-code" class="in" dir="ltr" inputmode="numeric" autocomplete="one-time-code" maxlength="12">
      <button class="btn" data-a="verifyPhone" data-label>Kodu doğrula</button>
      <button class="link" data-a="cancelPhone" data-label>Vazgeç</button></div>`
   :`<div class="field"><label for="phone-number" data-label>Ülke koduyla telefon numarası</label>
      <input id="phone-number" class="in" type="tel" dir="ltr" autocomplete="tel" maxlength="22" placeholder="+90…">
      <button class="btn" data-a="requestPhone" data-label>SMS kodu gönder</button></div>`;
}
function vAccount(){
  S.acct??=accountDraft();
  const p=S.profile||{}, name=p.name||'Profilim';
  const profileChecks=[S.acct.name,S.acct.title,S.acct.services,S.acct.city,S.acct.bio].map(x=>!!String(x||'').trim());
  const verificationChecks=[!!p.identity_verified,!!p.vocational_verified,!!p.business_verified];
  const completed=[...profileChecks,...verificationChecks].filter(Boolean).length;
  const pct=Math.round(completed/8*100);
  const verCount=verificationChecks.filter(Boolean).length;
  const expert=S.role==='usta',expertStats=stat(uid());
  const jobs=expert?expertStats.jobs:D.mine.filter(l=>l.status==='done').length;
  const rating=expertStats.rating==null?'—':Number(expertStats.rating).toLocaleString(interfaceLanguage.locale(),{maximumFractionDigits:1});
  const verRows=[
    {ok:p.identity_verified,title:'Kimlik',text:p.identity_verified?'Doğrulandı':'Doğrulanmadı'},
    {ok:p.vocational_verified,title:'Mesleki belge',text:p.vocational_verified?'Doğrulandı':'Doğrulanmadı'},
    {ok:p.business_verified,title:'İşletme',text:p.business_verified?'Doğrulandı':'Doğrulanmadı'}
  ].map(x=>`<div class="verify-status ${x.ok?'done':''}"><span class="verify-ico">${x.ok?'✓':'○'}</span><div><b data-label>${x.title}</b><small data-label>${x.text}</small></div></div>`).join('');
  return `<div class="account-page service-page">
    <section class="account-cover">
      <div class="account-avatar">${esc(initials(name))}</div>
      <div class="account-cover-copy"><h1>${esc(name)}</h1><p>${uiText(expert?'Uzman':'Müşteri')}${p.title?' · '+esc(p.title):''}</p></div>
      <div class="account-stats">
        <div><b>${esc(jobs||0)}</b><small data-label>Tamamlanan</small></div>
        <div><b>${expert?rating:D.mine.length}</b><small data-label>${expert?'Puan':'İlanlarım'}</small></div>
        <div><b>${verCount}/3</b><small data-label>Doğrulama</small></div>
      </div>
    </section>

    <section class="account-section">
      <div class="account-section-head"><h2 data-label>Profil bilgileri</h2><div class="profile-score"><b>%${pct}</b><small data-label>tamamlandı</small></div><p data-label>Hizmet verdiğin bölgeyi ve kendini tanıt.</p></div>
      <div class="account-form">
        <div class="account-form-grid">
          <label><span data-label>Hizmet verdiğin il</span><select class="in" id="ac-city"><option value="" data-label>İl seç</option>${ILLER.map(x=>`<option value="${esc(x)}" ${S.acct.city===x?'selected':''}>${esc(x)}</option>`).join('')}</select></label>
          <label><span data-label>İlçeler</span><input class="in" id="ac-districts" maxlength="400" placeholder="Yenişehir, Mezitli..." value="${esc(S.acct.districts)}"><small data-label>Boş bırakırsan tüm il kabul edilir.</small></label>
        </div>
        <label><span data-label>Kendini ve hizmetini tanıt</span><textarea class="in" id="ac-bio" maxlength="600" data-local-placeholder="" placeholder="Deneyimini, çalışma şeklini ve müşterinin bilmesini istediğin noktaları yaz...">${esc(S.acct.bio)}</textarea><small data-label>En iyi profiller kısa, net ve güven veren açıklamalar kullanır.</small></label>
        <details class="account-extra"${S.acct.name.trim().length<2?' open':''}>
          <summary data-label>Ad, uzmanlık ve hizmetler</summary>
        <label><span data-label>Adın / işletme adın</span><input class="in" id="ac-name" maxlength="80" value="${esc(S.acct.name)}" data-local-placeholder="" placeholder="Adın veya işletme adın"></label>
        <label><span data-label>Kısa uzmanlık başlığı</span><input class="in" id="ac-title" maxlength="100" data-local-placeholder="" placeholder="Örn. Klima ve soğutma uzmanı" value="${esc(S.acct.title)}"></label>
        <label><span data-label>Verdiğin hizmetler</span><input class="in" id="ac-services" maxlength="300" data-local-placeholder="" placeholder="Klima bakımı, montaj, gaz dolumu" value="${esc(S.acct.services)}"><small data-label>Hizmetleri virgülle ayır.</small></label>
        </details>
      </div>
      <button class="btn block account-save" data-a="saveAcct" data-label>Değişiklikleri kaydet</button>
    </section>

    <section class="account-section verification-section">
      <div class="account-section-head"><h2 data-label>Güven & doğrulama</h2><b class="verify-count">${verCount}/3</b></div>
      <progress class="verification-progress" value="${verCount}" max="3" data-local-aria-label="" aria-label="Tamamlanan doğrulamalar"></progress>
      <div class="verify-status-list">${verRows}</div>
      ${phoneVerification(p)}

      <p class="privacy-note" data-label>Beta süresince yeni belge alımı kapalıdır.</p>

      <div class="verify-history compact"><div class="subsection-title"><h3 data-label>Başvurularım</h3><button class="link" data-a="syncVerify" data-label>Yenile</button></div>${(D.verifications||[]).length?(D.verifications||[]).map(v=>`<div class="verify-row"><div><b>${esc(VERIFY_TYPES[v.verification_type]||v.verification_type)}</b><small>${esc(verifyCategoryLabel(v.category))} · ${esc(v.document_type)}</small></div><span class="pill ${v.status==='approved'?'good':v.status==='pending'?'amber':''}">${esc(VERIFY_STATUS[v.status]||v.status)}</span></div>`).join(''):'<p class="empty-inline" data-label>Henüz belge göndermedin.</p>'}</div>
    </section>

    <section class="account-section account-settings">
      <div class="account-section-head"><h2 data-label>Hesap & destek</h2><p data-label>Destek, yasal bilgiler ve hesap işlemleri.</p></div>
      ${S.partnerCtx?'<button class="account-menu-row" data-a="partnerPanel"><span class="menu-icon">▦</span><span><b>Kurumsal partner paneli</b><small>Partner performansı ve işler</small></span><i>›</i></button>':''}
      ${S.isAdmin?'<button class="account-menu-row" data-a="admin"><span class="menu-icon">⚙</span><span><b data-label>Yönetici paneli</b><small data-label>Operasyon ve moderasyon</small></span><i>›</i></button>':''}
      <button class="account-menu-row" data-a="support"><span class="menu-icon">?</span><span><b data-label>Destek merkezi</b><small data-label>Bir sorun bildir veya yardım iste</small></span><i>›</i></button>
      <button class="account-menu-row" data-a="legal"><span class="menu-icon">§</span><span><b data-label>Yasal bilgiler & gizlilik</b><small data-label>Kullanım ve veri politikaları</small></span><i>›</i></button>
      <button class="account-menu-row danger" data-a="requestDeletion"><span class="menu-icon">×</span><span><b data-label>Hesap silme talebi</b><small data-label>Hesap kapatma sürecini başlat</small></span><i>›</i></button>
    </section>

    <button class="btn block ghost account-logout" data-a="logout" data-label>Çıkış yap</button>
    <p class="account-install-note" data-label>Tamİşim’i uygulama gibi kullanmak için tarayıcı menüsünden “Ana ekrana ekle” seçeneğini kullanabilirsin.</p>
  </div>`;
}
/* müşteri */
function vList(){
  const popular=['boya','tesisat','elektrik','klima','temizlik','nakliyat','mobilya','oto'];
  const cats=popular.map(k=>{const v=KAT[k];return `<button class="homecat" data-a="quickCat" data-v="${k}"><span>${iconFor(k)}</span><b>${esc(uiText(v.ad))}</b></button>`}).join('');
  if(S.navSection==='jobs'){
    const jobs=D.mine.length?D.mine.map(l=>ticket(l,{act:chosenQ(l)?'openActive':'open',pill:pillMine(l)})).join(''):'<div class="empty jobs-empty"><span>▤</span><h3 data-label>Henüz ilanın yok</h3><p data-label>İlk ilanını ver, uygun uzmanlardan teklifler almaya başla.</p><button class="btn sm" data-a="newIlan" data-label>İlk ilanımı ver</button></div>';
    return `<div class="home-shell customer-home"><section class="myjobs service-page jobs-page" id="myjobs"><div class="home-title"><div><span class="section-kicker">Hesabım</span><h2 data-label>İlanlarım</h2></div><button class="btn sm" data-a="newIlan">+ İlan ver</button></div><div class="jobcount">${D.mine.length} ilan</div>${jobs}</section></div>`;
  }
  const recent=D.mine.slice(0,3).map(l=>{
    const category=KAT[l.category]?.ad||'İlan';
    const title=(l.problems||[]).join(', ')||category;
    return `<button class="client-job" data-a="${chosenQ(l)?'openActive':'open'}" data-v="${l.id}">
      <span><b>${esc(title)}</b><small>${esc(locText(l))}</small></span>
      ${pillMine(l)}<span aria-hidden="true">›</span></button>`;
  }).join('');
  return `<div class="home-shell customer-home client-landing">
    <section class="client-welcome"><picture style="display:contents"><source type="image/webp" sizes="(max-width: 767px) 360px, 440px" srcset="hero-person-480.webp 480w, hero-person-840.webp 840w, hero-person.webp 1316w"><img decoding="async" src="hero-person.png" alt=""></picture>
      <h1><span data-label>Hoş geldin,</span><br><em data-label>uzmanın burada.</em></h1><p data-label>İhtiyacını paylaş, gelen teklifleri karşılaştır.</p>
      <button class="welcome-action" data-a="newIlan"><span aria-hidden="true">＋</span> <span data-label>İlan Oluştur</span> <span aria-hidden="true">→</span></button>
    </section>
    <section class="client-section"><header><h2 data-label>İlanlarım</h2><button data-a="navJobs" data-label>Tüm ilanlarım →</button></header>
      <div class="client-activity">${recent||'<div class="client-empty"><b data-label>Henüz ilanın yok</b><p data-label>İlk ilanını oluşturduğunda gelen teklifleri buradan takip edebilirsin.</p></div>'}</div>
    </section>
    <section class="client-section client-services"><header><h2 data-label>Popüler hizmetler</h2><button data-a="newIlan" data-label>Tümünü gör →</button></header>
      <div class="homecats">${cats}</div>
    </section></div>`;
}
function detailPromptFor(k){
  if(document.documentElement.lang==='ar')return ['صف العمل المطلوب بمزيد من التفاصيل','اذكر مكان المشكلة ومدتها وأي تفاصيل تساعد المختص في تقديم عرض.'];
  const m={
    boya:['Boya işini biraz daha anlat','Boyanacak alan yaklaşık kaç m²? Duvarların durumu nasıl? Renk ve eşya durumunu belirt.'],
    tesisat:['Tesisat sorununu biraz daha anlat','Sorun nerede ve ne zamandır var? Kaçak, tıkanıklık veya arızanın belirtilerini yaz.'],
    elektrik:['Elektrik işini biraz daha anlat','Yapılacak işi, adetleri ve elektrik/pano durumunu belirt.'],
    mobilya:['Mobilya işini biraz daha anlat','Mobilya türü, ölçü, marka/model ve eksik parçaları belirt.'],
    fayans:['Fayans işini biraz daha anlat','Alanı, yaklaşık m² bilgisini, söküm ve malzeme durumunu belirt.'],
    klima:['Klima ihtiyacını biraz daha anlat','Marka/model, sorun, hata kodu ve montaj/bakım detayını belirt.'],
    beyaz:['Cihaz sorununu biraz daha anlat','Cihaz, marka/model, yaklaşık yaş ve hata belirtisini yaz.'],
    kombi:['Kombi sorununu biraz daha anlat','Marka/model, basınç, hata kodu, ısıtma veya sıcak su sorununu yaz.'],
    elektronik:['Elektronik ihtiyacını biraz daha anlat','Cihaz, marka/model, bağlantı veya arıza detayını yaz.'],
    lastik:['Lastik / jant ihtiyacını biraz daha anlat','Araç modeli, lastik ölçüsü ve ihtiyaç duyulan işlemi belirt.'],
    oto:['Araç ihtiyacını biraz daha anlat','Araç marka/model/yıl ve arıza ya da bakım ihtiyacını belirt.'],
    temizlik:['Temizlik ihtiyacını biraz daha anlat','Alan, oda veya m², eşya durumu ve özel temizlik isteklerini belirt.'],
    nakliyat:['Taşıma işini biraz daha anlat','Nereden nereye, eşya miktarı, kat/asansör ve paketleme bilgisini yaz.'],
    bahce:['Bahçe işini biraz daha anlat','Bahçe büyüklüğü ve budama, biçme, temizlik veya düzenleme ihtiyacını yaz.'],
    ozelders:['Ders ihtiyacını biraz daha anlat','Seviye, hedef, ders sıklığı ve online/yüz yüze tercihini belirt.'],
    guzellik:['Bakım ihtiyacını biraz daha anlat','İstenen uygulama, model/renk, özel gün ve hizmet yeri detayını yaz.'],
    kucukisler:['Montaj / küçük işi biraz daha anlat','İş, adet, ölçü, yüzey ve mevcut aparat bilgilerini belirt.'],
    evcilhayvan:['Evcil hayvan ihtiyacını biraz daha anlat','Tür, yaş, karakter, süre ve bakım ihtiyacını belirt.'],
    diger:['İhtiyacını biraz daha anlat','İşi, ölçü, adet, süre ve özel durumları açıkça anlat.']
  };return m[k]||['İşi biraz daha anlat','Yapılmasını istediğin işi ve önemli detayları yaz.'];
}
const publishText=(tr,ar)=>document.documentElement.lang==='ar'?ar:tr;
// Client preflight only. Storage must enforce its own content and quota rules.
async function uploadExtension(file,allowPdf=false){
  if(!file||!file.size||file.size>8*1024*1024)return null;
  try{
    const bytes=new Uint8Array(await file.slice(0,12).arrayBuffer());
    const starts=(...prefix)=>prefix.every((v,i)=>bytes[i]===v);
    const text=String.fromCharCode(...bytes);
    if(allowPdf&&file.type==='application/pdf'&&text.startsWith('%PDF-'))return 'pdf';
    let ext;
    if(file.type==='image/jpeg'&&starts(255,216,255))ext='jpg';
    if(file.type==='image/png'&&starts(137,80,78,71,13,10,26,10))ext='png';
    if(file.type==='image/webp'&&text.startsWith('RIFF')&&text.slice(8)==='WEBP')ext='webp';
    if(!ext)return null;
    const image=await createImageBitmap(file);
    image.close();
    return ext;
  }catch{return null}
}
async function preparePhoto(file){
  const image=await createImageBitmap(file);
  try{
    const scale=Math.min(1,1280/Math.max(image.width,image.height));
    const canvas=document.createElement('canvas');
    canvas.width=Math.max(1,Math.round(image.width*scale));
    canvas.height=Math.max(1,Math.round(image.height*scale));
    const ctx=canvas.getContext('2d');
    ctx.fillStyle='#fff';
    ctx.fillRect(0,0,canvas.width,canvas.height);
    ctx.drawImage(image,0,0,canvas.width,canvas.height);
    return await new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(Error('JPEG')),'image/jpeg',0.88));
  }finally{image.close()}
}
async function cleanupPhotos(current){
  const {data,error}=await sb.rpc('stale_listing_uploads');
  if(error||!current())return;
  const paths=(data||[]).map(x=>x.path).filter(p=>p?.startsWith(uid()+'/'));
  if(paths.length)await sb.storage.from('listing-photos').remove(paths);
}
async function uploadListingPhoto(owner,id,photo,i,current){
  const f=await preparePhoto(photo.file),bytes=await crypto.subtle.digest('SHA-256',await f.arrayBuffer());
  const digest=Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('');
  const ext=f.type==='image/jpeg'?'jpg':f.type.split('/')[1];
  // Reselecting files in a different order after reload must reuse the same paths.
  const path=`${owner}/${id}/beta-${digest}.${ext}`;
  if(!current())return;
  const up=await sb.storage.from('listing-photos').upload(path,f,{contentType:f.type,upsert:false});
  if(!current())return;
  // The previous upload may have succeeded even if its response was lost.
  if(up.error){
    if(up.error.error!=='Duplicate'&&String(up.error.statusCode)!=='409')throw up.error;
    const check=await sb.storage.from('listing-photos').createSignedUrl(path,60);
    if(check.error||!check.data?.signedUrl)throw up.error;
    if(!current())return;
  }
  const checked=await sb.functions.invoke('check-listing-photo',{body:{path}});
  if(!current())return;
  if(checked.error||checked.data?.verified!==true)throw Error('Fotoğraf doğrulanamadı.');
  // Never delete an object after an ambiguous metadata response.
  const pr=await sb.from('listing_photos').upsert({listing_id:id,owner,path,sort_order:i},{onConflict:'path',ignoreDuplicates:true});
  if(pr.error)throw pr.error;
  photo.saved=true;
}
function vNew(){
  const d=S.draft||blankDraft(),step=Math.min(6,Math.max(1,Number(S.createStep)||1)),q=S.catSearch.trim().toLocaleLowerCase('tr-TR'),prompt=detailPromptFor(d.kat);
  if(S.user&&d.failedPhotos?.length)return `<section class="create-flow" data-step="6">
    <div class="field create-card" role="status"><h2>${publishText("İlanın yayında","طلبك منشور")}</h2>
    <p>${publishText("Yüklemesi doğrulanamayan fotoğraflar","تعذّر تأكيد رفع الصور التالية")} · ${d.failedPhotos.join(', ')}</p></div>
    <div class="create-actions"><button class="btn ghost" data-a="publish" data-v="skip">${publishText("İlana git","عرض الطلب")}</button>
    <button class="btn" id="pub" data-a="publish" ${canPub(d)&&!S.busy?'':'disabled'}>${publishText("Tekrar dene","أعد المحاولة")}</button></div></section>`;
  const entries=Object.entries(KAT).filter(([,v])=>!q||uiText(v.ad).toLocaleLowerCase('tr-TR').includes(q)||v.ad.toLocaleLowerCase('tr-TR').includes(q)||v.grup.toLocaleLowerCase('tr-TR').includes(q)||v.sorunlar.some(x=>uiText(x).toLocaleLowerCase('tr-TR').includes(q)||x.toLocaleLowerCase('tr-TR').includes(q)));
  const groups=[...new Set(entries.map(([,v])=>v.grup))];
  const cats=groups.map(g=>`<div class="catgroup"><h3>${esc(uiText(g))}</h3><div class="cats">${entries.filter(([,v])=>v.grup===g).map(([k,v])=>`<button class="cat" data-a="pickKat" data-v="${k}" aria-pressed="${d.kat===k}"><span class="ico" aria-hidden="true">${iconFor(k)}</span>${esc(uiText(v.ad))}</button>`).join('')}</div></div>`).join('');
  let body='';
  if(step===1)body=`<div class="field create-card"><span class="stepno">1</span><h2 data-label>Ne yaptırmak istiyorsun?</h2><p class="hint" data-label>Kategori veya hizmet adıyla ara.</p><input class="in" id="cat-search" value="${esc(S.catSearch)}" placeholder="Örn. boya, su kaçağı, lastik..." autocomplete="off"><div class="catresults">${cats||'<div class="empty" data-label>Aramana uygun hizmet bulunamadı.</div>'}</div></div>`;
  if(step===2)body=`<div class="field create-card step-two-card"><span class="stepno">2</span><h2 data-label>Hangi hizmete veya soruna ihtiyacın var?</h2><p class="hint" data-label>Birden fazla seçebilirsin.</p><div class="chips">${d.kat?KAT[d.kat].sorunlar.map(x=>`<button class="chip" data-a="toggleSorun" data-v="${esc(x)}" aria-pressed="${d.sorunlar.includes(x)}">${esc(uiText(x))}</button>`).join(''):''}</div></div>`;
  if(step===3)body=`<div class="field create-card step-three-card"><span class="stepno">3</span><label class="lb" for="d-not">${prompt[0]}</label><p class="hint" data-label>Açık adresini ve iletişim bilgilerini açıklamaya yazma.</p><textarea class="in" id="d-not" maxlength="500" placeholder="${esc(prompt[1])}">${esc(d.not)}</textarea><span class="lb" data-label>Ne zaman gelsin?</span><div class="chips">${ZAMAN.map(z=>`<button class="chip" data-a="zaman" data-v="${z}" aria-pressed="${d.zaman===z}">${uiText(z)}</button>`).join('')}</div></div>`;
  if(step===4)body=`<div class="field create-card v1c-final-card"><span class="stepno">4</span><h2>Fotoğraf ekle <small class="optional" data-label>İsteğe bağlı</small></h2><p class="hint" data-label>İlan başına 5, hesap başına toplam 25 fotoğraf, her biri en fazla 8 MB. Fotoğraflarda telefon, açık adres veya kimlik bilgisi paylaşma.</p>${S.user?`<p class="hint">Sayfayı yenilersen fotoğrafları yeniden eklemen gerekir.</p><div class="photo-picker"><label class="uploadbox" for="d-photos">📷 Fotoğraf seç<input id="d-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple></label>${d.photos.length?`<div class="photo-grid">${d.photos.map((x,i)=>`<div class="photo-thumb"><img src="${esc(x.preview)}" alt="Seçilen fotoğraf ${i+1}"><button type="button" data-a="removePhoto" data-v="${i}" data-local-aria-label="" aria-label="Fotoğrafı kaldır">×</button></div>`).join('')}</div>`:''}</div>`:'<div class="guest-photo-note">Fotoğrafları giriş yaptıktan sonra ekleyebilirsin. Taslağın kaybolmayacak.</div>'}</div>`;
  if(step===5){const districts=districtsFor(d.city);body=`<div class="field create-card v1c-final-card location-card"><span class="stepno">5</span><h2 data-label>Nerede?</h2><p class="hint">İl ve ilçe standart listeden seçilir; mahalle isteğe bağlıdır.</p><div class="field two"><div><label class="lb" for="d-city" data-label>İl</label><select class="in" id="d-city"><option value="" data-label>İl seç</option>${ILLER.map(x=>`<option value="${esc(x)}" ${d.city===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div><label class="lb" for="d-district" data-label>İlçe</label><select class="in" id="d-district" ${d.city?'':'disabled'}><option value="" data-label>İlçe seç</option>${districts.map(x=>`<option value="${esc(x)}" ${d.district===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div><div><label class="lb" for="d-neighborhood">Mahalle <small class="optional" data-label>İsteğe bağlı</small></label><input class="in" id="d-neighborhood" maxlength="100" value="${esc(d.neighborhood)}" placeholder="Örn. Güzelyalı" autocomplete="address-level3"></div></div></div>`}
  if(step===6)body=`<div class="field create-card v1c-final-card review-card"><span class="stepno">6</span><h2 data-label>Kontrol et ve yayınla</h2><div class="create-review"><div class="create-review-row"><small data-label>Hizmet</small><b>${esc(KAT[d.kat]?.ad||'—')} · ${esc(d.sorunlar.join(', '))}</b></div><div class="create-review-row"><small data-label>Detay ve zaman</small><b>${esc(d.not)} · ${esc(d.zaman)}</b></div><div class="create-review-row"><small data-label>Konum</small><b>${esc([d.neighborhood,d.district,d.city].filter(Boolean).join(', '))}</b></div><div class="create-review-row"><small data-label>Fotoğraf</small><b>${S.user?d.photos.length+' fotoğraf':`Girişten sonra eklenebilir`}</b></div></div></div>${draftExpertPreview(d)}`;
  const nextLabel=step===5?uiText('Kontrol et'):step===6?'':uiText('Devam');
  const actions=step===6?`<div class="create-actions"><button class="btn ghost" data-a="createPrev" data-label>Geri</button>${S.user?`<button class="btn" id="pub" data-a="publish" ${canPub(d)&&!S.busy?'':'disabled'} data-label>İlanı yayınla</button>`:'<button class="btn" data-a="draftAuth" data-label>Giriş yap ve ilanı yayınla</button>'}</div>`:`<div class="create-actions ${step===1?'single':''}">${step>1?'<button class="btn ghost" data-a="createPrev" data-label>Geri</button>':''}<button class="btn" data-a="createNext">${nextLabel}</button></div>`;
  return `<section class="create-flow" data-step="${step}"><div class="create-topbar"><button class="link" data-a="cancelDraft" aria-label="${S.user?'İlanlarıma dön':'Ana sayfaya dön'}">←</button><span data-label>Yeni ilan</span></div><div class="create-progress-row"><div class="create-progress">${[1,2,3,4,5,6].map(n=>`<span class="${n<=step?'on':''}"></span>`).join('')}</div><div class="create-progress-meta"><span>${uiText('Adım')} ${step}/6</span><span class="sr-only">${6-step} ${uiText('adım kaldı')}</span></div></div><div class="create-head"><h1 data-label>İşini birkaç adımda anlat</h1><p data-label>Her adımda yalnız gerekli bilgiyi isteyeceğiz.</p></div>${S.user&&d.photosNeedReselection?'<p class="hint" role="status">Seçtiğin fotoğraflar korunamadı. Lütfen yeniden ekle.</p>':''}${body}${actions}</section>`;
}
function quoteSuitability(q,l,offers){
  const p=prof(q.pro),s=stat(q.pro);
  const eligible=expertCardReady(p)&&serviceMatch(p,l.category)&&locationMatch(l,p);
  if(!eligible)return {eligible:false,score:Number.NEGATIVE_INFINITY,reasons:[]};
  let score=0;
  const reasons=[];
  const districts=Array.isArray(p.service_districts)?p.service_districts:[];
  if(l.district&&districts.some(x=>norm(x)===norm(l.district))){score+=32;reasons.push(`${l.district}’de hizmet veriyor`)}
  if(p.vocational_verified){score+=16;reasons.push('Mesleki belgesi doğrulandı')}
  if(p.identity_verified){score+=12;reasons.push('Kimliği doğrulandı')}
  if(p.business_verified){score+=8;reasons.push('İşletmesi doğrulandı')}
  const jobs=Math.max(0,Number(s.jobs)||0),rating=Math.max(0,Math.min(5,Number(s.rating)||0));
  score+=Math.min(10,jobs/5)+rating*4;
  if(jobs>0)reasons.push(`${jobs} tamamlanan iş`);
  if(rating>0)reasons.push(`${rating.toFixed(1)} puan`);
  const prices=(offers||[]).map(x=>Number(x.price)).filter(x=>Number.isFinite(x)&&x>0);
  const price=Number(q.price),min=Math.min(...prices),max=Math.max(...prices);
  if(Number.isFinite(price)&&prices.length&&max>min)score+=6*(max-price)/(max-min);
  return {eligible:true,score,reasons:reasons.slice(0,3)};
}
function quoteTie(a,b){
  const ar=Number(stat(a.pro).rating)||0,br=Number(stat(b.pro).rating)||0;
  if(br!==ar)return br-ar;
  const aj=Number(stat(a.pro).jobs)||0,bj=Number(stat(b.pro).jobs)||0;
  if(bj!==aj)return bj-aj;
  const at=Date.parse(a.created_at)||0,bt=Date.parse(b.created_at)||0;
  return at-bt||Number(a.id)-Number(b.id);
}
function vDetail(){
  const l=D.listings[S.sel];
  if(!l){S.view='list';return vList()}
  const all=qsOf(l.id),n=all.length;
  const ch=chosenQ(l);
  const listingTitle=ch?'Seçilen teklif':n?'Tekliflerini karşılaştır':'Teklif bekleniyor';
  let h=`<header class="offers-top"><button class="offers-back" data-a="back" data-local-aria-label="" aria-label="İlanlarıma dön">←</button><h1 data-label>Gelen teklifler</h1><span>${n} teklif</span></header>
  <details class="offers-listing"><summary><strong>${listingTitle}</strong><span data-label>İlan detayları</span></summary>${ticket(l,{pill:pillMine(l)})}${ch?`<button class="btn block" data-a="openActive" data-v="${l.id}" data-label>Aktif işim</button>`:''}</details>`;
  h+=(l.status==='open'&&n>1?`<div class="seg small offers-sort" role="group" data-local-aria-label="" aria-label="Sırala"><button data-a="sort" data-v="uygun" aria-pressed="${S.sort==='uygun'}" data-label>Sana uygun</button><button data-a="sort" data-v="fiyat" aria-pressed="${S.sort==='fiyat'}" data-label>En ucuz</button><button data-a="sort" data-v="puan" aria-pressed="${S.sort==='puan'}" data-label>En yüksek puan</button></div>`:'');
  if(!n)h+='<div class="wait"><span class="dot"></span>Uzmanlar ilanını inceliyor. Teklifler gelince burada görünecek.</div>';
  const rt=q=>Number(stat(q.pro).rating)||0;
  const suitability=new Map(all.map(q=>[q.id,quoteSuitability(q,l,all)]));
  const suitableIds=new Set([...all].filter(q=>suitability.get(q.id).eligible&&suitability.get(q.id).reasons.length).sort((a,b)=>suitability.get(b.id).score-suitability.get(a.id).score||quoteTie(a,b)).slice(0,3).map(q=>q.id));
  const sortQuotes=(a,b)=>S.sort==='puan'?(rt(b)-rt(a)||quoteTie(a,b)):S.sort==='fiyat'?(Number(a.price)-Number(b.price)||quoteTie(a,b)):(suitability.get(b.id).score-suitability.get(a.id).score||quoteTie(a,b));
  const rest=all.filter(q=>q.id!==l.chosen_quote).sort(sortQuotes);
  const offerCard=q=>{
    const chosen=l.chosen_quote===q.id,dim=l.chosen_quote&&!chosen;
    const p=prof(q.pro),s=stat(q.pro),note=cleanQuoteNote(q);
    const rating=s.rating!=null?`<span class="star-i">★</span> ${Number(s.rating).toFixed(1)} <span class="muted">(${s.jobs} iş)</span>`:'<span class="muted">Henüz puanı yok</span>';
    const fit=suitability.get(q.id),showFit=l.status==='open'&&suitableIds.has(q.id);
    const status=[
      chosen?'✓ Seçildi':'',
      showFit?'✓ Sana uygun':'',
      p.identity_verified?'✓ Kimlik doğrulandı':'',
      p.vocational_verified?'✓ Mesleki belge doğrulandı':'',
      p.business_verified?'✓ İşletme doğrulandı':''
    ].filter(Boolean);
    return `<article data-quote-id="${q.id}" class="quote ${chosen?'chosen':''} ${dim?'dim':''}">
      ${status.length?`<div class="offer-status">${status.map(label=>`<span>${label}</span>`).join('')}</div>`:''}
      <div class="qhead"><div class="offer-person"><span class="offer-avatar" aria-hidden="true">${esc(initials(p.name))}</span><div><h3>${esc(p.name)}</h3><p class="rating">${rating}</p></div></div>
      <div class="pr"><div class="price">${tl(q.price)}</div><div class="muted small">${esc(q.eta)}</div></div></div>
      ${note?`<p class="qnote">${esc(note)}</p>`:''}
      <div class="offer-actions">
        <details class="offer-review">
          <summary>Teklifi incele</summary>
          <div class="offer-review-body">
            ${showFit?`<div class="suitable"><b>Sana uygun olma nedenleri</b><ul>${fit.reasons.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`:''}
            ${paymentBadges(q)}
            <details class="offer-profile"><summary>Uzman profili</summary>${proCard(q.pro)}</details>
            ${!chosen&&l.status==='open'?`<button class="btn block" id="pick-quote-${q.id}" data-a="pick" data-v="${q.id}">Bu uzmanı seç</button>`:''}
          </div>
        </details>
        ${preselectionThread(q,l)}
      </div>
    </article>`;
  };
  h+=ch?offerCard(ch):rest.map(offerCard).join('');
  if(ch){
    const pc=D.paymentChoices[l.id];
    h+=pc?paymentPlan(l,ch,pc,'customer'):paymentChoicePanel(l,ch);
    h+=agreementCard(l);
    h+=appointmentCard(l);
    h+=workflowCard(l);
    h+=chatBox(l,prof(ch.pro).name,l.status==='chosen');
    if(rest.length)h+=`<section class="other-offers"><h2>Diğer teklifler</h2>${rest.map(offerCard).join('')}</section>`;
  }
  return `<section class="offers-view">${h}</section>`;
}

/* usta */
function vExpertOnboarding(){
  const d=S.expertDraft||(S.expertDraft=expertDraft(S.profile||{}));
  const editing=expertReady(S.profile||{});
  return `<section class="service-page account-section expert-onboarding">
    <div class="account-section-head"><div><span>✓</span><h2 data-label>${editing?'Uzman profilini düzenle':'Uzman profilini tamamla'}</h2></div><p data-label>Kategori ve şehir yeni iş yetkini belirler. İlçeler yalnızca yakın iş önceliği ve bildirimler içindir.</p></div>
    <div class="field"><label class="lb" data-label>Hizmet kategorileri</label><div class="chips">${Object.entries(KAT).map(([k,v])=>`<button type="button" class="chip" data-a="toggleExpertCategory" data-v="${k}" aria-pressed="${d.categories.includes(k)}">${esc(uiText(v.ad))}</button>`).join('')}</div><p class="hint" data-label>Bir veya birden fazla kategori seçebilirsin.</p></div>
    <div class="field two"><div><label class="lb" for="expert-city" data-label>Hizmet verdiğin şehir</label><select class="in" id="expert-city"><option value="" data-label>İl seç</option>${ILLER.map(x=>`<option value="${esc(x)}" ${d.city===x?'selected':''}>${esc(x)}</option>`).join('')}</select></div>
    <div><label class="lb" for="expert-districts" data-label>Tercih ettiğin ilçeler</label><input class="in" id="expert-districts" maxlength="400" value="${esc(d.districts)}" placeholder="Mezitli, Yenişehir"><p class="hint" data-label>İsteğe bağlıdır. İlçe dışında da aynı şehirde teklif verebilirsin.</p></div></div>
    <div class="field"><label class="lb" for="expert-title" data-label>Uzmanlık başlığı</label><input class="in" id="expert-title" maxlength="100" value="${esc(d.title)}" data-local-placeholder="" placeholder="Örn. Klima ve soğutma uzmanı"></div>
    <div class="field"><label class="lb" for="expert-bio" data-label>Kısa açıklama</label><textarea class="in" id="expert-bio" maxlength="600" data-local-placeholder="" placeholder="Deneyimini ve çalışma şeklini kısaca anlat.">${esc(d.bio)}</textarea></div>
    <button class="btn block" data-a="saveExpertProfile" data-label>Uzman profilini kaydet</button>
    ${editing?'<button class="btn block ghost" data-a="cancelExpertEdit" data-label>Panele dön</button>':''}
  </section>`;
}
function expertJobCard(l,status,kind,price,action,thread=''){
  const service=KAT[l.category]?.ad||KAT.diger.ad;
  const title=(l.problems||[]).join(', ')||service;
  const count=D.counts[l.id];
  const partner=l.partner_id&&D.partners[l.partner_id];
  const photos=photoStrip(l.id,true);
  return `<article class="expert-job-card" data-listing-id="${l.id}">
    <div class="expert-job-heading">
      <div class="expert-job-icon" aria-hidden="true">${iconFor(l.category)}</div>
      <div class="expert-job-title"><small>${esc(service)}</small><h3>${esc(title)}</h3></div>
    </div>
    <div class="expert-job-meta"><span>${esc(locText(l))}</span>${l.when_text?`<span>${esc(l.when_text)}</span>`:''}</div>
    <div class="expert-job-state">
      <span class="expert-job-badge ${kind}">${status}</span>
      <div class="expert-job-numbers">${count!=null?`<small>${esc(count)} teklif</small>`:''}${price?`<strong>${esc(price)}</strong>`:''}</div>
    </div>
    <div class="expert-job-actions">
      <details><summary data-label>İlanı incele</summary><div class="expert-job-description">
        ${l.note?`<p>${esc(l.note)}</p>`:'<p>İlan açıklaması eklenmemiş.</p>'}
        ${photos}
        ${l.created_at?`<small>Yayınlandı: ${esc(ago(l.created_at))}</small>`:''}
        ${partner?`<small>${esc(partner.name)}</small>`:''}
      </div></details>
      ${action}
    </div>
    ${thread}
  </article>`;
}
function vUsta(){
  const pp=S.profile||{},ready=expertReady(pp),isOpen=S.tab==='acik';
  const tabs=`<div class="expert-panel-tabs" role="group" data-local-aria-label="" aria-label="Uzman paneli görünümleri">
    <button data-a="tab" data-v="acik" aria-pressed="${isOpen}" data-label>Yeni işler</button>
    <button data-a="tab" data-v="teklifler" aria-pressed="${!isOpen}" data-label>Tekliflerim</button>
  </div>`;
  const panel=content=>`<section class="expert-panel">
    <header class="expert-panel-head"><div><h1 data-label>Uzman iş paneli</h1>${pp.service_city?`<p>${esc(pp.service_city)}</p>`:''}</div>
    ${ready?'<button data-a="editExpert" data-label>Profili düzenle</button>':''}</header>
    ${tabs}${content}
  </section>`;
  const empty=(title,description)=>`<div class="expert-panel-empty"><h3>${title}</h3><p>${description}</p></div>`;
  const group=(title,cards)=>`<section class="expert-panel-group"><h2>${title}</h2><div class="expert-panel-list">${cards}</div></section>`;
  if(isOpen){
    if(!ready||S.expertEditing)return panel(vExpertOnboarding());
    const filters=`<div class="expert-panel-filters" role="group" data-local-aria-label="" aria-label="Hizmet kategorisi">
      <button data-a="filter" data-v="hepsi" aria-pressed="${S.filter==='hepsi'}" data-label>Hepsi</button>
      ${(pp.service_categories||[]).map(k=>`<button data-a="filter" data-v="${esc(k)}" aria-pressed="${S.filter===k}">${esc(KAT[k]?.ad||k)}</button>`).join('')}
    </div>`;
    const list=D.open.filter(l=>!D.blocks.includes(l.owner)&&(S.filter==='hepsi'||l.category===S.filter)&&locationMatch(l,pp));
    const cards=rows=>rows.map(l=>{
      const my=myQuote(l.id);
      const action=my?'':`<button class="expert-panel-cta" data-a="quote" data-v="${l.id}" data-label>Teklif ver</button>`;
      return expertJobCard(l,my?'Teklif gönderildi':'Teklife açık',my?'waiting':'available',my?tl(my.price):'',action);
    }).join('');
    const districts=pp.service_districts||[];
    if(!districts.length)return panel(filters+group('Sana uygun işler',list.length?cards(list):empty('Şu an uygun yeni iş yok','Yeni ilanlar geldiğinde burada göreceksin.')));
    const nearby=list.filter(l=>districts.some(x=>norm(x)===norm(l.district)));
    const other=list.filter(l=>!districts.some(x=>norm(x)===norm(l.district)));
    return panel(filters+group('Yakındaki işler',nearby.length?cards(nearby):empty('Yakında uygun iş yok','Tercih ettiğin ilçelerde yeni ilan bulunmuyor.'))+
      (other.length?group('Aynı şehirdeki diğer işler',cards(other)):''));
  }
  const mine=Object.values(D.quotes).filter(q=>q.pro===uid()).sort((x,y)=>new Date(y.created_at)-new Date(x.created_at));
  const items=mine.map(q=>({q,l:D.listings[q.listing_id]})).filter(x=>x.l);
  const cards=items.map(({q,l})=>{
    const chosen=l.chosen_quote===q.id,done=l.status==='done';
    const status=chosen?(done?'Tamamlandı':'Seçildin'):l.status==='open'?'Karar bekliyor':'Başka uzman seçildi';
    const kind=chosen?(done?'neutral':'available'):l.status==='open'?'waiting':'neutral';
    const action=chosen?`<button class="expert-panel-cta" data-a="openPro" data-v="${l.id}">${done?'İş detayını aç':'Aktif işi aç'}</button>`:'';
    return expertJobCard(l,status,kind,`${tl(q.price)}${q.eta?' · '+q.eta:''}`,action,preselectionThread(q,l));
  }).join('');
  return panel(group('Gönderdiğin teklifler',cards||empty('Henüz teklifin yok','Yeni işler bölümünden sana uygun bir işe teklif verebilirsin.')));
}
function vActiveJob(){
  const l=D.listings[S.sel],q=l&&chosenQ(l),customer=S.role==='musteri';
  if(!q||(customer?l.owner:q.pro)!==uid()){
    S.view='list';
    return customer?vList():vUsta();
  }
  if(S.view==='appointment'){
    const panel=appointmentCard(l,true);
    if(panel)return `<div class="active-job appointment-screen">${panel}</div>`;
    S.view=customer?'activejob':'prodetail';
  }
  const w=D.workflows[l.id],flow=workflowParts(l,['Seçildi','Randevu','Yolda','Başladı','Onay','Bitti']),appointment=D.appointments[l.id];
  const snapshot=D.snapshots[l.id],choice=D.paymentChoices[l.id],expert=D.profiles[q.pro];
  const title=(l.problems||[]).join(', ')||KAT[l.category]?.ad||'İş detayı';
  const cover=(D.photos[l.id]||[]).find(photo=>photo.url);
  const status=flow?.label||(l.status==='done'?'Tamamlandı':'Uzman seçildi');
  const canViewAppointment=l.status==='chosen';
  const dateText=value=>value&&Number.isFinite(Date.parse(value))?appointmentText(value):'';
  const confirmed=appointment?.status==='confirmed'?dateText(appointment.proposed_at):'';
  const end=dateText(w?.completed_at);
  const price=snapshot?.quote_price??q.price;
  const facts=[
    ['Randevu',confirmed||(appointment?'Onay bekleniyor':'Henüz belirlenmedi')],
    ['Tamamlanma tarihi',end],
    ['Anlaşılan tutar',price!=null&&price!==''&&Number.isFinite(Number(price))?tl(price):'']
  ];
  const clientName=String(D.profiles[l.owner]?.name||'').trim();
  const canChat=l.status==='chosen';
  const jump=(id,text)=>`<button type="button" data-job-target="${id}">${text}</button>`;
  const appointmentLink=(label,className='')=>`<button type="button" class="${className}" data-a="openAppointment">${label}</button>`;
  const review=flow?.review;
  const appointmentIsPrimary=canViewAppointment&&!flow?.action&&!review;
  const primary=flow?.action||(review?jump('job-review',customer&&!D.reviews[l.id]?'Uzmanı değerlendir':'Değerlendirmeyi gör'):appointmentIsPrimary?appointmentLink('Randevu detaylarını gör'):jump('job-record','İş detaylarını gör'));
  const payment=choice?paymentPlan(l,q,choice,customer?'customer':'pro'):customer?paymentChoicePanel(l,q):'';
  return `<section class="active-job">
    <header class="job-bar"><button type="button" data-a="back" data-local-aria-label="" aria-label="Geri dön">←</button><h1 data-label>Aktif işim</h1></header>
    <div class="job-cover">${cover?`<img loading="lazy" decoding="async" src="${esc(cover.url)}" alt="İlana eklenen iş fotoğrafı">`:''}<span>${esc(status)}</span></div>
    <div class="job-main">
      <header class="job-title"><h2>${esc(title)}</h2><p>${esc(locText(l))}</p></header>
      ${flow?`<div class="workflow-steps job-progress" data-local-aria-label="" aria-label="İş ilerlemesi">${flow.steps}</div>`:''}
      <section class="job-person${customer?'':' job-person--expert'}"><div class="job-identity">${expert?.name?`<span class="job-avatar" aria-hidden="true">${esc(initials(expert.name))}</span>`:''}
        <div><small>${customer?'Seçilen uzman':'Uzman profilin'}</small><h3>${esc(expert?.name||'Profil bilgisi bulunmuyor')}</h3></div></div>
        <div class="job-contact">${expert?`<details><summary data-label>Profili gör</summary>${proCard(q.pro)}</details>`:''}
        ${customer?jump('job-chat',canChat?'Mesaj yaz':'Mesajları gör'):''}</div></section>
      ${customer?'':`<section class="job-customer" data-local-aria-label="" aria-label="Müşteri iletişimi"><div><h3 data-label>Müşteri</h3>${clientName?`<p>${esc(clientName)}</p>`:''}</div><div class="job-contact">${jump('job-chat',canChat?'Müşteriye yaz':'Mesajları gör')}</div></section>`}
      <dl class="job-facts">${facts.filter(([,value])=>value).map(([label,value])=>`<div><dt>${label==='Randevu'&&canViewAppointment&&!appointmentIsPrimary?appointmentLink('Randevu detayları','job-appointment-link'):label}</dt><dd>${esc(value)}</dd></div>`).join('')}</dl>
      <div class="job-primary">${primary}</div>
      ${review?`<section id="job-review" tabindex="-1">${review}</section>`:''}
      ${payment}
      <div id="job-chat" tabindex="-1">${chatBox(l,customer?prof(q.pro).name:clientName,canChat)}</div>
      ${preselectionThread(q,l)}
      <section id="job-record" tabindex="-1">${agreementCard(l)}${ticket(l)}${cleanQuoteNote(q)?`<p>${esc(cleanQuoteNote(q))}</p>`:''}${q.eta?`<p>Teklifteki zaman: ${esc(q.eta)}</p>`:''}
      ${customer?`<button class="btn ghost" data-a="open" data-v="${l.id}" data-label>Gelen teklifleri gör</button>`:''}</section>
    </div></section>`;
}
function vQuote(){
  const l=D.listings[S.quoteFor];
  if(!l){S.quoteFor=null;return vUsta()}
  const copy={
    boya:{time:'Ne zaman başlayabilirsin?',intro:'Metrekareyi, hazırlık ihtiyacını ve boya dahil olup olmadığını netleştir.',note:'Kaç kat boya uygulanacak? Boya ve malzeme dahil mi? Tahmini iş süresi nedir?'},
    tesisat:{time:'Ne zaman gelebilirsin?',intro:'Arıza tespiti, işçilik ve varsa parça dahilini açıkça belirt.',note:'Arıza tespiti dahil mi? Parça/malzeme ücrete dahil mi? Tahmini işlem süresi nedir?'},
    elektrik:{time:'Ne zaman gelebilirsin?',intro:'İşçilik, gerekli malzeme ve güvenlik kapsamını netleştir.',note:'İşçilik neleri kapsıyor? Kablo/priz/sigorta gibi malzemeler dahil mi? Tahmini süre nedir?'},
    mobilya:{time:'Ne zaman gelebilirsin?',intro:'Montaj, tamir veya özel ölçü işinin kapsamını açıkça belirt.',note:'Montaj/tamir kapsamı nedir? Vida, bağlantı elemanı veya ek malzeme dahil mi? Tahmini süre nedir?'},
    fayans:{time:'Ne zaman başlayabilirsin?',intro:'Alan, söküm, uygulama ve malzeme kapsamını netleştir.',note:'Söküm ve zemin hazırlığı dahil mi? Yapıştırıcı/derz malzemesi dahil mi? Kaç günde tamamlanır?'},
    klima:{time:'Ne zaman gelebilirsin?',intro:'Bakım, arıza tespiti, gaz veya parça kapsamını açıkça belirt.',note:'Servis ücretine bakım/arıza tespiti dahil mi? Gaz veya parça ayrıca mı? Tahmini işlem süresi nedir?'},
    beyaz:{time:'Ne zaman gelebilirsin?',intro:'Servis, arıza tespiti ve olası parça ücretlerini netleştir.',note:'Arıza tespiti ücrete dahil mi? Parça gerekirse nasıl fiyatlanır? Tahmini tamir süresi nedir?'},
    kombi:{time:'Ne zaman gelebilirsin?',intro:'Bakım, temizlik, arıza tespiti ve parça kapsamını açıkça belirt.',note:'Bakım/arıza tespiti neleri kapsıyor? Parça veya kimyasal dahil mi? Tahmini süre nedir?'},
    elektronik:{time:'Ne zaman gelebilirsin?',intro:'Kurulum veya tamirin kapsamını ve ek parça ihtimalini netleştir.',note:'Arıza tespiti/kurulum dahil mi? Kablo, aparat veya parça ayrıca mı? Tahmini süre nedir?'},
    lastik:{time:'Ne zaman hizmet verebilirsin?',intro:'Lastik, jant ve yol hizmetinin kapsamını açıkça belirt.',note:'Yerinde hizmet dahil mi? Balans, sökme-takma veya tamir ücrete dahil mi? Tahmini süre nedir?'},
    oto:{time:'Aracı ne zaman kabul edebilirsin?',intro:'Bakım, işçilik ve parça kapsamını netleştir.',note:'İşçilik neleri kapsıyor? Yağ, filtre veya diğer parçalar dahil mi? Araç yaklaşık ne kadar kalır?'},
    temizlik:{time:'Ne zaman gelebilirsin?',intro:'Süreyi, kişi sayısını ve temizlik kapsamını açıkça belirt.',note:'Kaç saat/kaç kişi hizmet verecek? Temizlik malzemeleri dahil mi? Hangi alanlar temizlenecek?'},
    nakliyat:{time:'Taşımayı ne zaman yapabilirsin?',intro:'Araç, ekip, kat durumu ve paketleme kapsamını netleştir.',note:'Kaç kişilik ekip ve hangi araçla geleceksin? Paketleme, taşıma ve montaj dahil mi? Ek ücret çıkabilecek durumları belirt.'},
    bahce:{time:'Ne zaman gelebilirsin?',intro:'Bahçe işinin kapsamını, ekipmanı ve atık toplama durumunu belirt.',note:'Hangi işlemler dahil? Ekipman sende mi? Budama/biçme sonrası atıkların toplanması dahil mi? Tahmini süre nedir?'},
    ozelders:{time:'Derse ne zaman başlayabilirsin?',intro:'Ders süresi, yöntemi ve eğitim planını açıkça belirt.',note:'Ders kaç dakika/saat? Online mı yüz yüze mi? Haftalık plan, seviye ve kullanılacak kaynaklar hakkında bilgi ver.'},
    guzellik:{time:'Ne zaman hizmet verebilirsin?',intro:'Uygulamanın kapsamını, süresini ve dahil olan ürünleri belirt.',note:'Hangi uygulamalar dahil? Kullanılacak ürünler fiyata dahil mi? İşlem ne kadar sürer ve hizmet nerede verilir?'},
    kucukisler:{time:'Ne zaman gelebilirsin?',intro:'Montaj veya küçük tamirin kapsamını ve gerekli malzemeyi netleştir.',note:'Hangi montaj/tamir işlemleri dahil? Dübel, vida, aparat gibi malzemeler dahil mi? Tahmini süre nedir?'},
    evcilhayvan:{time:'Ne zaman uygun olursun?',intro:'Bakım süresini, ziyaret sıklığını ve hizmet kapsamını açıkça belirt.',note:'Hizmet kaç saat/gün sürecek? Gezdirme, mama-su, bakım veya taşıma neleri kapsıyor? Evcil hayvan deneyimini kısaca belirt.'},
    diger:{time:'Ne zaman hizmet verebilirsin?',intro:'Hizmetin kapsamını, süreyi ve varsa ek masrafları açıkça belirt.',note:'Teklifin tam olarak neleri kapsıyor? Malzeme, ulaşım veya ek hizmet ücrete dahil mi? Tahmini süre nedir?'}
  }[l.category]||{time:'Ne zaman hizmet verebilirsin?',intro:'Fiyatını, uygun olduğun zamanı ve teklif kapsamını açıkça belirt.',note:'Teklifin neleri kapsadığını, tahmini süreyi ve varsa ek masrafları belirt.'};
  const service=KAT[l.category]?.ad||KAT.diger.ad;
  const partner=l.partner_id&&D.partners[l.partner_id];
  const photos=photoStrip(l.id,true);
  return `<section class="quote-form">
    <header class="quote-form-bar"><button type="button" data-a="cancelQuote" data-local-aria-label="" aria-label="İlanlara dön">←</button><h1 data-label>Teklif hazırla</h1></header>
    <article class="quote-form-summary">
      <div class="quote-form-listing"><span class="quote-form-icon" aria-hidden="true">${iconFor(l.category)}</span>
        <div><small>${esc(service)}</small><h2>${esc((l.problems||[]).join(', ')||service)}</h2></div>
      </div>
      <div class="quote-form-meta"><span>${esc(locText(l))}</span>${l.when_text?`<span>${esc(l.when_text)}</span>`:''}</div>
      ${l.note?`<p>${esc(l.note)}</p>`:''}
      ${photos?`<details><summary data-label>İlan fotoğrafları</summary>${photos}</details>`:''}
      ${partner?`<small>${esc(partner.name)}</small>`:''}
    </article>
    <fieldset id="quote-fields" class="quote-form-fields" data-local-aria-label="" aria-label="Teklif bilgileri">
      <p class="quote-form-guide">${esc(copy.intro)}</p>
      <div class="quote-form-terms">
        <div><label class="lb" for="q-fiyat" data-label>Fiyatın (₺)</label>
          <input class="in" id="q-fiyat" type="text" inputmode="numeric" autocomplete="off" required aria-describedby="quote-price-error" placeholder="Örn. 900" value="${esc(S.q.fiyat)}">
          <span id="quote-price-error" class="quote-form-error" hidden>TL olarak pozitif bir tam sayı gir.</span>
        </div>
        <div><label class="lb" for="q-sure">${esc(copy.time)}</label>
          <select class="in" id="q-sure">${SURE.map(s=>`<option value="${esc(s)}" ${S.q.sure===s?'selected':''}>${esc(uiText(s))}</option>`).join('')}</select>
        </div>
      </div>
      <div class="quote-form-note">
        <div><label class="lb" for="q-not" data-label>Teklif notu</label><span id="quote-note-count" aria-hidden="true">${S.q.not.length}/500</span></div>
        <textarea class="in" id="q-not" maxlength="500" aria-description="En fazla 500 karakter" placeholder="${esc(copy.note)}">${esc(S.q.not)}</textarea>
      </div>
      <section class="quote-form-payment">
        <div class="quote-form-payment-title">
          <div><h2 data-label>Ödeme şekli</h2><small>En az bir yöntem seç</small></div>
          <details class="quote-form-payment-info">
            <summary data-label>Ödeme koşulları</summary>
            <dl>${Object.values(PAYMENTS).map(p=>`<dt>${esc(uiText(p.label))}</dt><dd>${esc(uiText(p.desc))}</dd>`).join('')}</dl>
          </details>
        </div>
        <div class="quote-form-methods" role="group" data-local-aria-label="" aria-label="Ödeme yöntemleri">
          ${Object.entries(PAYMENTS).map(([k,p])=>`<button type="button" data-a="togglePayment" data-v="${k}" aria-pressed="${S.q.payments.includes(k)}">
            <span class="quote-method-icon" aria-hidden="true">${p.icon}</span><b>${esc(uiText(p.label))}</b><span class="quote-method-check" aria-hidden="true">✓</span>
          </button>`).join('')}
        </div>
        <p id="quote-payment-error" class="quote-form-error" role="status" hidden></p>
        ${S.q.payments.includes('deposit_cash')?`<div class="quote-form-deposit">
          <label class="lb" for="q-deposit">Ön ödeme oranı</label>
          <select class="in" id="q-deposit">${[10,20,25,30,40,50].map(x=>`<option value="${x}" ${S.q.deposit===x?'selected':''}>%${x}</option>`).join('')}</select>
          <p>Kalan tutar iş sonunda nakit ödenir.</p>
        </div>`:''}
      </section>
    </fieldset>
    <div class="quote-form-submit">
      <p id="quote-submit-error" class="quote-form-error" role="alert" hidden></p>
      <p id="quote-submit-help" role="status"></p>
      <button type="button" id="qsend" data-a="sendQuote" aria-describedby="quote-submit-help" disabled>Teklifi gönder</button>
    </div>
  </section>`;
}

function vAdmin(){
  const a=S.admin||{stats:{},reports:[],profiles:{}};const st=a.stats||{};
  const icon=paths=>`<svg class="admin-icon" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
  const kpi=(label,value,paths)=>`<div><span class="admin-mark">${icon(paths)}</span><div><strong>${esc(value||0)}</strong><small>${label}</small></div></div>`;
  const cards=`<div class="admin-kpis">
    ${kpi('Kullanıcı',st.users,'<circle cx="9" cy="8" r="3"/><path d="M2 20v-2a7 7 0 0 1 14 0v2M16 5a3 3 0 0 1 0 6m2 3c2 .5 4 2 4 5"/>')}
    ${kpi('Açık şikâyet',st.open_reports,'<path d="M5 21V4m0 1c5-4 9 4 15 0v10c-6 4-10-4-15 0"/>')}
    ${kpi('Açık ilan',st.open_listings,'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M7 9h2m3 0h5M7 14h2m3 0h5"/>')}
    ${kpi('Tamamlanan iş',st.done_listings,'<circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6"/>')}
  </div>`;
  const rows=(a.reports||[]).map(r=>{const p=a.profiles[r.reported_id]||{};return `<article class="quote"><div class="qhead"><div><h3>${esc(p.name||'Kullanıcı')}</h3><p class="muted small">${esc(r.status)} · ${ago(r.created_at)}</p></div><span class="pill ${p.account_status==='suspended'?'amber':''}">${p.account_status==='suspended'?'Askıda':'Aktif'}</span></div><p class="qnote">${esc(r.reason)}</p><div class="badges">${p.phone_verified?'<span class="badge">✓ Telefon</span>':''}${p.identity_verified?'<span class="badge">✓ Kimlik</span>':''}</div><div class="foot"><button class="btn ghost sm" data-a="adminReport" data-v="${r.id}|${r.status==='resolved'?'open':'resolved'}">${r.status==='resolved'?'Yeniden aç':'Çözüldü yap'}</button><button class="btn ghost sm" data-a="adminIdentity" data-v="${r.reported_id}|${p.identity_verified?'0':'1'}">${p.identity_verified?'Kimlik onayını kaldır':'Kimliği onayla'}</button><button class="btn sm" data-a="adminSuspend" data-v="${r.reported_id}|${p.account_status==='suspended'?'active':'suspended'}">${p.account_status==='suspended'?'Hesabı aç':'Hesabı askıya al'}</button></div></article>`}).join('');
  const vers=(a.verifications||[]).map(v=>{const p=a.profiles[v.user_id]||{};return `<article class="quote verify-admin"><div class="qhead"><div><h3>${esc(p.name||'Kullanıcı')}</h3><p class="muted small">${esc(VERIFY_TYPES[v.verification_type]||v.verification_type)} · ${esc(verifyCategoryLabel(v.category))}</p></div><span class="pill ${v.status==='approved'?'good':v.status==='pending'?'amber':''}">${esc(VERIFY_STATUS[v.status]||v.status)}</span></div><p class="qnote">${esc(v.document_type)}</p><div class="foot"><button class="btn ghost sm" data-a="openVerificationDoc" data-v="${v.id}">Belgeyi aç</button>${v.status==='pending'?`<button class="btn ghost sm" data-a="reviewVerification" data-v="${v.id}|approved">Onayla</button><button class="btn ghost sm" data-a="reviewVerification" data-v="${v.id}|rejected">Reddet</button>`:''}</div></article>`}).join('');
  const partners=(a.partners||[]).map(p=>{const st=(a.partnerStats||[]).find(x=>x.partner_id===p.id)||{};return `<article class="quote partner-admin"><div class="qhead"><div><h3>${esc(p.name)}</h3><p class="muted small">@${esc(p.slug)}</p></div><span class="pill ${p.status==='active'?'good':p.status==='paused'?'amber':''}">${p.status==='active'?'Aktif':p.status==='paused'?'Duraklatıldı':'Kapalı'}</span></div><div class="partner-category-badges">${partnerCategoryBadges(p)}</div><div class="partner-stats"><div><b>${st.listings||0}</b><small>İlan</small></div><div><b>${st.chosen||0}</b><small>Seçilen</small></div><div><b>${st.done||0}</b><small data-label>Tamamlanan</small></div><div><b>${tl(st.gross_volume||0)}</b><small>Hacim</small></div></div>${partnerCategoryPicker('partner-'+p.id,p.service_categories)}<button class="btn ghost sm partner-cat-save" data-a="savePartnerCategories" data-v="${p.id}">Hizmet alanlarını kaydet</button><div class="partner-terms"><label>Komisyon %<input class="in" id="pc-${p.id}" type="number" min="0" max="50" step="0.5" value="${Number(p.commission_percent||0)}"></label><label>Partner indirim katkısı %<input class="in" id="pp-${p.id}" type="number" min="0" max="100" step="1" value="${Number(p.promo_share_percent||0)}"></label><button class="btn ghost sm" data-a="savePartnerTerms" data-v="${p.id}">Oranları kaydet</button></div><div class="partner-money"><span>Tahmini Tamİşim komisyonu <b>${tl(st.platform_commission_estimate||0)}</b></span><span>Partner kampanya katkısı <b>${tl(st.partner_promo_contribution_estimate||0)}</b></span></div><div class="foot"><button class="btn ghost sm" data-a="partnerStatus" data-v="${p.id}|${p.status==='active'?'paused':'active'}">${p.status==='active'?'Duraklat':'Aktif et'}</button><button class="btn ghost sm" data-a="partnerStatus" data-v="${p.id}|disabled">Kapat</button></div></article>`}).join('');
  const payments=a.payments||[],payStats=a.paymentStats||{},attempts=a.paymentAttempts||[];
  const latestAttempt={};attempts.forEach(x=>{if(!latestAttempt[x.payment_id])latestAttempt[x.payment_id]=x});
  const payGross=Number(payStats.net_volume||0);
  const payCommission=Number(payStats.commission||0);
  const payPending=Number(payStats.pending||0);
  const payRows=payments.map(x=>{const cu=a.profiles[x.customer_id]||{},pr=a.profiles[x.pro_id]||{},at=latestAttempt[x.id];return `<article class="quote payment-admin"><div class="qhead"><div><h3>İş #${x.listing_id}</h3><p class="muted small">${esc(cu.name||'Müşteri')} → ${esc(pr.name||'Uzman')} · ${ago(x.created_at)}</p></div><span class="pill ${x.status==='paid'?'good':x.status==='failed'?'amber':''}">${esc(PAYMENT_STATUS[x.status]||x.status)}</span></div><div class="payment-admin-grid"><span>Net tutar <b>${x.payable_amount==null?'—':tl(x.payable_amount)}</b></span><span>Kart/online <b>${tl(x.provider_amount||0)}</b></span><span>Nakit <b>${tl(x.cash_amount||0)}</b></span><span>Komisyon <b>${tl(x.platform_commission_amount||0)}</b></span></div><p class="muted small">${esc(PAYMENTS[x.method]&&PAYMENTS[x.method].label||x.method)}${x.provider?' · '+esc(x.provider):''}</p>${at?`<div class="attempt-note"><span>Son ödeme denemesi</span><b>${esc(at.status)}</b><small>${ago(at.created_at)}${at.error_message?' · '+esc(at.error_message):''}</small></div>`:''}</article>`}).join('');
  const supportRows=(a.support||[]).map(x=>{const p=a.profiles[x.user_id]||{};return `<article class="quote support-admin"><div class="qhead"><div><h3>${esc(x.subject)}</h3>${x.appointment_listing_id?`<small>${uiText("İş")} #${esc(x.appointment_listing_id)} · ${esc(uiText(appointmentIssues[x.appointment_issue]))}</small>`:''}<p class="muted small">${esc(p.name||'Kullanıcı')} · ${ago(x.created_at)}</p></div><span class="pill ${x.status==='resolved'||x.status==='closed'?'good':x.status==='in_progress'?'amber':''}" data-label>${({open:"Açık",in_progress:"İnceleniyor",resolved:"Çözüldü",closed:"Kapalı"})[x.status]}</span></div>${supportTarget(x)}<p class="qnote">${esc(x.message)}</p>${x.admin_response?`<p class="muted small">${uiText("Yanıt")} · ${esc(x.admin_response)}</p>`:''}<div class="foot">${x.appointment_issue&&['open','in_progress'].includes(x.status)?`<button class="btn ghost sm" data-a="adminSupport" data-label data-v="${x.id}|release">Randevuyu iptal et ve yeniden planlamaya aç</button>`:''}${x.status==='open'?'<button class="btn ghost sm" data-a="adminSupport" data-label data-v="'+x.id+'|in_progress">İşleme al</button>':''}${!['resolved','closed'].includes(x.status)?'<button class="btn ghost sm" data-a="adminSupport" data-label data-v="'+x.id+'|resolved">Yanıtla ve çöz</button>':''}</div></article>`}).join('');
  const deletionRows=(a.deletions||[]).map(x=>{const p=a.profiles[x.user_id]||{};return `<article class="quote deletion-admin"><div class="qhead"><div><h3>${esc(p.name||uiText('Kullanıcı'))}</h3><p class="muted small">${ago(x.created_at)} · ${uiText("Kayıt numarası")} <bdi>${esc(x.id)}</bdi></p></div><span class="pill ${x.status==='completed'?'good':x.status==='pending'?'amber':''}">${uiText(x.status==='pending'?'Bekliyor':x.status==='processing'?'İşleniyor':x.status==='completed'?'Tamamlandı':'Reddedildi')}</span></div>${x.reason?`<p class="qnote">${esc(x.reason)}</p>`:''}${x.admin_note?`<p class="muted small">${uiText("Not")} · ${esc(x.admin_note)}</p>`:''}<div class="foot">${x.status==='pending'?'<button class="btn ghost sm" data-a="adminDeletion" data-label data-v="'+x.id+'|processing">İşleme al</button>':''}${x.status==='processing'&&!x.user_id?'<button class="btn ghost sm" data-a="adminDeletion" data-label data-v="'+x.id+'|completed">İşlem kaydıyla kapat</button>':''}${x.user_id&&['pending','processing'].includes(x.status)?'<button class="btn ghost sm" data-a="adminDeletion" data-label data-v="'+x.id+'|rejected">Reddet</button>':''}</div></article>`}).join('');
  const accounts=Object.values(a.profiles||{}).map(p=>{
    const name=p.name||'Kullanıcı';
    const status=p.account_status==='suspended'?'Askıda':p.identity_verified?'Kimlik onaylı':p.account_status==='active'?'Aktif':'';
    return `<li><span class="account-initial" aria-hidden="true">${esc(name.trim().charAt(0).toLocaleUpperCase('tr-TR'))}</span><b>${esc(name)}</b>${status?`<span class="admin-status ${p.identity_verified&&p.account_status!=='suspended'?'':'admin-neutral'}">${status}</span>`:''}</li>`;
  }).join('');
  return `<div class="service-page operations-page admin-dashboard">
  <button class="page-back" data-a="closeAdmin" data-label>← Hesabıma dön</button>
  <div class="pagehead"><div class="admin-intro"><span class="admin-kicker">YÖNETİM</span><h1 data-label>Yönetici paneli</h1><p class="lede">Şikâyet kuyruğu, doğrulama ve hesap denetimi.</p></div>
    <span class="admin-shield">${icon('<path d="m12 3 8 3v5c0 5-3 8-8 11-5-3-8-6-8-11V6Z"/><path d="M12 7v10"/>')}</span>
    <button class="btn ghost sm" data-a="adminRefresh">${icon('<path d="M20 6v5h-5"/><path d="M19 10a7.5 7.5 0 1 0-1 7"/>')} Yenile</button>
  </div>${cards}
  <h2>Ödeme operasyonu</h2><div class="field payment-admin-summary"><div><span>Kayıtlı ödeme</span><b>${Number(payStats.payments||payments.length)}</b></div><div><span>Bekleyen</span><b>${payPending}</b></div><div><span>Net hacim</span><b>${tl(payGross)}</b></div><div><span>Tahmini komisyon</span><b>${tl(payCommission)}</b></div></div>
  <section class="admin-queue"><header><h2 data-label>Şikâyet kuyruğu</h2>${!rows&&!st.open_reports?'<span class="admin-status" data-label>Kuyruk boş</span>':''}</header>
    ${rows||`<div class="empty queue-empty"><span class="queue-mark">${icon('<path d="m5 12 4 4L19 6"/>')}</span><strong>${st.open_reports?'Şikâyet kaydı listelenemedi':'Bekleyen şikâyet yok'}</strong><span>Şikâyet kayıtları burada listelenir.</span></div>`}
  </section>
  <h2 data-label>İş ve ödeme kayıtları</h2>${payRows||'<div class="empty" data-label>Henüz ödeme kaydı yok.</div>'}
  <section class="admin-accounts"><h2 data-label>Hesap denetimi</h2>${accounts?`<ul data-local-aria-label="" aria-label="Yönetim kayıtlarında yer alan hesaplar">${accounts}</ul>`:'<div class="empty" data-label>İncelenecek hesap kaydı yok.</div>'}</section>
  <h2 data-label>Belge doğrulama</h2>${vers||'<div class="empty" data-label>Doğrulama başvurusu yok.</div>'}
  <h2 data-label>Kurumsal partnerler</h2><div class="field partner-form"><div class="two"><div><label class="lb" for="partner-name" data-label>Şirket adı</label><input class="in" id="partner-name" placeholder="Örn. Koçtaş"></div><div><label class="lb" for="partner-slug" data-label>Kısa ad</label><input class="in" id="partner-slug" placeholder="koctas" autocapitalize="off"></div></div>${partnerCategoryPicker('partner-new',[],false)}<button class="btn partner-add-btn" data-a="addPartner" data-label>Partner ekle</button></div>${partners||'<div class="empty" data-label>Henüz kurumsal partner yok.</div>'}
  <h2 data-label>Destek talepleri</h2>${supportRows||'<div class="empty" data-label>Destek talebi yok.</div>'}
  <h2 data-label>Hesap silme talepleri</h2>${deletionRows||'<div class="empty" data-label>Açık hesap silme talebi yok.</div>'}
  <nav data-local-aria-label="" aria-label="Talep sayfaları">
    ${S.adminOffset?'<button class="btn ghost" data-a="adminPage" data-v="prev" data-label>Önceki sayfa</button>':''}
    <span>${uiText("Talep sayfası")} ${(1+(S.adminOffset||0)/100).toLocaleString(interfaceLanguage.locale())}</span>
    ${[a.support,a.deletions,a.reports,a.verifications].some(list=>list?.length===100)?'<button class="btn ghost" data-a="adminPage" data-v="next" data-label>Sonraki sayfa</button>':''}
  </nav>
  </div>`;
}
async function loadAdmin(offset=S.adminOffset||0){
    const current=sessionGuard();
  if(!S.isAdmin)return;
  const [dr,rr,vr,pa,partnerStatsRes,pay,payStats,attempts,deletions,support]=await Promise.all([
    sb.rpc('admin_dashboard'),
    sb.from('reports').select('*').order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+99),
    sb.from('professional_verifications').select('*').order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+99),
    sb.from('partners').select('*').order('created_at',{ascending:false}),
    sb.rpc('admin_partner_stats'),
    sb.from('payment_transactions').select('id,listing_id,quote_id,customer_id,pro_id,method,gross_amount,discount_amount,payable_amount,provider_amount,cash_amount,platform_commission_amount,partner_promo_contribution,provider,status,created_at,updated_at').order('created_at',{ascending:false}).limit(100),
    sb.rpc('admin_payment_stats'),
    sb.from('payment_attempts').select('id,payment_id,provider,amount,currency,status,error_code,error_message,created_at,updated_at').order('created_at',{ascending:false}).limit(200),
    sb.from('account_deletion_requests').select('*').order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+99),
    sb.from('support_requests').select('*').order('response_due_at',{ascending:true,nullsFirst:false}).order('created_at',{ascending:false}).order('id',{ascending:false}).range(offset,offset+99)
  ]);
  if(dr.error)throw dr.error;if(rr.error)throw rr.error;if(vr.error)throw vr.error;if(pa.error)throw pa.error;if(partnerStatsRes.error)throw partnerStatsRes.error;if(pay.error)throw pay.error;if(payStats.error)throw payStats.error;if(attempts.error)throw attempts.error;if(deletions.error)throw deletions.error;if(support.error)throw support.error;
  const ids=[...new Set([...(rr.data||[]).flatMap(x=>[x.reported_id,x.reporter_id]),...(vr.data||[]).map(x=>x.user_id),...(pay.data||[]).flatMap(x=>[x.customer_id,x.pro_id]),...(deletions.data||[]).map(x=>x.user_id).filter(Boolean),...(support.data||[]).map(x=>x.user_id)])];
  let profileRows=[];if(ids.length){const pr=await sb.from('profiles').select('id,name,phone_verified,identity_verified,vocational_verified,business_verified,account_status').in('id',ids);if(pr.error)throw pr.error;profileRows=pr.data||[]}
  const profiles={};profileRows.forEach(x=>profiles[x.id]=x);
  if(!current()||!S.isAdmin)return;
  S.adminOffset=offset;
  S.admin={stats:dr.data||{},reports:rr.data||[],verifications:vr.data||[],partners:pa.data||[],partnerStats:partnerStatsRes.data||[],payments:pay.data||[],paymentStats:payStats.data||{},paymentAttempts:attempts.data||[],deletions:deletions.data||[],support:support.data||[],profiles};
}
function vPartnerPanel(){
  const x=S.partnerCtx||{},d=(S.partnerDash&&S.partnerDash[0])||{},jobs=S.partnerJobs||[];
  const symbol=path=>`<svg class="partner-symbol" viewBox="0 0 24 24" aria-hidden="true"><path d="${path}"/></svg>`;
  const cards=`<div class="partner-portal-stats"><div>${symbol('M8 6h13M8 12h13M8 18h13M3 6h.2M3 12h.2M3 18h.2')}<b>${d.listings||0}</b><small>Toplam ilan</small></div><div>${symbol('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm0 4v5l3 2')}<b>${d.open_listings||0}</b><small data-label>Açık</small></div><div>${symbol('M9 4a3 3 0 1 0 0 6 3 3 0 0 0 0-6ZM3 20v-2a6 6 0 0 1 12 0v2Zm12-9 2 2 4-5')}<b>${d.chosen||0}</b><small>Seçilen</small></div><div>${symbol('M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18Zm-4 9 3 3 5-6')}<b>${d.done||0}</b><small data-label>Tamamlanan</small></div></div>`;
  const money=`<div class="field partner-portal-money"><h2>Finans özeti</h2><div class="partner-volume"><span>İş hacmi</span><b>${tl(d.gross_volume||0)}</b></div><div><span>Toplam indirim</span><b>${tl(d.discount_total||0)}</b></div><div><span>Tahmini Tamİşim komisyonu</span><b>${tl(d.commission_estimate||0)}</b></div><div><span>Partner kampanya katkısı</span><b>${tl(d.partner_promo_contribution||0)}</b></div></div>`;
  const rows=jobs.map(j=>`<article class="quote partner-job"><div class="qhead">${iconFor(j.category)}<div><h3>${esc((j.problems||[]).join(', ')||verifyCategoryLabel(j.category))}</h3><p class="muted small">${esc(j.external_order_ref||'Referans yok')} · ${esc([j.district,j.city].filter(Boolean).join(', '))}</p></div><span class="pill ${j.status==='done'?'good':j.status==='chosen'?'amber':''}">${j.status==='done'?'Tamamlandı':j.status==='chosen'?'Uzman seçildi':'Açık'}</span></div><div class="partner-job-meta"><span>${j.chosen_price?tl(j.chosen_price):'—'}</span>${Number(j.discount_amount)>0?`<span>İndirim: -${tl(j.discount_amount)}</span>`:''}</div></article>`).join('');
  const partnerRow=(D.partners||{})[x.partner_id]||{};
  return `<div class="service-page partner-page"><button class="partner-back" data-a="closePartnerPanel"><span class="partner-back-ico">←</span><span><b>Hesabıma dön</b><small>Profil ve hesap ayarlarına geri git</small></span></button><div class="pagehead partner-pagehead"><div><span class="section-kicker" data-label>Kurumsal partner</span><h1>${esc(x.partner_name||'Partner paneli')}</h1><p>@${esc(x.partner_slug||'')} · ${esc(x.member_role||'viewer')}</p><div class="partner-category-badges panel">${partnerCategoryBadges(partnerRow)}</div></div><span class="company-symbol">${symbol('M5 21V3h14v18h-5v-5h-4v5ZM8 7h1m5 0h1m-7 4h1m5 0h1')}</span><button class="btn ghost sm" data-a="partnerRefresh">${symbol('M20 5v6h-6m5-2a8 8 0 1 0 0 7')} Yenile</button></div>${cards}${money}<h2>Yönlendirilen işler</h2>${rows||'<div class="empty">Henüz partner işi yok.</div>'}</div>`;
}
async function loadPartnerPanel(){
    const current=sessionGuard();
  if(!S.partnerCtx)return;
  const [d,j]=await Promise.all([sb.rpc('my_partner_dashboard'),sb.rpc('my_partner_jobs')]);
  if(d.error)throw d.error;if(j.error)throw j.error;
  if(!current()||!S.partnerCtx)return;
  S.partnerDash=d.data||[];S.partnerJobs=j.data||[];
}
function vNotifications(){
  const ns=D.notifications||[], unread=ns.filter(n=>!n.read_at).length;
  const rows=ns.map(n=>`<article class="notif notif-card ${n.read_at?'':'unread'}"><div class="notif-dot">${n.read_at?'✓':'•'}</div><div class="notif-content"><div class="notif-title"><h3>${esc(n.title)}</h3><span>${ago(n.created_at)}</span></div><p>${esc(n.body)}</p>${n.listing_id?`<button class="notif-link" data-a="openNotification" data-v="${n.id}">İlanı görüntüle →</button>`:''}</div></article>`).join('');
  return `<div class="service-page notifications-page"><button class="page-back" data-a="closeNotifications" data-label>← Ana sayfaya dön</button><div class="notification-head"><div><span class="section-kicker">Tamİşim</span><h1 data-label>Bildirimler</h1><p>${unread?(document.documentElement.lang==='ar'?'إشعارات غير مقروءة '+unread:unread+' okunmamış bildirimin var.'):uiText('Yeni bildirimin bulunmuyor.')}</p></div>${unread?'<button class="btn ghost sm" data-a="readAll" data-label>Tümünü okundu yap</button>':''}</div><div class="notification-list">${rows||'<div class="empty notif-empty"><span>🔔</span><h3 data-label>Şimdilik sessiz</h3><p data-label>Yeni teklif, mesaj ve iş gelişmeleri burada görünecek.</p></div>'}</div></div>`;
}

/* ---------- çizim ---------- */
function quotePrice(value){
  const entered=String(value).trim();
  if(!/^(?:\d+|\d{1,3}(?:\.\d{3})+)$/.test(entered))return 0;
  const amount=Number(entered.replaceAll('.',''));
  return amount>0&&amount<=2147483647?amount:0;
}
function upd(){
  const p=$('#pub');if(p&&S.draft)p.disabled=!canPub(S.draft);
  const submit=$('#qsend'),draft=S.q;
  if(!submit||!draft)return;
  const priceValid=quotePrice(draft.fiyat)>0;
  const badPrice=!!draft.fiyat&&!priceValid;
  const hasPayment=!!draft.payments.length;
  const sending=!!draft.sending;
  $('#q-fiyat').setAttribute('aria-invalid',String(badPrice));
  $('#quote-price-error').hidden=!badPrice;
  $('#quote-note-count').textContent=draft.not.length+'/500';
  const paymentError=$('#quote-payment-error');
  paymentError.textContent=draft.paymentError||(!hasPayment?'En az bir ödeme yöntemi seçmelisin.':'');
  paymentError.hidden=!paymentError.textContent;
  const submitError=$('#quote-submit-error');
  submitError.textContent=draft.error||'';
  submitError.hidden=!draft.error;
  $('#quote-submit-help').textContent=sending?'Teklif gönderiliyor…':!priceValid?'Göndermek için geçerli bir fiyat gir.':'';
  $('#quote-fields').disabled=sending;
  $('.quote-form-bar button').disabled=sending;
  submit.setAttribute('aria-busy',String(sending));
  submit.textContent=sending?'Gönderiliyor…':'Teklifi gönder';
  submit.disabled=sending||!priceValid||!hasPayment;
}
function render(){
  const previousLog=$('#msgs');
  const oldScroll=previousLog&&previousLog.scrollHeight-previousLog.scrollTop-previousLog.clientHeight>40?previousLog.scrollTop:null;
  const filterScroll=$('.expert-filter-row')?.scrollLeft;
  const act=document.activeElement;
  const id=act&&act.id,val=act&&act.value;let ss=null;
  try{ss=act.selectionStart}catch(e){}
  let h;
  if(S.setup)h=vSetup();
  else if(S.loading)h=`<section class="boot-skeleton service-page" aria-busy="true" data-local-aria-label="" aria-label="Tamİşim yükleniyor">
  <div class="sk-hero"><span class="sk-line sk-kicker"></span><span class="sk-line sk-title"></span><span class="sk-line sk-title short"></span><span class="sk-line sk-copy"></span><span class="sk-search"></span></div>
  <div class="sk-section"><div class="sk-line sk-heading"></div><div class="sk-grid"><span></span><span></span><span></span><span></span></div></div>
  <p class="sk-status"><i></i> Tamİşim hazırlanıyor…</p>
</section>`;
  else if(S.bootError)h='<div class="fatal-state service-page"><div class="fatal-icon">!</div><h1 data-label>Bağlantı kurulamadı</h1><p>'+esc(S.bootError)+'</p><button class="btn" data-a="retryBoot" data-label>Tekrar dene</button></div>';
  else if(S.recovery)h='<section class="service-page recovery-page"><div class="pagehead"><h1 data-label>Yeni şifre belirle</h1></div><p class="lede" data-label>Hesabın için yeni bir şifre oluştur.</p><div class="field"><label class="lb" for="au-pass" data-label>Yeni şifre</label><input class="in" id="au-pass" type="password" autocomplete="new-password" data-local-placeholder="" placeholder="En az 8 karakter" value="'+esc(S.auth.pass)+'"></div>'+(S.authErr?'<div class="err" role="alert">'+esc(uiText(S.authErr))+'</div>':'')+'<button class="btn block" data-a="setNewPass" data-label>Şifreyi güncelle</button></section>';
  else if(S.page==='support')h=vSupport();
  else if(S.page==='legal')h=vLegal();
  else if(!S.user)h=S.guestAuth?vAuth():(S.view==='new'&&S.draft?vNew():vGuest());
  else if((S.profile||{}).account_status==='suspended')h='<div class="service-page"><div class="pagehead"><h1 data-label>Hesap askıya alındı</h1></div><p class="lede" data-label>Bu hesap moderasyon nedeniyle geçici olarak kısıtlandı.</p><button class="btn ghost" data-a="logout" data-label>Çıkış yap</button></div>';
  else if(S.page==='account')h=vAccount();
  else if(S.page==='notifications')h=vNotifications();
  else if(S.page==='experts')h=vExperts();
  else if(S.page==='admin')h=vAdmin();
  else if(S.page==='partner')h=vPartnerPanel();
  else if(S.role==='musteri')h=S.view==='new'?vNew():S.view==='detail'?vDetail():(S.view==='activejob'||S.view==='appointment')?vActiveJob():vList();
  else h=S.quoteFor?vQuote():(S.view==='prodetail'||S.view==='appointment')?vActiveJob():vUsta();
  $('#app').innerHTML=h;
  if($('#sup-category'))$('#sup-category').value=S.supportDraft.category;
  const expertFilters=$('.expert-filter-row');
  if(expertFilters&&filterScroll!=null)expertFilters.scrollLeft=filterScroll;
  document.body.classList.toggle('home-shell-active',!!document.querySelector('#app > .home-shell'));
  const signed=!!(S.user&&!S.setup&&!S.loading);
  $('#hdr-r').hidden=!signed;
  const gh=$('#guest-hdr');if(gh)gh.hidden=signed||S.setup||S.loading||S.recovery;
  const qm=$('#quick-menu'),mb=$('#menu-backdrop'),mt=$('#menubtn');
  if(qm&&mb&&mt){
    const nm=(S.profile&&S.profile.name)||S.user&&S.user.email||'Kullanıcı';
    qm.innerHTML=`<div class="quick-menu-user"><div class="quick-menu-avatar">${esc(initials(nm))}</div><div><b>${esc(nm)}</b><small data-label>${S.role==='usta'?'Uzman görünümü':'Müşteri görünümü'}</small></div></div>
      <button class="quick-menu-primary" data-a="newIlan"><span>＋</span><div><b data-label>Yeni ilan oluştur</b><small data-label>Uzmanlardan teklif almaya başla</small></div><i>→</i></button>
      <div class="quick-menu-list">
        <button data-a="account"><span class="qm-ico">○</span><div><b data-label>Profilim</b><small data-label>Bilgiler, doğrulama ve hesap</small></div><i>›</i></button>
        <button data-a="experts"><span class="qm-ico">✦</span><div><b data-label>Uzmanları keşfet</b><small data-label>Hizmet alanlarına göre profiller</small></div><i>›</i></button>
        <button data-a="navJobs"><span class="qm-ico">▤</span><div><b data-label>İlanlarım</b><small data-label>İlan ve teklif durumlarını gör</small></div><i>›</i></button>
        <button data-a="support"><span class="qm-ico">?</span><div><b data-label>Yardım & destek</b><small data-label>Destek talebi oluştur</small></div><i>›</i></button>
        ${S.partnerCtx?'<button data-a="partnerPanel"><span class="qm-ico">▦</span><div><b data-label>Partner paneli</b><small data-label>Kurumsal işler ve performans</small></div><i>›</i></button>':''}
        ${S.isAdmin?'<button data-a="admin"><span class="qm-ico">⚙</span><div><b data-label>Yönetici paneli</b><small data-label>Operasyon ve moderasyon</small></div><i>›</i></button>':''}
      </div>
      <button class="quick-menu-logout" data-a="logout" data-label>Çıkış yap</button>`;
    qm.hidden=!signed||!S.menuOpen;mb.hidden=!signed||!S.menuOpen;mt.setAttribute('aria-expanded',String(!!S.menuOpen));
  }
  const bn=$('#bottomnav');if(bn){if(window.scrollY<90)bn.classList.remove('nav-hidden');const topLevel=signed&&S.page!=='admin'&&((S.page==='main'&&((S.role==='musteri'&&S.view==='list')||(S.role==='usta'&&S.view==='list'&&!S.quoteFor)))||S.page==='notifications'||S.page==='account');bn.hidden=!topLevel;document.body.classList.toggle('has-bottomnav',topLevel);bn.querySelectorAll('button').forEach(x=>x.classList.remove('active'));const active=S.page==='notifications'?'notifications':S.page==='account'?'account':(S.page==='main'&&S.role==='musteri'?'navHome':null);if(active){const x=bn.querySelector('[data-a="'+active+'"]');if(x)x.classList.add('active')}}
  const dn=$('#desktopnav');if(dn){const desktopTop=signed&&S.page!=='admin'&&S.page!=='partner';dn.hidden=!desktopTop;dn.querySelectorAll('button').forEach(x=>x.classList.remove('active'));const active=S.page==='experts'?'experts':(S.page==='main'&&S.role==='musteri'?(S.navSection==='jobs'?'navJobs':'navHome'):null);if(active){const x=dn.querySelector('[data-a="'+active+'"]');if(x)x.classList.add('active')}}
  if(signed){
    document.querySelectorAll('.seg button[data-a="role"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.v===S.role)));
    const nb=(D.notifications||[]).filter(n=>!n.read_at).length,b=$('#notifbadge');if(b){b.hidden=!nb;b.textContent=nb>99?'99+':String(nb)}
  }
  interfaceLanguage.apply();
  mountChat();
  void mountOffer();
  if(id){const n=document.getElementById(id);if(n){if(val!==undefined&&id!=='phone-code'&&n.tagName!=='BUTTON'&&!id.startsWith('pre-message-'))n.value=val;n.focus({preventScroll:true});try{if(ss!=null)n.setSelectionRange(ss,ss)}catch(e){}}}
  document.querySelectorAll('.conversation-log').forEach(log=>{log.scrollTop=oldScroll!=null&&log.id==='msgs'&&log.dataset.job===previousLog?.dataset.job?oldScroll:log.scrollHeight});
  upd();
  syncNavigationHistory();
}

/* ---------- eylemler ---------- */
const NET=new Set(['experts','expertCategory','saveExpertProfile','sendSupport','moreSupport','adminPage','supportRefresh','savePartnerCategories','adminSupport','adminDeletion','requestDeletion','startCardPayment','applySelectedPromo','savePayment','proposeAppointment','acceptAppointment','advanceWorkflow','submitReview','sendPreMessage','partnerPanel','partnerRefresh','authGo','forgotPass','setNewPass','saveAcct','logout','createNext','publish','pick','send','sendQuote','reportUser','blockUser','syncVerify','requestPhone','verifyPhone','admin','adminRefresh','adminReport','adminIdentity','adminSuspend']);
const KEEP=new Set(['menuToggle','menuClose','expertFilter','toggleExpertCategory','pickKat','toggleSorun','choosePay','togglePayment','zaman','sort','filter','pick','send','sendPreMessage','openPreThread','setReviewRating','tab']);
const A={
  menuToggle(){S.menuOpen=!S.menuOpen},
  menuClose(){S.menuOpen=false},
  async experts(){S.menuOpen=false;S.expertsLoaded=false;await loadExpertDirectory();S.page='experts';S.expertFilter='hepsi'},
  async expertCategory(v){S.menuOpen=false;S.expertsLoaded=false;await loadExpertDirectory();S.page='experts';S.expertFilter=KAT[v]?v:'hepsi'},
  closeExperts(){S.page='main';S.menuOpen=false},
  expertFilter(v){S.expertFilter=KAT[v]?v:'hepsi'},
  showAuth(){S.guestAuth=true;S.pendingAction=null;S.authErr='';S.authInfo='';S.confirmationEmail=''},
  async appointmentSupport(v){
    const [listing,revision,issue]=v.split('|'),a=D.appointments[listing];
    if(!a||a.status!=='confirmed'||String(a.revision)!==revision||!Object.hasOwn(appointmentIssues,issue))return;
    if((S.supportDraft.subject||S.supportDraft.message)&&!confirm('Mevcut destek taslağı değiştirilsin mi?'))return;
    S.supportDraft={category:'general',subject:appointmentIssues[issue],message:'',
      context:{appointment_listing_id:listing,appointment_revision:revision,appointment_issue:issue}};
    await A.support();
  },
  clearSupportContext(){S.supportDraft={category:'general',subject:'',message:''}},
  async support(){const current=sessionGuard();S.menuOpen=false;await A.supportRefresh();if(current())S.page='support'},
  closeSupport(){S.page='account'},
  async moreSupport(){return A.supportRefresh(true)},
  async supportRefresh(append=false){
    const current=sessionGuard();
    const last=append===true&&S.supportRequests.at(-1);
    let query=sb.from('support_requests').select('*').eq('user_id',uid()).order('created_at',{ascending:false}).order('id',{ascending:false});
    if(last)query=query.or('created_at.lt.'+last.created_at+',and(created_at.eq.'+last.created_at+',id.lt.'+last.id+')');
    const r=await query.limit(51);
    if(!current())return;
    if(r.error)throw r.error;
    if(last&&last!==S.supportRequests.at(-1))return;
    S.supportMore=r.data.length>50;
    S.supportRequests=[...(last?S.supportRequests:[]),...r.data.slice(0,50)];
  },
  async sendSupport(){
    const current=sessionGuard();
    const d=S.supportDraft,subject=String(d.subject||'').trim(),message=String(d.message||'').trim();
    if(subject.length<3){toast('Başlık en az 3 karakter olmalı.');return}
    if(message.length<10){toast('Açıklama en az 10 karakter olmalı.');return}
    const r=await sb.from('support_requests').insert({user_id:uid(),category:d.category,subject:subject.slice(0,120),message:message.slice(0,2000),...d.context});
    if(!current())return;
    if(r.error?.code==='23505'&&d.context){toast('Bu randevu için aynı türde açık bir talebin var.');return}
    if(r.error)throw r.error;
    if(!current())return;
    S.supportDraft={category:'general',subject:'',message:''};await A.supportRefresh();toast('Destek talebin alındı.');
  },
  retryBoot(){S.bootError='';boot()},
  legal(){S.page='legal'},
  closeLegal(){S.page=S.user?'account':'main';if(!S.user)S.guestAuth=true},
  async requestDeletion(){
    if(!S.user)return;
    if(!confirm(uiText('Hesap silme talebi göndermek istiyor musun? Aktif işler varsa önce tamamlaman gerekebilir.')))return;
    const reason=prompt(uiText('İstersen ayrılma nedenini yazabilirsin:'))||null;
    const r=await sb.from('account_deletion_requests').insert({user_id:uid(),reason:reason&&reason.trim().slice(0,500)||null});
    if(r.error){
      if(String(r.error.message||'').toLowerCase().includes('duplicate')){toast('Zaten açık bir hesap silme talebin var.');return}
      throw r.error;
    }
    toast('Talebin alındı. Hesabın henüz silinmedi.');
  },
  backGuest(){S.guestAuth=false;S.pendingAction=null;S.authErr='';S.authInfo='';S.confirmationEmail='';S.auth.pass=''},
  guestCat(v){if(KAT[v])S.guestCat=v},
  guestBack(){S.guestCat=null},
  guestService(v){if(S.guestCat&&KAT[S.guestCat]&&KAT[S.guestCat].sorunlar.includes(v))startDraft(S.guestCat,v)},
  requireAuth(v){if(v==='newIlan'){startDraft(S.guestCat);return}S.pendingAction=v||null;S.guestAuth=true;S.authErr='';S.authInfo=''},
  draftAuth(){persistListingDraft();S.pendingAction='newIlan';S.guestAuth=true;S.authErr='';S.authInfo=''},
  navHome(){S.menuOpen=false;S.page='main';S.role='musteri';S.view='list';S.sel=null;S.quoteFor=null;S.navSection='home'},
  navJobs(){S.menuOpen=false;S.page='main';S.role='musteri';S.view='list';S.sel=null;S.quoteFor=null;S.navSection='jobs';setTimeout(()=>{const x=document.getElementById('myjobs');if(x)x.scrollIntoView({behavior:'smooth',block:'start'})},0)},
  role(v){S.role=v;S.view='list';S.page='main';S.tab='acik';S.quoteFor=null;S.sel=null;S.navSection='home';S.expertEditing=false;if(v==='usta')S.expertDraft=expertDraft(S.profile||{})},
  editExpert(){S.expertDraft=expertDraft(S.profile||{});S.expertEditing=true;S.tab='acik'},
  cancelExpertEdit(){S.expertEditing=false;S.expertDraft=expertDraft(S.profile||{})},
  toggleExpertCategory(v){if(!KAT[v])return;const d=S.expertDraft||(S.expertDraft=expertDraft(S.profile||{}));d.categories=d.categories.includes(v)?d.categories.filter(x=>x!==v):[...d.categories,v]},
  async saveExpertProfile(){
    const d=S.expertDraft||(S.expertDraft=expertDraft(S.profile||{}));
    if(!d.categories.length){toast('En az bir hizmet kategorisi seçmelisin.');return}
    if(!d.city){toast('Hizmet verdiğin şehri seçmelisin.');return}
    if(String(d.title||'').trim().length<3){toast('Uzmanlık başlığını yazmalısın.');return}
    if(String(d.bio||'').trim().length<10){toast('Kısa açıklama en az 10 karakter olmalı.');return}
    const r=await sb.rpc('save_expert_profile',{p_categories:d.categories,p_city:d.city,p_districts:csv(d.districts),p_title:d.title.trim(),p_bio:d.bio.trim()});
    if(r.error)throw r.error;
    S.profile=r.data;S.expertEditing=false;S.expertsLoaded=false;await refresh();toast('Uzman profilin aktif. Uygun işler gösteriliyor.');
  },
  notifications(){S.menuOpen=false;S.page='notifications';},
  closeNotifications(){S.page='main';},
  async readAll(){const r=await sb.from('notifications').update({read_at:new Date().toISOString()}).eq('user_id',uid()).is('read_at',null);if(r.error)throw r.error;await refresh();},
  async openNotification(v){const n=(D.notifications||[]).find(x=>String(x.id)===String(v));if(!n)return;if(!n.read_at)await sb.from('notifications').update({read_at:new Date().toISOString()}).eq('id',n.id).eq('user_id',uid());S.page='main';S.preThread=null;if(n.listing_id){const l=D.listings[n.listing_id];if(l){S.role=l.owner===uid()?'musteri':'usta';S.sel=n.listing_id;S.view=l.owner===uid()?'detail':'prodetail';}}await refresh();if(n.type==='preselection_message'&&n.listing_id){const l=D.listings[n.listing_id];if(l&&l.owner===uid()){S.role='musteri';S.view='detail';const q=Object.values(D.quotes).find(x=>x.listing_id===l.id&&x.pro===n.actor_id);if(q)S.preThread=q.id}else{S.role='usta';S.view='list';S.tab='teklifler';const q=myQuote(n.listing_id);if(q)S.preThread=q.id}}},
  account(){S.menuOpen=false;S.acct=accountDraft();S.page='account'},
  closeAcct(){S.page='main'},
  async admin(){S.menuOpen=false;if(!S.isAdmin)return;await loadAdmin();S.page='admin'},
  async partnerPanel(){S.menuOpen=false;if(!S.partnerCtx)return;await loadPartnerPanel();S.page='partner'},
  closePartnerPanel(){S.page='account'},
  async partnerRefresh(){await loadPartnerPanel();},
  closeAdmin(){S.page='account'},
  async adminRefresh(){await loadAdmin();},
  async addPartner(){
    const name=(document.getElementById('partner-name')||{}).value||'';
    const slug=((document.getElementById('partner-slug')||{}).value||'').trim().toLowerCase().replace(/[^a-z0-9-]+/g,'-').replace(/^-+|-+$/g,'');
    const cats=readPartnerCategories('partner-new');
    if(name.trim().length<2||slug.length<2){toast('Şirket adı ve kısa ad gerekli.');return}
    if(Array.isArray(cats)&&!cats.length){toast('En az bir hizmet alanı seç veya Tüm hizmetler seçeneğini kullan.');return}
    const r=await sb.rpc('admin_upsert_partner_with_categories',{p_name:name.trim(),p_slug:slug,p_status:'active',p_service_categories:cats});
    if(r.error)throw r.error;
    await loadAdmin();await refresh();toast('Kurumsal partner ve hizmet alanları kaydedildi.');
  },
  async savePartnerCategories(v){
    if(!v)return;
    const cats=readPartnerCategories('partner-'+v);
    if(Array.isArray(cats)&&!cats.length){toast('En az bir hizmet alanı seç veya Tüm hizmetler seçeneğini kullan.');return}
    const r=await sb.rpc('admin_set_partner_categories',{p_partner_id:v,p_service_categories:cats});
    if(r.error)throw r.error;
    await loadAdmin();await refresh();toast('Partner hizmet alanları güncellendi.');
  },
  async partnerStatus(v){
    const [id,status]=String(v).split('|');if(!id||!status)return;
    const r=await sb.rpc('admin_set_partner_status',{p_partner_id:id,p_status:status});
    if(r.error)throw r.error;
    await loadAdmin();await refresh();toast('Partner durumu güncellendi.');
  },
  async savePartnerTerms(v){
    const a=document.getElementById('pc-'+v),b=document.getElementById('pp-'+v);
    const commission=Number(a&&a.value),promo=Number(b&&b.value);
    if(!Number.isFinite(commission)||commission<0||commission>50){toast('Komisyon 0-50 arasında olmalı.');return}
    if(!Number.isFinite(promo)||promo<0||promo>100){toast('Partner katkısı 0-100 arasında olmalı.');return}
    const r=await sb.rpc('admin_set_partner_terms',{p_partner_id:v,p_commission_percent:commission,p_promo_share_percent:promo});
    if(r.error)throw r.error;
    await loadAdmin();await refresh();toast('Partner oranları kaydedildi.');
  },
  async adminPage(v){
    if(!S.isAdmin)return;
    const next=Math.max(0,(S.adminOffset||0)+(v==='next'?100:-100));
    await loadAdmin(next);
  },
  async adminSupport(v){
    const [id,status]=String(v).split('|');if(!id||!status)return;
    if(status==='release'){
      const answer=prompt(uiText('Yalnızca randevu iptal edilir. İş ve ödeme bilgileri korunur. Talep sahibine iletilecek gerekçe:'))?.trim();
      if(!answer)return;
      const r=await sb.rpc('release_appointment_slot',{ticket:id,answer});
      if(r.error){toast(r.error.code==='PT409'?'Randevu değişti veya iş başladı. Talebi yeniden incele.':'Randevu değiştirilemedi.');return}
      await loadAdmin();return
    }
    let response=null;if(status==='resolved')response=prompt(uiText('Kullanıcıya gönderilecek yanıt:'))||null;
    if(status==='resolved'&&!response?.trim())return;
    const r=await sb.rpc('admin_update_support_request',{p_request_id:id,p_status:status,p_response:response});
    if(r.error?.code==='PT409'){await loadAdmin();toast(uiText('Talep değişti veya işlem yetkin yok.'));return}
    if(r.error?.code==='23514'){toast(uiText('Yanıt 1–2000 karakter olmalı.'));return}
    if(r.error)throw r.error;await loadAdmin();toast(uiText('Destek talebi güncellendi.'));
  },
  async adminDeletion(v){
    const [id,status]=String(v).split('|');if(!id||!status)return;
    let note=null;if(status==='rejected')note=prompt(uiText('Red nedeni (isteğe bağlı):'))||null;
    if(status==='completed'){
      note=prompt(uiText('Bu işlem verileri silmez. Auth, dosyalar, profil ve saklama yükümlülükleri için işlemler tamamlandıysa kullanıcıyla paylaşılabilir kayıt numarasını yaz. Kişisel bilgi girme.'))?.trim();
      if(!note)return;
      if(!/^[A-Za-z0-9_-]{3,80}$/.test(note)){toast(uiText('Kayıt numarasında 3–80 harf (A-Z), rakam, alt çizgi veya kısa çizgi kullan.'));return}
    }
    const r=await sb.rpc('admin_set_deletion_request_status',{p_request_id:id,p_status:status,p_note:note});
    if(r.error?.code==='23514'){toast('Oturum, dosya, profil, kimlik ve saklama kayıtları doğrulanmadan kapatılamaz.');return}
    if(r.error)throw r.error;
    await loadAdmin();toast('Hesap silme talebi güncellendi.');
  },
  async adminReport(v){const [id,status]=String(v).split('|');const r=await sb.from('reports').update({status}).eq('id',id);if(r.error)throw r.error;await loadAdmin();toast('Şikâyet durumu güncellendi.');},
  async adminIdentity(v){const [id,x]=String(v).split('|');const r=await sb.rpc('admin_set_identity',{p_user_id:id,p_verified:x==='1'});if(r.error)throw r.error;await loadAdmin();await refresh();toast('Kimlik doğrulama durumu güncellendi.');},
  async adminSuspend(v){const [id,status]=String(v).split('|');if(status==='suspended'&&!confirm('Bu hesabı askıya almak istiyor musun?'))return;const r=await sb.rpc('admin_set_account_status',{p_user_id:id,p_status:status});if(r.error)throw r.error;await loadAdmin();await refresh();toast(status==='suspended'?'Hesap askıya alındı.':'Hesap yeniden açıldı.');},
  cancelPhone(){S.phonePending=null},
  async requestPhone(){
    if(!S.user||S.profile?.phone_verified||window.USTATEKLIF_CONFIG?.PHONE_VERIFICATION_ENABLED!==true)return;
    const phone=($('#phone-number')?.value||'').replace(/[ ()-]/g,'');
    if(!/^\+[1-9]\d{6,14}$/.test(phone)){toast('Numarayı ülke koduyla yaz.');return}
    const current=sessionGuard();
    const {data,error}=await sb.auth.getUser();
    if(!current())return;
    if(error||data?.user?.id!==uid()||data.user.phone){
      toast('Telefon bilgilerini değiştirmek için destek ekibiyle iletişime geç.');return
    }
    const sent=await sb.auth.updateUser({phone});
    if(!current())return;
    if(sent.error){toast('SMS gönderilemedi. Daha sonra tekrar dene.');return}
    S.phonePending=phone;
  },
  async verifyPhone(){
    const phone=S.phonePending;
    if(!S.user||!phone||window.USTATEKLIF_CONFIG?.PHONE_VERIFICATION_ENABLED!==true)return;
    const token=$('#phone-code')?.value.trim()||'';
    if(!/^\d{4,12}$/.test(token)){toast('SMS kodunu kontrol et.');return}
    const current=sessionGuard();
    const {data,error}=await sb.auth.verifyOtp({phone,token,type:'phone_change'});
    if(!current())return;
    if(error||data?.user?.id!==uid()){toast('SMS kodu doğrulanamadı.');return}
    S.phonePending=null;
    await A.syncVerify();
  },
  async syncVerify(){const r=await sb.rpc('sync_my_verification');if(r.error)throw r.error;await refresh();toast('Doğrulama durumu yenilendi.');},
  async openVerificationDoc(v){
    const row=(S.admin&&S.admin.verifications||[]).find(x=>String(x.id)===String(v));if(!row)return;
    const current=sessionGuard();
    const w=window.open('','_blank');
    if(w)w.opener=null;
    const r=await sb.storage.from('verification-docs').createSignedUrl(row.storage_path,300);
    if(!current()||!S.isAdmin){if(w)w.close();return}
    if(r.error){if(w)w.close();throw r.error}
    if(w)w.location=r.data.signedUrl;else location.href=r.data.signedUrl;
  },
  async reviewVerification(v){
    const [id,status]=String(v).split('|');if(!id||!['approved','rejected'].includes(status))return;
    let note=null;
    if(status==='rejected'){note=prompt(uiText('Red nedeni (isteğe bağlı):'))||null}
    const r=await sb.rpc('admin_review_verification',{p_verification_id:id,p_status:status,p_note:note});
    if(r.error)throw r.error;
    await loadAdmin();await refresh();toast(status==='approved'?'Belge onaylandı.':'Belge reddedildi.');
  },
  async reportUser(v){if(!v||v===uid())return;const reason=prompt('Şikâyet nedenini kısaca yaz (en az 10 karakter):');if(!reason)return;if(reason.trim().length<10){toast('Şikâyet nedeni en az 10 karakter olmalı.');return}const r=await sb.from('reports').insert({reporter_id:uid(),reported_id:v,reason:reason.trim().slice(0,500)});if(r.error)throw r.error;toast('Şikâyetin alındı. İnceleme kaydına eklendi.');},
  async blockUser(v){if(!v||v===uid())return;if(!confirm('Bu kullanıcıyı engellemek istiyor musun? Birbirinizle yeni etkileşim kuramayacaksınız.'))return;const r=await sb.from('user_blocks').insert({blocker_id:uid(),blocked_id:v});if(r.error&&r.error.code!=='23505')throw r.error;await refresh();toast('Kullanıcı engellendi.');},
  async saveAcct(){
    const n=S.acct.name.trim(),t=S.acct.title.trim(),bio=S.acct.bio.trim(),services=csv(S.acct.services),areas=csv(S.acct.areas),city=S.acct.city,districts=csv(S.acct.districts);
    if(n.length<2){toast('Adın en az 2 harf olmalı.');return}
    const r=await sb.from('profiles').update({name:n,title:t||'Servis ve tamir',bio,services,service_areas:areas,service_city:city,service_districts:districts}).eq('id',uid());
    if(r.error)throw r.error;
    await refresh();S.page='main';toast('Profilin kaydedildi.');
  },
  async logout(){
    try{
      const {error}=await sb.auth.signOut();
      if(error)throw error;
    }catch(e){toast('Çıkış yapılamadı. Lütfen tekrar dene.')}
  },
  saveCfg(){
    const url=S.cfgDraft.url.trim().replace(/\/+$/,''),key=S.cfgDraft.key.trim();
    if(!/^https:\/\/.+/.test(url)||key.length<20){toast('Adres ve anahtarı kontrol et.');return}
    try{localStorage.setItem('ut_cfg',JSON.stringify({url,key}))}catch(e){}
    location.reload();
  },
  authMode(){S.authMode=S.authMode==='in'?'up':'in';S.authErr='';S.authInfo='';S.confirmationEmail=''},
  confirmationToLogin(){S.confirmationEmail='';S.authMode='in';S.authErr='';S.authInfo='';S.auth.pass=''},
  async resendConfirmation(){
    const email=String(S.confirmationEmail||'').trim();
    if(S.resendBusy)return;
    if(!/^\S+@\S+\.\S+$/.test(email)){S.authErr='Geçerli bir e-posta adresi gerekli.';return}
    S.resendBusy=true;S.authErr='';S.authInfo='';render();
    try{
      const r=await sb.auth.resend({type:'signup',email,options:{emailRedirectTo:authRedirectUrl()}});
      if(r.error){S.authErr=authMsg(r.error);return}
      S.authInfo='Doğrulama e-postası tekrar gönderildi. Gelen kutusu ve spam klasörünü kontrol et.';
    }finally{S.resendBusy=false}
  },
  async forgotPass(){
    const email=S.auth.email.trim();S.authErr='';S.authInfo='';
    if(!/^\S+@\S+\.\S+$/.test(email)){S.authErr='Önce e-posta adresini yaz.';return}
    const redirectTo=authRedirectUrl();
    const r=await sb.auth.resetPasswordForEmail(email,{redirectTo});
    if(r.error){S.authErr=authMsg(r.error);return}
    S.authInfo='Şifre yenileme bağlantısı gönderildi. E-postandaki bağlantıyı aç.';
  },
  async setNewPass(){
    const pass=S.auth.pass;
    if(pass.length<8){S.authErr='Yeni şifre en az 8 karakter olmalı.';return}
    if(!S.recovery||!S.recoveryUser)return;
    const target=S.recoveryUser;
    const verified=await sb.auth.getUser();
    if(verified.error||verified.data?.user?.id!==target||S.recoveryUser!==target){toast('Şifre bağlantısını yeniden aç.');return}
    const r=await sb.auth.updateUser({password:pass});
    if(S.recoveryUser!==target||uid()!==target||(r.data?.user?.id&&r.data.user.id!==target))return;
    if(r.error){S.authErr=authMsg(r.error);return}
    S.recovery=false;S.recoveryUser=null;S.auth.pass='';S.authErr='';
    const result=await sb.auth.signOut({scope:'others'}).catch(()=>({error:true}));
    toast(result.error?'Şifre güncellendi. Diğer oturumlar kapatılamadı. Tüm cihazlardan çıkış yap.':'Şifren güncellendi.');
  },
  async authGo(){
    const {name,email,pass}=S.auth;S.authErr='';S.authInfo='';
    if(!/^\S+@\S+\.\S+$/.test(email.trim())){S.authErr='Geçerli bir e-posta gir.';return}
    if(pass.length<6){S.authErr='Şifre en az 6 karakter olmalı.';return}
    if(S.authMode==='up'){
      if(name.trim().length<2){S.authErr='Adını yaz.';return}
      if(!S.auth.terms){S.authErr='Devam etmek için kullanım koşulları ve gizlilik bilgilendirmesini kabul et.';return}
      const r=await sb.auth.signUp({email:email.trim(),password:pass,options:{data:{name:name.trim()},emailRedirectTo:authRedirectUrl()}});
      if(r.error){S.authErr=authMsg(r.error);return}
      if(!r.data.session){S.confirmationEmail=email.trim();S.authInfo='';S.authMode='in';S.auth.pass=''}
      return !!r.data.session;
    }else{
      const r=await sb.auth.signInWithPassword({email:email.trim(),password:pass});
      if(r.error){S.authErr=authMsg(r.error);return}
      return !!r.data.session;
    }
  },
  newIlan(){
    S.menuOpen=false;S.sel=null;S.quoteFor=null;S.navSection='home';
    startDraft();
  },
  quickCat(v){if(startDraft(v)===false)return;S.menuOpen=false;S.sel=null;S.quoteFor=null;S.navSection='home'},
  pickKat(v){
    if(!KAT[v])return;
    if(S.draft.kat!==v){S.draft.kat=v;S.draft.sorunlar=[];S.expertPreview={key:'',loading:false,rows:[],total:0,nearby:0}}
    persistListingDraft();
  },
  toggleSorun(v){
    if(!S.draft.kat||!KAT[S.draft.kat].sorunlar.includes(v))return;
    const s=S.draft.sorunlar,x=s.indexOf(v);
    x<0?s.push(v):s.splice(x,1);
    persistListingDraft();
  },
  async createNext(){
    const d=S.draft,step=S.createStep;
    if(step===1&&!d.kat){toast('Önce bir hizmet kategorisi seçmelisin.');return}
    if(step===2&&!d.sorunlar.length){toast('İhtiyacın olan hizmeti veya sorunu seçmelisin.');return}
    if(step===3&&String(d.not||'').trim().length<10){toast('İşin detaylarını en az 10 karakterle anlatmalısın.');return}
    if(step===5&&(!ILLER.includes(d.city)||!districtsFor(d.city).includes(d.district))){toast('İl ve ilçeyi listeden seçmelisin.');return}
    if(step<6)S.createStep=step+1;persistListingDraft();
    if(S.createStep===6)await loadDraftExpertPreview();
  },
  createPrev(){if(S.createStep>1)S.createStep-=1;persistListingDraft()},
  cancelDraft(){(S.draft&&S.draft.photos||[]).forEach(x=>URL.revokeObjectURL(x.preview));clearListingDraft(uid());S.draft=null;S.createStep=1;S.expertPreview={key:'',loading:false,rows:[],total:0,nearby:0};S.view='list';S.guestCat=null},
  zaman(v){if(ZAMAN.includes(v)){S.draft.zaman=v;persistListingDraft()}},
  removePhoto(v){const i=+v,x=S.draft.photos[i];if(x){URL.revokeObjectURL(x.preview);S.draft.photos.splice(i,1);persistListingDraft()}},
  async publish(v){
    const d=S.draft,owner=uid();if(!owner||!canPub(d))return;
    const session=sessionGuard(),current=()=>session()&&S.draft===d;
    for(const photo of d.photos||[]){
      if(!await uploadExtension(photo.file)){toast('Fotoğraf okunamadı. JPG, PNG veya WEBP seç.');return}
      if(!current())return;
    }
    if(!persistListingDraft()){
      toast(publishText("Taslak kaydedilemedi. Tarayıcı depolamasını kontrol et.","تعذّر حفظ المسودة. تحقّق من مساحة المتصفح."));return;
    }
    const r=d.publishedListing?{data:d.publishedListing}:await sb.rpc('publish_listing',{
      p_client_request_id:d.publishRequest,p_category:d.kat,p_problems:d.sorunlar,p_note:d.not.trim(),
      p_city:d.city,p_district:d.district.trim(),p_neighborhood:d.neighborhood.trim(),p_when_text:d.zaman
    });
    if(!current())return;
    if(r.error?.code==='PT409'){
      toast(publishText("İlan daha önce farklı bilgilerle yayınlandı. İlanlarını kontrol et.","نُشر الطلب سابقًا ببيانات مختلفة. راجع طلباتك."));return;
    }
    if(r.error)throw r.error;
    const id=r.data.id,failed=[];
    if(v!=='skip'&&r.data.status==='open'){
      for(const [i,photo] of d.photos.entries()){
        if(photo.saved)continue;
        try{await uploadListingPhoto(owner,id,photo,i,current)}
        catch{failed.push(i+1)}
        if(!current())return;
      }
    }
    let refreshed=true;
    try{await refresh()}catch{refreshed=false}
    if(!current())return;
    if(failed.length){d.failedPhotos=failed;d.publishedListing=r.data;return}
    d.photos.forEach(x=>URL.revokeObjectURL(x.preview));
    clearListingDraft(owner);
    S.sel=id;S.view=D.listings[id]?'detail':'list';S.sort='uygun';S.draft=null;
    clearGuestDraft();S.createStep=1;S.expertPreview={key:'',loading:false,rows:[],total:0,nearby:0};
    if(!refreshed||!D.listings[id])toast(publishText("İlan yayınlandı. İlanlarını görmek için sayfayı yenile.","نُشر الطلب. حدّث الصفحة لعرض طلباتك."));
    else if(d.photosNeedReselection||d.photos.some(x=>!x.saved))toast(publishText("İlan yayınlandı; bazı fotoğraflar yüklenemedi.","نُشر الطلب، وتعذّر رفع بعض الصور."));
    else toast(publishText("İlanın yayında. Uzmanlar teklif verdikçe burada görünecek.","طلبك منشور. ستظهر عروض المختصين هنا عند وصولها."));
  },
  open(v){S.sel=+v;S.view='detail';S.preThread=null},
  openAppointment(){appointmentFeedback=null;S.view='appointment'},
  closeAppointment(){S.view=S.role==='musteri'?'activejob':'prodetail';appointmentFeedback=null},
  openActive(v){S.sel=+v;S.view='activejob';S.preThread=null},
  openPro(v){S.sel=+v;S.view='prodetail';S.preThread=null},
  back(){S.view='list';S.draft=null;S.sel=null;S.preThread=null},
  sort(v){if(['uygun','fiyat','puan'].includes(v))S.sort=v},
  choosePay(v){
    const [qid,m]=String(v||'').split('|');
    if(!qid||!PAYMENTS[m])return;
    S.payPick[+qid]=m;
    const l=D.listings[S.sel];
    smoothTo(l&&l.chosen_quote===+qid?'save-payment-'+l.id:'pick-quote-'+qid,180);
  },
  async applyPromo(v){
    const qid=+v,q=D.quotes[qid]||qsOf(S.sel).find(x=>x.id===qid),l=D.listings[S.sel];
    const inp=document.getElementById('promo-'+qid);
    const code=String(inp&&inp.value||'').trim().toLocaleUpperCase('tr-TR');
    if(!code){toast('Promosyon kodunu yaz.');return}
    const r=await sb.rpc('validate_promotion',{p_code:code,p_listing_id:l.id,p_quote_id:qid});
    if(r.error){toast(r.error.message||'Promosyon uygulanamadı.');return}
    const p=r.data||{};
    S.promoApplied[qid]={id:p.id,code:p.code,discount:Number(p.discount)||0,final_amount:Number(p.final_amount)||Math.max(0,q.price-(Number(p.discount)||0))};
    toast('Promosyon uygulandı: -'+tl(S.promoApplied[qid].discount));
  },
  async pick(v){
    const l=D.listings[S.sel],q=l&&(D.quotes[+v]||qsOf(l.id).find(x=>x.id===+v));
    if(!l||!q){toast('Teklif bulunamadı.');return}
    const r=await sb.rpc('select_quote',{
      p_listing_id:l.id,
      p_quote_id:+v
    });
    if(r.error){toast(r.error.message||'Teklif seçilemedi.');return}
    await refresh();
    toast('Uzman seçildi. Şimdi ödeme yöntemini seçebilirsin.');
  },
  async savePayment(v){
    const l=D.listings[+v],q=l&&chosenQ(l);
    if(!l||!q){toast('Önce uzman seçmelisin.');return}
    const methods=quotePayments(q),chosen=S.payPick[q.id];
    if(!chosen){toast('Ödeme yöntemini seç.');return}
    if(!methods.includes(chosen)){toast('Bu ödeme yöntemi uzman tarafından kabul edilmiyor.');return}
    const r=await sb.rpc('set_listing_payment_choice',{
      p_listing_id:l.id,
      p_method:chosen,
      p_deposit_percent:chosen==='deposit_cash'?quoteDeposit(q):null
    });
    if(r.error){toast(r.error.message||'Ödeme tercihi kaydedilemedi.');return}
    await refresh();
    toast('Ödeme tercihin kaydedildi. Promosyon kodunu şimdi uygulayabilirsin.');
  },
  async proposeAppointment(v){
    const id=+v,a=D.appointments[id],iso=appointmentIso(appointmentDraftValue(id));
    if(!iso){showAppointmentError(id,'Geçerli bir tarih ve saat seçmelisin.');return}
    const when=new Date(iso),now=Date.now();
    if(when.getTime()<=now){showAppointmentError(id,'Geçmiş bir tarih veya saat seçemezsin.');return}
    if(when.getTime()>now+90*24*60*60*1000){showAppointmentError(id,'Randevu en fazla 90 gün sonrası için seçilebilir.');return}
    const r=await sb.rpc('propose_listing_appointment',{p_listing_id:id,p_proposed_at:iso,p_expected_revision:a?Number(a.revision):0});
    if(r.error){showAppointmentError(id,appointmentError(r.error));if(String(r.error.message||'').includes('değişti'))await refresh();return}
    delete S.appointmentDrafts[id];await refresh();toast('Randevu önerin gönderildi.');
  },
  async acceptAppointment(v){
    const [rawId,rawRevision]=String(v||'').split('|'),id=Number(rawId),revision=Number(rawRevision);
    if(!Number.isSafeInteger(id)||!Number.isSafeInteger(revision)){showAppointmentError(id,'Randevu bilgisi güncel değil.');return}
    const r=await sb.rpc('accept_listing_appointment',{p_listing_id:id,p_expected_revision:revision});
    if(r.error){showAppointmentError(id,appointmentError(r.error));await refresh();return}
    delete S.appointmentDrafts[id];await refresh();toast('Randevu kesinleşti.');
  },
  async advanceWorkflow(v){
    const [rawId,target]=String(v||'').split('|'),id=Number(rawId),w=D.workflows[id];
    if(!Number.isSafeInteger(id)||!w){toast('İş durumu güncel değil.');return}
    const confirms={en_route:'Yola çıktığını bildirmek istiyor musun?',in_progress:'İşe başladığını bildirmek istiyor musun?',completion_requested:'İşi tamamladığını müşteriye bildirmek istiyor musun?',completed:'İşin tamamlandığını kesin olarak onaylıyor musun?'};
    if(!confirms[target]||!confirm(confirms[target]))return;
    const key=`${id}|${target}|${w.revision}`,requestId=S.workflowRequestIds[key]||(S.workflowRequestIds[key]=crypto.randomUUID());
    const r=await sb.rpc('advance_listing_workflow',{p_listing_id:id,p_target_state:target,p_expected_revision:Number(w.revision),p_client_request_id:requestId});
    if(r.error){toast(workflowError(r.error));if(String(r.error.message||'').includes('değişti'))await refresh();return}
    delete S.workflowRequestIds[key];await refresh();
    toast(target==='completed'?'İş tamamlandı. İstersen şimdi puan ve yorum bırakabilirsin.':'İş durumu güncellendi.');
  },
  setReviewRating(v){
    const [rawId,rawRating]=String(v||'').split('|'),id=Number(rawId),rating=Number(rawRating);
    if(!Number.isSafeInteger(id)||!Number.isInteger(rating)||rating<1||rating>5)return;
    const d=S.reviewDrafts[id]||(S.reviewDrafts[id]={rating:0,comment:''});d.rating=rating;
  },
  async submitReview(v){
    const id=Number(v),d=S.reviewDrafts[id];
    if(!Number.isSafeInteger(id)||!d||!d.rating){toast('Önce 1–5 arasında puan seçmelisin.');return}
    const requestId=S.reviewRequestIds[id]||(S.reviewRequestIds[id]=crypto.randomUUID());
    const r=await sb.rpc('submit_job_review',{p_listing_id:id,p_rating:Number(d.rating),p_comment:String(d.comment||'').trim()||null,p_client_request_id:requestId});
    if(r.error){toast(r.error.message||'Puan ve yorum kaydedilemedi.');return}
    delete S.reviewRequestIds[id];delete S.reviewDrafts[id];await refresh();toast('Doğrulanmış iş yorumun kaydedildi.');
  },
  startCardPayment(){
    toast('Kart ve kapora tahsilatı kapalı.');
  },
  async applySelectedPromo(v){
    const inp=document.getElementById('selected-promo-'+v);
    const code=String(inp&&inp.value||'').trim().toLocaleUpperCase('tr-TR');
    if(!code){toast('Promosyon kodunu yaz.');return}
    const r=await sb.rpc('apply_promotion_to_selected_listing',{p_code:code,p_listing_id:+v});
    if(r.error){toast(r.error.message||'Promosyon uygulanamadı.');return}
    await refresh();
    toast('Promosyon uygulandı: -'+tl(Number((r.data||{}).discount)||0));
  },
  async confirmCash(v){
    const [id,kurus]=String(v).split('|').map(Number);
    if(!Number.isSafeInteger(kurus)||kurus<=0||!Number.isSafeInteger(id))return;
    if(!confirm(tl(kurus/100)+' tutarındaki nakit ödemeyi onaylıyor musun?'))return;
    const r=await sb.rpc('confirm_cash_payment',{p_listing_id:id,p_expected_kurus:kurus});
    if(r.error){toast(r.error.message||'Nakit ödeme onaylanamadı.');return}
    await refresh();toast('Nakit ödeme onayın kaydedildi.');
  },
  openPreThread(v){const id=+v;if(D.quotes[id])S.preThread=id},
  closePreThread(){S.preThread=null},
  async sendPreMessage(v){
    const id=+v,q=D.quotes[id],text=String(S.preDrafts[id]||'').trim();
    const feedback=message=>{S.conversationFeedback={key:'offer:'+id,message}};
    S.conversationFeedback=null;
    if(!q||!text){feedback('Mesajını yazmalısın.');return}
    if(text.length>500){feedback('Mesaj en fazla 500 karakter olabilir.');return}
    const requestId=S.preRequestIds[id]||(S.preRequestIds[id]=crypto.randomUUID());
    try{
      const r=await sb.rpc('send_preselection_message',{p_quote_id:id,p_body:text,p_client_request_id:requestId});
      if(r.error)throw r.error;
    }catch(error){
      feedback(preselectionError(error));
      return;
    }
    delete S.preDrafts[id];delete S.preRequestIds[id];S.preThread=id;
    await refresh();toast('Mesaj gönderildi.');
  },
  async chatHistory(){const chat=jobChat;await readChat(chat,chat?.error?chat.retryOlder:true)},
  async send(){
    const inp=$('#chat-input'),t=inp&&inp.value.trim();if(!t)return;
    const key='job:'+S.sel;
    S.conversationFeedback=null;
    inp.value='';
    try{
      const owner=uid(), listing=S.sel, current=sessionGuard();
      if(!S.messageRetry||S.messageRetry.owner!==owner||S.messageRetry.listing!==listing||S.messageRetry.body!==t)
        S.messageRetry={owner,listing,body:t,id:crypto.randomUUID()};
      const pending=S.messageRetry;
      const r=await sb.rpc('send_listing_message',{p_listing_id:listing,p_body:t,p_client_request_id:pending.id});
      if(!current())return;
      if(r.error)throw r.error;
      if(S.messageRetry===pending)S.messageRetry=null;
      if(jobChat?.id===listing)await readChat(jobChat);
    }catch(error){
      if(!inp.value)inp.value=t;
      S.conversationFeedback={key,message:errMsg(error)};
      return;
    }
    await refresh();
  },
  tab(v){S.tab=v},
  filter(v){S.filter=v},
  quote(v){
    S.quoteFor=+v;
    S.q=S.quoteDrafts.get(S.quoteFor)||{fiyat:'',sure:SURE[0],not:'',payments:['card'],deposit:20};
    S.quoteDrafts.set(S.quoteFor,S.q);
  },
  cancelQuote(){
    if(S.q?.sending)return;
    S.quoteFor=null;S.q=null;
  },
  togglePayment(v){
    const draft=S.q;
    if(!draft||draft.sending||!PAYMENTS[v])return;
    const payments=draft.payments;
    if(payments.includes(v)&&payments.length===1){
      draft.paymentError='En az bir ödeme yöntemi seçmelisin.';
      return;
    }
    draft.payments=payments.includes(v)?payments.filter(x=>x!==v):[...payments,v];
    draft.paymentError='';draft.error='';
  },
  async sendQuote(){
    const current=sessionGuard();
    const draft=S.q,listingId=S.quoteFor;
    if(!listingId||!draft||draft.sending)return;
    const price=quotePrice(draft.fiyat);
    if(!price||!draft.payments.length)return;
    const payload={
      listing_id:listingId,pro:uid(),price,eta:draft.sure,note:draft.not.trim(),
      payment_methods:draft.payments.slice(),
      deposit_percent:draft.payments.includes('deposit_cash')?draft.deposit:null
    };
    draft.error='';draft.sending=true;
    upd();
    try{
      const access=await sb.rpc('quote_eligibility',{p_listing_id:listingId});
      if(!current())return;
      if(access.error){draft.error='Teklif yetkin doğrulanamadı. Tekrar dene.';return}
      if(access.data){draft.error=access.data;return}
      const r=await sb.from('quotes').insert(payload);
      if(!current())return;
      if(r.error){
        if(r.error.code==='23505')draft.error='Bu ilana zaten teklif verdin. Tekliflerini kontrol et.';
        else if(['PGRST204','42703'].includes(r.error.code)||/payment_methods|deposit_percent|schema cache/i.test(r.error.message||'')){
          draft.error='Ödeme koşulları kaydedilemedi. Teklif gönderilmedi. Sayfayı yenile.';
        }else draft.error=errMsg(r.error);
        return;
      }
      if(S.quoteDrafts.get(listingId)===draft)S.quoteDrafts.delete(listingId);
      if(S.q===draft&&S.quoteFor===listingId){S.quoteFor=null;S.q=null}
      toast('Teklifin gönderildi. Ödeme seçeneklerin müşteriye gösterilecek.');
      await refresh();
    }catch(error){
      if(!current())return;
      draft.error=errMsg(error);
      if(S.q!==draft)toast(draft.error);
    }finally{
      draft.sending=false;
      upd();
    }
  }
};
async function run(a,v,el){
  const f=A[a];if(!f)return;
  if(a==='chatHistory'){await f();$('#msgs')?.focus({preventScroll:true});return}
  const before=navSnapshot();
  let result;
  if(NET.has(a)){if(S.busy)return;S.busy=true;document.body.style.cursor='progress'}
  if(a==='authGo'){
    const submit=document.querySelector('.auth-entry [data-a="authGo"]');
    if(submit){
      submit.disabled=true;
      submit.setAttribute('aria-busy','true');
      submit.querySelector('b').textContent=uiText(S.authMode==='up'?'Kaydediliyor…':'Giriş yapılıyor…');
    }
  }
  const appointmentAction=a==='proposeAppointment'||a==='acceptAppointment';
  if(appointmentAction){
    appointmentFeedback=null;
    if(el){el.disabled=true;el.setAttribute('aria-busy','true');el.textContent=a==='acceptAppointment'?'Kabul ediliyor…':'Gönderiliyor…'}
  }
  try{result=await f(v)}catch(e){console.error(e);toast(a==='authGo'?authMsg(e):errMsg(e))}
  finally{S.busy=false;document.body.style.cursor=''}
  if(a==='authGo'&&result===true)return;
  render();
  commitNavigation(before,a);
  if(a==='menuToggle'&&S.menuOpen)$('#quick-menu button')?.focus();
  if(a==='menuClose'||(a==='menuToggle'&&!S.menuOpen))$('#menubtn')?.focus();
  if(a==='authGo'||a==='sendQuote'){
    const error=$('#app [role="alert"]:not([hidden])');
    if(error){error.tabIndex=-1;error.focus()}
  }
  if(a==='openAppointment')$('.appointment-head [data-a="closeAppointment"]')?.focus({preventScroll:true});
  if(a==='send'||a==='sendPreMessage'){
    const c=a==='send'?$('#chat-input'):document.getElementById('pre-message-'+v);
    c?.focus({preventScroll:true});
  }else if(a==='openPreThread'){
    const panel=$('.conversation.prechat');
    panel?.querySelector('.conversation-back')?.focus({preventScroll:true});
    panel?.scrollIntoView({block:'nearest'});
  }
  else if(KEEP.has(a)&&el){
    const again=[...document.querySelectorAll('[data-a]')].find(x=>x.dataset.a===a&&x.dataset.v===v);
    if(again)again.focus({preventScroll:true});
  }
  if(appointmentAction){
    const card=document.getElementById('appointment-card-'+String(v).split('|')[0]);
    if(card?.getClientRects().length){
      const target=card.querySelector('[role="alert"]')||card;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'nearest'});
    }
  }else if(!KEEP.has(a)&&(a!=='sendQuote'||!S.quoteFor))window.scrollTo({top:0});
  if(a==='pickKat'&&S.draft?.kat&&window.matchMedia('(max-width:767px)').matches){
    const next=document.querySelector('.create-flow[data-step="1"] [data-a="createNext"]');
    if(next){next.focus({preventScroll:true});next.scrollIntoView({block:'end',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'})}
  }
}
document.addEventListener('click',e=>{
  const button=e.target.closest('.active-job [data-job-target]');
  if(!button)return;
  const panel=document.getElementById(button.dataset.jobTarget);
  if(!panel)return;
  if(button.hasAttribute('aria-expanded')){
    panel.hidden=!panel.hidden;
    button.setAttribute('aria-expanded',String(!panel.hidden));
    button.textContent=panel.hidden?button.dataset.openLabel:button.dataset.closeLabel;
    if(panel.hidden)return;
  }
  panel.focus({preventScroll:true});
  panel.scrollIntoView({block:'start'});
});
document.addEventListener('click',e=>{
  if(!e.target.closest('[data-conversation-return]'))return;
  const target=$('.active-job [data-job-target="job-chat"]')||$('.offers-top [data-a="back"]');
  target?.focus({preventScroll:true});
  target?.scrollIntoView({block:'center'});
});
function keepConversationComposerVisible(){
  const composer=document.activeElement?.closest('.conversation-composer');
  const viewport=window.visualViewport;
  if(!composer||!viewport||viewport.scale!==1)return;
  const inset=Math.max(0,innerHeight-viewport.height-viewport.offsetTop);
  document.documentElement.style.setProperty('--conversation-keyboard-inset',inset+'px');
  const overflow=composer.getBoundingClientRect().bottom-viewport.offsetTop-viewport.height+12;
  if(overflow>0)window.scrollBy({top:overflow,behavior:'instant'});
}
document.addEventListener('focusin',()=>requestAnimationFrame(keepConversationComposerVisible));
window.visualViewport?.addEventListener('resize',keepConversationComposerVisible);
document.addEventListener('error',e=>{
  if(e.target.matches?.('.job-cover img'))e.target.hidden=true;
},true);
document.addEventListener('click',e=>{
  const toggle=e.target.closest('.auth-entry .auth-eye');
  if(!toggle)return;
  const input=document.getElementById(toggle.getAttribute('aria-controls'));
  const reveal=input.type==='password';
  input.type=reveal?'text':'password';
  toggle.setAttribute('aria-pressed',String(reveal));
});
document.addEventListener('click',e=>{const el=e.target.closest('[data-a]');if(el)run(el.dataset.a,el.dataset.v,el)});
document.addEventListener('keydown',e=>{
  if(e.key==='Tab'&&S.menuOpen&&!$('#quick-menu').hidden){
    const items=Array.from(document.querySelectorAll('#quick-menu button:not([disabled])'));
    const index=items.indexOf(document.activeElement);
    if(index<0||(e.shiftKey?index===0:index===items.length-1)){
      e.preventDefault();items[e.shiftKey?items.length-1:0]?.focus();
    }
    return;
  }
  if(e.key==='Escape'&&S.menuOpen&&!e.defaultPrevented){
    e.preventDefault();
    run('menuClose').then(()=>$('#menubtn')?.focus());
    return;
  }
  if(e.key!=='Enter'||e.target.tagName==='TEXTAREA')return;
  const id=e.target.id;
  if(id==='chat-input'){e.preventDefault();run('send')}
  else if(id&&id.startsWith('pre-message-')){e.preventDefault();run('sendPreMessage',id.slice('pre-message-'.length))}
  else if(id==='au-name'||id==='au-email'||id==='au-pass'){e.preventDefault();run('authGo')}
});
const F={
  'guest-search':v=>{S.guestSearch=v},
  'd-not':v=>{S.draft.not=v.slice(0,500);persistListingDraft()},
  'd-city':v=>{const city=ILLER.includes(v)?v:'';S.draft.city=city;if(!districtsFor(city).includes(S.draft.district))S.draft.district='';S.expertPreview={key:'',loading:false,rows:[],total:0,nearby:0};persistListingDraft();render()},
  'd-district':v=>{S.draft.district=districtsFor(S.draft.city).includes(v)?v:'';S.expertPreview={key:'',loading:false,rows:[],total:0,nearby:0};persistListingDraft()},
  'd-neighborhood':v=>{S.draft.neighborhood=v.slice(0,100);persistListingDraft()},'cat-search':v=>{S.catSearch=v},
  'q-fiyat':v=>{S.q.fiyat=v;S.q.error=''},'q-sure':v=>{S.q.sure=v;S.q.error=''},'q-not':v=>{S.q.not=v.slice(0,500);S.q.error=''},'q-deposit':v=>{S.q.deposit=parseInt(v,10)||20;S.q.error=''},
  'au-name':v=>{S.auth.name=v},'au-email':v=>{S.auth.email=v},'au-pass':v=>{S.auth.pass=v},
  'sup-subject':v=>{S.supportDraft.subject=v},'sup-message':v=>{S.supportDraft.message=v},
  'ac-name':v=>{S.acct.name=v},'ac-title':v=>{S.acct.title=v},'ac-bio':v=>{S.acct.bio=v},'ac-services':v=>{S.acct.services=v},'ac-city':v=>{S.acct.city=v},'ac-districts':v=>{S.acct.districts=v},
  'expert-city':v=>{S.expertDraft.city=v},'expert-districts':v=>{S.expertDraft.districts=v},'expert-title':v=>{S.expertDraft.title=v},'expert-bio':v=>{S.expertDraft.bio=v},
  's-url':v=>{S.cfgDraft.url=v},'s-key':v=>{S.cfgDraft.key=v}
};
function onField(e){const f=F[e.target.id];if(f){f(e.target.value);upd()}}
function updateAppointmentDraft(el){
  const m=String(el.id||'').match(/^appointment-(date|time)-(\d+)$/);if(!m)return false;
  const id=Number(m[2]);if(!Number.isSafeInteger(id)||id<1)return true;
  const d=appointmentDraft(id);d[m[1]]=el.value;S.appointmentDrafts[id]=d;
  const iso=appointmentIso(appointmentDraftValue(id)),p=document.getElementById(`appointment-choice-${id}`);
  if(p)p.textContent=(iso?appointmentText(iso)+' · ':'')+uiText('Türkiye saati');
  if(appointmentFeedback?.id===id&&appointmentFeedback.user===uid()){
    appointmentFeedback=null;
    el.closest('.appointment-card')?.querySelector('[role="alert"]')?.remove();
  }
  return true;
}
document.addEventListener('input',e=>{
  if(updateAppointmentDraft(e.target))return;
  if(e.target.id&&e.target.id.startsWith('review-comment-')){
    const id=Number(e.target.id.slice('review-comment-'.length));
    if(Number.isSafeInteger(id)&&id>0){const d=S.reviewDrafts[id]||(S.reviewDrafts[id]={rating:0,comment:''});d.comment=e.target.value.slice(0,1000)}
    return;
  }
  if(e.target.id&&e.target.id.startsWith('pre-message-')){
    const id=Number(e.target.id.slice('pre-message-'.length));
    if(Number.isSafeInteger(id)&&id>0)S.preDrafts[id]=e.target.value.slice(0,500);
    return;
  }
  if(e.target.id==='cat-search'){
    S.catSearch=e.target.value;
    const q=S.catSearch.trim().toLocaleLowerCase('tr-TR');
    const entries=Object.entries(KAT).filter(([,v])=>!q||uiText(v.ad).toLocaleLowerCase('tr-TR').includes(q)||v.ad.toLocaleLowerCase('tr-TR').includes(q)||v.grup.toLocaleLowerCase('tr-TR').includes(q)||v.sorunlar.some(x=>uiText(x).toLocaleLowerCase('tr-TR').includes(q)||x.toLocaleLowerCase('tr-TR').includes(q)));
    const groups=[...new Set(entries.map(([,v])=>v.grup))];
    const html=groups.map(g=>'<div class="catgroup"><h3>'+esc(g)+'</h3><div class="cats">'+entries.filter(([,v])=>v.grup===g).map(([k,v])=>'<button class="cat" data-a="pickKat" data-v="'+k+'" aria-pressed="'+(S.draft&&S.draft.kat===k)+'"><span class="ico" aria-hidden="true">'+iconFor(k)+'</span>'+esc(uiText(v.ad))+'</button>').join('')+'</div></div>').join('');
    const box=document.querySelector('.catresults');
    if(box)box.innerHTML=html||'<div class="empty" data-label>Aramana uygun hizmet bulunamadı.</div>';
    return;
  }
  if(e.target.id==='guest-search'){
    S.guestSearch=e.target.value;
    const q=S.guestSearch.trim().toLocaleLowerCase('tr-TR');
    document.querySelectorAll('.guest-group').forEach(sec=>{
      let any=false;
      sec.querySelectorAll('.homecat').forEach(card=>{
        const k=card.dataset.v,v=KAT[k];
        const hit=!q||(v&&(uiText(v.ad).toLocaleLowerCase('tr-TR').includes(q)||v.ad.toLocaleLowerCase('tr-TR').includes(q)||v.grup.toLocaleLowerCase('tr-TR').includes(q)||v.sorunlar.some(x=>uiText(x).toLocaleLowerCase('tr-TR').includes(q)||x.toLocaleLowerCase('tr-TR').includes(q))));
        card.hidden=!hit;if(hit)any=true;
      });
      sec.hidden=!any;
    });
    const title=document.querySelector('.guest-catalog-title h2');
    if(title)title.textContent=q?uiText('Arama sonuçları'):uiText('Tüm kategoriler');
    return;
  }
  onField(e);
});
document.addEventListener('change',e=>{
  if(updateAppointmentDraft(e.target))return;
  const prefix=e.target.dataset.partnerAll||e.target.dataset.partnerCat;
  if(prefix){
    const all=document.getElementById(prefix+'-all');
    const choices=[...document.querySelectorAll('[data-partner-cat]')].filter(x=>x.dataset.partnerCat===prefix);
    if(e.target.dataset.partnerAll&&all.checked)choices.forEach(x=>{x.checked=false});
    if(e.target.dataset.partnerCat&&e.target.checked&&all)all.checked=false;
    const hint=e.target.closest('.partner-cat-picker')?.querySelector('summary small');
    if(hint)hint.textContent=all?.checked?'Tüm hizmetler':choices.filter(x=>x.checked).length?choices.filter(x=>x.checked).length+' alan seçili':'Seçim yap';
    return;
  }
  if(e.target.id==='sup-category'){S.supportDraft.category=e.target.value;return}
  if(e.target.id==='au-terms'){S.auth.terms=!!e.target.checked;return}
  if(e.target.id==='d-photos'&&S.draft){
    const good=[...e.target.files].filter(f=>['image/jpeg','image/png','image/webp'].includes(f.type)&&f.size<=8*1024*1024);
    const room=Math.max(0,5-(S.draft.photos||[]).length),chosen=good.slice(0,room);
    if(!S.draft.photos)S.draft.photos=[];
    chosen.forEach(file=>S.draft.photos.push({file,preview:URL.createObjectURL(file)}));
    if(chosen.length){
      delete S.draft.photosNeedReselection;
      persistListingDraft();
    }
    if([...e.target.files].some(f=>f.size>8*1024*1024))toast('8 MB üzerindeki fotoğraflar eklenmedi.');
    else if(good.length>room)toast('En fazla 5 fotoğraf ekleyebilirsin.');
    render();
    if(chosen.length)smoothTo('create-step-5',500);
    return;
  }
  onField(e);
});
function syncOnlineBanner(){const b=document.getElementById('offline-banner');if(b)b.hidden=navigator.onLine}

/* mobile scroll navigation: aşağı kaydırınca alan aç, yukarı kaydırınca menüyü geri getir */
let lastScrollY=window.scrollY,navScrollTick=false;
function syncScrollNav(){
  navScrollTick=false;
  const nav=document.getElementById('bottomnav');
  if(!nav||nav.hidden){lastScrollY=window.scrollY;return}
  const y=Math.max(0,window.scrollY),delta=y-lastScrollY;
  if(y<90){nav.classList.remove('nav-hidden')}
  else if(delta>8){nav.classList.add('nav-hidden')}
  else if(delta<-8){nav.classList.remove('nav-hidden')}
  lastScrollY=y;
}
window.addEventListener('scroll',()=>{if(!navScrollTick){navScrollTick=true;requestAnimationFrame(syncScrollNav)}},{passive:true});
window.addEventListener('touchstart',()=>{lastScrollY=window.scrollY},{passive:true});
window.addEventListener('online',()=>{syncOnlineBanner();if(S.user)kick()});
window.addEventListener('offline',syncOnlineBanner);
syncOnlineBanner();
document.addEventListener('visibilitychange',()=>{if(!document.hidden)kick()});
setInterval(()=>{if(!document.hidden&&navigator.onLine&&S.user&&!refreshFlight)kick()},30000);

/* ---------- başlangıç ---------- */
if(sb){
  function applyAuthEvent(ev,session){
    if(ev==='PASSWORD_RECOVERY'&&session?.user?.id){
      if(uid()!==session.user.id)applyAuthEvent('SIGNED_IN',session);
      S.recoveryUser=session.user.id;S.recovery=true;S.loading=false;S.authErr='';S.authInfo='';const current=sessionGuard();setTimeout(()=>{if(current())render()},0);return}
    const u=session&&session.user||null;
    if(u){
      if(!S.user||S.user.id!==u.id){
        const continued=!S.user&&S.pendingAction==='newIlan'?(safeDraft(S.draft)||loadGuestDraft()):null,continuedStep=S.createStep;
        const guestSource=continued&&guestTransferSource(continued,continuedStep);
        const authState=history.state,authDepth=Math.max(0,Number(authState&&authState.depth)||0);
        const authHistorySteps=continued&&authState&&authState.app===NAV_STATE_KEY&&authState.guestAuth?(authDepth>1?2:authDepth):0;
        S.quoteDrafts.clear();S.quoteFor=null;S.q=null;
        S.acct=null;
        resetAccountState();
        if(S.user){clearListingDraft(uid());unsubscribe()}
        D=emptyD();S.profile=null;S.expertsLoaded=false;
        S.isAdmin=false;S.partnerCtx=null;S.bootError='';S.loading=true;
        (S.draft?.photos||[]).forEach(x=>URL.revokeObjectURL(x.preview));
        S.draft=null;S.createStep=1;
        S.user=u;S.page='main';S.view='list';S.role='musteri';S.auth.pass='';S.authErr='';S.authInfo='';S.confirmationEmail='';S.guestAuth=false;
        S.pendingAction=null;
        if(!continued)restoreCustomerDraftOnLoad(u.id);
        const current=sessionGuard();
        setTimeout(async()=>{
          if(!current())return;
          await boot();
          if(continued&&current())resumeListingDraftAfterAuth(continued,continuedStep,authHistorySteps,guestSource);
        },0);
      }
    }else{
      if(S.user){
        resetAccountState();
        S.isAdmin=false;S.partnerCtx=null;S.bootError='';S.expertsLoaded=false;
        if(ev==='SIGNED_OUT'){
          clearGuestDraft();
          S.guestAuth=false;S.pendingAction=null;
        }
        clearListingDraft(uid());
        (S.draft?.photos||[]).forEach(x=>URL.revokeObjectURL(x.preview));
        S.draft=null;S.createStep=1;S.view='list';
        S.quoteDrafts.clear();S.quoteFor=null;S.q=null;S.user=null;S.profile=null;S.acct=null;D=emptyD();unsubscribe();S.authMode='in';S.auth={name:'',email:'',pass:'',terms:false};S.authErr='';S.authInfo='';S.confirmationEmail='';
      }
      if(!S.draft){const saved=loadGuestDraft();if(saved){S.draft=saved;S.view='new'}}
      S.loading=false;
      const current=sessionGuard();
      setTimeout(()=>{
        if(!current())return;
        if(ev==='INITIAL_SESSION'&&restoreGuestNavigationOnLoad())return;
        render();
      },0);
    }
  }
  /* QA_AUTH_HOOK */
  let authEventNumber=0;
  sb.auth.onAuthStateChange((ev,session)=>{
    const eventNumber=++authEventNumber;
    if(ev!=='SIGNED_OUT'||!S.user){applyAuthEvent(ev,session);return}
    const sameSession=sessionGuard();
    const current=()=>sameSession()&&eventNumber===authEventNumber;
    // A delayed cross-tab logout carries no user ID. Consult the SDK outside its callback.
    queueMicrotask(async()=>{
      if(!current())return;
      try{
        const {data,error}=await sb.auth.getSession();
        if(!current())return;
        if(error)throw error;
        if(!data.session)applyAuthEvent(ev,null);
        else if(data.session.user.id!==uid())applyAuthEvent('SIGNED_IN',data.session);
      }catch(e){if(current())toast('Oturum durumu doğrulanamadı. Bağlantını kontrol et.')}
    });
  });
}else{render()}
/* QA_APP_HOOK */
if('serviceWorker' in navigator&&location.protocol.startsWith('http')){
  window.addEventListener('load',async()=>{
    try{
      const hadController=!!navigator.serviceWorker.controller;
      let refreshing=false;
      navigator.serviceWorker.addEventListener('controllerchange',()=>{
        if(!hadController||refreshing)return;
        refreshing=true;
        $('#update-ready').hidden=false;
      });
      const reg=await navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'});
      const last=Number(sessionStorage.getItem('tamisim-sw-check')||0);
      if(Date.now()-last>15*60*1000){sessionStorage.setItem('tamisim-sw-check',String(Date.now()));await reg.update()}
    }catch(e){console.warn('Service worker kaydedilemedi.',e)}
  });
}
})();

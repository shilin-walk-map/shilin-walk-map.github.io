(()=>{'use strict';
  const cfg=window.SHILIN_ANALYTICS_CONFIG||{};
  const routes={ja:'jp',ko:'kr','zh-hant-hk':'hk','zh-hans':'cn','zh-hant':'zh','en-us':'us','en-ph':'ph','en-my':'my','en-sg':'sg',en:'global',vi:'vn',th:'th'};
  const parts=location.pathname.split('/').filter(Boolean),market=routes[parts[0]]||((parts.length===0)?'chooser':'global');
  const content=routes[parts[0]]?parts.slice(1):parts;
  const pageType=content[0]==='branches'?'branch_identity':content[0]==='walks'?'walk_plan':content[0]==='updates'?'change_log':content[0]==='help'?'visitor_answer':content[0]==='reuse'?'reuse':content[0]==='shops'?(content[1]?'shop':'directory'):content[0]==='guide'?'guide':content[0]==='data'?'dataset':content[0]==='about'?'methodology':content[0]==='privacy'?'privacy':market==='chooser'?'chooser':'map';
  const policyLocale=pageType==='privacy'?new URLSearchParams(location.search).get('lang'):null;
  const lang=({ja:'ja',ko:'ko',cn:'zh-Hans',zh:'zh-Hant',vi:'vi',th:'th',en:'en'}[policyLocale])||document.documentElement.lang||'en';
  const locale=lang.startsWith('ja')?'ja':lang.startsWith('ko')?'ko':lang.startsWith('zh-Hans')?'cn':lang.startsWith('zh')?'zh':lang.startsWith('vi')?'vi':lang.startsWith('th')?'th':'en';
  const copy = {
    en:['Usage statistics','Allow Google Analytics to measure map navigation and PDF download clicks? The map works without it.','Allow','Decline','Privacy & statistics','Change choice','This site uses Google Analytics only after you allow it. We measure page visits, map-navigation clicks and paper-map PDF download clicks, including map edition and campaign source. A click does not confirm arrival or a completed download. We do not request your precise location or send names, email addresses or full navigation destinations. Google may process device and network information and use analytics cookies. Advertising storage, advertising personalization and Google signals are disabled. You can change your choice here; refusing does not affect the map. Browser restrictions may prevent measurement.'],
    ja:['利用状況の計測','Google Analyticsで地図の道順・PDFダウンロードのクリックを計測してもよいですか？許可しなくても地図は使えます。','許可する','許可しない','プライバシー・利用統計','選択を変更','許可した場合のみGoogle Analyticsを利用し、ページ閲覧、道順ボタンとPDFダウンロードのクリック、地図の版、広告の流入元を計測します。クリックは到着やダウンロード完了を示しません。正確な位置情報は求めず、氏名、メールアドレス、道順の完全な目的地情報は送信しません。Googleは端末・通信情報や解析用Cookieを利用する場合があります。広告用ストレージ、広告のパーソナライズ、Googleシグナルは無効です。ここで選択を変更できます。拒否しても地図は使えます。ブラウザーの制限で計測されない場合があります。'],
    ko:['이용 통계','Google Analytics로 길찾기와 PDF 다운로드 클릭을 측정해도 될까요? 허용하지 않아도 지도는 이용할 수 있습니다.','허용','거부','개인정보 및 이용 통계','선택 변경','허용한 경우에만 Google Analytics로 페이지 방문, 길찾기 및 PDF 다운로드 클릭, 지도 버전과 광고 유입 경로를 측정합니다. 클릭은 실제 도착이나 다운로드 완료를 의미하지 않습니다. 정확한 위치를 요청하거나 이름, 이메일 주소, 전체 길찾기 목적지를 전송하지 않습니다. Google은 기기·네트워크 정보와 분석 쿠키를 처리할 수 있습니다. 광고 저장, 광고 맞춤설정, Google 신호는 사용하지 않습니다. 여기서 선택을 변경할 수 있으며 거부해도 지도 이용에는 영향이 없습니다. 브라우저 제한에 따라 측정되지 않을 수 있습니다.'],
    zh:['使用統計','是否允許 Google Analytics 統計導航與 PDF 下載點擊？不允許也能正常使用地圖。','允許','不允許','隱私與使用統計','更改選擇','僅在你允許後使用 Google Analytics，統計網頁瀏覽、導航與紙本 PDF 下載點擊，包含地圖版本及廣告來源。點擊不代表實際到店或下載完成。我們不要求精確位置，不傳送姓名、電郵或完整導航目的地。Google 可能處理裝置、網絡資訊及使用分析 Cookie。廣告儲存、廣告個人化及 Google 信號均停用。你可在此更改選擇，不允許不影響地圖使用；瀏覽器限制可能導致部分點擊無法計入。'],
    cn:['使用统计','是否允许 Google Analytics 统计导航与 PDF 下载点击？不允许也能正常使用地图。','允许','不允许','隐私与使用统计','更改选择','仅在你允许后使用 Google Analytics，统计网页浏览、导航及纸本 PDF 下载点击，包括地图版本和广告来源。点击不代表实际到店或下载完成。我们不要求精确位置，不发送姓名、电子邮箱或完整导航目的地。Google 可能处理设备、网络信息并使用分析 Cookie。广告存储、广告个性化和 Google 信号均停用。你可在此更改选择；不允许不影响地图使用。浏览器限制可能导致部分点击无法计入。'],
    vi:['Thống kê sử dụng','Cho phép Google Analytics đo lượt bấm chỉ đường và tải PDF? Bạn vẫn dùng được bản đồ nếu từ chối.','Cho phép','Từ chối','Quyền riêng tư và thống kê','Đổi lựa chọn','Chỉ khi được cho phép, chúng tôi dùng Google Analytics để đo lượt xem trang, lượt bấm chỉ đường và tải PDF, phiên bản bản đồ và nguồn chiến dịch. Lượt bấm không xác nhận đã đến nơi hay tải xong. Chúng tôi không yêu cầu vị trí chính xác hoặc gửi tên, email hay địa chỉ đích đầy đủ. Google có thể xử lý thông tin thiết bị, mạng và cookie phân tích. Lưu trữ quảng cáo, cá nhân hóa quảng cáo và Google signals đều bị tắt. Bạn có thể đổi lựa chọn tại đây; từ chối không ảnh hưởng bản đồ. Trình duyệt có thể chặn việc đo lường.'],
    th:['สถิติการใช้งาน','อนุญาตให้ Google Analytics วัดการคลิกนำทางและดาวน์โหลด PDF หรือไม่? ปฏิเสธแล้วยังใช้แผนที่ได้ตามปกติ','อนุญาต','ไม่อนุญาต','ความเป็นส่วนตัวและสถิติ','เปลี่ยนตัวเลือก','เราใช้ Google Analytics หลังได้รับอนุญาตเท่านั้น เพื่อวัดการเข้าชมหน้าเว็บ การคลิกนำทางและดาวน์โหลด PDF รุ่นแผนที่ และแหล่งที่มาของแคมเปญ การคลิกไม่ได้ยืนยันว่าถึงร้านหรือดาวน์โหลดเสร็จ เราไม่ขอตำแหน่งที่แน่นอนและไม่ส่งชื่อ อีเมล หรือจุดหมายปลายทางเต็มให้ Google แต่ Google อาจประมวลผลข้อมูลอุปกรณ์ เครือข่าย และคุกกี้วิเคราะห์ ปิดการจัดเก็บและปรับโฆษณาตามบุคคล รวมทั้ง Google signals คุณเปลี่ยนตัวเลือกได้ที่นี่ การปฏิเสธไม่กระทบแผนที่ และเบราว์เซอร์อาจบล็อกการวัดผล']
  }[locale];
  const extraCopy={
    en:['Allow usage statistics for AI-source visits, walking directions and PDF clicks? The map works without it.','We also record recognized AI referral sources and public entry-page types. This measures click-through traffic, not citations where nobody clicks.'],
    ja:['AI経由の訪問、道順、PDFのクリックを計測してもよいですか？許可しなくても地図は使えます。','判別できたAI経由の流入元と公開ページの種類も記録します。クリックのない引用回数は計測できません。'],
    ko:['AI 유입 방문, 길찾기와 PDF 클릭을 측정해도 될까요? 허용하지 않아도 지도는 이용할 수 있습니다.','확인 가능한 AI 유입 출처와 공개 진입 페이지 유형도 기록합니다. 클릭 없이 인용된 횟수는 측정할 수 없습니다.'],
    zh:['是否允許統計 AI 來源來訪、導航與 PDF 點擊？不允許也能正常使用地圖。','另統計可辨識的 AI 來源與公開入口頁類型。這是點進網站的流量，不是沒有點擊時的引用次數。'],
    cn:['是否允许统计 AI 来源访问、导航与 PDF 点击？不允许也能正常使用地图。','另统计可辨识的 AI 来源与公开入口页面类型。这是进入网站的流量，不是没有点击时的引用次数。'],
    vi:['Cho phép đo lượt truy cập từ AI, chỉ đường và bấm tải PDF? Bạn vẫn dùng được bản đồ nếu từ chối.','Chúng tôi cũng ghi nguồn AI có thể nhận diện và loại trang công khai đầu vào. Đây là lượt nhấp vào trang, không phải trích dẫn không có lượt nhấp.'],
    th:['อนุญาตให้วัดการเข้าชมจาก AI การนำทาง และการคลิก PDF หรือไม่? ปฏิเสธแล้วยังใช้แผนที่ได้','เราบันทึกแหล่ง AI ที่ระบุได้และประเภทหน้าเว็บสาธารณะที่เข้าชมด้วย เป็นการวัดการคลิกเข้ามา ไม่ใช่จำนวนการอ้างอิงที่ไม่มีการคลิก']
  }[locale];
  copy[1]=extraCopy[0];copy[6]+=' '+extraCopy[1];
  const campaignKeys=['utm_source','utm_medium','utm_campaign','utm_content','utm_term','utm_id'];
  const campaign={},qs=new URLSearchParams(location.search);
  for(const k of campaignKeys){const v=qs.get(k);if(v&&/^[a-z0-9_.~-]{1,100}$/i.test(v))campaign[k]=v;}
  const providers={chatgpt:['chatgpt.com','chat.openai.com'],perplexity:['perplexity.ai'],claude:['claude.ai','claude.com'],gemini:['gemini.google.com','bard.google.com'],copilot:['copilot.microsoft.com','copilot.com'],grok:['grok.com'],deepseek:['chat.deepseek.com']};
  function providerForHost(host){host=host.toLowerCase();for(const [id,hosts] of Object.entries(providers))if(hosts.some(h=>host===h||host.endsWith('.'+h)))return id;return null;}
  function sourceLabel(value){if(!value)return null;const v=value.toLowerCase();return Object.hasOwn(providers,v)?v:providerForHost(v);}
  let ref=null;try{if(document.referrer)ref=new URL(document.referrer);}catch{}
  const refAI=ref&&ref.origin!==location.origin?providerForHost(ref.hostname):null;
  const carriedAI=sourceLabel(qs.get('ai_ref')),campaignAI=sourceLabel(campaign.utm_source);
  const fromChooser=ref?.origin===location.origin&&['/','/index.html'].includes(ref.pathname);
  const aiSource=refAI||campaignAI||carriedAI||'unknown';
  const attributionMethod=refAI?'referrer':campaignAI?'utm_label':carriedAI?(fromChooser?'forwarded_chooser_referrer':'carried_source_label'):'unknown';
  const aiEntry=aiSource!=='unknown'&&(!!refAI||fromChooser||!ref&&!!(campaignAI||carriedAI));
  const providerOrigins={chatgpt:'https://chatgpt.com',perplexity:'https://www.perplexity.ai',claude:'https://claude.ai',gemini:'https://gemini.google.com',copilot:'https://copilot.microsoft.com',grok:'https://grok.com',deepseek:'https://chat.deepseek.com'};
  function withCampaign(input){const u=new URL(input,location.href);if(u.origin!==location.origin||!u.pathname.endsWith('/')&&!u.pathname.endsWith('.html'))return input;for(const [k,v]of Object.entries(campaign))if(!u.searchParams.has(k))u.searchParams.set(k,v);if(aiSource!=='unknown'&&!u.searchParams.has('ai_ref'))u.searchParams.set('ai_ref',aiSource);return u.pathname+u.search+u.hash;}
  function decorate(a){if(!a?.getAttribute('href')||a.hasAttribute('download'))return;try{if(new URL(a.href).origin===location.origin)a.href=withCampaign(a.href);}catch{}}
  for(const type of ['pointerdown','click','auxclick'])document.addEventListener(type,e=>decorate(e.target.closest?.('a[href]')),true);
  const storageKey='shilin-analytics-consent-v1';
  const readConsent=()=>{try{return localStorage.getItem(storageKey);}catch{return null;}};
  const saveConsent=v=>{try{localStorage.setItem(storageKey,v);}catch{}};
  const enabled=/^G-[A-Z0-9]{6,20}$/.test(cfg.measurementId||'')&&location.hostname===cfg.productionHost;
  const protectedBrowser=navigator.globalPrivacyControl===true;
  let consent=protectedBrowser?'denied':readConsent(),started=false,aiEntrySent=false;
  const ownPlace=location.pathname.match(/\/shops\/(slm-p\d{4})\//)?.[1]||null;
  const resolvePlace=id=>/^slm-p\d{4}$/.test(id||'')?id:cfg.placeIds?.[id]||window.SHILIN_BUSINESS_DATA?.places[id]?.id||null;
  function safeLocation(){const u=new URL(location.origin+location.pathname);for(const[k,v]of Object.entries(campaign))u.searchParams.set(k,v);if(carriedAI)u.searchParams.set('ai_ref',carriedAI);return u.href;}
  function common(){return {map_edition:market,content_language:lang,page_type:pageType,ai_source:aiSource,attribution_method:attributionMethod,...(cfg.debugMode===true?{debug_mode:true,test_traffic:'owner_verification'}:{}),...(ownPlace?{place_id:ownPlace}:{})};}
  function send(name,extra={}){if(!enabled||consent!=='granted'||protectedBrowser)return false;start();const params={...common(),...extra};for(const[k,v]of Object.entries(campaign))params['campaign_'+k.slice(4)]=v;window.gtag('event',name,{...params,send_to:cfg.measurementId,transport_type:'beacon'});return true;}
  function start(){
    if(!enabled||consent!=='granted'||protectedBrowser||started)return;
    started=true;window.dataLayer=window.dataLayer||[];window.gtag=window.gtag||function(){window.dataLayer.push(arguments);};
    window.gtag('consent','default',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    window.gtag('js',new Date());
    const referrer=fromChooser&&carriedAI?providerOrigins[carriedAI]:(ref?.origin||'');
    window.gtag('config',cfg.measurementId,{...common(),send_page_view:pageType!=='chooser',page_location:safeLocation(),page_referrer:referrer,allow_google_signals:false,allow_ad_personalization_signals:false,cookie_expires:7776000,transport_type:'beacon'});
    const tag=document.createElement('script');tag.async=true;tag.src='https://www.googletagmanager.com/gtag/js?id='+cfg.measurementId;tag.referrerPolicy='strict-origin';document.head.append(tag);
    if(aiEntry&&pageType!=='chooser'&&!aiEntrySent){aiEntrySent=true;send('ai_referral_landing',{entry_page_type:pageType,...(ownPlace?{entry_place_id:ownPlace}:{})});}
  }
  function identify(a,u){
    const provider=u.hostname==='maps.apple.com'?'apple':/^(www\.)?google\.[a-z.]+$/.test(u.hostname)&&u.pathname.startsWith('/maps/dir')?'google':null;if(!provider)return null;
    let id=resolvePlace(a.dataset.trackPlace),kind=a.dataset.trackKind;
    if(!id){const list=[...(window.SHILIN_DATA?.stores||[]).map(p=>({...p,kind:'food'})),...(window.SHILIN_DATA?.places||[])];const destination=u.searchParams.get('destination')||u.searchParams.get('daddr');const p=list.find(p=>{try{return new URL(p[provider]).searchParams.get('destination')===destination;}catch{return false;}});id=resolvePlace(p?.id);kind=p?.kind;}
    if(!id&&!a.closest('#transit'))return null;
    return {map_provider:provider,...(id?{place_id:id}:{}),destination_type:kind||'transit',ui_source:a.closest('#shop-dialog')?'place_dialog':a.closest('#transit')?'transit':pageType};
  }
  function trackClick(e){
    if(e.type==='auxclick'&&e.button!==1||e.type==='click'&&e.button>0)return;const a=e.target.closest?.('a[href]');if(!a)return;
    try{const u=new URL(a.href);
      if(u.origin===location.origin&&/^\/downloads\/(jp|kr|hk|us|cn|ph|sg|vn|th|my|global|zh)\.pdf$/.test(u.pathname)){const edition=u.pathname.split('/').pop().replace('.pdf','');send('pdf_download_click',{download_edition:edition,file_name:edition+'.pdf',file_extension:'pdf',ui_source:pageType});return;}
      const nav=identify(a,u);if(nav){send('navigation_click',nav);return;}
      const targetRoute=u.pathname.split('/').filter(Boolean);if(u.origin===location.origin&&targetRoute.length===1&&routes[targetRoute[0]]&&pageType!=='map')send('map_open_click',{destination_edition:routes[targetRoute[0]],ui_source:pageType,...(ownPlace?{place_id:ownPlace}:{})});
    }catch{}
  }
  document.addEventListener('click',trackClick);document.addEventListener('auxclick',trackClick);
  function choice(value){consent=protectedBrowser?'denied':value;saveConsent(consent);document.getElementById('analytics-choice')?.remove();if(consent==='granted'){window['ga-disable-'+cfg.measurementId]=false;if(started)window.gtag('consent','update',{analytics_storage:'granted',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});else start();}else if(started){window['ga-disable-'+cfg.measurementId]=true;window.gtag('consent','update',{analytics_storage:'denied'});}document.querySelectorAll('#analytics-current-choice').forEach(el=>el.textContent=consent==='granted'?copy[2]:copy[3]);}
  function showChoice(){
    if(!enabled||protectedBrowser)return;document.getElementById('analytics-choice')?.remove();const box=document.createElement('section');box.id='analytics-choice';box.setAttribute('aria-label',copy[0]);
    const p=document.createElement('p');p.textContent=copy[1];box.append(p);for(const[v,label]of [['granted',copy[2]],['denied',copy[3]]]){const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=()=>choice(v);box.append(b);}const a=document.createElement('a');a.href='/privacy/?lang='+locale;a.textContent=copy[4];box.append(a);document.body.append(box);
  }
  function mount(){const footer=document.querySelector('footer')||document.body;if(!document.querySelector('a[data-analytics-privacy]')){const a=document.createElement('a');a.href='/privacy/?lang='+locale;a.textContent=copy[4];a.dataset.analyticsPrivacy='';a.className='analytics-privacy-link';footer.append(a);}const policy=document.getElementById('analytics-policy');if(policy){policy.querySelector('h1').textContent=copy[4];policy.querySelector('p').textContent=copy[6];policy.querySelector('button').textContent=copy[5];policy.querySelector('button').onclick=showChoice;}if(!consent&&pageType!=='chooser'&&pageType!=='privacy')showChoice();}
  window.SHILIN_ANALYTICS=Object.freeze({withCampaign,getStatus:()=>({configured:enabled,consent:protectedBrowser?'denied':consent||'unset',active:started&&consent==='granted',market,pageType,aiSource,attributionMethod}),showChoice,shopOpen(id){const placeId=resolvePlace(id);if(placeId)send('shop_details_open',{place_id:placeId,ui_source:'place_dialog'});}});
  start();if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',mount);else mount();
})();

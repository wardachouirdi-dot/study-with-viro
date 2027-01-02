
/* Foxus Pods – isolated pilot module. Legacy Rooms must remain disabled. */
(() => {
 'use strict';
 const el=id=>document.getElementById(id),root=el('fpRoot');
 if(!root)return;
 const text=(id,v)=>{const n=el(id),s=String(v??'');if(n&&n.textContent!==s)n.textContent=s;};
 const locale=()=>['en','fr','ar'].includes(document.documentElement.lang)?document.documentElement.lang:'en';
 const strings={
 durationTitle:["Focus duration","Durée de concentration","مدة التركيز"],minShort:["min","min","د"],hourShort:["h","h","س"],hour:["hour","heure","ساعة"],hourMin:["h:min","h:min","س:د"],hours:["hours","heures","ساعات"],custom:["Custom","Personnalisée","مدة مخصصة"],hoursMinus:["Decrease hours","Diminuer les heures","تقليل الساعات"],hoursPlus:["Increase hours","Augmenter les heures","زيادة الساعات"],minutesMinus:["Decrease minutes","Diminuer les minutes","تقليل الدقائق"],minutesPlus:["Increase minutes","Augmenter les minutes","زيادة الدقائق"],sharedStart:["Start shared timer","Démarrer le minuteur partagé","بدء المؤقت المشترك"],sharedPause:["Pause shared timer","Mettre le minuteur en pause","إيقاف المؤقت مؤقتاً"],sharedResume:["Resume shared timer","Reprendre le minuteur partagé","استئناف المؤقت المشترك"],joinFocus:["Start focus","Démarrer le focus","ابدأ التركيز"],myPause:["Pause my focus","Mettre mon focus en pause","إيقاف تركيزي مؤقتاً"],myResume:["Resume my focus","Reprendre mon focus","استئناف تركيزي"],myEnd:["End my focus","Terminer mon focus","إنهاء تركيزي"],myRunning:["Your focus time is being recorded","Votre temps de focus est enregistré","وقت تركيزك قيد التسجيل"],myPaused:["Your focus is paused","Votre focus est en pause","تركيزك متوقف مؤقتاً"],
 title:['Focus Pods','Focus Pods','مساحات التركيز'],capacity:['Maximum 6 members','6 membres maximum','ستة أعضاء كحد أقصى'],visibility:['Visibility','Visibilité','نوع المساحة'],message:['Message','Message','رسالة'],create:['Create Pod','Créer un Pod','إنشاء مساحة'],join:['Join','Rejoindre','انضمام'],privateCode:['Join with a code','Rejoindre avec un code','الانضمام برمز'],name:['Pod name','Nom du Pod','اسم المساحة'],subject:['Subject (optional)','Matière (facultatif)','المادة (اختياري)'],public:['Public','Public','عامة'],private:['Private','Privé','خاصة'],refresh:['Refresh','Actualiser','تحديث'],rooms:['Available Pods','Pods disponibles','المساحات المتاحة'],members:['Members','Membres','الأعضاء'],full:['Full','Complet','ممتلئة'],noRooms:['No public Pods yet.','Aucun Pod public pour le moment.','لا توجد مساحات عامة بعد.'],prev:['Previous','Précédent','السابق'],next:['Next','Suivant','التالي'],leave:['Leave Pod','Quitter le Pod','مغادرة المساحة'],personal:['My focus session','Ma session de concentration','جلسة تركيزي'],start:['Start','Démarrer','بدء'],pause:['Pause','Pause','إيقاف مؤقت'],resume:['Resume','Reprendre','استئناف'],end:['End session','Terminer la session','إنهاء الجلسة'],ready:['Ready to focus','Prêt à se concentrer','جاهز للتركيز'],running:['Focusing','Concentration','تركيز'],paused:['Paused','En pause','متوقف مؤقتاً'],completed:['Session ended','Session terminée','انتهت الجلسة'],owner:['Host','Hôte','المضيف'],you:['You','Vous','أنت'],emptySeat:['Empty seat','Place libre','مكان شاغر'],minutes:['Minutes','Minutes','دقائق'],shared:['Shared timer','Minuteur partagé','المؤقت المشترك'],sharedNote:['A shared countdown for coordination. Your own focus time still counts independently.','Un compte à rebours commun. Votre temps de concentration est compté séparément.','مؤقت مشترك للتنسيق. يُحسب وقت تركيزك الشخصي بشكل مستقل.'],useRemaining:['Focus with remaining time','Se concentrer avec le temps restant','ركّز بالوقت المتبقي'],roundIdle:['No shared timer','Aucun minuteur partagé','لا يوجد مؤقت مشترك'],roundEnd:['End shared timer','Arrêter le minuteur partagé','إنهاء المؤقت المشترك'],chat:['Pod chat','Chat du Pod','محادثة المساحة'],chatPlaceholder:['Write a message','Écrire un message','اكتب رسالة'],send:['Send','Envoyer','إرسال'],older:['Older messages','Messages précédents','الرسائل السابقة'],noMessages:['No messages yet.','Aucun message.','لا توجد رسائل بعد.'],invites:['Invitations','Invitations','الدعوات'],invite:['Invite a friend','Inviter un ami','دعوة صديق'],username:['Friend username','Nom d’utilisateur de l’ami','اسم مستخدم الصديق'],decline:['Decline','Refuser','رفض'],copy:['Copy code','Copier le code','نسخ الرمز'],copied:['Code copied.','Code copié.','تم نسخ الرمز.'],invited:['Invitation sent.','Invitation envoyée.','تم إرسال الدعوة.'],cancel:['Cancel','Annuler','إلغاء'],stay:['Stay','Rester','البقاء'],joinTitle:['Active focus session','Session de concentration active','جلسة تركيز نشطة'],joinBody:['End and save your current session before entering a Pod.','Terminez et enregistrez votre session actuelle avant de rejoindre le Pod.','أنه واحفظ جلسة التركيز الحالية قبل الانضمام للمساحة.'],endJoin:['End & join','Terminer et rejoindre','إنهاء وانضمام'],leaveTitle:['Leave Focus Pod?','Quitter le Focus Pod ?','مغادرة مساحة التركيز؟'],leaveBody:['Your current focus session will be ended and saved before leaving.','Votre session actuelle sera terminée et enregistrée avant de quitter.','ستُنهي جلسة تركيزك الحالية وتُحفظ قبل المغادرة.'],leaveSave:['Leave & save','Quitter et enregistrer','مغادرة وحفظ'],load:['Loading…','Chargement…','جاري التحميل…'],tryAgain:['Could not complete this action. Try again later.','Impossible de terminer cette action. Réessayez plus tard.','تعذر إتمام العملية. حاول لاحقاً.'],notEnabled:['Pods are still in preview.','Les Pods sont encore en test.','المساحات قيد التجربة.'],activeRemote:['End the active focus session on the original device first.','Terminez d’abord la session active sur l’appareil d’origine.','أنه جلسة التركيز النشطة على الجهاز الأصلي أولاً.'],pending:['Your focus time is saved on this device. Leave will finish after synchronization; reconnect and retry.','Votre temps est enregistré sur cet appareil. La sortie sera finalisée après synchronisation.','حُفظ وقت التركيز على هذا الجهاز. ستكتمل المغادرة بعد المزامنة؛ أعد الاتصال وحاول مجدداً.'],syncFirst:['Your session is saved locally. Wait for synchronization, then join.','Votre session est enregistrée localement. Attendez la synchronisation avant de rejoindre.','حُفظت الجلسة محلياً. انتظر المزامنة قبل الانضمام.'],hasPod:['Leave your current Pod first.','Quittez votre Pod actuel d’abord.','غادر مساحتك الحالية أولاً.'],personalBlocked:['You are in a Pod. Start your focus there or leave the Pod first.','Vous êtes dans un Pod. Démarrez votre focus ici ou quittez-le d’abord.','أنت داخل مساحة. ابدأ التركيز فيها أو غادرها أولاً.'],notFound:['Pod not found or code invalid.','Pod introuvable ou code incorrect.','المساحة غير موجودة أو الرمز غير صحيح.'],slow:['Please wait a few seconds before sending again.','Attendez quelques secondes avant de renvoyer.','انتظر بضع ثوانٍ قبل الإرسال مجدداً.'],inviteUnavailable:['This friend cannot receive a Pod invitation yet.','Cet ami ne peut pas encore recevoir une invitation.','لا يستطيع هذا الصديق تلقي دعوة الآن.'],ownerOnly:['Only the host can control the shared timer.','Seul l’hôte peut contrôler le minuteur.','المضيف وحده يستطيع التحكم بالمؤقت.'],roundInvalid:['Refresh the shared timer and try again.','Actualisez le minuteur puis réessayez.','حدّث المؤقت المشترك وحاول مجدداً.'],badName:['Choose a name of 3–48 characters.','Choisissez un nom de 3 à 48 caractères.','اختر اسماً من 3 إلى 48 حرفاً.'],invalidDuration:['Choose a duration between 1 and 180 minutes.','Choisissez une durée entre 1 et 180 minutes.','اختر مدة بين دقيقة و180 دقيقة.'],offline:['Reconnect to use Pods.','Reconnectez-vous pour utiliser les Pods.','أعد الاتصال لاستخدام المساحات.'],privateHint:['Only permitted people with the code can join.','Seules les personnes autorisées ayant le code peuvent rejoindre.','يمكن فقط للمستخدمين المسموح لهم الذين لديهم الرمز الانضمام.'],personalHint:["Your focus time hasn't started yet. Tap Start focus to record it.","Votre temps de focus n’a pas commencé. Appuyez sur Démarrer le focus pour l’enregistrer.",'لم يبدأ احتساب وقتك بعد. اضغط ابدأ التركيز لتسجيله.'],saveSuccess:['Session saved.','Session enregistrée.','تم حفظ الجلسة.'],left:['You left the Pod.','Vous avez quitté le Pod.','غادرت المساحة.'],phase:['Shared countdown','Compte à rebours partagé','العد التنازلي المشترك']
 };
 const t=k=>(strings[k]||[k,k,k])[['en','fr','ar'].indexOf(locale())];
 const errors={PODS_NOT_ENABLED:'notEnabled',PODS_ACTIVE_SESSION:'activeRemote',PODS_ALREADY_MEMBER:'hasPod',PODS_SESSION_CONTEXT:'personalBlocked',PODS_FULL:'full',PODS_NOT_FOUND:'notFound',PODS_INVALID_NAME:'badName',PODS_SLOW_DOWN:'slow',PODS_INVITE_UNAVAILABLE:'inviteUnavailable',PODS_OWNER_ONLY:'ownerOnly',PODS_INVALID_DURATION:'invalidDuration',PODS_INVALID_ROUND:'roundInvalid',PODS_NOT_MEMBER:'notFound'};
 const errorText=e=>t(errors[Object.keys(errors).find(k=>String(e?.message||e).includes(k))]||'tryAgain');
 let uid=null,enabled=false,page='home',epoch=0,busy=false,loaded=false,refreshAt=0,offset=0,model=null,memberId=null,round=null,serverOffset=0,chat=[],cursor=0,subscription=null,subId=null,tick=null,poll=null,refreshPromise=null,pending=null,sendNonce=null,sendBody='';
 const storage=(name)=>'foxus-pods-v1:'+uid+':'+name;
 function read(name){try{return JSON.parse(localStorage.getItem(storage(name))||'null')}catch(e){return null}}
 function write(name,value){if(!uid)return;try{if(value==null)localStorage.removeItem(storage(name));else localStorage.setItem(storage(name),JSON.stringify(value))}catch(e){}}
 const visible=()=>enabled&&page==='rooms'&&document.visibilityState==='visible';
 const transport=()=>window.foxusPodsTransport;
 async function rpc(action,args={}){if(!enabled||!transport())throw Error('PODS_NOT_ENABLED');if(!navigator.onLine)throw Error('offline');const old=epoch,result=await transport().call(action,args);if(old!==epoch)throw Error('account changed');return result}
 function status(s='',bad=false){text('fpStatus',s);el('fpStatus').dataset.error=String(bad);}
 function translate(){root.querySelectorAll('[data-fp-text]').forEach(n=>n.textContent=t(n.dataset.fpText));root.querySelectorAll('[data-fp-placeholder]').forEach(n=>n.placeholder=t(n.dataset.fpPlaceholder));root.querySelectorAll('[data-fp-aria]').forEach(n=>n.setAttribute('aria-label',t(n.dataset.fpAria)));syncRoundDuration();if(loaded)render();tickDisplay();}
 window.foxusPodsTranslate=translate;
 function htmlButton(label,action,id){const b=document.createElement('button');b.type='button';b.className='fp-btn';b.textContent=label;b.dataset.fpAction=action;if(id)b.dataset.id=id;return b}
 function mergeMessages(messages,prepend=false){const map=new Map(chat.map(x=>[String(x.id),x]));(messages||[]).forEach(x=>map.set(String(x.id),x));chat=[...map.values()].sort((a,b)=>Number(a.id)-Number(b.id));if(chat.length>200)chat=prepend?chat.slice(0,200):chat.slice(-200);}
 function applyRound(r){if(!r||String(r.pod_id)!==String(memberId))return;if(!round||Number(r.version)>=Number(round.version)){round=r;tickDisplay();}}
 function accept(res,{older=false}={}){
  if(!res)return;
  const next=res.pod?.id||null;
  if(next!==memberId){memberId=next;chat=[];cursor=0;round=null;write('member',next);stopSubscription();}
  if(res.server_now){const ts=Date.parse(res.server_now);if(Number.isFinite(ts))serverOffset=ts-Date.now();}
  if(next){mergeMessages(res.messages,older);if(!older)cursor=Math.max(cursor,...(res.messages||[]).map(m=>Number(m.id)||0),0);applyRound(res.round);}else{chat=[];cursor=0;round=null;}
  model=res;loaded=true;refreshAt=Date.now();render();ensureSubscription();
 }
 function render(){
  const p=model?.pod,inside=!!p;
  el('fpLobby').hidden=inside;el('fpInside').hidden=!inside;el('fpLoading').hidden=loaded;
  if(!inside){renderLobby();return;}
  text('fpPodName',p.name);text('fpPodSubject',p.subject||t(p.visibility));text('fpMemberCount',(model.members||[]).length+'/6 '+t('members'));el('fpPrivateCode').hidden=!(p.code&&p.owner_id===uid);text('fpCodeValue',p.code||'');
  const grid=el('fpMembers');grid.replaceChildren();
  const members=model.members||[];
  for(let i=0;i<6;i++){
   const m=members[i],box=document.createElement('div'),avatar=document.createElement('span'),name=document.createElement('strong'),role=document.createElement('small');box.className='fp-seat'+(m?.user_id===uid?' fp-self':'')+(!m?' fp-empty':'');avatar.className='fp-seat-icon';avatar.textContent=m?(m.username||'?').slice(0,2).toUpperCase():'+';name.textContent=m?(m.user_id===uid?t('you'):m.username):t('emptySeat');role.textContent=m?.user_id===p.owner_id?t('owner'):'';role.hidden=!role.textContent;box.append(avatar,name,role);grid.append(box);
  }
  const host=p.owner_id===uid;el('fpRoundControls').hidden=!host;el('fpInviteForm').hidden=false;
  renderChat();tickDisplay();
 }
 function renderLobby(){
  const grid=el('fpRooms');grid.replaceChildren();
  const rooms=model?.rooms||[];
  rooms.slice(0,24).forEach(r=>{
   const card=document.createElement('article');card.className='fp-room';
   const icon=document.createElement('span');icon.className='fp-room-icon';icon.textContent='◈';
   const name=document.createElement('strong');name.textContent=r.name;const sub=document.createElement('small');sub.textContent=r.subject||t('public');
   const dots=document.createElement('div');dots.className='fp-dots';dots.setAttribute('aria-label',r.member_count+'/6');
   for(let i=0;i<6;i++){const dot=document.createElement('span');if(i<Number(r.member_count))dot.className='fp-filled';dots.append(dot);}
   const tail=document.createElement('div');tail.className='fp-room-tail';const count=document.createElement('small');count.textContent=r.member_count+'/6 '+t('members');const btn=htmlButton(r.member_count>=6?t('full'):t('join'),'join',r.id);btn.disabled=Number(r.member_count)>=6;tail.append(count,btn);card.append(icon,name,sub,dots,tail);grid.append(card);
  });
  el('fpNoRooms').hidden=!!rooms.length||!loaded;el('fpPrev').disabled=offset<=0;el('fpNext').disabled=rooms.length<=24;
  const invites=el('fpInvitations');invites.replaceChildren();el('fpInvitationsBlock').hidden=!(model?.invites||[]).length;
  for(const invitation of model?.invites||[]){const row=document.createElement('div');row.className='fp-invite-row';const copy=document.createElement('div');const name=document.createElement('strong');name.textContent=invitation.name;const from=document.createElement('small');from.textContent=invitation.inviter;copy.append(name,from);row.append(copy,htmlButton(t('join'),'accept',invitation.id),htmlButton(t('decline'),'decline',invitation.id));invites.append(row);}
 }
 function renderChat(){const list=el('fpMessages'),atEnd=list.scrollHeight-list.scrollTop-list.clientHeight<80;list.replaceChildren();for(const m of chat){const row=document.createElement('div');row.className='fp-message'+(m.user_id===uid?' fp-own':'');const head=document.createElement('div');head.className='fp-chat-head';const name=document.createElement('strong');name.textContent=m.user_id===uid?t('you'):m.username;const date=document.createElement('small');date.textContent=new Date(m.created_at).toLocaleTimeString(locale(),{hour:'2-digit',minute:'2-digit'});const body=document.createElement('p');body.textContent=m.body;head.append(name,date);row.append(head,body);list.append(row);}el('fpNoMessages').hidden=!!chat.length;el('fpOlder').hidden=chat.length<20;if(atEnd)list.scrollTop=list.scrollHeight;}
 function format(ms){const s=Math.max(0,Math.ceil(Number(ms||0)/1000)),a=[Math.floor(s/3600),Math.floor(s/60)%60,s%60];return a.map(x=>String(x).padStart(2,'0')).join(':');}
 function remaining(){if(!round)return 0;const base=Number(round.remaining_ms)||0;return Math.max(0,round.status==='running'?base-Math.max(0,Date.now()+serverOffset-Date.parse(round.changed_at)):base);}
 function renderClock(kind,state,remainingMs,totalMs){
  const wrap=el('fp'+kind+'Clock'),ring=el('fp'+kind+'Ring'),next=['running','paused'].includes(state)?state:'ready',previous=wrap.dataset.viroFocusState;
  wrap.dataset.viroFocusState=next;const ratio=next==='ready'||!totalMs?0:Math.max(0,Math.min(1,1-remainingMs/totalMs));ring.style.setProperty('--progress',(ratio*360)+'deg');
  ring.querySelector('.timer-inner').setAttribute('aria-hidden',String(next==='ready'));el('fp'+kind+'Logo').setAttribute('aria-hidden',String(next!=='ready'));
  if(previous==='ready'&&next==='running'){wrap.classList.remove('viro-clock-launch');void wrap.offsetWidth;wrap.classList.add('viro-clock-launch');setTimeout(()=>wrap.classList.remove('viro-clock-launch'),850);}
 }
 let roundChoice='25';
 function syncRoundDuration(){
  const custom=roundChoice==='custom',h=el('fpRoundHours'),m=el('fpRoundExtraMinutes');
  el('fpRoundCustom').hidden=!custom;
  if(Number(h.value)===3&&Number(m.value)>0)m.value='0';
  m.max=Number(h.value)===3?'0':'59';
  let minutes=Number(roundChoice);
  if(custom){const hrs=Number(h.value),mins=Number(m.value);minutes=h.value.trim()!==''&&m.value.trim()!==''&&Number.isInteger(hrs)&&Number.isInteger(mins)&&hrs>=0&&hrs<=3&&mins>=0&&mins<=59?hrs*60+mins:NaN;}
  const valid=Number.isInteger(minutes)&&minutes>=1&&minutes<=180;
  el('fpRoundMinutes').value=valid?String(minutes):'';
  el('fpRoundStart').disabled=!valid;
  el('fpRoundError').hidden=valid;
  text('fpRoundTotal',valid? [Math.floor(minutes/60)?Math.floor(minutes/60)+t('hourShort'):'',minutes%60?minutes%60+t('minShort'):''].filter(Boolean).join(' '):'—');
  root.querySelectorAll('[data-fp-duration]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.fpDuration===roundChoice)));
 }
 function tickDisplay(){
  if(!enabled||!model?.pod)return;
  const s=window.foxusPodFocusState?.(),mine=s?.podId===memberId,active=mine&&['running','paused'].includes(s.status);
  el('fpOwnFocus').hidden=!active;
  el('fpOwnFocus').dataset.focusStatus=active?s.status:'idle';
  text('fpPersonalTime',active?format(s.remaining):'00:00:00');
  text('fpPersonalStatus',active?t(s.status==='running'?'myRunning':'myPaused'):'');
  el('fpPause').hidden=!(active&&s.status==='running');el('fpResume').hidden=!(active&&s.status==='paused');el('fpEnd').hidden=!active;
  const ms=remaining(),rs=round?.status||'idle',ended=ms<=0&&rs!=='idle';
  renderClock('Shared',ended?'ready':rs,ms,Number(round?.duration_ms)||0);
  text('fpSharedTime',format(ms));text('fpRoundStatus',t(rs==='idle'?'roundIdle':ended||rs==='ended'?'completed':rs));
  const canStart=rs==='idle'||ended||rs==='ended';
  el('fpRoundSetup').hidden=!canStart;el('fpRoundStart').hidden=!canStart;
  el('fpRoundPause').hidden=rs!=='running'||ended;el('fpRoundResume').hidden=rs!=='paused'||ended;el('fpRoundEnd').hidden=canStart;
  const canJoin=!active&&rs==='running'&&ms>=60000;
  el('fpJoinFocus').hidden=!canJoin;el('fpUseRemaining').hidden=!canJoin;
 }
 function stopSubscription(){if(subscription){try{subscription()}catch(e){}subscription=null;}subId=null;}
 function ensureSubscription(){if(!visible()||!memberId||!transport()){stopSubscription();return;}if(subId===memberId&&subscription)return;stopSubscription();const id=memberId;subId=id;subscription=transport().subscribe(id,event=>{if(visible()&&memberId===id)applyRound(event);},()=>{if(visible()&&memberId===id)refresh(false);});}
 function stopLoops(){if(tick){clearInterval(tick);tick=null;}if(poll){clearTimeout(poll);poll=null;}stopSubscription();}
 function schedule(){if(poll)clearTimeout(poll);poll=null;if(visible()){poll=setTimeout(()=>{if(visible())refresh(false).finally(schedule);},300000);}}
 async function refresh(force=false,older=false){
  if(!visible())return;if(refreshPromise)return refreshPromise;
  if(!force&&loaded&&!memberId&&Date.now()-refreshAt<300000)return;
  const old=epoch;refreshPromise=(async()=>{try{if(pending)await finishPendingLeave();const args=older?{before:chat[0]?.id||0}:{after:memberId?cursor:0,offset};const res=await rpc('state',args);if(old===epoch&&visible())accept(res,{older});}catch(e){if(old===epoch)status(navigator.onLine?errorText(e):t('offline'),true);}finally{if(old===epoch){refreshPromise=null;el('fpLoading').hidden=true;}}})();return refreshPromise;
 }
 function pageChanged(next){page=next;stopLoops();if(!visible())return;tick=setInterval(tickDisplay,1000);if(!loaded||Date.now()-refreshAt>=300000||(memberId&&Date.now()-refreshAt>=15000)||pending)refresh(true);else ensureSubscription();schedule();}
 window.foxusPodsPageChanged=pageChanged;
 window.foxusPodsMount=(account,allowed)=>{if(uid===account&&enabled===!!allowed)return;epoch++;stopLoops();try{el('fpConfirm').close();}catch(e){}uid=account||null;enabled=!!(uid&&allowed);memberId=enabled?read('member'):null;pending=enabled?read('pending'):null;model=null;round=null;chat=[];cursor=0;offset=0;loaded=false;busy=false;refreshPromise=null;refreshAt=0;sendNonce=null;sendBody='';el('fpChatInput').value='';el('fpJoinCode').value='';el('fpInviteName').value='';el('fpName').value='';el('fpSubject').value='';el('fpVisibility').value='public';el('fpMessages').replaceChildren();el('fpMembers').replaceChildren();for(const id of ['fpPodName','fpPodSubject','fpMemberCount','fpCodeValue','fpPersonalTime','fpPersonalStatus','fpSharedTime','fpRoundStatus','fpConfirmTitle','fpConfirmBody'])text(id,'');root.hidden=!enabled;el('roomsPanel').dataset.foxusPods=String(enabled);el('roomsPanel').setAttribute('aria-labelledby',enabled?'fpTitle':'roomsTitle');el('fpLobby').hidden=false;el('fpInside').hidden=true;el('fpRooms').replaceChildren();el('fpInvitations').replaceChildren();el('fpInvitationsBlock').hidden=true;el('fpLoading').hidden=false;status();translate();pageChanged(document.body.dataset.activePage||'home');};
 window.foxusPodsMembershipId=()=>enabled?memberId:null;
 window.foxusPodsErrorText=errorText;
 window.foxusPodsReserveFocus=async(sid,podId)=>{
  if(!enabled)return true;
  if(!navigator.onLine){if(podId||memberId||pending)throw Error('PODS_SESSION_CONTEXT');return true;} // Preserve the existing offline personal workflow.
  if(pending)throw Error('PODS_SESSION_CONTEXT');
  if((window.viroGetPendingFocusSessions?.()||[]).length)await transport().flush();
  await rpc('reserve',{session_id:sid,pod_id:podId||null});return true;
 };
 function confirmAction(title,body,label,cancel='cancel'){
  const dialog=el('fpConfirm');text('fpConfirmTitle',t(title));text('fpConfirmBody',t(body));text('fpConfirmYes',t(label));text('fpConfirmNo',t(cancel));return new Promise(resolve=>{
   let done=false;const finish=ok=>{if(done)return;done=true;dialog.removeEventListener('close',closed);el('fpConfirmYes').onclick=null;el('fpConfirmNo').onclick=null;if(dialog.open)dialog.close();resolve(ok);},closed=()=>finish(false);
   el('fpConfirmYes').onclick=()=>finish(true);el('fpConfirmNo').onclick=()=>finish(false);dialog.addEventListener('close',closed,{once:true});if(typeof dialog.showModal==='function')dialog.showModal();else finish(window.confirm(t(body)));
  });
 }
 async function finishBeforeJoin(){const current=window.foxusPodFocusState?.();if(current&&['running','paused'].includes(current.status)){if(!await confirmAction('joinTitle','joinBody','endJoin'))return false;const saved=window.foxusFinishCurrentFocus?.();if(saved?.sessionId){await transport().flush();if((window.viroGetPendingFocusSessions?.()||[]).some(x=>x.sessionId===saved.sessionId)){status(t('syncFirst'),true);return false;}}}return true;}
 async function tryJoin(action,args){if(!navigator.onLine){status(t('offline'),true);return;}if(memberId){status(t('hasPod'),true);return;}if(!await finishBeforeJoin())return;accept(await rpc(action,args));el('fpJoinCode').value='';schedule();}
 async function finishPendingLeave(){
  if(!pending)return;
  if(!navigator.onLine){status(t('pending'),true);return;}
  const old=epoch;
  if(pending.sessionId){await transport().flush();if((window.viroGetPendingFocusSessions?.()||[]).some(x=>x.sessionId===pending.sessionId)){status(t('pending'),true);return;}}
  if(old!==epoch)return;
  const hadSession=!!pending.sessionId;const data=await rpc('leave',{pod_id:pending.podId});if(old!==epoch)return;
  pending=null;write('pending',null);accept(data);status(t(hadSession?'saveSuccess':'left'));schedule();
 }
 async function leave(){
  if(pending){await finishPendingLeave();return;}
  const s=window.foxusPodFocusState?.(),active=s?.podId===memberId&&['running','paused'].includes(s.status);
  if(active&&!await confirmAction('leaveTitle','leaveBody','leaveSave','stay'))return;
  let result=null;
  if(active)result=window.foxusFinishCurrentFocus?.();
  pending={podId:memberId,sessionId:result?.sessionId||(s?.podId===memberId?s.sessionId:null)};write('pending',pending);
  try{await finishPendingLeave();}catch(e){status(navigator.onLine?errorText(e):t('pending'),true);}
 }
 async function run(fn){if(busy||!enabled)return;busy=true;root.setAttribute('aria-busy','true');const old=epoch;try{status();await fn();}catch(e){if(old===epoch)status(navigator.onLine?errorText(e):t('offline'),true);}finally{if(old===epoch){busy=false;root.setAttribute('aria-busy','false');tickDisplay();}}}
 const act=(id,fn)=>el(id).addEventListener('click',()=>run(fn));
 el('fpCreateForm').addEventListener('submit',e=>{e.preventDefault();run(()=>tryJoin('create',{name:el('fpName').value,subject:el('fpSubject').value,visibility:el('fpVisibility').value}));});
 el('fpCodeForm').addEventListener('submit',e=>{e.preventDefault();run(()=>tryJoin('join',{code:el('fpJoinCode').value}));});
 root.addEventListener('click',e=>{const b=e.target.closest('[data-fp-action]');if(!b)return;const id=b.dataset.id,a=b.dataset.fpAction;run(async()=>{if(a==='join')await tryJoin('join',{pod_id:id});if(a==='accept')await tryJoin('join',{invite_id:id});if(a==='decline')accept(await rpc('decline',{invite_id:id}));});});
 act('fpRefresh',()=>refresh(true));act('fpRefreshInside',()=>refresh(true));act('fpPrev',async()=>{offset=Math.max(0,offset-24);await refresh(true);});act('fpNext',async()=>{offset+=24;await refresh(true);});
 act('fpLeave',leave);act('fpCopy',async()=>{try{await navigator.clipboard.writeText(model.pod.code);status(t('copied'));}catch(e){status(model.pod.code);}});
 root.querySelectorAll('[data-fp-duration]').forEach(b=>b.addEventListener('click',()=>{roundChoice=b.dataset.fpDuration;syncRoundDuration();}));
 for(const id of ['fpRoundHours','fpRoundExtraMinutes'])el(id).addEventListener('input',syncRoundDuration);
 root.querySelectorAll('[data-fp-step]').forEach(b=>b.addEventListener('click',()=>{
  const hours=b.dataset.fpStep==='hours',n=el(hours?'fpRoundHours':'fpRoundExtraMinutes'),max=hours?3:Number(n.max);
  n.value=String(Math.max(0,Math.min(max,(Number(n.value)||0)+Number(b.dataset.delta))));syncRoundDuration();
 }));
 act('fpPause',()=>window.foxusPausePodFocus?.(memberId));act('fpResume',()=>window.foxusResumePodFocus?.(memberId));act('fpEnd',()=>window.foxusEndPodFocus?.(memberId));
 async function command(command){const minutes=Number(el('fpRoundMinutes').value);if(command==='start'&&(!Number.isInteger(minutes)||minutes<1||minutes>180)){status(t('invalidDuration'),true);return;}const res=await rpc('round',{command,minutes});if(res.server_now)serverOffset=Date.parse(res.server_now)-Date.now();applyRound(res.round);}
 for(const [id,cmd] of [['fpRoundStart','start'],['fpRoundPause','pause'],['fpRoundResume','resume'],['fpRoundEnd','end']])act(id,()=>command(cmd));
 act('fpUseRemaining',async()=>{if(pending){status(t('pending'),true);return;}if(round?.status!=='running')return;const m=Math.min(180,Math.floor(remaining()/60000));if(m>=1){const ok=await window.foxusStartPodFocus?.(memberId,m);if(!ok&&window.foxusLastFocusError)status(window.foxusLastFocusError,true);}});
 act('fpOlder',()=>refresh(true,true));
 el('fpChatForm').addEventListener('submit',e=>{e.preventDefault();run(async()=>{const body=el('fpChatInput').value.trim();if(!body)return;if(body!==sendBody||!sendNonce){sendNonce=crypto.randomUUID();sendBody=body;}const res=await rpc('send',{body,nonce:sendNonce});mergeMessages([res.message]);renderChat();el('fpMessages').scrollTop=el('fpMessages').scrollHeight;el('fpChatInput').value='';sendNonce=null;sendBody='';});});
 el('fpInviteForm').addEventListener('submit',e=>{e.preventDefault();run(async()=>{await rpc('invite',{username:el('fpInviteName').value.trim()});el('fpInviteName').value='';status(t('invited'));});});
 document.addEventListener('visibilitychange',()=>pageChanged(page));
 window.addEventListener('online',()=>{if(visible())refresh(true);else if(enabled&&pending)run(finishPendingLeave);});
 window.foxusPodsTick=tickDisplay;
 translate();
})();

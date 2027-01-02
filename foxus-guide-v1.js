/* Foxus Guide: local, multilingual help; no cloud transport or persistence. */
(() => {
'use strict';
const $ = id => document.getElementById(id);
const root = document.documentElement;
const tr = a => a[({en:0,fr:1,ar:2})[root.lang] ?? 0];
const copy = {
 title:['Foxus Guide','Guide Foxus','دليل Foxus'],
 intro:['Find your way around Foxus, one step at a time.','Découvrez Foxus, étape par étape.','تعرّف على Foxus خطوة بخطوة.'],
 close:['Close guide','Fermer le guide','إغلاق الدليل'],
 help:['Help & Guide','Aide et guide','المساعدة والدليل'],
 replay:['Replay guided tour','Revoir la visite guidée','إعادة الجولة التفاعلية'],
 replayNote:['See each feature highlighted on the screen.','Retrouvez chaque fonctionnalité mise en évidence à l’écran.','شاهد كل خاصية مميزة على الشاشة.'],
 replayUnavailable:['Reconnect and finish your current focus session or leave your Pod before starting the tour. You can still read this guide.','Reconnectez-vous et terminez votre session de focus ou quittez votre Pod avant la visite. Le guide reste disponible.','أعد الاتصال وأنهِ جلسة التركيز الحالية أو غادر المساحة قبل بدء الجولة. يمكنك متابعة قراءة الدليل.'],
};
const sections = [
 ['start',['Getting started','Premiers pas','البداية'],[
  ['Open Foxus Space on Home. The Focus tab contains your cards, session setup and sounds; My Tasks holds your tasks; Daily Goal shows your target and progress.','Ouvrez l’espace Foxus dans Accueil. Focus contient les cartes, la configuration de session et les sons ; Mes tâches contient votre liste ; Objectif quotidien affiche votre progression.','افتح مساحة Foxus في الرئيسية. يحتوي تبويب التركيز على البطاقات وإعداد الجلسة والأصوات، ومهامي على قائمة المهام، والهدف اليومي على هدفك وتقدمك.'],
  ['Tap Start draw, choose a card, then Set up session and select how long you want to focus. Tap Start session when you are ready.','Appuyez sur Commencer le tirage, choisissez une carte, configurez la session et sa durée. Démarrez lorsque vous êtes prêt.','اضغط بدء السحب واختر بطاقة، ثم إعداد الجلسة وحدد مدتها واضغط بدء الجلسة عندما تكون مستعداً.'],
  ['End your session to save the actual focus time, or let the selected duration finish. Return to the Home menu to see Statistics and Streak.','Terminez la session pour enregistrer le temps réel, ou attendez la fin de la durée choisie. Retrouvez Statistiques et Série dans le menu Accueil.','أنه الجلسة لحفظ وقت التركيز الفعلي، أو انتظر انتهاء المدة المحددة. ارجع إلى قائمة الرئيسية لعرض الإحصائيات وسلسلة الاستمرارية.']
 ]],
 ['cards',['Cards & daily target','Cartes et objectif du jour','البطاقات والهدف اليومي'],[
  ['You can draw one regular card every 4 hours. Its number adds that many hours to your daily goal. For a regular card of 7, 8 or 9, one redraw is available; the replacement card replaces the first result.','Une carte normale est disponible toutes les 4 heures. Son nombre ajoute autant d’heures à votre objectif. Une carte de 7, 8 ou 9 permet un nouveau tirage unique qui remplace le premier résultat.','يمكنك سحب بطاقة عادية كل 4 ساعات. يضيف رقمها عدداً مماثلاً من الساعات إلى هدفك اليومي. إذا كانت البطاقة 7 أو 8 أو 9، يمكنك إعادة السحب مرة واحدة لتحل البطاقة الجديدة محل الأولى.'],
  ['Special cards: two draws every 8 hours; each adds +2 or +4 hours to the daily target. You do not have to finish the entire goal in one session.','Cartes spéciales : deux tirages toutes les 8 heures ; chaque carte ajoute +2 ou +4 heures. Il n’est pas nécessaire de réaliser l’objectif en une seule session.','البطاقات الخاصة: سحبتان كل 8 ساعات، وتضيف كل بطاقة ساعتين أو أربع ساعات إلى الهدف. ليس عليك إكمال الهدف في جلسة واحدة.'],
  ['Daily Goal uses your actual focus time. A zero-hour card target is complete automatically. See the total completed goals in Daily Goal.','L’objectif quotidien progresse avec votre temps réel de concentration. Un objectif de zéro heure est automatiquement atteint. Retrouvez vos objectifs réalisés dans cette rubrique.','يتقدم الهدف اليومي حسب وقت التركيز الفعلي. يُعتبر هدف البطاقة البالغ صفر ساعة منجزاً تلقائياً. تجد عدد الأهداف المنجزة في تبويب الهدف اليومي.']
 ]],
 ['timer',['Focus timer','Minuteur de concentration','مؤقت التركيز'],[
  ['Choose a preset duration or Custom duration (hours and minutes). Each session can last from 1 minute up to 3 hours. Choose a completion sound if you want an alert.','Choisissez une durée prédéfinie ou personnalisée (heures et minutes), de 1 minute à 3 heures. Choisissez un son de fin si vous souhaitez une alerte.','اختر مدة جاهزة أو مدة مخصصة بالساعات والدقائق، من دقيقة إلى 3 ساعات. اختر صوت انتهاء الجلسة إذا أردت تنبيهاً.'],
  ['Start session begins the timer. Pause stops the focus count; Resume continues it. End session saves the time you actually focused, not the time spent paused or the unused duration.','Démarrer lance le minuteur. Pause arrête le comptage ; Reprendre le poursuit. Terminer enregistre le temps réellement concentré, sans les pauses ni la durée restante.','يبدأ زر بدء الجلسة المؤقت. يوقف الإيقاف المؤقت احتساب التركيز، ويستأنفه زر الاستئناف. يحفظ إنهاء الجلسة الوقت الفعلي فقط، دون التوقفات أو المدة المتبقية.'],
  ['Take a break whenever you need one. Only use one active focus session at a time, even if you use Foxus on another device.','Faites une pause lorsque vous en avez besoin. N’utilisez qu’une session active à la fois, même sur un autre appareil.','خذ استراحة متى احتجت إليها. استخدم جلسة تركيز نشطة واحدة فقط حتى عند استعمال Foxus على جهاز آخر.']
 ]],
 ['sounds',['Focus Sounds','Sons de concentration','أصوات التركيز'],[
  ['Open the sound dock under Focus. Choose an ambient sound, play or pause it, and adjust the volume. You can mix up to two sounds.','Ouvrez le panneau des sons dans Focus. Choisissez un son ambiant, lancez-le ou mettez-le en pause, puis réglez le volume. Deux sons peuvent être mélangés.','افتح لوحة الأصوات في التركيز. اختر صوتاً محيطياً وشغّله أو أوقفه مؤقتاً واضبط مستوى الصوت. يمكنك مزج صوتين على الأكثر.'],
  ['Open All sounds to explore the library and save favorites. Sound playback is separate from the focus timer; silent focus sessions also count.','Ouvrez Tous les sons pour parcourir la bibliothèque et vos favoris. Les sons sont indépendants du minuteur ; une session silencieuse compte également.','افتح كل الأصوات لاستكشاف المكتبة وحفظ المفضلة. تشغيل الصوت مستقل عن المؤقت؛ حتى جلسات التركيز الصامتة تُحتسب.']
 ]],
 ['tasks',['My Tasks','Mes tâches','مهامي'],[
  ['In Foxus Space, tap My Tasks and Add task. Write a task, choose its priority, then save it.','Dans l’espace Foxus, ouvrez Mes tâches puis Ajouter une tâche. Saisissez une tâche, choisissez sa priorité et enregistrez-la.','في مساحة Foxus افتح مهامي ثم إضافة مهمة. اكتب المهمة وحدد أولويتها واحفظها.'],
  ['Check off work as you finish. Use the existing filters to organize your list and edit tasks when your plans change.','Cochez ce que vous avez terminé. Utilisez les filtres pour organiser la liste et modifiez les tâches si vos plans changent.','علّم المهام عند إنجازها. استخدم عوامل التصفية لتنظيم القائمة وعدّل المهام عندما تتغير خططك.']
 ]],
 ['pods',['Foxus Pods','Foxus Pods','مساحات Foxus'],[
  ['Open the Rooms tab. Join a public Pod, enter a private code, accept an invitation, or create a Pod with a name and visibility. A Pod holds up to 6 people.','Ouvrez l’onglet des espaces. Rejoignez un Pod public, saisissez un code privé, acceptez une invitation ou créez un Pod avec un nom et une visibilité. Six personnes maximum.','افتح تبويب الغرف. انضم إلى مساحة عامة أو أدخل رمزاً خاصاً أو اقبل دعوة أو أنشئ مساحة باسم وخصوصية. الحد الأقصى 6 أشخاص.'],
  ['End any personal session before joining a Pod. The host chooses the shared timer duration (up to 3 hours) and controls its start, pause, resume and end.','Terminez toute session personnelle avant de rejoindre un Pod. L’hôte choisit la durée du minuteur commun (3 heures maximum) et contrôle son démarrage, sa pause, sa reprise et sa fin.','أنه أي جلسة شخصية قبل الانضمام. يحدد المضيف مدة المؤقت الجماعي (حتى 3 ساعات) ويتحكم في البدء والإيقاف المؤقت والاستئناف والإنهاء.'],
  ['Important: joining a Pod or seeing the shared timer does not record your focus time. Once the shared countdown starts, tap Start focus to begin counting your own time.','Important : rejoindre un Pod ou voir le minuteur commun ne comptabilise pas votre temps. Une fois le compte à rebours lancé, appuyez sur Démarrer le focus pour compter votre temps.','مهم: دخول المساحة أو رؤية المؤقت الجماعي لا يسجل وقت تركيزك. بعد بدء العد التنازلي الجماعي، اضغط ابدأ التركيز ليبدأ احتساب وقتك.'],
  ['Your individual focus can be paused, resumed or ended independently. Use the room chat to coordinate with others. When you Leave Pod, your active Pod session ends and its actual focus time is saved. Reconnect if saving needs to finish.','Votre focus individuel peut être mis en pause, repris ou terminé séparément. Utilisez le chat pour vous organiser. Quitter le Pod termine votre session active et enregistre votre temps réel. Reconnectez-vous si la sauvegarde doit se terminer.','يمكنك إيقاف تركيزك الفردي مؤقتاً أو استئنافه أو إنهاؤه بشكل مستقل. استخدم محادثة الغرفة للتنسيق. عند مغادرة المساحة تنتهي جلستك النشطة ويُحفظ وقتها الفعلي. أعد الاتصال إذا احتاج الحفظ إلى الاكتمال.']
 ]],
 ['stats',['Statistics','Statistiques','الإحصائيات'],[
  ['Open Statistics from the Home menu. Daily, Weekly, Monthly and Total show your recorded focus time. Navigate to earlier periods to review your progress.','Ouvrez Statistiques dans le menu Accueil. Jour, Semaine, Mois et Total montrent votre temps enregistré. Retrouvez les périodes précédentes pour suivre votre progression.','افتح الإحصائيات من قائمة الرئيسية. تعرض اليومية والأسبوعية والشهرية والإجمالية وقت التركيز المسجل. انتقل إلى الفترات السابقة لمراجعة تقدمك.'],
  ['In the daily timeline, shorter sessions are grouped separately to keep the view readable. Your qualifying session count includes sessions lasting at least 25 minutes; your focus duration is tracked separately.','Dans la chronologie quotidienne, les sessions courtes sont regroupées pour garder une vue lisible. Les sessions d’au moins 25 minutes comptent dans le nombre de sessions qualifiées ; la durée de focus est suivie séparément.','تُجمع الجلسات القصيرة في الخط الزمني اليومي للحفاظ على وضوح العرض. تُحتسب الجلسات التي تدوم 25 دقيقة على الأقل في عدد الجلسات المؤهلة، بينما يُحتسب وقت التركيز بشكل منفصل.'],
  ['Use Save in the statistics views to export a picture of your progress.','Utilisez Enregistrer dans les statistiques pour exporter une image de vos progrès.','استخدم الحفظ في عروض الإحصائيات لتصدير صورة لتقدمك.']
 ]],
 ['streak',['Streak & achievements','Série et succès','سلسلة الاستمرارية والإنجازات'],[
  ['A day with at least 60 minutes of actual focus counts toward your streak. A missed day resets the current streak; the next qualifying day begins a new one.','Une journée avec au moins 60 minutes de focus réel compte pour votre série. Un jour manqué remet la série actuelle à zéro ; le prochain jour qualifié en commence une nouvelle.','يُحتسب في السلسلة كل يوم فيه 60 دقيقة على الأقل من التركيز الفعلي. يؤدي تفويت يوم إلى تصفير السلسلة الحالية، ويبدأ اليوم المؤهل التالي سلسلة جديدة.'],
  ['The monthly calendar shows your consistency. Save or share its image. In Profile → Achievements, see milestones for your hours, sessions and consistency.','Le calendrier mensuel montre votre régularité. Enregistrez ou partagez son image. Dans Profil → Succès, découvrez les étapes liées aux heures, sessions et à la régularité.','يعرض التقويم الشهري استمراريتك. احفظ صورته أو شاركها. في الملف الشخصي ← الإنجازات تجد مراحل ساعات التركيز والجلسات والاستمرارية.']
 ]],
 ['friends',['Friends & messages','Amis et messages','الأصدقاء والرسائل'],[
  ['Open Friends to find a user, send a friend request, and accept incoming requests. Open a conversation to send a message.','Ouvrez Amis pour rechercher un utilisateur, envoyer une demande et accepter les demandes reçues. Ouvrez une conversation pour envoyer un message.','افتح الأصدقاء للبحث عن مستخدم وإرسال طلب صداقة وقبول الطلبات الواردة. افتح محادثة لإرسال رسالة.'],
  ['Pin favorite friends, search your existing friends, mute a conversation or show unread messages only. If sending fails, keep your draft and retry when connected.','Épinglez vos favoris, recherchez vos amis, mettez une conversation en sourdine ou affichez seulement les non-lus. Si l’envoi échoue, conservez le brouillon et réessayez en ligne.','ثبّت الأصدقاء المفضلين وابحث في أصدقائك واكتم محادثة أو اعرض غير المقروء فقط. إذا تعذر الإرسال، احتفظ بمسودتك وحاول مجدداً عند الاتصال.']
 ]],
 ['ranking',['Ranking','Classement','الترتيب'],[
  ['Daily, weekly and monthly rankings appear after their period ends. Current unfinished periods show a waiting message; browse earlier periods to see finalized results.','Les classements jour, semaine et mois apparaissent à la fin de leur période. Les périodes en cours affichent un message d’attente ; consultez les périodes précédentes pour voir les résultats définitifs.','تظهر الترتيبات اليومية والأسبوعية والشهرية بعد انتهاء الفترة. تعرض الفترات غير المنتهية رسالة انتظار؛ راجع الفترات السابقة لرؤية النتائج النهائية.'],
  ['The weekly and monthly leaders earn their respective distinctions. Your ranking is not a measure of how much you learned: focus on the work you accomplish.','Les premiers de la semaine et du mois obtiennent leurs distinctions respectives. Le classement ne mesure pas ce que vous avez appris : concentrez-vous sur votre travail.','يحصل متصدرو الأسبوع والشهر على الشارات الخاصة بهم. لا يقيس ترتيبك مقدار ما تعلمته؛ ركّز على العمل الذي تنجزه.']
 ]],
 ['profile',['Profile & preferences','Profil et préférences','الملف الشخصي والتفضيلات'],[
  ['Use Profile to see your progress and achievements, edit your username or picture, and manage your preferences.','Utilisez Profil pour consulter vos progrès et succès, modifier votre nom ou photo et gérer vos préférences.','استخدم الملف الشخصي لعرض تقدمك وإنجازاتك وتعديل اسم المستخدم أو الصورة وإدارة التفضيلات.'],
  ['Choose a theme and language in the header or Preferences. Use Reduced motion to simplify animations on this device.','Choisissez un thème et une langue dans l’en-tête ou les préférences. Activez Réduction des animations pour les simplifier sur cet appareil.','اختر الألوان واللغة من الشريط العلوي أو التفضيلات. استخدم تقليل الحركة لتبسيط الرسوم المتحركة على هذا الجهاز.']
 ]],
 ['offline',['Offline mode','Mode hors ligne','وضع عدم الاتصال'],[
  ['Open Foxus online at least once on this device while signed in, so the offline app shell and your local profile can be saved.','Ouvrez Foxus en ligne au moins une fois sur cet appareil en étant connecté, afin d’enregistrer l’application hors ligne et votre profil local.','افتح Foxus متصلاً بالإنترنت مرة واحدة على الأقل على هذا الجهاز بعد تسجيل الدخول ليتم حفظ التطبيق والملف المحلي.'],
  ['Home and the saved Profile remain available offline. Friends, Ranking, Rooms, profile editing and cloud changes require Internet.','Accueil et le profil enregistré restent accessibles hors ligne. Amis, classement, espaces, modification du profil et changements en ligne nécessitent Internet.','تظل الرئيسية والملف الشخصي المحفوظ متاحين دون إنترنت. يحتاج الأصدقاء والترتيب والغرف وتعديل الملف والتغييرات السحابية إلى اتصال.'],
  ['Completed personal focus sessions are kept locally until they can sync. Reopen Foxus with a connection to finish syncing. Avoid clearing browser data while sessions are pending.','Les sessions personnelles terminées restent en local jusqu’à leur synchronisation. Rouvrez Foxus avec Internet pour terminer celle-ci. Évitez d’effacer les données du navigateur pendant l’attente.','تُحفظ جلسات التركيز الشخصية المكتملة محلياً حتى تتم مزامنتها. أعد فتح Foxus مع اتصال لإتمام المزامنة. تجنب مسح بيانات المتصفح عند وجود جلسات معلقة.']
 ]],
 ['install',['Install Foxus','Installer Foxus','تثبيت Foxus'],[
  ['In Profile → Preferences, select Install Foxus and follow your device’s instructions.','Dans Profil → Préférences, sélectionnez Installer Foxus et suivez les instructions de votre appareil.','في الملف الشخصي ← التفضيلات اختر تثبيت Foxus واتبع تعليمات جهازك.'],
  ['iPhone: open Foxus in Safari, use Share and choose Add to Home Screen. Android: use your browser’s Install app or Add to Home screen option. Desktop: use the install icon or your browser menu if available.','iPhone : ouvrez Foxus dans Safari, utilisez Partager puis Sur l’écran d’accueil. Android : utilisez Installer l’application ou Ajouter à l’écran d’accueil. Ordinateur : utilisez l’icône d’installation ou le menu du navigateur si disponible.','iPhone: افتح Foxus في Safari، ثم المشاركة وإضافة إلى الشاشة الرئيسية. Android: استخدم تثبيت التطبيق أو إضافة إلى الشاشة الرئيسية. الحاسوب: استخدم أيقونة التثبيت أو قائمة المتصفح إن كانت متاحة.']
 ]],
 ['faq',['Frequently asked questions','Questions fréquentes','الأسئلة المتكررة'],[
  ['I cannot start a session. Draw a card first, choose a valid duration (1 minute to 3 hours), and check that no session or Pod is already active.','Je ne peux pas démarrer. Tirez une carte, choisissez une durée valide (1 minute à 3 heures) et vérifiez qu’aucune session ou aucun Pod n’est déjà actif.','لا أستطيع بدء جلسة. اسحب بطاقة أولاً، واختر مدة صحيحة (دقيقة إلى 3 ساعات)، وتأكد من عدم وجود جلسة أو مساحة نشطة.'],
  ['My time is not visible in Ranking. Wait until the day, week or month ends; check your Statistics for recorded focus time.','Mon temps n’apparaît pas dans le classement. Attendez la fin du jour, de la semaine ou du mois ; consultez les statistiques pour le temps enregistré.','وقتي لا يظهر في الترتيب. انتظر انتهاء اليوم أو الأسبوع أو الشهر؛ راجع الإحصائيات لمعرفة وقت التركيز المسجل.'],
  ['My Pod time was not counted. Joining is not enough: tap Start focus during the shared countdown.','Mon temps en Pod n’a pas été compté. Rejoindre ne suffit pas : appuyez sur Démarrer le focus pendant le compte à rebours partagé.','لم يُحتسب وقتي في المساحة. الانضمام وحده غير كافٍ: اضغط ابدأ التركيز أثناء العد التنازلي الجماعي.'],
  ['The page seems stuck. If you are online, finish or save your current session first, then reload. If the app offers an update, install it when no session is active. Do not clear data if your sessions are unsynced.','La page semble bloquée. En ligne, terminez ou enregistrez d’abord la session, puis actualisez. Installez une mise à jour proposée lorsqu’aucune session n’est active. N’effacez pas les données si des sessions ne sont pas synchronisées.','تبدو الصفحة عالقة. إن كنت متصلاً، أنه أو احفظ جلستك أولاً ثم أعد تحميل الصفحة. ثبّت التحديث إن ظهر عند عدم وجود جلسة نشطة. لا تمسح البيانات إن كانت جلساتك غير متزامنة.']
 ]]
];
let dialog, headerButton, profileButton, body, heading, closeButton, replayButton, replayNote, status, priorFocus;
const node=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!=null)n.textContent=txt;return n;};
const button=(cls,fn)=>{const n=node('button',cls);n.type='button';n.addEventListener('click',fn);return n;};
const eligible=()=>root.dataset.viroPreview==='true'&&root.dataset.viroAuthGate==='member';
function icon(){const x=node('span','fxg-question','?');x.setAttribute('aria-hidden','true');return x;}
function build(){
 if(dialog)return;
 const style=node('style');style.textContent=`
#foxusGuideHeader[hidden],#foxusGuideProfile[hidden]{display:none!important}
#foxusGuideHeader{display:inline-flex;align-items:center;justify-content:center;flex:none;cursor:pointer}
.fxg-question{display:inline-grid;place-items:center;width:21px;height:21px;box-sizing:border-box;border:1.7px solid currentColor;border-radius:50%;font:800 15px/1 system-ui;color:var(--viro-theme-secondaryText,var(--ink))}
#foxusGuideProfile{display:flex;align-items:center;gap:11px;width:100%;margin-top:12px;padding:14px;border:1px solid var(--line);border-radius:16px;background:var(--paper);color:var(--ink);font:inherit;text-align:start;cursor:pointer}
#foxusGuideProfile .fxg-profile-label{flex:1;font-weight:750;font-size:14px}
#foxusGuideProfile .fxg-chevron{font-size:22px;color:var(--muted)}
#foxusGuideDialog{box-sizing:border-box;width:min(650px,calc(100vw - 24px));max-height:min(86vh,760px);max-height:min(86dvh,760px);margin:auto;padding:0;overflow:auto;overscroll-behavior:contain;border:1px solid var(--line);border-radius:22px;background:var(--paper);color:var(--ink);box-shadow:var(--shadow);text-align:start}
#foxusGuideDialog::backdrop{background:var(--viro-theme-shadow-a80,var(--viro-theme-shadow-a45))}
#foxusGuideDialog .fxg-top{display:flex;gap:12px;align-items:center;padding:18px 20px;border-bottom:1px solid var(--line);position:sticky;top:0;z-index:1;background:var(--paper)}
#foxusGuideDialog .fxg-mark{display:grid;place-items:center;width:44px;height:44px;flex:0 0 44px;border-radius:13px;background:var(--viro-theme-secondarySoft);color:var(--viro-theme-secondaryText)}
#foxusGuideDialog .fxg-top-text{flex:1;min-width:0}
#foxusGuideDialog h2{font-size:20px;font-weight:850;line-height:1.2;margin:0 0 4px;color:var(--ink)}
#foxusGuideDialog p{font-size:13px;line-height:1.5;margin:0;color:var(--muted);overflow-wrap:anywhere}
#foxusGuideDialog .fxg-close{display:grid;place-items:center;width:38px;height:38px;flex:0 0 38px;border:1px solid var(--line);border-radius:12px;color:var(--ink);background:var(--paper);font:500 24px/1 system-ui;cursor:pointer}
#foxusGuideDialog .fxg-body{display:grid;gap:8px;padding:14px 20px 20px}
#foxusGuideDialog details{border:1px solid var(--line);border-radius:13px;background:var(--paper);overflow:hidden}
#foxusGuideDialog summary{list-style:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:15px;min-height:24px;color:var(--ink);font-size:14px;font-weight:750;cursor:pointer}
#foxusGuideDialog summary::-webkit-details-marker{display:none}
#foxusGuideDialog summary::after{content:'+';font:500 20px/1 system-ui;color:var(--viro-theme-secondaryText)}
#foxusGuideDialog details[open] summary{background:var(--viro-theme-secondarySoft);color:var(--viro-theme-secondaryText)}
#foxusGuideDialog details[open] summary::after{content:'−'}
#foxusGuideDialog ol{margin:0;padding:12px 16px 15px;padding-inline-start:32px;display:grid;gap:9px;color:var(--ink);font-size:13px;line-height:1.6}
#foxusGuideDialog li::marker{font-weight:750;color:var(--viro-theme-accentText)}
#foxusGuideDialog .fxg-replay{margin-top:6px;padding:14px;border:1px solid var(--viro-theme-secondaryLine);background:var(--viro-theme-secondarySoft);border-radius:14px;display:grid;gap:8px}
#foxusGuideDialog .fxg-replay button{font:inherit;font-size:13px;font-weight:800;min-height:42px;border:1px solid var(--viro-theme-secondaryLine);border-radius:10px;background:var(--viro-theme-secondaryButtonFill);color:var(--viro-theme-secondaryButtonText);cursor:pointer;padding:9px 12px}
#foxusGuideDialog .fxg-status:empty{display:none}
#foxusGuideHeader:focus-visible,#foxusGuideProfile:focus-visible,#foxusGuideDialog button:focus-visible,#foxusGuideDialog summary:focus-visible{outline:2px solid var(--viro-theme-accent);outline-offset:-3px}
@media(max-width:480px){#foxusGuideDialog{border-radius:17px;max-height:88dvh}#foxusGuideDialog .fxg-top{padding:14px;gap:9px}#foxusGuideDialog .fxg-body{padding:12px 14px 16px}#foxusGuideDialog h2{font-size:18px}#foxusGuideDialog summary{padding:13px}#foxusGuideDialog .fxg-mark{width:35px;height:35px;flex-basis:35px}}
`;document.head.append(style);
 headerButton=button('auth-btn viro-tool',openGuide);headerButton.id='foxusGuideHeader';headerButton.hidden=true;headerButton.setAttribute('data-viro-no-translate','');headerButton.append(icon());document.querySelector('.foxus-header-left')?.append(headerButton);
 profileButton=button('',openGuide);profileButton.id='foxusGuideProfile';profileButton.hidden=true;profileButton.setAttribute('data-viro-no-translate','');const label=node('span','fxg-profile-label');const chev=node('span','fxg-chevron','›');chev.setAttribute('aria-hidden','true');profileButton.append(icon(),label,chev);document.querySelector('[data-vpp-panel="settings"]')?.append(profileButton);
 dialog=node('dialog');dialog.id='foxusGuideDialog';dialog.setAttribute('data-viro-no-translate','');dialog.setAttribute('aria-labelledby','foxusGuideTitle');
 const top=node('header','fxg-top'),mark=node('span','fxg-mark'),headText=node('div','fxg-top-text');mark.append(icon());heading=node('h2');heading.id='foxusGuideTitle';headText.append(heading,node('p','fxg-intro'));closeButton=button('fxg-close',()=>dialog.close());closeButton.textContent='×';top.append(mark,headText,closeButton);
 body=node('div','fxg-body');dialog.append(top,body);document.body.append(dialog);
 dialog.addEventListener('close',()=>{if(eligible()&&!window.foxusTourActive?.())priorFocus?.focus?.({preventScroll:true});});
 dialog.addEventListener('click',e=>{if(e.target!==dialog)return;const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();});
 refresh();
}
function render(){
 const opened=new Set([...body.querySelectorAll('details[open]')].map(d=>d.dataset.section));
 const firstRender=body.childElementCount===0,scroll=dialog.scrollTop;
 heading.textContent=tr(copy.title);dialog.querySelector('.fxg-intro').textContent=tr(copy.intro);closeButton.setAttribute('aria-label',tr(copy.close));closeButton.title=tr(copy.close);
 body.replaceChildren();
 for(const [id,title,lines] of sections){const details=node('details');details.dataset.section=id;details.open=firstRender?id==='start':opened.has(id);details.append(node('summary','',tr(title)));const list=node('ol');for(const line of lines)list.append(node('li','',tr(line)));details.append(list);body.append(details);}
 const replay=node('section','fxg-replay');replayNote=node('p','',tr(copy.replayNote));replayButton=button('',()=>{
   if(!eligible())return;
   dialog.close();
   if(!window.foxusGuideReplay?.()){dialog.showModal();status.textContent=tr(copy.replayUnavailable);replayButton.focus();}
 });
 replayButton.textContent=tr(copy.replay);status=node('p','fxg-status');status.setAttribute('role','status');replay.append(replayNote,replayButton,status);body.append(replay);dialog.scrollTop=scroll;
}
function refresh(){const on=eligible();if(!on&&dialog?.open)dialog.close();headerButton.hidden=!on;profileButton.hidden=!on;headerButton.setAttribute('aria-label',tr(copy.title));headerButton.title=tr(copy.title);profileButton.querySelector('.fxg-profile-label').textContent=tr(copy.help);profileButton.querySelector('.fxg-chevron').textContent=root.lang==='ar'?'‹':'›';if(dialog.open)render();}
function openGuide(){if(!eligible()||dialog.open||window.foxusTourActive?.())return;priorFocus=document.activeElement;render();dialog.showModal();dialog.scrollTop=0;}
build();
new MutationObserver(refresh).observe(root,{attributes:true,attributeFilter:['data-viro-preview','data-viro-auth-gate','lang']});
})();

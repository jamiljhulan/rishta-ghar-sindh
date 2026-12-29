/* Rishta Ghar Sindh: data and rules for the prototype.
   Every permission check lives here, never in the screens. Each function has a
   matching PostgreSQL function or policy in the database package. */
const DISTRICTS0 = ['Karachi','Hyderabad','Larkana','Qambar Shahdadkot','Shikarpur','Jacobabad','Kashmore','Sukkur','Khairpur','Ghotki','Naushahro Feroze','Shaheed Benazirabad (Nawabshah)','Sanghar','Mirpurkhas','Umerkot','Tharparkar','Badin','Thatta','Sujawal','Jamshoro','Dadu','Matiari','Tando Allahyar','Tando Muhammad Khan'];
const PILOT = ['Larkana','Shikarpur','Jacobabad','Kashmore','Qambar Shahdadkot'];
const PK = 'Elsewhere in Pakistan', OS = 'Overseas', SBA = 'Shaheed Benazirabad (Nawabshah)';
const NEAR = {}; // neighbouring districts, both directions
[['Karachi','Thatta'],['Karachi','Jamshoro'],['Hyderabad','Jamshoro'],['Hyderabad','Matiari'],['Hyderabad','Tando Allahyar'],['Hyderabad','Tando Muhammad Khan'],
['Larkana','Qambar Shahdadkot'],['Larkana','Shikarpur'],['Larkana','Khairpur'],['Larkana','Dadu'],['Larkana','Naushahro Feroze'],['Larkana','Sukkur'],['Qambar Shahdadkot','Jacobabad'],['Qambar Shahdadkot','Shikarpur'],['Qambar Shahdadkot','Dadu'],
['Shikarpur','Jacobabad'],['Shikarpur','Kashmore'],['Shikarpur','Sukkur'],['Jacobabad','Kashmore'],['Kashmore','Ghotki'],['Kashmore','Sukkur'],['Sukkur','Khairpur'],['Sukkur','Ghotki'],
['Khairpur','Naushahro Feroze'],['Khairpur','Sanghar'],['Khairpur',SBA],['Khairpur','Ghotki'],['Naushahro Feroze',SBA],['Naushahro Feroze','Dadu'],[SBA,'Sanghar'],[SBA,'Matiari'],[SBA,'Dadu'],[SBA,'Jamshoro'],
['Sanghar','Mirpurkhas'],['Sanghar','Umerkot'],['Sanghar','Matiari'],['Sanghar','Tando Allahyar'],['Mirpurkhas','Umerkot'],['Mirpurkhas','Tando Allahyar'],['Mirpurkhas','Badin'],['Mirpurkhas','Tharparkar'],['Umerkot','Tharparkar'],
['Tharparkar','Badin'],['Badin','Sujawal'],['Badin','Tando Muhammad Khan'],['Badin','Tando Allahyar'],['Thatta','Sujawal'],['Thatta','Jamshoro'],['Thatta','Tando Muhammad Khan'],['Sujawal','Tando Muhammad Khan'],['Jamshoro','Dadu'],['Jamshoro','Matiari'],['Matiari','Tando Allahyar']
].forEach(([a,b]) => { (NEAR[a] ??= []).push(b); (NEAR[b] ??= []).push(a); });

const OPT = {
  gender: ['Female','Male'],
  marital: ['Never married','Divorced','Widowed'],
  edu: ['Up to Matric','Intermediate','Bachelor’s','Master’s','MPhil or PhD','Professional degree'],
  occ: ['Government job','Private job','Business','Teaching','Health care','Engineering or IT','Agriculture','Studying','Not working now'],
  langs: ['Sindhi','Urdu','English','Siraiki','Balochi'],
  famType: ['Joint family','Separate household','Flexible'],
  lifestyle: ['Traditional','Balanced','Modern'],
  career: ['Both partners work','Partner decides freely','One partner at home'],
  relocate: ['Will relocate','Prefers to stay','Open to discussion'],
  scope: ['Same district','Nearby districts','Anywhere in Sindh','Anywhere in Pakistan','Overseas Sindhi families','Anywhere'],
  photo: ['Only me','After a proposal is accepted','All registered members'],
  allow: ['Everyone','Only people who fit my preferences','No one for now'],
  relation: ['Father','Mother','Brother','Sister','Guardian','Other relative'],
  reasons: ['Fake or misleading profile','Asked for money','Disrespectful behaviour','Profile made without consent','Under 18','Something else'],
};

const DAY = 864e5, OPEN = ['pending','interested','accepted','family_discussion','meeting_arranged'], TALK = ['accepted','family_discussion','meeting_arranged'];
const KEY = 'rishta-ghar-sindh-1';
class RuleError extends Error { constructor(m, v) { super(m); this.v = v; } }
const no = (m, v) => { throw new RuleError(m, v); };
const ageOf = dob => { const [y,m,d] = dob.split('-').map(Number), n = new Date(); return n.getFullYear() - y - ((n.getMonth()+1 < m || (n.getMonth()+1 === m && n.getDate() < d)) ? 1 : 0); };
const normMobile = s => { let d = String(s||'').replace(/[٠-٩]/g, c => c.charCodeAt(0)-1632).replace(/[۰-۹]/g, c => c.charCodeAt(0)-1776).replace(/[^\d+]/g,''); if (/^03\d{9}$/.test(d)) d = '+92' + d.slice(1); if (/^00/.test(d)) d = '+' + d.slice(2); if (/^923\d{9}$/.test(d)) d = '+' + d; return /^\+92/.test(d) ? (/^\+923\d{9}$/.test(d) ? d : '') : (/^\+\d{9,14}$/.test(d) ? d : ''); };
const hasPhone = s => String(s).replace(/[٠-٩]/g, c => c.charCodeAt(0)-1632).replace(/[۰-۹]/g, c => c.charCodeAt(0)-1776).replace(/[\s\-().]/g,'').match(/\+?\d{9,}/);

function seed() {
  const y = new Date().getFullYear(), now = Date.now();
  // name, gender, age, marital, city, district, hometown, education, occupation, job, height, languages, family, lifestyle, career, relocate, intro, family intro
  const P = [
  ['Ayaz','Male',30,'Never married','Larkana','Larkana','Larkana',3,5,'Software developer','5′9″','Sindhi,Urdu,English',2,1,1,2,'I work remotely for a software team and like long walks along the Rice Canal, cricket and good books.','Father is a retired teacher. Two sisters, both married. We decide things together at home.',{ageMin:23,ageMax:30,eduMin:2,scope:2,marital:'Never married',langs:'Sindhi',famType:2,lifestyle:1,career:1}],
  ['Marvi','Female',26,'Never married','Shikarpur','Shikarpur','Shikarpur',3,3,'College lecturer in English','5′4″','Sindhi,Urdu,English',2,1,0,2,'I teach intermediate classes and want to keep teaching after marriage. I enjoy Shah Latif’s poetry and cooking.','Father runs a shop, mother is a homemaker. One brother at university.',{ageMin:26,ageMax:34,eduMin:2,scope:1,marital:'Never married',langs:'Sindhi',career:0}],
  ['Hina','Female',28,'Never married','Jacobabad','Jacobabad','Jacobabad',5,4,'Doctor at a district hospital','5′3″','Sindhi,Urdu,English',1,1,0,0,'House job finished, now working in paediatrics. Looking for someone patient and kind.','Father manages the search with me. Three siblings, all in education or health.',{ageMin:28,ageMax:36,eduMin:3,scope:3,langs:'Sindhi',career:0}],
  ['Bilawal','Male',33,'Never married','Karachi','Karachi','Dadu',5,4,'Physician','5′10″','Sindhi,Urdu,English',2,1,0,2,'I moved to Karachi for training and visit Dadu every month.','Parents live in Dadu. Four brothers and sisters.',{ageMin:25,ageMax:32,eduMin:3,scope:2,langs:'Sindhi',career:0}],
  ['Sassui','Female',24,'Never married','Kandhkot','Kashmore','Kandhkot',2,7,'Master’s student in botany','5′2″','Sindhi,Urdu',0,0,1,1,'I would like to finish my degree first. I love gardening and family gatherings.','Farming family. Grandparents live with us.',{ageMin:24,ageMax:30,eduMin:2,scope:1,marital:'Never married',langs:'Sindhi',famType:0}],
  ['Sajjad','Male',35,'Divorced','Sukkur','Sukkur','Khairpur',2,0,'Irrigation department officer','5′8″','Sindhi,Urdu',1,1,1,1,'Divorced for three years, no children. I want an honest and calm home.','Mother lives with me. One elder brother in Khairpur.',{ageMin:27,ageMax:38,eduMin:1,scope:2,langs:'Sindhi'}],
  ['Zainab','Female',34,'Widowed','Qambar','Qambar Shahdadkot','Qambar',2,3,'Primary school head teacher','5′3″','Sindhi,Urdu',2,0,0,1,'I have a seven-year-old daughter who will always be part of my home.','My brothers support this search and my choice.',{ageMin:34,ageMax:45,eduMin:2,scope:2,langs:'Sindhi',career:0}],
  ['Kamran','Male',28,'Never married','Shahdadkot','Qambar Shahdadkot','Shahdadkot',2,2,'Runs a family rice mill','5′11″','Sindhi,Urdu',0,0,1,1,'I joined the family business after my BBA. I like horses and volleyball.','Joint family of twelve. We eat together every evening.',{ageMin:21,ageMax:27,eduMin:1,scope:1,marital:'Never married',langs:'Sindhi',famType:0}],
  ['Nazia','Female',29,'Never married','Hyderabad','Hyderabad','Matiari',3,1,'Bank operations officer','5′5″','Sindhi,Urdu,English',1,2,0,0,'Career matters to me, and so does time with parents. I like travelling.','Father is a retired banker. One younger sister.',{ageMin:28,ageMax:36,eduMin:2,scope:3,career:0,lifestyle:2}],
  ['Imran','Male',31,'Never married','Dubai, UAE',OS,'Larkana',2,5,'Civil engineer','5′9″','Sindhi,Urdu,English',1,1,1,2,'Working in Dubai for six years, home to Larkana every Eid.','Parents and two brothers live in Larkana.',{ageMin:23,ageMax:30,eduMin:2,scope:5,langs:'Sindhi'}],
  ['Amna','Female',27,'Never married','Birmingham, UK',OS,'Hyderabad',3,4,'Pharmacist','5′4″','Sindhi,English,Urdu',1,2,0,2,'Born in Hyderabad, raised in Birmingham. I speak Sindhi at home and want to keep it that way.','Parents and an elder brother in Birmingham, cousins in Hyderabad.',{ageMin:27,ageMax:34,eduMin:2,scope:5,langs:'Sindhi',career:0}],
  ['Rashid','Male',38,'Widowed','Mithi','Tharparkar','Mithi',3,3,'High school science teacher','5′7″','Sindhi,Urdu',0,0,1,1,'Two sons, nine and eleven. I am looking for a companion who likes children.','My mother helps to raise the boys.',{ageMin:30,ageMax:42,eduMin:1,scope:2,langs:'Sindhi'}],
  ['Shazia','Female',31,'Divorced','Larkana','Larkana','Ratodero',2,0,'Health department data officer','5′3″','Sindhi,Urdu',2,1,0,2,'I value respect and clear conversation. No children.','Parents in Ratodero, both supportive.',{ageMin:30,ageMax:40,eduMin:2,scope:1,langs:'Sindhi',career:0}],
  ['Waqar','Male',27,'Never married','Lahore',PK,'Ghotki',2,1,'Accountant','5′8″','Sindhi,Urdu,Siraiki,English',2,1,1,0,'From Ghotki, working in Lahore. I would happily move back.','Father is a farmer. Three sisters.',{ageMin:21,ageMax:27,eduMin:1,scope:3,marital:'Never married'}],
  ['Rabia','Female',23,'Never married',SBA.match(/\((.*)\)/)[1],SBA,'Nawabshah',2,8,'Recent graduate in computer science','5′5″','Sindhi,Urdu,English',2,1,1,2,'Just graduated and looking for my first job. I paint and play badminton.','Father is in government service. Two brothers.',{ageMin:24,ageMax:31,eduMin:2,scope:2,marital:'Never married'}],
  ['Farhan','Male',29,'Never married','Shikarpur','Shikarpur','Garhi Yasin',3,0,'Assistant engineer','5′10″','Sindhi,Urdu,English',2,1,0,2,'I would be glad to have a working partner. Weekends are for family and fishing.','Father is an advocate. One sister is a doctor.',{ageMin:23,ageMax:29,eduMin:2,scope:1,langs:'Sindhi',career:0}],
  ];
  const d = { v: 1, session: null, acting: null, users: [], profiles: [], reps: [], proposals: [], messages: [], blocks: [], matches: [], reports: [], verifications: [], feedback: [], audit: [], translations: {}, saved: {},
    districts: DISTRICTS0.map(n => ({ n, on: true, pilot: PILOT.includes(n) })), content: { announce: '', contact: '' }, seq: 1100 };
  P.forEach((a, i) => {
    const n = i + 1, uid = 'u' + n, pr = a[18];
    d.users.push({ id: uid, role: 'member', name: a[0], mobile: '+92300555' + String(1000 + n), demo: true, last: now - (i % 5) * DAY });
    d.profiles.push({ id: 'p' + n, code: 'RGS-' + (1000 + n), user: uid, demo: true, legal: a[0] + ' (DEMO)', name: a[0], gender: a[1], dob: (y - a[2] - 1) + '-12-31', marital: a[3], city: a[4], district: a[5], hometown: a[6], edu: OPT.edu[a[7]], occ: OPT.occ[a[8]], job: a[9], height: a[10], langs: a[11].split(','), famType: OPT.famType[a[12]], lifestyle: OPT.lifestyle[a[13]], career: OPT.career[a[14]], relocate: OPT.relocate[a[15]], intro: a[16], family: a[17],
      prefs: { ageMin: pr.ageMin, ageMax: pr.ageMax, eduMin: OPT.edu[pr.eduMin] || '', scope: OPT.scope[pr.scope ?? 5], occ: [], marital: pr.marital ? [pr.marital] : [], langs: pr.langs ? [pr.langs] : [], famType: OPT.famType[pr.famType] || '', lifestyle: OPT.lifestyle[pr.lifestyle] || '', career: OPT.career[pr.career] || '', relocate: '' },
      photo: '', photoWho: OPT.photo[1], allow: OPT.allow[0], hidden: false, active: true, consent: true, status: 'approved', ver: { mobile: true, identity: [1,3,9].includes(i), rep: false }, contactName: '', at: now - (40 - i * 2) * DAY });
  });
  // Hina's father represents her, with her consent
  d.users.push({ id: 'u50', role: 'member', name: 'Hina’s father', mobile: '+923005552050', demo: true, last: now });
  d.reps.push({ user: 'u50', profile: 'p3', relation: 'Father', ok: true });
  d.profiles[2].ver.rep = true; d.profiles[2].contactName = 'Hina’s father'; d.profiles[2].contactUser = 'u50';
  d.users.push({ id: 'u99', role: 'admin', name: 'Moderator', mobile: '+923005559999', demo: true, last: now });
  // one profile waiting for review
  const w = d.profiles[15]; w.status = 'pending'; w.at = now - DAY;
  const mk = (id, from, to, status, days, x = {}) => d.proposals.push({ id, from, to, status, at: now - days * DAY, upd: now - days * DAY / 2, demo: true, contact: {}, meeting: null, done: false, final: {}, ...x });
  mk('r1','p2','p1','pending',2);
  mk('r2','p1','p5','pending',3);
  mk('r3','p1','p13','accepted',9);
  mk('r4','p10','p3','interested',4);
  mk('r5','p4','p3','family_discussion',14,{ contact: { p4: true, p3: true } });
  mk('r6','p11','p1','declined',20);
  mk('r7','p6','p7','meeting_arranged',25,{ contact: { p6: true, p7: true }, done: true, meeting: { date: iso(new Date(now + 9 * DAY)), time: '17:00', place: 'At a relative’s home', by: 'p6', ok: true } });
  const ms = (pr, from, body, h) => d.messages.push({ id: 'm' + d.messages.length, pr, from, by: d.profiles.find(p => p.id === from).user, kind: 'text', body, at: now - h * 36e5 });
  ms('r3','p13','Assalam o alaikum. Thank you for accepting. My parents would like to know a little about your family first.', 30);
  ms('r3','p1','Wa alaikum assalam. Of course. My father was a teacher in Larkana for 32 years, and both my sisters are married.', 28);
  ms('r3','p13','That is lovely. I will tell them this evening.', 27);
  ms('r5','p4','Our families can speak this week if that suits you.', 60);
  d.reports.push({ id: 'x1', by: 'p5', about: 'p8', reason: OPT.reasons[0], text: 'The city in the introduction does not match the district.', excerpt: '', status: 'open', at: now - 2 * DAY, demo: true });
  d.audit.push({ at: now, who: 'system', what: 'demo_data_loaded', ref: '' });
  return d;
}
function iso(d) { return d.getFullYear() + '-' + String(d.getMonth()+1).padStart(2,'0') + '-' + String(d.getDate()).padStart(2,'0'); }

let db;
function save() { try { localStorage.setItem(KEY, JSON.stringify(db)); return true; } catch { return false; } }
function load() { try { const x = JSON.parse(localStorage.getItem(KEY)); if (x?.v === 1) db = x; } catch {} db ??= seed(); }
load();

const api = (() => {
  const U = id => db.users.find(u => u.id === id), P = id => db.profiles.find(p => p.id === id), R = id => db.proposals.find(r => r.id === id);
  const me = () => U(db.session);
  const id = p => p + (++db.seq);
  const log = (what, ref = '') => { db.audit.unshift({ at: Date.now(), who: db.session || 'visitor', what, ref }); db.audit.length = Math.min(db.audit.length, 400); };
  const commit = x => { save(); return x; };
  const login = () => me() || no('Please log in first.');
  const admin = () => me()?.role === 'admin' ? me() : no('Only administrators can do this.');
  const owns = pid => !!me() && P(pid)?.user === me().id;
  const reps = pid => !!me() && P(pid)?.consent && db.reps.some(r => r.user === me().id && r.profile === pid && r.ok);
  const acts = pid => owns(pid) || reps(pid);
  const mine = () => me() ? db.profiles.filter(p => p.user === me().id || db.reps.some(r => r.user === me().id && r.profile === p.id)) : [];
  const acting = () => { const m = mine(); return m.find(p => p.id === db.acting) || m[0] || null; };
  const blocked = (a, b) => db.blocks.some(x => (x.by === a && x.about === b) || (x.by === b && x.about === a));
  const live = p => p && p.status === 'approved' && p.active && !p.hidden && p.consent;
  const other = (r, pid) => r.from === pid ? r.to : r.from;
  const sideOf = r => { const a = acting(); return a && (r.from === a.id || r.to === a.id) ? a.id : [r.from, r.to].find(acts); };
  const between = (a, b) => db.proposals.find(r => OPEN.includes(r.status) && ((r.from === a && r.to === b) || (r.from === b && r.to === a)));

  function photoFor(p) {
    if (!p.photo) return '';
    if (acts(p.id)) return p.photo;
    if (!me()) return '';
    if (p.photoWho === OPT.photo[2]) return p.photo;
    if (p.photoWho === OPT.photo[1]) { const r = acting() && between(acting().id, p.id); return r && TALK.includes(r.status) ? p.photo : ''; }
    return '';
  }
  // What another member may see. Never contains legal name, date of birth or mobile number.
  function card(p) {
    const v = !me();
    const c = { id: p.id, code: p.code, demo: !!p.demo, age: ageOf(p.dob), gender: p.gender, district: p.district, edu: p.edu, occ: p.occ, marital: p.marital, ver: { ...p.ver }, teaser: v };
    if (v) return c;
    return Object.assign(c, { name: p.name, city: p.city, hometown: p.hometown, job: p.job, height: p.height, langs: p.langs, famType: p.famType, lifestyle: p.lifestyle, career: p.career, relocate: p.relocate, intro: p.intro, family: p.family, prefs: p.prefs, photo: photoFor(p), hasPhoto: !!p.photo });
  }
  function inScope(scope, home, target) {
    if (!scope || scope === 'Anywhere') return true;
    if (scope === 'Overseas Sindhi families') return target === OS;
    if (scope === 'Anywhere in Pakistan') return target !== OS;
    if (scope === 'Anywhere in Sindh') return target !== OS && target !== PK;
    if (scope === 'Nearby districts') return target === home || (NEAR[home] || []).includes(target);
    return target === home;
  }
  // Only what the person chose is compared. Preferences left open are not counted.
  function match(a, b) {
    const w = a.prefs, out = [], add = (k, ok, val) => out.push({ k, ok, val }), age = ageOf(b.dob);
    if (w.ageMin || w.ageMax) add('Age', age >= (w.ageMin || 18) && age <= (w.ageMax || 99), age);
    if (w.eduMin) add('Education', OPT.edu.indexOf(b.edu) >= OPT.edu.indexOf(w.eduMin), b.edu);
    if (w.scope && w.scope !== 'Anywhere') add('Location', inScope(w.scope, a.district, b.district), b.district);
    if (w.occ.length) add('Profession', w.occ.includes(b.occ), b.occ);
    if (w.marital.length) add('Marital status', w.marital.includes(b.marital), b.marital);
    if (w.langs.length) add('Language', w.langs.some(l => b.langs.includes(l)), b.langs);
    const soft = (k, f, flex) => w[f] && add(k, b[f] === w[f] || b[f] === flex || w[f] === flex, b[f]);
    soft('Family expectations', 'famType', 'Flexible'); soft('Lifestyle', 'lifestyle', 'Balanced'); soft('Career ambitions', 'career', 'Partner decides freely'); soft('Relocation', 'relocate', 'Open to discussion');
    const yes = out.filter(x => x.ok).length;
    return { list: out, yes, of: out.length, pct: out.length ? Math.round(100 * yes / out.length) : null };
  }
  function pub(r) {
    const s = sideOf(r), o = other(r, s), p = P(o);
    return { ...r, side: s, other: p ? card(p) : null, incoming: r.to === s, isOwner: owns(s), talk: TALK.includes(r.status) && !blocked(s, o), mineYes: !!r.contact[s], theirsYes: !!r.contact[o], asked: !!r.contactAsked, contactOpen: r.contact[s] && r.contact[o], final: { [s]: r.final[s] }, bothYes: !!(r.final[s] && r.final[o]), needs: needs(r, s) };
  }
  function needs(r, s) {
    const o = other(r, s);
    return (r.to === s && ['pending','interested'].includes(r.status)) || (TALK.includes(r.status) && r.contactAsked && !r.contact[s] && owns(s)) || (OPEN.includes(r.status) && r.meeting && !r.meeting.ok && r.meeting.by === o);
  }
  const get = rid => { login(); const r = R(rid); if (!r || !(acts(r.from) || acts(r.to))) no('You do not have access to this proposal.'); return r; };
  const move = (r, status, what) => { if (status) r.status = status; r.upd = Date.now(); log(what, r.id); return commit(pub(r)); };

  function dupes(p) {
    const k = s => String(s || '').toLowerCase().replace(/[^\p{L}]/gu, '');
    return db.profiles.filter(q => q.id !== p.id && q.dob === p.dob && q.gender === p.gender && (k(q.legal) === k(p.legal) || (k(q.name) === k(p.name) && q.district === p.district)));
  }
  function check(f) {
    if (!String(f.legal || '').trim()) no('Please enter the full legal name.');
    if (!String(f.name || '').trim()) no('Please enter a display name.');
    if (!/^\d{4}-\d\d-\d\d$/.test(f.dob || '') || isNaN(new Date(f.dob)) || ageOf(f.dob) > 100) no('Please enter a valid date of birth.');
    if (ageOf(f.dob) < 18) no('Rishta Ghar Sindh is only for adults aged 18 and above.');
    ['gender','marital','district','edu','occ'].forEach(k => f[k] || no('Please complete every required field.'));
    if (hasPhone([f.name, f.job, f.intro, f.family, f.city].join(' | '))) no('Please remove phone numbers and CNIC numbers from the profile text.');
    if (f.prefs && f.prefs.ageMin < 18) no('The youngest preferred age must be 18 or above.');
    if (f.prefs && f.prefs.ageMax < f.prefs.ageMin) no('The oldest preferred age must not be below the youngest.');
  }

  return {
    me: () => me() && { ...me() }, mine: () => mine().map(p => ({ ...p, owner: owns(p.id), rep: db.reps.find(r => r.profile === p.id) || null })), acting: () => acting() && { ...acting(), owner: owns(acting().id), canAct: acts(acting().id) },
    setActing(pid) { mine().some(p => p.id === pid) || no('You do not have access to this profile.'); db.acting = pid; commit(); },
    isAdmin: () => me()?.role === 'admin', districts: () => db.districts.filter(d => d.on).map(d => d.n), content: () => ({ ...db.content }), translations: () => db.translations,
    savedOK: save,
    // ---- sign-in. The code is shown on screen because no SMS service is connected.
    otp: { box: {}, send(mobile) { const m = normMobile(mobile) || no('Please enter a valid mobile number, for example 0300 1234567.'); const b = this.box[m]; if (b && b.n >= 5 && Date.now() - b.at < 6e5) no('Too many attempts. Please wait ten minutes.'); this.box[m] = { code: String(crypto.getRandomValues(new Uint32Array(1))[0] % 900000 + 100000), at: Date.now(), n: 0 }; return { mobile: m, demoCode: this.box[m].code }; },
      verify(m, code) { const b = this.box[m]; if (!b || Date.now() - b.at > 6e5) no('This code has expired. Please ask for a new one.'); if (++b.n > 5) no('Too many attempts. Please wait ten minutes.'); if (b.code !== String(code).replace(/[٠-٩]/g, c => c.charCodeAt(0)-1632).replace(/[۰-۹]/g, c => c.charCodeAt(0)-1776).trim()) no('That code is not correct.'); b.ok = true; return true; },
      used(m) { if (!this.box[m]?.ok) no('Please verify the mobile number first.'); delete this.box[m]; } },
    exists: m => db.users.some(u => u.mobile === m),
    login(m) { this.otp.used(m); const u = db.users.find(x => x.mobile === m) || no('No account uses this number yet. Please register.'); if (u.suspended) no('This account is suspended. Please contact us.'); db.session = u.id; db.acting = null; u.last = Date.now(); log('login'); return commit(u); },
    demoLogin(uid) { const u = U(uid); u?.demo || no('Only DEMO accounts can be opened this way.'); u.suspended && no('This account is suspended. Please contact us.'); db.session = uid; db.acting = null; u.last = Date.now(); log('demo_login'); commit(); },
    demoUserOf: pid => { const p = P(pid); return p?.demo ? p.user : null; },
    logout() { log('logout'); db.session = null; db.acting = null; commit(); },
    register(f) {
      check(f); if (!f.agree) no('Please confirm the declaration to continue.');
      const own = f.mobile; let uid, rep = null;
      if (f.kind === 'rep') {
        const mm = normMobile(f.memberMobile) || no('Please enter a valid mobile number for the family member.');
        if (mm === own) no('The family member needs their own mobile number, so that they can control the profile.');
        if (db.users.some(u => u.mobile === mm)) no('This family member already has an account.');
        if (!String(f.repName || '').trim()) no('Please enter your own name.');
        let ru = me(); if (ru) { if (ru.mobile !== own) no('Please verify the mobile number first.'); } else { if (this.exists(own)) no('This number already has an account. Please log in.'); this.otp.used(own); ru = { id: id('u'), role: 'member', name: f.repName, mobile: own, last: Date.now() }; db.users.push(ru); }
        uid = id('u'); db.users.push({ id: uid, role: 'member', name: f.name, mobile: mm, last: 0 }); rep = ru; db.session = ru.id;
      } else { if (this.exists(own)) no('This number already has an account. Please log in.'); this.otp.used(own); uid = id('u'); db.users.push({ id: uid, role: 'member', name: f.name, mobile: own, email: f.email || '', last: Date.now() }); db.session = uid; }
      const pid = id('p'), p = { id: pid, code: 'RGS-' + db.seq, user: uid, status: 'pending', active: true, hidden: false, consent: !rep, photo: f.photo || '', photoWho: f.photoWho || OPT.photo[1], allow: OPT.allow[0], ver: { mobile: !rep, identity: false, rep: false }, at: Date.now(), contactName: rep ? rep.name : f.name, contactUser: rep ? rep.id : uid };
      ['legal','name','gender','dob','marital','city','district','hometown','edu','occ','job','height','langs','famType','lifestyle','career','relocate','intro','family','prefs'].forEach(k => p[k] = f[k]);
      db.profiles.push(p); if (rep) db.reps.push({ user: rep.id, profile: pid, relation: f.relation, ok: true });
      db.acting = pid; log('profile_created', pid); if (dupes(p).length) log('possible_duplicate', pid); return commit(pid);
    },
    consent(pid, yes) { owns(pid) || no('Only the adult this profile is about can decide this.'); const p = P(pid); if (!yes) { this.remove(pid, true); return; } p.consent = true; p.ver.mobile = true; log('member_consented', pid); commit(); },
    dropRep(pid) { owns(pid) || no('Only the adult this profile is about can decide this.'); db.reps = db.reps.filter(r => r.profile !== pid); const p = P(pid); p.ver.rep = false; p.contactUser = p.user; p.contactName = p.name; log('representative_removed', pid); commit(); },
    update(pid, f) { acts(pid) || no('You do not have access to this profile.'); const p = P(pid), n = { ...p, ...f, gender: p.gender, dob: p.dob, legal: p.legal }; check(n); const recheck = ['name','marital','intro','family','job'].some(k => n[k] !== p[k]); ['name','marital','city','district','hometown','edu','occ','job','height','langs','famType','lifestyle','career','relocate','intro','family','prefs'].forEach(k => f[k] !== undefined && (p[k] = f[k])); if (recheck) p.recheck = true; log('profile_updated', pid); commit(); },
    setPhoto(pid, data) { owns(pid) || no('Only the profile owner can change photographs.'); P(pid).photo = data; P(pid).recheck = !!data || P(pid).recheck; log(data ? 'photo_added' : 'photo_removed', pid); if (!save()) { P(pid).photo = ''; no('This photograph is too large to store in this browser.'); } },
    privacy(pid, k, v) { owns(pid) || no('Only the profile owner can change privacy settings.'); const ok = { photoWho: OPT.photo, allow: OPT.allow, hidden: [true,false], active: [true,false] }[k]; ok?.includes(v) || no('That setting is not valid.'); P(pid)[k] = v; log('privacy_' + k, pid); commit(); },
    remove(pid) { owns(pid) || no('Only the profile owner can delete this profile.'); const p = P(pid), rs = db.proposals.filter(r => r.from === pid || r.to === pid).map(r => r.id); db.messages = db.messages.filter(m => !rs.includes(m.pr)); db.proposals = db.proposals.filter(r => !rs.includes(r.id)); db.reps = db.reps.filter(r => r.profile !== pid); db.verifications = db.verifications.filter(v => v.profile !== pid); db.blocks = db.blocks.filter(b => b.by !== pid && b.about !== pid); db.matches = db.matches.filter(m => m.a !== pid && m.b !== pid); db.profiles = db.profiles.filter(x => x !== p); log('profile_deleted', p.code); db.users = db.users.filter(u => u.id !== p.user); db.session = null; db.acting = null; commit(); },
    askVerify(pid, kind, doc) { (kind === 'representative' ? acts(pid) : owns(pid)) || no('Only the profile owner can ask for this.'); if (db.verifications.some(v => v.profile === pid && v.kind === kind && v.status === 'open')) no('This request is already waiting for review.'); db.verifications.push({ id: id('v'), profile: pid, kind, doc, status: 'open', at: Date.now() }); log('verification_requested', pid); commit(); },
    // ---- search
    search(f = {}) {
      const a = acting(); let l = db.profiles.filter(p => live(p) && !acts(p.id) && !(a && blocked(a.id, p.id)));
      if (f.gender) l = l.filter(p => p.gender === f.gender); if (f.ageMin) l = l.filter(p => ageOf(p.dob) >= +f.ageMin); if (f.ageMax) l = l.filter(p => ageOf(p.dob) <= +f.ageMax);
      if (f.edu) l = l.filter(p => OPT.edu.indexOf(p.edu) >= OPT.edu.indexOf(f.edu)); if (f.occ) l = l.filter(p => p.occ === f.occ); if (f.marital) l = l.filter(p => p.marital === f.marital); if (f.lang) l = l.filter(p => p.langs.includes(f.lang));
      const home = f.district || a?.district; if (f.scope) l = l.filter(p => inScope(f.scope, home, p.district)); else if (f.district) l = l.filter(p => p.district === f.district);
      if (f.verified) l = l.filter(p => p.ver.identity); if (f.saved && a) l = l.filter(p => (db.saved[a.id] || []).includes(p.id));
      const m = a ? new Map(l.map(p => [p.id, match(a, p)])) : new Map();
      l.sort(f.sort === 'new' || !a ? (x, y) => y.at - x.at : (x, y) => (m.get(y.id).pct ?? 0) - (m.get(x.id).pct ?? 0) || y.at - x.at);
      return l.map(p => ({ ...card(p), m: m.get(p.id) || null, saved: !!a && (db.saved[a.id] || []).includes(p.id), rel: a ? between(a.id, p.id)?.status || null : null }));
    },
    suggest() { const a = acting(); if (!a) return []; return this.search({ gender: a.gender === 'Female' ? 'Male' : 'Female' }).filter(x => x.m.of && !x.rel && x.m.pct >= 50).slice(0, 6); },
    profile(pid) { login(); const p = P(pid), a = acting(); if (!p || !(acts(pid) || api.isAdmin() || (p && a && between(a.id, pid)) || live(p)) || (a && blocked(a.id, pid))) no('This profile is not available.'); const r = a && between(a.id, pid); return { ...card(p), self: acts(pid), m: a && a.id !== pid ? match(a, p) : null, back: a && a.id !== pid ? match(p, a) : null, rel: r ? pub(r) : null, saved: !!a && (db.saved[a.id] || []).includes(pid) }; },
    toggleSave(pid) { login(); const a = acting() || no('Please complete a profile first.'), s = db.saved[a.id] ??= []; const i = s.indexOf(pid); i < 0 ? s.push(pid) : s.splice(i, 1); commit(); },
    // ---- proposals
    send(pid) {
      login(); const a = acting() || no('Please complete a profile first.'), b = P(pid); acts(a.id) || no('The family member must approve this profile first.');
      if (a.status !== 'approved') no('Your profile must be approved before you can send proposals.'); if (!a.active) no('Please reactivate your profile first.'); if (!live(b) || blocked(a.id, pid)) no('This profile is not available.');
      if (a.gender === b.gender) no('This proposal cannot be sent.');
      if (b.allow === OPT.allow[2]) no('This person is not receiving proposals at the moment.'); if (b.allow === OPT.allow[1]) { const m = match(b, a); if (m.yes < m.of) no('This person only receives proposals that fit their preferences.'); }
      if (between(a.id, pid)) no('There is already an open proposal between you.');
      if (db.proposals.filter(r => r.from === a.id && Date.now() - r.at < DAY).length >= 10) no('You can send up to 10 proposals a day.');
      const r = { id: id('r'), from: a.id, to: pid, status: 'pending', at: Date.now(), upd: Date.now(), contact: {}, meeting: null, done: false, final: {} }; db.proposals.push(r); log('proposal_sent', r.id); return commit(pub(r));
    },
    proposals: () => { const a = acting(); return a && acts(a.id) ? db.proposals.filter(r => (r.from === a.id || r.to === a.id) && !(P(other(r, a.id)) == null)).sort((x, y) => y.upd - x.upd).map(pub) : []; },
    proposal: rid => pub(get(rid)),
    respond(rid, s) { const r = get(rid); acts(r.to) && sideOf(r) === r.to || no('Only the person who received this proposal can answer it.'); ['interested','accepted','declined'].includes(s) || no('That answer is not valid.'); if (!['pending','interested'].includes(r.status) && !(s === 'declined' && TALK.includes(r.status))) no('This proposal can no longer be changed.'); if (s === 'interested' && r.status !== 'pending') no('This proposal can no longer be changed.'); return move(r, s, 'proposal_' + s); },
    withdraw(rid) { const r = get(rid); sideOf(r) === r.from || no('Only the sender can withdraw this proposal.'); OPEN.includes(r.status) || no('This proposal can no longer be changed.'); return move(r, 'withdrawn', 'proposal_withdrawn'); },
    askContact(rid) { const r = get(rid); TALK.includes(r.status) || no('Family contact can be requested after a proposal is accepted.'); const s = sideOf(r); r.contactAsked = r.contactAsked || s; if (owns(s)) r.contact[s] = true; if (r.contact[r.from] && r.contact[r.to] && r.status === 'accepted') r.status = 'family_discussion'; api.post(r, s, 'intro', ''); return move(r, null, 'contact_requested'); },
    shareContact(rid, yes) { const r = get(rid), s = sideOf(r); owns(s) || no('Only the adult this profile is about can share contact details.'); TALK.includes(r.status) || no('Family contact can be requested after a proposal is accepted.'); r.contact[s] = !!yes; r.contactAsked = r.contactAsked || s; if (r.contact[r.from] && r.contact[r.to] && r.status === 'accepted') r.status = 'family_discussion'; return move(r, null, yes ? 'contact_shared' : 'contact_refused'); },
    contact(rid) { const r = get(rid), s = sideOf(r), o = other(r, s); if (!(TALK.includes(r.status) && r.contact[s] && r.contact[o])) no('Both people must agree before contact details are shown.'); if (blocked(s, o)) no('This profile is not available.'); const p = P(o), u = U(p.contactUser) || U(p.user); log('contact_viewed', rid); save(); return { name: p.contactName || p.name, mobile: u.mobile }; },
    discussionDone(rid) { const r = get(rid); ['family_discussion','meeting_arranged'].includes(r.status) || no('The family discussion has not started yet.'); r.done = true; return move(r, null, 'discussion_completed'); },
    meeting(rid, m) { const r = get(rid); ['family_discussion','meeting_arranged'].includes(r.status) || no('Meetings can be arranged once the family discussion has started.'); if (!m.date || m.date < iso(new Date())) no('Please choose a date from today onwards.'); if (!m.time) no('Please choose a time.'); r.meeting = { date: m.date, time: m.time, place: String(m.place || '').slice(0, 120), by: sideOf(r), ok: false }; api.post(r, sideOf(r), 'meeting', m.date + ' ' + m.time + (m.place ? ', ' + m.place : '')); return move(r, r.status === 'meeting_arranged' ? 'family_discussion' : null, 'meeting_proposed'); },
    meetingOK(rid) { const r = get(rid); r.meeting && !r.meeting.ok || no('There is no meeting to confirm.'); r.meeting.by !== sideOf(r) || no('The other family must confirm this meeting.'); r.status === 'family_discussion' || no('This proposal can no longer be changed.'); r.meeting.ok = true; return move(r, 'meeting_arranged', 'meeting_confirmed'); },
    decide(rid, yes) { const r = get(rid), s = sideOf(r); owns(s) || no('The final decision belongs only to the adult this profile is about.'); r.status === 'meeting_arranged' || no('A decision can be recorded after a meeting is arranged.'); r.final[s] = !!yes; if (r.final[r.from] && r.final[r.to]) { if (!db.matches.some(m => m.pr === rid)) db.matches.push({ pr: rid, a: r.from, b: r.to, at: Date.now() }); } else db.matches = db.matches.filter(m => m.pr !== rid); return move(r, null, 'decision_recorded'); },
    // ---- messages
    post(r, from, kind, body) { db.messages.push({ id: id('m'), pr: r.id, from, by: db.session, kind, body, at: Date.now() }); },
    messages(rid) { const r = get(rid); TALK.includes(r.status) || no('Messages open after a proposal is accepted.'); if (blocked(r.from, r.to)) no('This conversation is closed.'); return db.messages.filter(m => m.pr === rid).map(m => ({ ...m, mine: m.from === sideOf(r), asRep: P(m.from)?.user !== m.by })); },
    say(rid, body) { const r = get(rid); body = String(body).trim(); if (!body) no('Please write a message.'); if (body.length > 1000) no('Please keep messages under 1,000 characters.'); TALK.includes(r.status) || no('Messages open after a proposal is accepted.'); if (blocked(r.from, r.to)) no('This conversation is closed.'); if (hasPhone(body) && !(r.contact[r.from] && r.contact[r.to])) no('Phone numbers can be shared only after both people approve family contact.'); api.post(r, sideOf(r), 'text', body); r.upd = Date.now(); commit(); },
    block(pid) { login(); const a = acting() || no('Please complete a profile first.'); acts(a.id) || no('You do not have access to this profile.'); if (!blocked(a.id, pid)) db.blocks.push({ by: a.id, about: pid, at: Date.now() }); const r = between(a.id, pid); if (r) { r.status = r.from === a.id ? 'withdrawn' : 'declined'; r.contact = {}; } log('user_blocked', pid); commit(); },
    blocks: () => { const a = acting(); return a ? db.blocks.filter(b => b.by === a.id).map(b => ({ id: b.about, name: P(b.about)?.name || '' })) : []; },
    unblock(pid) { const a = acting(); db.blocks = db.blocks.filter(b => !(a && b.by === a.id && b.about === pid)); log('user_unblocked', pid); commit(); },
    report(pid, f) { login(); const a = acting() || no('Please complete a profile first.'); OPT.reasons.includes(f.reason) || no('Please choose a reason.'); let excerpt = ''; if (f.attach) { const r = between(a.id, pid); if (r) excerpt = db.messages.filter(m => m.pr === r.id && m.from === pid && m.kind === 'text').slice(-3).map(m => m.body).join('\n'); } db.reports.unshift({ id: id('x'), by: a.id, about: pid, reason: f.reason, text: String(f.text || '').slice(0, 1000), excerpt, status: 'open', at: Date.now() }); log('report_submitted', pid); commit(); },
    feedback(f) { if (!String(f.text || '').trim()) no('Please write a message.'); db.feedback.unshift({ id: id('f'), name: f.name || '', reply: f.reply || '', topic: f.topic, text: String(f.text).slice(0, 2000), at: Date.now(), done: false }); log('feedback_received'); commit(); },
    // ---- administration. No function here can read a conversation, a mobile number or a document.
    admin: {
      stats() { admin(); const L = db.profiles, c = f => L.filter(f).length, by = {}; L.forEach(p => by[p.district] = (by[p.district] || 0) + 1); const st = {}; db.proposals.forEach(r => st[r.status] = (st[r.status] || 0) + 1);
        return { total: L.length, demo: c(p => p.demo), female: c(p => p.gender === 'Female'), male: c(p => p.gender === 'Male'), active: c(p => p.active && p.status === 'approved'), inactive: c(p => !p.active || p.status !== 'approved'), pending: c(p => p.status === 'pending'), reports: db.reports.filter(r => r.status === 'open').length, by: Object.entries(by).sort((a, b) => b[1] - a[1]), st, proposals: db.proposals.length, mutual: db.proposals.filter(r => TALK.includes(r.status)).length, matches: db.matches.length }; },
      queue() { admin(); return db.profiles.filter(p => p.status === 'pending' || p.recheck).map(p => ({ ...card(p), consent: p.consent, recheck: !!p.recheck && p.status !== 'pending', dupes: dupes(p).map(q => q.code), byRep: db.reps.some(r => r.profile === p.id) })); },
      people(q = '') { admin(); q = q.toLowerCase(); return db.profiles.filter(p => !q || (p.code + p.name + p.district).toLowerCase().includes(q)).map(p => ({ id: p.id, code: p.code, name: p.name, district: p.district, status: p.status, active: p.active, demo: !!p.demo })); },
      review(pid, ok, why = '') { admin(); const p = P(pid) || no('This profile is not available.'); if (ok && !p.consent) no('The family member must approve this profile first.'); if (!ok && !why.trim()) no('Please give a reason.'); p.recheck = false; p.status = ok ? 'approved' : 'rejected'; p.note = why; log(ok ? 'profile_approved' : 'profile_rejected', pid); commit(); },
      suspend(pid, on) { admin(); const p = P(pid) || no('This profile is not available.'), u = U(p.user); p.status = on ? 'suspended' : 'approved'; u.suspended = on; log(on ? 'account_suspended' : 'account_restored', pid); commit(); },
      reports() { admin(); return db.reports.map(r => ({ ...r, aboutCard: P(r.about) && { id: r.about, code: P(r.about).code, name: P(r.about).name, status: P(r.about).status }, byCode: P(r.by)?.code || '' })); },
      close(xid, res) { admin(); const r = db.reports.find(x => x.id === xid); r.status = res; log('report_' + res, xid); commit(); },
      suspicious() { admin(); const out = []; db.profiles.forEach(p => { const d = dupes(p); if (d.length) out.push({ pid: p.id, code: p.code, name: p.name, why: 'Possible duplicate of {x}', x: d.map(q => q.code).join(', ') }); const n = db.reports.filter(r => r.about === p.id && r.status === 'open').length; if (n) out.push({ pid: p.id, code: p.code, name: p.name, why: 'Open reports: {x}', x: n }); const s = db.proposals.filter(r => r.from === p.id && Date.now() - r.at < DAY).length; if (s >= 8) out.push({ pid: p.id, code: p.code, name: p.name, why: 'Proposals sent in one day: {x}', x: s }); }); return out; },
      verifs() { admin(); return db.verifications.filter(v => v.status === 'open').map(v => ({ ...v, code: P(v.profile)?.code, name: P(v.profile)?.name })); },
      verify(vid, ok) { admin(); const v = db.verifications.find(x => x.id === vid); v.status = ok ? 'approved' : 'rejected'; if (ok) P(v.profile).ver[v.kind === 'identity' ? 'identity' : 'rep'] = true; log('verification_' + v.status, v.profile); commit(); },
      districts() { admin(); return db.districts; }, setDistrict(n, k, v) { admin(); db.districts.find(d => d.n === n)[k] = v; log('district_' + k, n); commit(); }, addDistrict(n) { admin(); n = n.trim(); if (!n || db.districts.some(d => d.n.toLowerCase() === n.toLowerCase())) no('Please enter a new district name.'); db.districts.push({ n, on: true, pilot: false }); log('district_added', n); commit(); },
      setTranslation(k, lang, v) { admin(); (db.translations[k] ??= {})[lang] = v; if (!v) delete db.translations[k][lang]; log('translation_changed', k.slice(0, 40)); commit(); },
      setContent(f) { admin(); Object.assign(db.content, f); log('content_changed'); commit(); },
      feedback() { admin(); return db.feedback; }, feedbackDone(fid) { admin(); db.feedback.find(f => f.id === fid).done = true; commit(); }, audit() { admin(); return db.audit.slice(0, 120); },
    },
    reset() { try { localStorage.removeItem(KEY); } catch {} db = seed(); save(); },
  };
})();

const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const sections = ['personal','summary','education','experience','projects','skills','certifications','extras'];
let current = 0;
const storeKey = 'resumecraft-v1';
const data = {name:'',title:'',email:'',phone:'',location:'',linkedin:'',website:'',summary:'',programming:'',webskills:'',tools:'',domains:'',softskills:'',languages:'',interests:'',additional:'',education:[],experience:[],projects:[],certifications:[]};
const configs = {
 education:{title:'Education',fields:[['degree','Degree / Qualification','e.g. B.E. in Computer Science'],['college','College / University','Institution name'],['location','Location','City, State'],['year','Duration / Passing year','2022 – 2026'],['grade','CGPA / Percentage','8.5 CGPA']]},
 experience:{title:'Experience',fields:[['role','Job title / Role','Software Developer Intern'],['company','Company / Organization','Company name'],['location','Location','City / Remote'],['duration','Duration','Jun 2025 – Aug 2025'],['description','Responsibilities & impact','Describe what you worked on and what you achieved.']]},
 projects:{title:'Project',fields:[['name','Project name','Smart Certificate Management System'],['tech','Technologies used','Node.js, PostgreSQL, HTML, CSS'],['link','Project link (optional)','github.com/username/project'],['description','Project description','Explain the problem, your solution and your contribution.']]},
 certifications:{title:'Certification / Achievement',fields:[['name','Name','AWS Cloud Practitioner'],['issuer','Issuing organization','Amazon Web Services'],['date','Date / Year','2025'],['link','Credential link (optional)','https://...']]}
};
function esc(v=''){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function load(){try{const saved=JSON.parse(localStorage.getItem(storeKey)||'{}');Object.assign(data,saved);}catch(e){}}
function save(){localStorage.setItem(storeKey,JSON.stringify(data));$('#saveState').textContent='● All changes saved locally';updateCompletion();}
function updateCompletion(){const keys=['name','email','phone','title','summary','education','programming','projects'];let score=0;keys.forEach(k=>{if(Array.isArray(data[k])?data[k].length>0:String(data[k]||'').trim().length>0)score++;});let n=Math.round(score/keys.length*100);$('#completionValue').textContent=n+'%';$('#progressBar').style.width=n+'%';}
function renderRepeat(type){const host=$('#'+type+'List');host.innerHTML='';(data[type]||[]).forEach((item,i)=>{const cfg=configs[type];const card=document.createElement('div');card.className='repeat-card';card.innerHTML=`<div class="repeat-head"><strong>${cfg.title} ${i+1}</strong><button class="remove-btn" type="button" data-remove="${type}" data-index="${i}">Remove</button></div><div class="form-grid">${cfg.fields.map(([key,label,ph])=>`<label class="field ${key==='description'?'full':''}">${label}${key==='description'?`<textarea rows="3" data-repeat="${type}" data-index="${i}" data-key="${key}" placeholder="${ph}">${esc(item[key]||'')}</textarea>`:`<input data-repeat="${type}" data-index="${i}" data-key="${key}" value="${esc(item[key]||'')}" placeholder="${ph}">`}</label>`).join('')}</div>`;host.appendChild(card);});}
function addItem(type){data[type].push({});renderRepeat(type);save();updatePreview();}
function setText(id,value,placeholder=''){const el=$(id);el.textContent=value||placeholder;el.closest('.resume-block')?.classList.toggle('hidden-empty',!value);}
function entryHTML(title,sub,date,desc,link=''){return `<div class="resume-entry"><div class="entry-top"><strong>${esc(title||'')}</strong><span class="entry-date">${esc(date||'')}</span></div>${sub?`<div class="entry-sub">${esc(sub)}</div>`:''}${desc?`<div class="entry-desc">${esc(desc)}</div>`:''}${link?`<div class="entry-sub">${esc(link)}</div>`:''}</div>`;}
function renderEntries(id,type,mapper,placeholder){const arr=data[type]||[];$(id).innerHTML=arr.length?arr.map(x=>entryHTML(...mapper(x))).join(''):`<p class="placeholder">${placeholder}</p>`;$(id).closest('.resume-block').style.display=arr.length?'':'none';}
function updatePreview(){
  $('#pName').textContent=data.name||'Your Name';$('#pTitle').textContent=data.title||'Your Professional Title';
  const contact=[data.email,data.phone,data.location].filter(Boolean);$('#pContact').textContent=contact.join('  •  ')||'Email · Phone · Location';
  $('#pLinks').textContent=[data.linkedin,data.website].filter(Boolean).join('  •  ');
  $('#pSummary').textContent=data.summary||'Your professional summary will appear here. Add a few lines about your background, strengths and career goals.';
  $('#pSummaryBlock').style.display=data.summary?'':'none';
  renderEntries('#pEducation','education',x=>[x.degree,[x.college,x.location].filter(Boolean).join(' · '),x.year,x.grade?'CGPA / Percentage: '+x.grade:''],'Your education details will appear here.');
  renderEntries('#pExperience','experience',x=>[x.role,[x.company,x.location].filter(Boolean).join(' · '),x.duration,x.description],'Add your work experience or internships.');
  renderEntries('#pProjects','projects',x=>[x.name,x.tech,'',x.description,x.link],'Your projects will appear here.');
  renderEntries('#pCertifications','certifications',x=>[x.name,x.issuer,x.date,'',x.link],'');
  const skills=[['Programming',data.programming],['Web technologies',data.webskills],['Databases & tools',data.tools],['Core / domain',data.domains],['Soft skills',data.softskills]].filter(x=>x[1].trim());
  $('#pSkills').innerHTML=skills.length?skills.map(([k,v])=>`<div class="skill-row"><strong>${esc(k)}:</strong> ${esc(v)}</div>`).join(''):'<p class="placeholder">Add your technical skills.</p>';
  $('#pSkillsBlock').style.display=skills.length?'':'none';
  const extras=[data.languages?`<div class="skill-row"><strong>Languages:</strong> ${esc(data.languages)}</div>`:'',data.interests?`<div class="skill-row"><strong>Interests:</strong> ${esc(data.interests)}</div>`:'',data.additional?`<p>${esc(data.additional)}</p>`:''].filter(Boolean);
  $('#pExtras').innerHTML=extras.join('');$('#pExtrasBlock').style.display=extras.length?'':'none';
  updateCompletion();
}
function showSection(i){current=Math.max(0,Math.min(sections.length-1,i));$$('.editor-section').forEach(s=>s.classList.toggle('active',s.id===sections[current]));$$('.nav-item').forEach(b=>b.classList.toggle('active',b.dataset.target===sections[current]));$('#sectionLabel').textContent=sections[current].replace(/([A-Z])/g,' $1').toUpperCase();$('#stepCount').textContent=`Step ${current+1} of ${sections.length}`;$('#prevBtn').disabled=current===0;$('#prevBtn').style.opacity=current===0?'.45':'1';$('#nextBtn').textContent=current===sections.length-1?'Back to first section ↺':'Next section →';const mobileSelect=$('#mobileSection');if(mobileSelect)mobileSelect.value=sections[current];}
function bindInputs(){ $$('[data-bind]').forEach(el=>{el.value=data[el.dataset.bind]||'';el.addEventListener('input',()=>{data[el.dataset.bind]=el.value;save();updatePreview();});});}
document.addEventListener('input',e=>{const t=e.target;if(t.dataset.repeat){data[t.dataset.repeat][+t.dataset.index][t.dataset.key]=t.value;save();updatePreview();}});
document.addEventListener('click',e=>{const r=e.target.closest('[data-remove]');if(r){const type=r.dataset.remove;data[type].splice(+r.dataset.index,1);renderRepeat(type);save();updatePreview();}});
$$('.nav-item').forEach(b=>b.addEventListener('click',()=>showSection(sections.indexOf(b.dataset.target))));
$$('[data-add]').forEach(b=>b.addEventListener('click',()=>addItem(b.dataset.add)));
$('#prevBtn').addEventListener('click',()=>showSection(current-1));
$('#nextBtn').addEventListener('click',()=>showSection(current===sections.length-1?0:current+1));
$('#templateSelect').addEventListener('change',e=>{$('#resumePreview').className='resume-paper '+e.target.value;});
$('#downloadBtn').addEventListener('click',()=>window.print());
$('#resetBtn').addEventListener('click',()=>{if(!confirm('Clear all resume information saved in this browser?'))return;localStorage.removeItem(storeKey);location.reload();});
load();bindInputs();Object.keys(configs).forEach(renderRepeat);updatePreview();showSection(0);


// Mobile app-style navigation: section picker and editor/preview switch.
function setMobileView(view){
  const isMobile=window.matchMedia('(max-width: 700px)').matches;
  const editor=$('.editor-area'), preview=$('.preview-area');
  if(!isMobile){editor.classList.remove('mobile-hidden');preview.classList.remove('mobile-visible');return;}
  const showPreview=view==='preview';
  editor.classList.toggle('mobile-hidden',showPreview);
  preview.classList.toggle('mobile-visible',showPreview);
  $$('[data-mobile-view]').forEach(btn=>btn.classList.toggle('active',btn.dataset.mobileView===view));
  if(showPreview) window.scrollTo({top:0,behavior:'smooth'});
}
$('#mobileSection')?.addEventListener('change',e=>showSection(sections.indexOf(e.target.value)));
$$('[data-mobile-view]').forEach(btn=>btn.addEventListener('click',()=>setMobileView(btn.dataset.mobileView)));
window.addEventListener('resize',()=>{if(!window.matchMedia('(max-width: 700px)').matches)setMobileView('editor');});

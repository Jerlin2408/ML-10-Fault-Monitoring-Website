const sampleEvents = [
  {id:'EVT-1028',label:'Critical',feature:'Temperature sensor',confidence:98.4,date:'28 Dec 2026'},
  {id:'EVT-1027',label:'Warning',feature:'Pressure reading',confidence:87.2,date:'28 Dec 2026'},
  {id:'EVT-1026',label:'Normal',feature:'Vibration signal',confidence:96.1,date:'27 Dec 2026'},
  {id:'EVT-1025',label:'Warning',feature:'Flow-rate input',confidence:82.7,date:'27 Dec 2026'},
  {id:'EVT-1024',label:'Critical',feature:'Temperature sensor',confidence:93.8,date:'26 Dec 2026'},
  {id:'EVT-1023',label:'Normal',feature:'Pressure reading',confidence:97.5,date:'26 Dec 2026'},
  {id:'EVT-1022',label:'Warning',feature:'Vibration signal',confidence:88.9,date:'25 Dec 2026'},
  {id:'EVT-1021',label:'Normal',feature:'Flow-rate input',confidence:95.3,date:'24 Dec 2026'}
];
let showAll = false;
const tbody = document.getElementById('eventRows');
function renderEvents(){
  const query = document.getElementById('searchInput').value.toLowerCase();
  const filter = document.getElementById('statusFilter').value;
  const filtered = sampleEvents.filter(e => (filter==='all'||e.label===filter) && `${e.id} ${e.label} ${e.feature}`.toLowerCase().includes(query));
  const shown = showAll ? filtered : filtered.slice(0,5);
  tbody.innerHTML = shown.map(e=>`<tr><td>${e.id}</td><td>${e.label}</td><td>${e.feature}</td><td>${e.confidence.toFixed(1)}%</td><td><span class="tag ${e.label==='Critical'?'tag-orange':e.label==='Warning'?'tag-blue':'tag-green'}">${e.label}</span></td><td>${e.date}</td></tr>`).join('') || '<tr><td colspan="6">No matching events found.</td></tr>';
  document.getElementById('tableCount').textContent = `Showing ${shown.length} of ${filtered.length} events`;
  document.getElementById('showAllBtn').textContent = showAll ? 'Show fewer ↑' : 'Show all events ↓';
}
document.getElementById('searchInput').addEventListener('input',renderEvents);
document.getElementById('statusFilter').addEventListener('change',renderEvents);
document.getElementById('showAllBtn').addEventListener('click',()=>{showAll=!showAll;renderEvents()});
renderEvents();

const ctx = document.getElementById('faultChart');
let chart;
function makeChart(days){
  const labels = days===7?['Mon','Tue','Wed','Thu','Fri','Sat','Sun']:days===90?['Week 1','Week 2','Week 3','Week 4','Week 5','Week 6']:['Dec 1','Dec 5','Dec 10','Dec 15','Dec 20','Dec 25','Dec 28'];
  const critical = days===7?[2,4,3,5,2,4,3]:days===90?[12,16,11,18,14,20]:[5,8,6,11,7,13,9];
  const warning = days===7?[5,6,4,7,5,8,6]:days===90?[22,25,20,28,23,31]:[13,15,12,17,14,19,16];
  const normal = days===7?[12,10,14,11,15,13,16]:days===90?[42,48,44,51,46,55]:[28,31,29,35,32,38,34];
  if(chart) chart.destroy();
  chart = new Chart(ctx,{type:'line',data:{labels,datasets:[
    {label:'Critical',data:critical,borderColor:'#9b8cff',backgroundColor:'#9b8cff18',fill:true,tension:.4,borderWidth:2,pointRadius:2},
    {label:'Warning',data:warning,borderColor:'#42d6df',backgroundColor:'#42d6df12',fill:true,tension:.4,borderWidth:2,pointRadius:2},
    {label:'Normal',data:normal,borderColor:'#45d6a1',backgroundColor:'#45d6a110',fill:true,tension:.4,borderWidth:2,pointRadius:2}
  ]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{backgroundColor:'#0b1426',borderColor:'#34445f',borderWidth:1,titleColor:'#fff',bodyColor:'#b8c7dd'}},scales:{x:{grid:{display:false},ticks:{color:'#7585a0',font:{size:10}}},y:{beginAtZero:true,grid:{color:'#25324a'},ticks:{color:'#7585a0',font:{size:10}}}}}});
}
makeChart(30);
document.getElementById('timelineRange').addEventListener('change',e=>makeChart(Number(e.target.value)));

const modal=document.getElementById('eventModal');
document.getElementById('addEventBtn').addEventListener('click',()=>modal.classList.add('show'));
document.getElementById('closeModal').addEventListener('click',()=>modal.classList.remove('show'));
modal.addEventListener('click',e=>{if(e.target===modal)modal.classList.remove('show')});
document.getElementById('eventForm').addEventListener('submit',e=>{
  e.preventDefault();
  const label=document.getElementById('newLabel').value;
  const feature=document.getElementById('newFeature').value.trim();
  const confidence=Number(document.getElementById('newConfidence').value);
  sampleEvents.unshift({id:'EVT-'+(1029+sampleEvents.length-8),label,feature,confidence,date:new Date().toLocaleDateString('en-GB',{day:'2-digit',month:'short',year:'numeric'})});
  document.getElementById('faultCount').textContent=Number(document.getElementById('faultCount').textContent)+1;
  renderEvents();showAll=true;renderEvents();modal.classList.remove('show');e.target.reset();
});
document.getElementById('dismissNotice').addEventListener('click',()=>document.querySelector('.notice').remove());
function exportCSV(){
  const rows=[['Event ID','Fault Label','Feature','Confidence','Date'],...sampleEvents.map(e=>[e.id,e.label,e.feature,e.confidence+'%',e.date])];
  const csv=rows.map(r=>r.map(v=>`"${String(v).replaceAll('"','""')}"`).join(',')).join('\n');
  const blob=new Blob([csv],{type:'text/csv;charset=utf-8;'});
  const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download='ml10-event-metrics.csv';a.click();URL.revokeObjectURL(url);
}
document.getElementById('exportTop').addEventListener('click',exportCSV);
document.getElementById('menuBtn').addEventListener('click',()=>document.getElementById('sidebar').classList.toggle('open'));
document.querySelectorAll('.nav-link').forEach(link=>link.addEventListener('click',()=>document.getElementById('sidebar').classList.remove('open')));

const $ = s => document.querySelector(s);const $$ = s => Array.from(document.querySelectorAll(s));
const store = {
	get(key, fallback){ try{ return JSON.parse(localStorage.getItem(key)) ?? fallback } catch{ return fallback } },
	set(key, val){ localStorage.setItem(key, JSON.stringify(val)) }
};

// Theme
const themeKey = 'pp_theme';
function applyTheme(){
	const theme = store.get(themeKey,'rose');
	document.documentElement.setAttribute('data-theme', theme);
	$('#theme-select').value = theme;
	updateFlowers(theme);
}
$('#apply-theme').addEventListener('click', ()=>{ store.set(themeKey, $('#theme-select').value); applyTheme(); });
applyTheme();

// Magical Falling Flowers
function createFlower(theme){
	const flower = document.createElement('div');
	flower.className = `flower ${theme}`;
	flower.style.left = Math.random() * 100 + '%';
	flower.style.animationDelay = Math.random() * 5 + 's';
	flower.style.fontSize = (Math.random() * 10 + 15) + 'px';
	return flower;
}

function updateFlowers(theme){
	const container = $('#flower-container');
	container.innerHTML = '';
	
	// Create 8-12 flowers for magical effect
	const flowerCount = Math.floor(Math.random() * 5) + 8;
	for(let i = 0; i < flowerCount; i++){
		container.appendChild(createFlower(theme));
	}
}

// Add new flowers periodically for continuous magic
setInterval(() => {
	const theme = store.get(themeKey, 'rose');
	const container = $('#flower-container');
	if(container.children.length < 15){ // Keep max 15 flowers
		container.appendChild(createFlower(theme));
	}
}, 3000);

// Tabs
$$('.tabs button').forEach(btn=>btn.addEventListener('click', ()=>{
	$$('.tabs button').forEach(b=>b.classList.remove('active'));
	btn.classList.add('active');
	$$('.tab').forEach(t=>t.classList.remove('active'));
	$('#tab-'+btn.dataset.tab).classList.add('active');
}));

// Data
const data = {
	schedule: store.get('pp_schedule', []),
	sleep: store.get('pp_sleep', []),
	food: store.get('pp_food', []),
	drink: store.get('pp_drink', []),
	work: store.get('pp_work', []),
	achievements: store.get('pp_achievements', defaultAchievements()),
	scores: store.get('pp_scores', [])
};

function persist(){
	store.set('pp_schedule', data.schedule);
	store.set('pp_sleep', data.sleep);
	store.set('pp_food', data.food);
	store.set('pp_drink', data.drink);
	store.set('pp_work', data.work);
	store.set('pp_achievements', data.achievements);
	store.set('pp_scores', data.scores);
}

// Utils
const fmtDate = iso => new Date(iso).toLocaleString();
const hoursBetween = (a,b)=> (new Date(b)-new Date(a))/3600000;
function defaultAchievements(){
	return [
		{title:'Hydration Hero', detail:'Drink 500ml', icon:'💧', isUnlocked:false, dateUnlocked:null},
		{title:'Veggie Queen', detail:'Eat veggies today', icon:'🥦', isUnlocked:false, dateUnlocked:null},
		{title:'Beauty Sleep', detail:'Sleep 8+ hours', icon:'🌙', isUnlocked:false, dateUnlocked:null},
		{title:'Focus Fairy', detail:'Work 2+ hours', icon:'✨', isUnlocked:false, dateUnlocked:null},
		{title:'Memory Master', detail:'Complete a memory game', icon:'🧠', isUnlocked:false, dateUnlocked:null},
		{title:'Pattern Pro', detail:'Score 100+ in pattern', icon:'🌟', isUnlocked:false, dateUnlocked:null},
		{title:'Word Wizard', detail:'Solve a word scramble', icon:'🔤', isUnlocked:false, dateUnlocked:null},
	];
}
function unlock(title){
	const ach = data.achievements.find(a=>a.title===title && !a.isUnlocked);
	if(ach){ ach.isUnlocked=true; ach.dateUnlocked=new Date().toISOString(); renderAchievements(); persist(); }
}

// Renderers
function renderSchedule(){
	const ul = $('#list-schedule'); ul.innerHTML='';
	data.schedule.sort((a,b)=>new Date(a.date)-new Date(b.date)).forEach(item=>{
		const li = document.createElement('li');
		li.innerHTML = `<div><strong>${item.title}</strong><br><small>${fmtDate(item.date)}</small>${item.notes?'<br><small>'+item.notes+'</small>':''}</div><button class="btn btn-sm" data-del="schedule" data-id="${item.id}">Delete</button>`;
		ul.appendChild(li);
	});
}
function renderSleep(){
	const ul = $('#list-sleep'); ul.innerHTML='';
	data.sleep.sort((a,b)=>new Date(b.start)-new Date(a.start)).forEach(log=>{
		const li=document.createElement('li');
		li.innerHTML=`<div><strong>${hoursBetween(log.start,log.end).toFixed(1)} h</strong><br><small>${fmtDate(log.start)} → ${new Date(log.end).toLocaleTimeString()}</small></div><button class="btn" data-del="sleep" data-id="${log.id}">Delete</button>`;
		ul.appendChild(li);
	});
}
function renderFood(){
	const ul = $('#list-food'); ul.innerHTML='';
	data.food.sort((a,b)=>new Date(b.time)-new Date(a.time)).forEach(log=>{
		const li=document.createElement('li');
		li.innerHTML=`<div><strong>${log.desc}</strong><br><small>${fmtDate(log.time)}</small></div><div>${log.veggies?'🥦':''} <button class="btn" data-del="food" data-id="${log.id}">Delete</button></div>`;
		ul.appendChild(li);
	});
}
function renderDrink(){
	const ul = $('#list-drink'); ul.innerHTML='';
	data.drink.sort((a,b)=>new Date(b.time)-new Date(a.time)).forEach(log=>{
		const li=document.createElement('li');
		li.innerHTML=`<div><strong>${log.ml} ml</strong><br><small>${fmtDate(log.time)}</small></div><button class="btn" data-del="drink" data-id="${log.id}">Delete</button>`;
		ul.appendChild(li);
	});
}
function renderWork(){
	const ul = $('#list-work'); ul.innerHTML='';
	data.work.sort((a,b)=>new Date(b.start)-new Date(a.start)).forEach(log=>{
		const li=document.createElement('li');
		li.innerHTML=`<div><strong>${log.task}</strong><br><small>${hoursBetween(log.start,log.end).toFixed(1)} h</small></div><button class="btn" data-del="work" data-id="${log.id}">Delete</button>`;
		ul.appendChild(li);
	});
}
function renderAchievements(){
	const ul = $('#list-achievements'); ul.innerHTML='';
	data.achievements.forEach(a=>{
		const li=document.createElement('li');
		li.innerHTML=`<div><strong>${a.icon} ${a.title}</strong><br><small>${a.detail}</small></div><small>${a.isUnlocked?(new Date(a.dateUnlocked).toLocaleDateString()):'Locked'}</small>`;
		ul.appendChild(li);
	});
	renderStreaks();
}
function renderStreaks(){
	const el=$('#streaks'); el.innerHTML='';
	const today = (d)=>new Date(d).toDateString();
	const streak = (days, cond)=>{ let c=0; for(let i=0;i<days;i++){ const day=new Date(); day.setDate(day.getDate()-i); if(cond(day)) c++; else break; } return c; };
	const hydration = streak(30, day => data.drink.some(d=> new Date(d.time).toDateString()===day.toDateString() && d.ml>=500));
	const veggies = streak(30, day => data.food.some(f=> new Date(f.time).toDateString()===day.toDateString() && f.veggies));
	const sleep = streak(30, day => data.sleep.some(s=> new Date(s.end).toDateString()===day.toDateString() && hoursBetween(s.start,s.end)>=8));
	[['Hydration',hydration],['Veggies',veggies],['Sleep',sleep]].forEach(([name,val])=>{
		const b=document.createElement('div'); b.className='stat'; b.innerHTML=`<strong>${name}</strong><br><span>${val}d</span>`; el.appendChild(b);
	});
}

// Forms
$('#form-schedule').addEventListener('submit', e=>{e.preventDefault();
	const item={id:crypto.randomUUID(), title:$('#schedule-title').value, date:$('#schedule-date').value, notes:$('#schedule-notes').value};
	data.schedule.push(item); persist(); renderSchedule(); e.target.reset();
});
$('#list-schedule').addEventListener('click', e=>{ if(e.target.dataset.del==='schedule'){ data.schedule = data.schedule.filter(x=>x.id!==e.target.dataset.id); persist(); renderSchedule(); }});

$('#form-sleep').addEventListener('submit', e=>{e.preventDefault();
	const log={id:crypto.randomUUID(), start:$('#sleep-start').value, end:$('#sleep-end').value};
	if(hoursBetween(log.start,log.end)>=8) unlock('Beauty Sleep');
	data.sleep.push(log); persist(); renderSleep(); e.target.reset();
});
$('#list-sleep').addEventListener('click', e=>{ if(e.target.dataset.del==='sleep'){ data.sleep = data.sleep.filter(x=>x.id!==e.target.dataset.id); persist(); renderSleep(); }});

$('#form-food').addEventListener('submit', e=>{e.preventDefault();
	const log={id:crypto.randomUUID(), time:$('#food-time').value, desc:$('#food-desc').value, veggies:$('#food-veggies').checked};
	if(log.veggies) unlock('Veggie Queen');
	data.food.push(log); persist(); renderFood(); e.target.reset();
});
$('#list-food').addEventListener('click', e=>{ if(e.target.dataset.del==='food'){ data.food = data.food.filter(x=>x.id!==e.target.dataset.id); persist(); renderFood(); }});

$('#form-drink').addEventListener('submit', e=>{e.preventDefault();
	const log={id:crypto.randomUUID(), time:$('#drink-time').value, ml:parseInt($('#drink-ml').value||'0',10)};
	if(log.ml>=500) unlock('Hydration Hero');
	data.drink.push(log); persist(); renderDrink(); e.target.reset();
});
$('#list-drink').addEventListener('click', e=>{ if(e.target.dataset.del==='drink'){ data.drink = data.drink.filter(x=>x.id!==e.target.dataset.id); persist(); renderDrink(); }});

$('#form-work').addEventListener('submit', e=>{e.preventDefault();
	const log={id:crypto.randomUUID(), task:$('#work-task').value, start:$('#work-start').value, end:$('#work-end').value};
	if(hoursBetween(log.start,log.end)>=2) unlock('Focus Fairy');
	data.work.push(log); persist(); renderWork(); e.target.reset();
});
$('#list-work').addEventListener('click', e=>{ if(e.target.dataset.del==='work'){ data.work = data.work.filter(x=>x.id!==e.target.dataset.id); persist(); renderWork(); }});

// Games
const gameArea = $('#game-area');
$$('.game-card').forEach(btn=>btn.addEventListener('click', ()=>{
	if(btn.dataset.game==='memory') renderMemoryGame();
	if(btn.dataset.game==='pattern') renderPatternGame();
	if(btn.dataset.game==='word') renderWordGame();
}));

function addScore(gameType, score){ data.scores.push({id:crypto.randomUUID(), gameType, score, date:new Date().toISOString()}); persist(); }

function renderMemoryGame(){
	const emojis=['🌸','🌺','🌻','🌷','💖','💕','✨','⭐'];
	let pairs=emojis.concat(emojis).sort(()=>Math.random()-0.5);
	let flipped=[], matched=0, score=0;
	gameArea.innerHTML=`<h3>🧠 Memory Match</h3><div class="grid-3" id="mem-grid"></div>`;
	const grid=$('#mem-grid');
	pairs.forEach((emo,i)=>{
		const b=document.createElement('button'); b.className='game-card'; b.textContent='?'; b.dataset.i=i; b.dataset.emo=emo;
		b.addEventListener('click',()=>{
			if(b.classList.contains('matched')||b.textContent!=="?"||flipped.length===2) return;
			b.textContent=emo; flipped.push(b);
			if(flipped.length===2){
				if(flipped[0].dataset.emo===flipped[1].dataset.emo){ flipped.forEach(x=>{x.classList.add('matched');}); matched+=2; score+=10; flipped=[]; if(matched===pairs.length){ unlock('Memory Master'); addScore('memory',score); alert('Great job! Score '+score); } }
				else { setTimeout(()=>{flipped.forEach(x=>x.textContent='?'); flipped=[];}, 600); }
			}
		});
		grid.appendChild(b);
	});
}

function renderPatternGame(){
	const patterns = [ {seq:['🌸','🌺','🌸','🌺'], ans:'🌸'}, {seq:['💖','💕','💖','💕'], ans:'💖'}, {seq:['✨','⭐','✨','⭐'], ans:'✨'} ];
	const options=['🌸','🌺','🌻','🌷','💖','💕','✨','⭐'];
	const p=patterns[Math.floor(Math.random()*patterns.length)];
	let score=0;
	gameArea.innerHTML=`<h3>✨ Pattern Sequence</h3><div class="row">${p.seq.map(e=>`<div class='stat'>${e}</div>`).join('')}<div class='stat'>?</div></div><div class='row' id='opts'></div>`;
	const opts=$('#opts');
	options.forEach(e=>{
		const b=document.createElement('button'); b.className='btn'; b.textContent=e; b.addEventListener('click',()=>{
			if(e===p.ans){ score=100; unlock('Pattern Pro'); addScore('pattern',score); alert('Correct! ✨'); } else { alert('Try again!'); }
		}); opts.appendChild(b);
	})
}

function renderWordGame(){
	const puzzles=[ {scr:'LOVE', ans:'LOVE', hint:'What makes the world go round 💕'}, {scr:'DREAM', ans:'DREAM', hint:'Sweet thoughts while sleeping 🌙'}, {scr:'SPARKLE', ans:'SPARKLE', hint:'What stars do ✨'} ];
	const p=puzzles[Math.floor(Math.random()*puzzles.length)];
	let score=0;
	gameArea.innerHTML=`<h3>📝 Word Scramble</h3><div class='stat' style='font-size:24px'>${p.scr}</div><div class='row'><input id='word-ans' placeholder='Your answer'><button class='btn' id='check'>Check</button><button class='btn' id='hint'>Hint</button></div><small id='hint-txt'></small>`;
	$('#check').addEventListener('click',()=>{
		const val=$('#word-ans').value.trim().toUpperCase();
		if(val===p.ans){ score=120; unlock('Word Wizard'); addScore('word',score); alert('Correct! 🎉'); } else { alert('Nope, try again!'); }
	});
	$('#hint').addEventListener('click',()=> $('#hint-txt').textContent=p.hint );
}

// Notifications
$('#enable-notifs').addEventListener('click', async ()=>{
	if(!('Notification' in window)) return alert('Notifications not supported');
	const perm = await Notification.requestPermission();
	if(perm==='granted') new Notification('PinkPetal reminders enabled!');
});

// Service worker
if('serviceWorker' in navigator){
	navigator.serviceWorker.register('./service-worker.js');
}

// Initial render
renderSchedule(); renderSleep(); renderFood(); renderDrink(); renderWork(); renderAchievements();

function dayBounds(d){ const start=new Date(d); start.setHours(0,0,0,0); const end=new Date(start); end.setDate(end.getDate()+1); return {start,end}; }
function inDay(ts, start,end){ const t=new Date(ts); return t>=start && t<end; }

function generateReport(dateStr){
	const d = dateStr ? new Date(dateStr) : new Date();
	const {start,end} = dayBounds(d);
	const sleepHrs = data.sleep.filter(s=> inDay(s.end,start,end)).reduce((acc,s)=> acc+hoursBetween(s.start,s.end),0);
	const waterMl = data.drink.filter(x=> inDay(x.time,start,end)).reduce((acc,x)=> acc+x.ml, 0);
	const foodCnt = data.food.filter(x=> inDay(x.time,start,end)).length;
	const veggiesCnt = data.food.filter(x=> inDay(x.time,start,end) && x.veggies).length;
	const workHrs = data.work.filter(w=> inDay(w.end,start,end)).reduce((acc,w)=> acc+hoursBetween(w.start,w.end),0);
	const scheduleCnt = data.schedule.filter(s=> inDay(s.date,start,end)).length;
	const unlocked = data.achievements.filter(a=> a.isUnlocked && inDay(a.dateUnlocked,start,end)).length;
	return {sleepHrs, waterMl, foodCnt, veggiesCnt, workHrs, scheduleCnt, unlocked, date:d};
}

function renderReport(dateStr){
	const r = generateReport(dateStr);
	const kpis = $('#report-kpis');
	kpis.innerHTML = '';
	const mk = (title,val,suffix='')=>`<div class="kpi"><h3>${title}</h3><div class="value">${val}${suffix}</div></div>`;
	kpis.innerHTML = [
		mk('Sleep', r.sleepHrs.toFixed(1),' h'),
		mk('Water', r.waterMl,' ml'),
		mk('Meals', r.foodCnt,''),
		mk('Veggies', r.veggiesCnt,''),
		mk('Work', r.workHrs.toFixed(1),' h'),
		mk('Schedule', r.scheduleCnt,''),
		mk('Achievements', r.unlocked,'')
	].join('');
	
	const det = $('#report-details');
	det.innerHTML = '';
	const list = (title, items)=> `<div class="card"><h3>${title}</h3>${items.length?'<ul class="list">'+items.join('')+'</ul>':'<small>No entries</small>'}</div>`;
	const sleepItems = data.sleep.filter(s=> inDay(s.end,...Object.values(dayBounds(r.date)))).map(s=>`<li><div><strong>${hoursBetween(s.start,s.end).toFixed(1)} h</strong><br><small>${fmtDate(s.start)} → ${new Date(s.end).toLocaleTimeString()}</small></div></li>`);
	const drinkItems = data.drink.filter(x=> inDay(x.time,...Object.values(dayBounds(r.date)))).map(x=>`<li><div><strong>${x.ml} ml</strong><br><small>${fmtDate(x.time)}</small></div></li>`);
	const foodItems = data.food.filter(x=> inDay(x.time,...Object.values(dayBounds(r.date)))).map(x=>`<li><div><strong>${x.desc}</strong> ${x.veggies?'🥦':''}<br><small>${fmtDate(x.time)}</small></div></li>`);
	const workItems = data.work.filter(w=> inDay(w.end,...Object.values(dayBounds(r.date)))).map(w=>`<li><div><strong>${w.task}</strong><br><small>${hoursBetween(w.start,w.end).toFixed(1)} h</small></div></li>`);
	const scheduleItems = data.schedule.filter(s=> inDay(s.date,...Object.values(dayBounds(r.date)))).map(s=>`<li><div><strong>${s.title}</strong><br><small>${fmtDate(s.date)}</small></div></li>`);
	const achievementItems = data.achievements.filter(a=> a.isUnlocked && inDay(a.dateUnlocked,...Object.values(dayBounds(r.date)))).map(a=>`<li><div><strong>${a.icon} ${a.title}</strong><br><small>${a.detail}</small></div></li>`);
	det.innerHTML = [
		list('Sleep Logs', sleepItems),
		list('Drinks', drinkItems),
		list('Food', foodItems),
		list('Work', workItems),
		list('Schedule', scheduleItems),
		list('Achievements', achievementItems)
	].join('');
}

$('#report-generate').addEventListener('click', ()=> {
	renderReport($('#report-date').value);
});

// Default report date to today
const todayStr = new Date().toISOString().slice(0,10);
if($('#report-date')) $('#report-date').value = todayStr;

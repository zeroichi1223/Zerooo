const DATA = [
  {en:"Good morning", ja:"おはよう"},
  {en:"Good evening", ja:"こんばんは"},
  {en:"Thank you", ja:"ありがとう"},
  {en:"See you", ja:"またね"},
  {en:"Welcome back", ja:"おかえり"},
  {en:"Excuse me", ja:"すみません"},
  {en:"I'm sorry", ja:"ごめんなさい"},
  {en:"Nice to meet you", ja:"はじめまして"},
  {en:"Take care", ja:"いってらっしゃい"},
  {en:"I'm home", ja:"ただいま"}
];

let i = 0, order = [], score = 0, history = [];
const qs = s => document.querySelector(s);

document.querySelectorAll(".tab").forEach(btn=>{
  btn.addEventListener("click",()=>{
    document.querySelectorAll(".tab").forEach(b=>b.classList.remove("active"));
    btn.classList.add("active");
    const v = btn.dataset.view;
    document.querySelectorAll(".view").forEach(vw=>vw.classList.remove("active"));
    qs(`#view-${v}`).classList.add("active");
    if(v==="stats") renderHistory();
  });
});

qs("#startBtn").addEventListener("click", start);
qs("#nextBtn").addEventListener("click", next);
qs("#unlockAudioBtn").addEventListener("click", unlockAudio);

function start(){
  score = 0;
  order = shuffle([...Array(DATA.length).keys()]);
  i = 0;
  document.querySelector('[data-view="quiz"]').click();
  load();
}

function load(){
  const item = DATA[order[i]];
  qs("#prompt").textContent = item.en;
  qs("#progress").textContent = `${i+1}/${DATA.length}`;
  const pool = [item.ja, ...sampleWrong(item.ja, 3)];
  const choices = shuffle(pool);
  const wrap = qs("#choices");
  wrap.innerHTML = "";
  choices.forEach(txt=>{
    const b = document.createElement("button");
    b.className = "choice";
    b.textContent = txt;
    b.onclick = () => check(b, txt === item.ja);
    wrap.appendChild(b);
  });
  speak(item.en);
}

function check(btn, ok){
  [...document.querySelectorAll(".choice")].forEach(b=>b.disabled=true);
  if(ok){ btn.classList.add("correct"); score++; ding(); }
  else{ btn.classList.add("wrong"); buzz(); }
  history.push({t:new Date().toISOString(), q:DATA[order[i]].en, a:ok});
}

function next(){
  if(i < DATA.length-1){ i++; load(); }
  else{
    qs("#prompt").textContent = `Finished! Score: ${score}/${DATA.length}`;
    qs("#choices").innerHTML = "";
    saveHistory();
  }
}

function shuffle(a){ for(let k=a.length-1;k>0;k--){ const r=Math.floor(Math.random()*(k+1)); [a[k],a[r]]=[a[r],a[k]];} return a; }
function sampleWrong(correct, n){
  const cands = DATA.map(d=>d.ja).filter(x=>x!==correct);
  return shuffle(cands).slice(0,n);
}

let audioUnlocked = false;
function unlockAudio(){
  speak("Audio is enabled.");
  ding();
  audioUnlocked = true;
}
function speak(text){
  if(!qs("#voiceToggle").checked) return;
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "en-US";
  u.rate = parseFloat(qs("#voiceRate").value || "1");
  speechSynthesis.cancel();
  speechSynthesis.speak(u);
}

const ctx = new (window.AudioContext||window.webkitAudioContext)();
function tone(freq, dur, type="sine"){
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type; o.frequency.value = freq;
  o.connect(g); g.connect(ctx.destination);
  g.gain.setValueAtTime(0.0001, ctx.currentTime);
  g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime+0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime+dur);
  o.start(); o.stop(ctx.currentTime+dur);
}
function ding(){ tone(880, .12, "triangle"); setTimeout(()=>tone(1320,.12,"triangle"),120); }
function buzz(){ tone(160,.25,"sawtooth"); setTimeout(()=>tone(120,.25,"sawtooth"),80); }

function saveHistory(){
  const key="koala_history";
  const old = JSON.parse(localStorage.getItem(key) || "[]");
  old.push({at:Date.now(), total:DATA.length, score});
  localStorage.setItem(key, JSON.stringify(old));
}
function renderHistory(){
  const key="koala_history";
  const list = JSON.parse(localStorage.getItem(key) || "[]").slice(-20).reverse();
  qs("#history").innerHTML = list.length
    ? `<ol>${list.map(r=>`<li>${new Date(r.at).toLocaleString()} — ${r.score}/${r.total}</li>`).join("")}</ol>`
    : `<p>No records yet. Try the quiz!</p>`;
}

const $=id=>document.getElementById(id);
const G=[
["Severe bleeding",["Press firmly on the wound with a clean cloth. Don’t remove it.","Keep pressing for at least 10 minutes. Add more cloth on top if soaked.","Raise the injured limb above the heart if possible.","Call 112 for heavy bleeding."],"Don’t remove objects stuck in the wound."],
["Burns",["Cool the burn under running water for 20 minutes.","Remove rings or tight items near the burn before it swells.","Cover loosely with clean cling film or a non-fluffy cloth.","Get medical help for large, deep, face, or hand burns."],"No ice, butter, toothpaste, or oil."],
["Choking (adult, conscious)",["Ask “Can you speak?” If they can’t, act now.","Lean them forward and give 5 firm back blows between the shoulder blades.","Give 5 abdominal thrusts: fist above the navel, pull sharply inward and upward.","Alternate 5 and 5 until it clears or they collapse. If they collapse, call 112 and start CPR."],"For infants, use a different technique and get trained help."],
["Heart attack",["Call 112 immediately.","Sit the person down, calm and still, leaning back slightly.","If they are not allergic and aware, they can chew one 300 mg aspirin.","If they stop breathing, start CPR."],"Don’t let them walk or drive themselves."],
["Stroke (FAST)",["Face: ask them to smile. Is one side drooping?","Arms: can they raise both arms?","Speech: is it slurred or strange?","Time: call 112 now and note when symptoms began."],"Don’t give food, drink, or medicine."],
["Fainting",["Lay the person flat and raise their legs.","Loosen tight clothing and give fresh air.","They should wake within a minute. Help them sit up slowly.","Call 112 if they don’t wake, are hurt, or are pregnant, elderly, or have chest pain."],""],
["Seizure",["Clear space around them and cushion the head.","Time the seizure.","Don’t hold them down or put anything in their mouth.","When it stops, turn them on their side and stay with them.","Call 112 if it lasts over 5 minutes or repeats."],""],
["Snakebite",["Keep the person calm and still. Movement spreads venom.","Keep the bitten limb still and at about heart level.","Remove rings and tight items. Note the time of the bite.","Get to a hospital with antivenom fast. Call 112."],"Don’t cut, suck, tie a tight tourniquet, or apply ice."],
["Fracture or sprain",["Keep the injured part still. Support it as it is.","Splint above and below the injury with padding.","Apply a cold pack wrapped in cloth to reduce swelling.","Get medical help. Call 112 for suspected neck or back injury."],"Don’t try to straighten the bone."],
["Heatstroke",["Move the person to shade or a cool place.","Remove extra clothing. Fan them and sponge with cool water.","Give small sips of water only if fully awake.","Call 112 if confused, unconscious, or very hot and dry."],""],
["Drowning",["Call 112. Don’t enter deep water unless trained. Throw a rope or float.","Once out, check breathing.","If not breathing, start CPR. Rescue breaths matter here.","Keep them warm and on their side if breathing."],""],
["Poisoning",["Move the person away from the source and call 112.","Note what, how much, and when.","Keep the container to show doctors.","If the person is drowsy, place them on their side."],"Don’t force vomiting unless a medical professional says to."]
];
$("guides").innerHTML=G.map((g,i)=>`<details data-s="${g[0].toLowerCase()} ${g[1].join(' ').toLowerCase()}"><summary>${g[0]}</summary><ol>${g[1].map(s=>`<li>${s}</li>`).join("")}</ol>${g[2]?`<p class="warn">${g[2]}</p>`:""}</details>`).join("");
$("q").oninput=e=>{const v=e.target.value.toLowerCase().trim();document.querySelectorAll("#guides details").forEach(d=>d.hidden=v&&!d.dataset.s.includes(v))};

document.querySelectorAll("nav button").forEach(b=>b.onclick=()=>{
  document.querySelectorAll("nav button,section").forEach(x=>x.classList.remove("on"));
  b.classList.add("on");$(b.dataset.t).classList.add("on");
});

let contact={};
try{contact=JSON.parse(localStorage.getItem("lifelineContact")||"{}")}catch(e){}
$("cName").value=contact.name||"";$("cNum").value=contact.num||"";
$("saveC").onclick=()=>{
  contact={name:$("cName").value.trim(),num:$("cNum").value.trim()};
  try{localStorage.setItem("lifelineContact",JSON.stringify(contact));$("cNote").textContent="Saved on this device."}
  catch(e){$("cNote").textContent="Couldn’t save here. Your browser blocks storage."}
};

let text="";
$("sosBtn").onclick=()=>{
  $("locBox").hidden=false;$("locStatus").textContent="Finding your location…";$("msg").textContent="";
  if(!navigator.geolocation){$("locStatus").textContent="Location isn’t available. Call 112 and describe where you are.";return}
  navigator.geolocation.getCurrentPosition(p=>{
    const la=p.coords.latitude.toFixed(5),lo=p.coords.longitude.toFixed(5),ac=Math.round(p.coords.accuracy);
    text=`EMERGENCY! I need help.\nMy location: https://maps.google.com/?q=${la},${lo}\n(${la}, ${lo}, accuracy ±${ac} m)`;
    $("locStatus").textContent="Location found";$("msg").textContent=text;
    $("smsBtn").href=`sms:${contact.num||""}?body=${encodeURIComponent(text)}`;
  },err=>{
    $("locStatus").textContent="Couldn’t get location. Allow location access, or call 112 and describe where you are.";
  },{enableHighAccuracy:true,timeout:15000,maximumAge:0});
};
$("copyBtn").onclick=async()=>{try{await navigator.clipboard.writeText(text);$("copyBtn").textContent="Copied"}catch(e){$("copyBtn").textContent="Copy failed"}};
$("shareBtn").onclick=()=>{if(navigator.share&&text)navigator.share({text}).catch(()=>{});else $("shareBtn").textContent="Not supported"};

let timer=null,count=0,ctx=null;
function tick(){
  count++;$("beat").textContent=count;$("beat").classList.add("pulse");
  setTimeout(()=>$("beat").classList.remove("pulse"),90);
  try{ctx=ctx||new (window.AudioContext||window.webkitAudioContext)();
    const o=ctx.createOscillator(),g=ctx.createGain();o.frequency.value=880;g.gain.value=.25;
    o.connect(g);g.connect(ctx.destination);o.start();o.stop(ctx.currentTime+.06)}catch(e){}
}
function run(){clearInterval(timer);timer=setInterval(tick,60000/$("bpm").value)}
$("cprBtn").onclick=()=>{
  if(timer){clearInterval(timer);timer=null;$("cprBtn").textContent="Start beat";return}
  count=0;tick();run();$("cprBtn").textContent="Stop beat";
};
$("bpm").oninput=()=>{$("bpmV").textContent=$("bpm").value;if(timer)run()};

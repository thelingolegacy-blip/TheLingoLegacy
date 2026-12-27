import {catalog,divisions,projectById,validateImport,decodeWav,mixWav,sessionManifest,limit} from "./core.mjs";
const $=id=>document.getElementById(id);
let tracks=[],projectId=catalog[0].id,output=null,playURL=null,busy=false,revision=0;
const notice=s=>{$("notice").textContent=s};
const make=(tag,text)=>{const el=document.createElement(tag);if(text!==undefined)el.textContent=text;return el};
for(const d of divisions){const el=make("div");el.className="division";el.append(make("strong",d.name),make("small",d.role));$("divisions").append(el)}
for(const p of catalog){const opt=make("option",p.title);opt.value=p.id;$("project").append(opt)}
function clearOutput(){output=null;if(playURL){$("player").pause();$("player").removeAttribute("src");$("player").load();URL.revokeObjectURL(playURL);playURL=null}$("player").hidden=true;$("download").disabled=true;$("report").hidden=true;$("report").textContent=""}
function updateProject(){const p=projectById(projectId);$("brief").textContent=p.brief;$("classification").textContent=[p.audience,p.format,p.bpm&&p.bpm+" BPM",p.key].filter(Boolean).join(" · ");$("notes").value="";$("promotion").value="";$("audience").value="";$("rights").checked=false;$("files").value="";tracks=[];revision++;clearOutput();drawTracks()}
$("project").addEventListener("change",()=>{projectId=$("project").value;updateProject();notice("Project changed; prior local tracks and drafts were cleared.")});
function drawTracks(){
  $("tracks").replaceChildren();$("render").disabled=busy||!tracks.length;
  for(const t of tracks){
    const row=make("div");row.className="track";const head=make("div");head.append(make("strong",t.name),make("small",(t.duration).toFixed(2)+" seconds"));const mute=make("input");mute.type="checkbox";mute.checked=t.mute;const ml=make("label","Mute");ml.prepend(mute);mute.addEventListener("change",()=>{t.mute=mute.checked;clearOutput()});const remove=make("button","Remove");remove.className="secondary";remove.addEventListener("click",()=>{tracks=tracks.filter(x=>x!==t);clearOutput();drawTracks()});head.append(ml,remove);row.append(head);
    for(const [name,field,min,max,step] of [["Gain dB","gainDb",-48,6,.5],["Pan L/R","pan",-1,1,.1],["Start sec","startSeconds",0,300,.1]]){
      const label=make("label",name),input=make("input");input.type="number";input.min=String(min);input.max=String(max);input.step=String(step);input.value=String(t[field]);input.addEventListener("input",()=>{t[field]=input.valueAsNumber;clearOutput()});label.append(input);row.append(label);
    }
    $("tracks").append(row);
  }
}
$("files").addEventListener("change",async()=>{
  if(busy)return;
  const files=Array.from($("files").files),selected=projectId,version=revision,audience=$("audience").value,rightsAttested=$("rights").checked;
  $("files").value="";
  busy=true;drawTracks();$("files").disabled=true;$("project").disabled=true;
  try{
    validateImport(selected,audience,rightsAttested);
    if(!files.length)return;
    if(files.length+tracks.length>limit.tracks||files.reduce((a,f)=>a+f.size,tracks.reduce((a,t)=>a+t.buffer.byteLength,0))>limit.inputBytes)throw new Error("Track or combined file-size limit exceeded.");
    const next=[];
    for(const f of files){const buffer=await f.arrayBuffer(),d=decodeWav(buffer);next.push({name:f.name,projectId:selected,audience,rightsAttested,buffer,duration:d.frames/d.rate,gainDb:-6,pan:0,startSeconds:0,mute:false})}
    if(version!==revision)throw new Error("Project changed during import.");
    tracks.push(...next);clearOutput();notice("Authorized WAV files loaded locally.");
  }catch(e){notice(e.message)}finally{busy=false;$("files").disabled=false;$("project").disabled=false;drawTracks()}
});
$("master").addEventListener("input",clearOutput);
$("render").addEventListener("click",()=>{
  clearOutput();
  try{const result=mixWav(projectId,tracks,{masterDb:$("master").valueAsNumber});output=new Blob([result.buffer],{type:"audio/wav"});playURL=URL.createObjectURL(output);$("player").src=playURL;$("player").hidden=false;$("download").disabled=false;$("report").textContent=JSON.stringify(result.report,null,2);$("report").hidden=false;notice("Local mix rendered. Listen before downloading.");}catch(e){notice(e.message)}
});
function download(blob,name){const url=URL.createObjectURL(blob),a=make("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),30000)}
$("download").addEventListener("click",()=>{if(output)download(output,projectId+"-local-mix.wav")});
$("session").addEventListener("click",()=>{try{const m=sessionManifest(projectId,tracks,$("notes").value,$("promotion").value);download(new Blob([JSON.stringify(m,null,2)],{type:"application/json"}),projectId+"-session.json");notice("Session manifest exported; release and independent rights review remain blocked.")}catch(e){notice(e.message)}});
window.addEventListener("pagehide",clearOutput);
updateProject();

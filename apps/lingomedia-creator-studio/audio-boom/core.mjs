// LINGOaudioBOOM — local-only PCM workbench. No providers or publication.
export const divisions = Object.freeze([
  {id:"productions",name:"LINGOproductions",role:"Project and session direction"},
  {id:"compositions",name:"LINGOcompositions",role:"Composition brief and arrangement"},
  {id:"instrumentals",name:"LINGOinstrumentals",role:"Instrumental and stem preparation"},
  {id:"audioboom",name:"LINGOaudioBOOM",role:"Local mix and WAV export"},
  {id:"promote",name:"LINGOpromote",role:"Promotion draft and rights review"}
].map(Object.freeze));
export const catalog = Object.freeze([
  {id:"LL-PROD-001",title:"UNDERSTANDING (Stand Up Under Me)",audience:"mature",bpm:82,key:"F# minor",format:"Instrumental only",brief:"Rhodes and guitar call and response; warm 808s; room for singing and rap. No vocals or vocal samples."},
  {id:"LL-PROD-002",title:"It's You — The Soul Experience",audience:"mature",bpm:null,key:null,format:"Original song/remix",brief:"Rights and master source pending verification."},
  {id:"LL-PROD-003",title:"Dice Shift Hotel",audience:"general",bpm:null,key:null,format:"Original soundtrack",brief:"Family comedy soundtrack; rights verification pending."},
  {id:"LL-PROD-004",title:"Kotton's Code",audience:"family",bpm:null,key:null,format:"Original soundtrack",brief:"Family-only catalog; never mix mature assets."},
  {id:"LL-PROD-005",title:"Underground Survival",audience:"mature",bpm:null,key:null,format:"Original game soundtrack",brief:"Rights verification pending."},
  {id:"LL-PROD-006",title:"Slippery When Wet 2027",audience:"mature",bpm:null,key:null,format:"Music collection",brief:"Mature catalog; not eligible for family use."}
].map(Object.freeze));
export const limit = Object.freeze({tracks:4,seconds:300,inputBytes:64*1024*1024,outputRate:44100});
export const releasePolicy = Object.freeze({mode:"LOCAL_DEVELOPMENT",production:"PROTECTED HOLD",paidProviders:false,publish:false,cloudSync:false,recording:false});
export function projectById(id) {
  const p=catalog.find(p=>p.id===id);
  if(!p) throw new Error("Unknown project.");
  return p;
}
export function validateImport(projectId, assetAudience, rightsAttested) {
  const project=projectById(projectId);
  if(rightsAttested!==true) throw new Error("Confirm permission to edit this file before importing.");
  if(assetAudience!==project.audience) throw new Error("Asset audience must match the selected project.");
  return true;
}
const bounded=(n,min,max)=>typeof n==="number"&&Number.isFinite(n)&&n>=min&&n<=max;
const ascii=(view,at,n)=>String.fromCharCode(...Array.from({length:n},(_,i)=>view.getUint8(at+i)));
const setASCII=(view,at,s)=>{for(let i=0;i<s.length;i++)view.setUint8(at+i,s.charCodeAt(i));};
// Parse only little endian PCM16 WAV, never trusting declared lengths or channels.
export function decodeWav(buffer) {
  if(!(buffer instanceof ArrayBuffer)||buffer.byteLength<44||buffer.byteLength>limit.inputBytes) throw new Error("Invalid or oversized WAV.");
  const v=new DataView(buffer);
  if(ascii(v,0,4)!=="RIFF"||ascii(v,8,4)!=="WAVE"||v.getUint32(4,true)+8!==buffer.byteLength) throw new Error("Invalid RIFF/WAVE length.");
  let fmt=null,data=null;
  for(let offset=12;offset+8<=v.byteLength;) {
    const id=ascii(v,offset,4),len=v.getUint32(offset+4,true),start=offset+8,end=start+len,next=end+(len%2);
    if(end>v.byteLength||next>v.byteLength) throw new Error("Truncated WAV chunk.");
    if(id==="fmt ") {
      if(fmt||len<16) throw new Error("Invalid format chunk.");
      const encoding=v.getUint16(start,true),channels=v.getUint16(start+2,true),rate=v.getUint32(start+4,true),byteRate=v.getUint32(start+8,true),align=v.getUint16(start+12,true),bits=v.getUint16(start+14,true);
      if(encoding!==1||bits!==16||![1,2].includes(channels)||![22050,24000,32000,44100,48000].includes(rate)||align!==channels*2||byteRate!==rate*align) throw new Error("Use uncompressed PCM16 mono/stereo WAV (22.05–48 kHz).");
      fmt={channels,rate,align};
    } else if(id==="data") {
      if(data) throw new Error("Multiple WAV data chunks.");
      data={start,len};
    }
    offset=next;
    if(offset!==v.byteLength&&offset+8>v.byteLength) throw new Error("Incomplete WAV chunk header.");
  }
  if(!fmt||!data||!data.len||data.len%fmt.align) throw new Error("Missing or malformed samples.");
  const frames=data.len/fmt.align;
  if(frames/fmt.rate>limit.seconds) throw new Error("Audio exceeds the five-minute local limit.");
  return {buffer,offset:data.start,frames,channels:fmt.channels,rate:fmt.rate};
}
export function encodeWav(left,right,rate=limit.outputRate) {
  if(!(left instanceof Float32Array)||!(right instanceof Float32Array)||left.length!==right.length||!left.length||!Number.isInteger(rate)||rate<22050||rate>48000||left.length/rate>limit.seconds) throw new Error("Invalid output.");
  const b=new ArrayBuffer(44+left.length*4),v=new DataView(b);
  setASCII(v,0,"RIFF");v.setUint32(4,b.byteLength-8,true);setASCII(v,8,"WAVE");setASCII(v,12,"fmt ");v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,2,true);v.setUint32(24,rate,true);v.setUint32(28,rate*4,true);v.setUint16(32,4,true);v.setUint16(34,16,true);setASCII(v,36,"data");v.setUint32(40,b.byteLength-44,true);
  const pcm=x=>{if(!Number.isFinite(x))throw new Error("Non-finite audio sample.");return Math.round(Math.max(-1,Math.min(1,x))*(x<0?32768:32767));};
  for(let i=0;i<left.length;i++){v.setInt16(44+i*4,pcm(left[i]),true);v.setInt16(46+i*4,pcm(right[i]),true);}
  return b;
}
export function mixWav(projectId,tracks,{masterDb=0,ceilingDb=-1}={}) {
  const project=projectById(projectId);
  if(!Array.isArray(tracks)||!tracks.length||tracks.length>limit.tracks)throw new Error("Import one to four WAV tracks.");
  if(!bounded(masterDb,-30,6)||!bounded(ceilingDb,-12,-1))throw new Error("Master settings out of range.");
  let totalBytes=0,frames=0;
  const sources=tracks.map(t=>{
    validateImport(projectId,t.audience,t.rightsAttested);
    if(t.projectId!==projectId)throw new Error("Track belongs to another project.");
    if(!bounded(t.gainDb,-48,6)||!bounded(t.pan,-1,1)||!bounded(t.startSeconds,0,limit.seconds)||typeof t.mute!=="boolean")throw new Error("Invalid track settings.");
    const wav=decodeWav(t.buffer);
    totalBytes+=t.buffer.byteLength;
    if(totalBytes>limit.inputBytes)throw new Error("Combined input exceeds 64 MiB.");
    const start=Math.round(t.startSeconds*limit.outputRate),length=Math.ceil(wav.frames*limit.outputRate/wav.rate);
    if(start+length>limit.seconds*limit.outputRate)throw new Error("Mix exceeds five minutes.");
    if(!t.mute)frames=Math.max(frames,start+length);
    return {t,wav,start,length};
  });
  if(!frames)throw new Error("All tracks are muted.");
  const left=new Float32Array(frames),right=new Float32Array(frames);
  const master=10**(masterDb/20);
  for(const {t,wav,start,length} of sources){
    if(t.mute)continue;
    const view=new DataView(wav.buffer), gain=10**(t.gainDb/20)*master;
    const panL=Math.min(1,1-t.pan),panR=Math.min(1,1+t.pan);
    const sample=(frame,ch)=>view.getInt16(wav.offset+(frame*wav.channels+Math.min(ch,wav.channels-1))*2,true)/32768;
    for(let i=0;i<length;i++){
      const pos=i*wav.rate/limit.outputRate,lo=Math.min(wav.frames-1,Math.floor(pos)),hi=Math.min(wav.frames-1,lo+1),f=pos-lo;
      left[start+i]+=(sample(lo,0)*(1-f)+sample(hi,0)*f)*gain*panL;
      right[start+i]+=(sample(lo,1)*(1-f)+sample(hi,1)*f)*gain*panR;
    }
  }
  let peak=0;for(let i=0;i<frames;i++)peak=Math.max(peak,Math.abs(left[i]),Math.abs(right[i]));
  const ceiling=10**(ceilingDb/20),scale=peak>ceiling?ceiling/peak:1;
  let sum=0;for(let i=0;i<frames;i++){left[i]*=scale;right[i]*=scale;sum+=left[i]**2+right[i]**2;}
  const output=encodeWav(left,right);
  return {buffer:output,report:{projectId:project.id,format:"PCM16 stereo WAV",sampleRate:limit.outputRate,seconds:frames/limit.outputRate,measuredSamplePeakDb:peak===0?null:20*Math.log10(peak*scale),rmsDb:sum===0?null:10*Math.log10(sum/(frames*2)),attenuationDb:20*Math.log10(scale),truePeakVerified:false,lufsVerified:false,publication:"BLOCKED"}};
}
export function sessionManifest(projectId,tracks,notes="",promotion="") {
  const p=projectById(projectId);
  if(typeof notes!=="string"||notes.length>4000||typeof promotion!=="string"||promotion.length>4000)throw new Error("Notes exceed 4,000 characters.");
  if(!Array.isArray(tracks)||tracks.length>limit.tracks)throw new Error("Invalid tracks.");
  const records=tracks.map(t=>{
    validateImport(projectId,t.audience,t.rightsAttested);
    if(t.projectId!==projectId||typeof t.name!=="string"||!t.name.length||t.name.length>255||!bounded(t.gainDb,-48,6)||!bounded(t.pan,-1,1)||!bounded(t.startSeconds,0,limit.seconds)||typeof t.mute!=="boolean")throw new Error("Invalid file metadata.");
    return {fileName:t.name,audience:t.audience,rights:"USER_ATTESTED_EDIT_ONLY",gainDb:t.gainDb,pan:t.pan,startSeconds:t.startSeconds,mute:t.mute};
  });
  return {schema:"lingo.audio-boom.session.v1",project:p,notes,promotionDraft:promotion,tracks:records,provenance:"Local metadata; independent rights verification pending",releasePolicy};
}
export function requestProviderAction(){throw new Error("External provider, paid generation and publishing are disabled in local development.");}

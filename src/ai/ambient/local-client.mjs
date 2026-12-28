import { providerRoute, exportText } from './mesh.mjs';
// The installed local/BYOK adapter must return actual encoded audio and measured segment times.
// Web Speech playback is not an audio file encoder and cannot satisfy this export contract.
export async function readSync(text, options, adapters) {
 const adapter=providerRoute(options,adapters);
 if(typeof adapter.render!=='function')throw Error('EXPORT_ADAPTER_UNAVAILABLE');
 const result=await adapter.render(text);
 if(!(result.mp3 instanceof Uint8Array)||result.mp3.length<4||
   !(result.mp3[0]===255&&(result.mp3[1]&224)===224||String.fromCharCode(...result.mp3.slice(0,3))==='ID3'))throw Error('MP3_MISSING');
 const exports=exportText(text,result.segments);
 if(!exports.srt)throw Error('TIMING_MISSING');
 return {...exports,mp3:result.mp3};
}

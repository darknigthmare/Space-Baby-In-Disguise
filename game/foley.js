// Bruitages de courte durée synchronisés avec les gestes. Pas de piste musicale.
export function foley(audio,place){
 if(!audio||place==='office')return null;
 const output=audio.createGain();output.gain.value=.18;output.connect(audio.destination);
 const buf=audio.createBuffer(1,Math.floor(audio.sampleRate*2.7),audio.sampleRate);
 const a=buf.getChannelData(0);
 for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
 const sources=[];
 function hiss(center,width,volume){
  const n=audio.createBufferSource(),f=audio.createBiquadFilter(),v=audio.createGain();
  n.buffer=buf;n.loop=true;f.type='bandpass';f.frequency.value=center;f.Q.value=width;
  v.gain.value=volume;n.connect(f).connect(v).connect(output);n.start();sources.push(n);
  return v.gain;
 }
 const driving=place==='parking';
 const road=hiss(driving?110:950,driving?1.9:.76,.01);
 const motion=hiss(driving?520:3900,1.3,0);
 const air=hiss(driving?3500:170,driving?.56:3,driving?.12:.08);
 let lastTick=-1;
 function tap(frequency,tail){
  const t=audio.currentTime,osc=audio.createOscillator(),v=audio.createGain();
  osc.type='sine';osc.frequency.setValueAtTime(frequency,t);osc.frequency.exponentialRampToValueAtTime(tail,t+.075);
  v.gain.setValueAtTime(.32,t);v.gain.exponentialRampToValueAtTime(.0001,t+.09);
  osc.connect(v).connect(output);osc.start(t);osc.stop(t+.1);
 }
 return {
  update(s){
   const t=audio.currentTime,speed=driving?s.speed:s.velocity;
   road.setTargetAtTime(.018+Math.min(3,speed)*.084,t,.08);
   if(driving){
    air.setTargetAtTime(.12+.14*(1-s.glass),t,.08);
    motion.setTargetAtTime(s.wipers?.12*Math.abs(Math.sin(s.sweep)):0,t,.07);
   }else{
    motion.setTargetAtTime(s.phase==='chill'?.055:0,t,.13);
    const tick=Math.floor(s.walk/.94);
    if(tick!==lastTick&&speed>.1&&s.phase==='shop'){tap(240,58);lastTick=tick}
   }
  },
  scan(){tap(1720,1695)},
  dispose(){output.gain.setTargetAtTime(0,audio.currentTime,.015);for(const n of sources)n.stop(audio.currentTime+.09)}
 };
}

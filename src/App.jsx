import { useState, useEffect, useRef } from "react";
import {
  LineChart, Line, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, ReferenceLine,
  RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis
} from "recharts";

/* ══════════════════════════════════════════════════════════════════════════
   CONSTANTS & THEME
══════════════════════════════════════════════════════════════════════════ */
const NOTE_NAMES = ["C","C#","D","D#","E","F","F#","G","G#","A","A#","B"];
const TRENDING   = ["Arijit Singh","Taylor Swift","The Weeknd","Shreya Ghoshal","Ed Sheeran","A R Rahman","Coldplay","Billie Eilish","Dua Lipa","Justin Bieber"];

const G = {
  bg:"#07070f", bg2:"#0f0f1a", bg3:"#14142a", card:"#1a1a2e",
  border:"rgba(255,255,255,0.06)", border2:"rgba(255,255,255,0.12)",
  accent:"#a855f7", accent2:"#6366f1", green:"#10b981", gold:"#f59e0b", red:"#ef4444",
  text:"#f0eeff", muted:"#7c7b9a", muted2:"#4a4968",
  pill:"rgba(168,85,247,0.12)", pillB:"rgba(168,85,247,0.3)",
};

const S = {
  wrap:{ fontFamily:"'DM Sans',system-ui,sans-serif", background:G.bg, color:G.text, minHeight:"100vh", overflowX:"hidden" },
  nav:{ display:"flex", alignItems:"center", justifyContent:"space-between", padding:"14px 28px", borderBottom:`1px solid ${G.border}`, background:"rgba(7,7,15,0.92)", backdropFilter:"blur(20px)", position:"sticky", top:0, zIndex:200 },
  logo:{ fontFamily:"'Syne',system-ui,sans-serif", fontWeight:800, fontSize:21, letterSpacing:-0.5 },
  page:{ maxWidth:940, margin:"0 auto", padding:"32px 20px" },
  card:{ background:G.card, border:`1px solid ${G.border}`, borderRadius:16 },
  btn:{ background:`linear-gradient(135deg,${G.accent},${G.accent2})`, border:"none", color:"#fff", fontFamily:"inherit", fontWeight:700, cursor:"pointer", borderRadius:50, transition:"opacity .2s,transform .2s" },
  ghost:{ background:"transparent", border:`1px solid ${G.border2}`, color:G.text, fontFamily:"inherit", cursor:"pointer", borderRadius:50, transition:"all .2s" },
  input:{ background:"transparent", border:"none", outline:"none", color:G.text, fontFamily:"inherit", fontSize:15, width:"100%" },
  tag:{ fontSize:11, padding:"3px 10px", borderRadius:20, background:G.pill, border:`1px solid ${G.pillB}`, color:G.accent },
  h3:{ fontFamily:"'Syne',sans-serif", fontSize:15, fontWeight:700, color:G.text, marginBottom:12, paddingBottom:8, borderBottom:`1px solid ${G.border}` },
};

/* ══════════════════════════════════════════════════════════════════════════
   UTILITIES
══════════════════════════════════════════════════════════════════════════ */
const fmtMs  = ms => { if(!ms) return "--:--"; const s=Math.floor(ms/1000),m=Math.floor(s/60); return `${m}:${(s%60<10?"0":"")+(s%60)}`; };
const clamp  = (v,lo,hi) => Math.max(lo, Math.min(hi, Math.round(v)));
const genBg  = i => ["rgba(168,85,247,0.18)","rgba(99,102,241,0.18)","rgba(16,185,129,0.15)","rgba(245,158,11,0.15)","rgba(239,68,68,0.15)","rgba(56,189,248,0.15)"][i%6];
const diff   = g => { if(!g) return "Medium"; if(["Opera","Classical","Jazz","Metal","R&B","Soul","Alternative","Blues"].some(x=>g.includes(x))) return "Hard"; if(["Children","Holiday","Reggae","Country","Easy"].some(x=>g.includes(x))) return "Easy"; return "Medium"; };
const clean  = s => (s||"").toLowerCase().replace(/[^a-z0-9\s]/g,"").trim();
const tok    = s => clean(s).split(/\s+/).filter(Boolean);

const TELUGU_DETECT = /[\u0C00-\u0C7F]/;
const TAMIL_DETECT = /[\u0B80-\u0BFF]/;
const HINDI_DETECT = /[\u0900-\u097F]/;
const TELUGU_VOWEL_SIGNS = {
  "ా":"aa","ి":"i","ీ":"ii","ు":"u","ూ":"uu","ృ":"ru","ౄ":"ruu",
  "ె":"e","ే":"ee","ై":"ai","ొ":"o","ో":"oo","ౌ":"au","ం":"m","ః":"h"
};
const TELUGU_INDEPENDENT_VOWELS = {
  "అ":"a","ఆ":"aa","ఇ":"i","ఈ":"ii","ఉ":"u","ఊ":"uu","ఋ":"ru","ౠ":"ruu",
  "ఎ":"e","ఏ":"ee","ఐ":"ai","ఒ":"o","ఓ":"oo","ఔ":"au"
};
const TELUGU_CONSONANTS = {
  "క":"ka","ఖ":"kha","గ":"ga","ఘ":"gha","ఙ":"nga",
  "చ":"cha","ఛ":"chha","జ":"ja","ఝ":"jha","ఞ":"nya",
  "ట":"ta","ఠ":"tha","డ":"da","ఢ":"dha","ణ":"na",
  "త":"ta","థ":"tha","ద":"da","ధ":"dha","న":"na",
  "ప":"pa","ఫ":"pha","బ":"ba","భ":"bha","మ":"ma",
  "య":"ya","ర":"ra","ల":"la","వ":"va","శ":"sha","ష":"ssa",
  "స":"sa","హ":"ha","ళ":"lla","క్ష":"ksha","జ్ఞ":"jna","ఱ":"ra"
};
const TELUGU_VIRAMA = "్";
const TAMIL_VOWEL_SIGNS = {
  "ா":"aa","ி":"i","ீ":"ii","ு":"u","ூ":"uu","ெ":"e","ே":"ee","ை":"ai","ொ":"o","ோ":"oo","ௌ":"au","ஂ":"m","ஃ":"h"
};
const TAMIL_INDEPENDENT_VOWELS = {
  "அ":"a","ஆ":"aa","இ":"i","ஈ":"ii","உ":"u","ஊ":"uu","எ":"e","ஏ":"ee","ஐ":"ai","ஒ":"o","ஓ":"oo","ஔ":"au"
};
const TAMIL_CONSONANTS = {
  "க":"ka","ங":"nga","ச":"cha","ஞ":"nya","ட":"ta","ண":"na","த":"ta","ந":"na",
  "ப":"pa","ம":"ma","ய":"ya","ர":"ra","ல":"la","வ":"va","ஶ":"sha","ஷ":"ssa","ச":"sa","ஹ":"ha","ள":"lla","ற":"ra","ன":"na"
};
const TAMIL_VIRAMA = "்";
const HINDI_VOWEL_SIGNS = {
  "ा":"aa","ि":"i","ी":"ii","ु":"u","ू":"uu","ृ":"ri","े":"e","ै":"ai","ो":"o","ौ":"au","ं":"m","ः":"h"
};
const HINDI_INDEPENDENT_VOWELS = {
  "अ":"a","आ":"aa","इ":"i","ई":"ii","उ":"u","ऊ":"uu","ऋ":"ri","ए":"e","ऐ":"ai","ओ":"o","औ":"au"
};
const HINDI_CONSONANTS = {
  "क":"ka","ख":"kha","ग":"ga","घ":"gha","ङ":"nga",
  "च":"cha","छ":"chha","ज":"ja","झ":"jha","ञ":"nya",
  "ट":"ta","ठ":"tha","ड":"da","ढ":"dha","ण":"na",
  "त":"ta","थ":"tha","द":"da","ध":"dha","न":"na",
  "प":"pa","फ":"pha","ब":"ba","भ":"bha","म":"ma",
  "य":"ya","र":"ra","ल":"la","व":"va","श":"sha","ष":"ssa","स":"sa","ह":"ha",
  "ळ":"la","क्ष":"ksha","ज्ञ":"jna"
};
const HINDI_VIRAMA = "्";

function transliterateTelugu(text){
  if(!text||!TELUGU_DETECT.test(text)) return text;
  const chars=[...text];
  let out="";
  for(let i=0;i<chars.length;i++){
    const ch=chars[i];
    if(TELUGU_INDEPENDENT_VOWELS[ch]){ out += TELUGU_INDEPENDENT_VOWELS[ch]; continue; }
    if(TELUGU_CONSONANTS[ch]){
      let syl = TELUGU_CONSONANTS[ch];
      const next = chars[i+1];
      if(next===TELUGU_VIRAMA){ out += syl; i++; continue; }
      if(TELUGU_VOWEL_SIGNS[next]){ out += syl.replace(/a$/,'') + TELUGU_VOWEL_SIGNS[next]; i++; continue; }
      out += syl; continue;
    }
    if(TELUGU_VOWEL_SIGNS[ch]){ out += TELUGU_VOWEL_SIGNS[ch]; continue; }
    out += ch;
  }
  return out;
}

function transliterateTamil(text){
  if(!text||!TAMIL_DETECT.test(text)) return text;
  const chars=[...text];
  let out="";
  for(let i=0;i<chars.length;i++){
    const ch=chars[i];
    if(TAMIL_INDEPENDENT_VOWELS[ch]){ out += TAMIL_INDEPENDENT_VOWELS[ch]; continue; }
    if(TAMIL_CONSONANTS[ch]){
      let syl = TAMIL_CONSONANTS[ch];
      const next = chars[i+1];
      if(next===TAMIL_VIRAMA){ out += syl; i++; continue; }
      if(TAMIL_VOWEL_SIGNS[next]){ out += syl.replace(/a$/,'') + TAMIL_VOWEL_SIGNS[next]; i++; continue; }
      out += syl; continue;
    }
    if(TAMIL_VOWEL_SIGNS[ch]){ out += TAMIL_VOWEL_SIGNS[ch]; continue; }
    out += ch;
  }
  return out;
}

function transliterateHindi(text){
  if(!text||!HINDI_DETECT.test(text)) return text;
  const chars=[...text];
  let out="";
  for(let i=0;i<chars.length;i++){
    const ch=chars[i];
    if(HINDI_INDEPENDENT_VOWELS[ch]){ out += HINDI_INDEPENDENT_VOWELS[ch]; continue; }
    if(HINDI_CONSONANTS[ch]){
      let syl = HINDI_CONSONANTS[ch];
      const next = chars[i+1];
      if(next===HINDI_VIRAMA){ out += syl; i++; continue; }
      if(HINDI_VOWEL_SIGNS[next]){ out += syl.replace(/a$/,'') + HINDI_VOWEL_SIGNS[next]; i++; continue; }
      out += syl; continue;
    }
    if(HINDI_VOWEL_SIGNS[ch]){ out += HINDI_VOWEL_SIGNS[ch]; continue; }
    out += ch;
  }
  return out;
}

function normalizeLyricsText(text){
  let value = text || "";
  if(TELUGU_DETECT.test(value)) value = transliterateTelugu(value);
  else if(TAMIL_DETECT.test(value)) value = transliterateTamil(value);
  else if(HINDI_DETECT.test(value)) value = transliterateHindi(value);
  return clean(value);
}

function openLyricsSearch(artist, title){
  try{
    const q = `${artist} ${title} lyrics`;
    const url = `https://www.google.com/search?q=${encodeURIComponent(q)}`;
    window.open(url,'_blank');
  }catch(e){ window.open(`https://www.google.com/search?q=${encodeURIComponent(artist+' '+title+' lyrics')}`,'_blank'); }
}

/* ══════════════════════════════════════════════════════════════════════════
   PITCH DETECTION — YIN-inspired autocorrelation
══════════════════════════════════════════════════════════════════════════ */
function detectPitch(buf, sr) {
  const N = buf.length;
  let rms = 0;
  for(let i=0;i<N;i++) rms += buf[i]*buf[i];
  rms = Math.sqrt(rms/N);
  if(rms < 0.015) return { hz:-1, confidence:0 };

  const minHz=60, maxHz=1200;
  const minLag=Math.floor(sr/maxHz), maxLag=Math.ceil(sr/minHz);

  const d = new Float32Array(maxLag+1);
  for(let tau=1;tau<=maxLag;tau++){
    for(let i=0;i<N-tau;i++){
      const diff = buf[i]-buf[i+tau];
      d[tau] += diff*diff;
    }
  }
  const cmnd = new Float32Array(maxLag+1);
  cmnd[0]=1; let sum=0;
  for(let tau=1;tau<=maxLag;tau++){
    sum+=d[tau];
    cmnd[tau] = sum>0 ? d[tau]*tau/sum : 1;
  }
  const threshold=0.15;
  let best=-1;
  for(let tau=minLag;tau<=maxLag;tau++){
    if(cmnd[tau]<threshold){
      if(tau>0&&tau<maxLag){
        const s=cmnd[tau-1], c=cmnd[tau], nx=cmnd[tau+1];
        const adj=(nx-s)/(2*(2*c-s-nx));
        best=tau+adj;
      } else best=tau;
      break;
    }
  }
  if(best<minLag){
    let minVal=Infinity;
    for(let tau=minLag;tau<=maxLag;tau++) if(cmnd[tau]<minVal){minVal=cmnd[tau];best=tau;}
  }
  const hz = best>0 ? sr/best : -1;
  const confidence = best>0 ? clamp((1-cmnd[Math.round(best)])*100,0,100) : 0;
  return { hz, confidence };
}

function hzToNote(hz) {
  if(hz<=0||hz>2000) return null;
  const semi = 12*Math.log2(hz/440);
  const idx  = ((Math.round(semi)+69)%12+12)%12;
  const oct  = Math.floor((Math.round(semi)+69)/12);
  return { note:NOTE_NAMES[idx], idx, oct, hz };
}

/* ══════════════════════════════════════════════════════════════════════════
   LYRICS FETCH
══════════════════════════════════════════════════════════════════════════ */
async function getLyrics(artist, title) {
  try {
    const r = await fetch(`https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`);
    if(r.ok){ const d=await r.json(); if(d.lyrics&&d.lyrics.length>40) return d.lyrics.trim(); }
  } catch{}
  try {
    const r = await fetch(`https://lrclib.net/api/search?artist_name=${encodeURIComponent(artist)}&track_name=${encodeURIComponent(title)}`);
    if(r.ok){ const d=await r.json(); if(d.length&&d[0].plainLyrics) return d[0].plainLyrics.trim(); }
  } catch{}
  return null;
}

/* ══════════════════════════════════════════════════════════════════════════
   iTUNES SEARCH
══════════════════════════════════════════════════════════════════════════ */
async function searchItunes(q, limit=28) {
  const r = await fetch(`https://itunes.apple.com/search?term=${encodeURIComponent(q)}&media=music&entity=song&limit=${limit}&country=US`);
  if(!r.ok) throw new Error("iTunes error");
  const d = await r.json();
  return (d.results||[]).map((t,i)=>({
    id:t.trackId||i, title:t.trackName||"Unknown", artist:t.artistName||"Unknown",
    album:t.collectionName||"", genre:t.primaryGenreName||"Music",
    duration:fmtMs(t.trackTimeMillis), durationMs:t.trackTimeMillis||0,
    artwork:(t.artworkUrl100||"").replace("100x100","300x300"), art60:t.artworkUrl60||"",
    difficulty:diff(t.primaryGenreName), year:t.releaseDate?t.releaseDate.slice(0,4):"",
  }));
}

/* ══════════════════════════════════════════════════════════════════════════
   LYRICS COMPARISON — LCS + fuzzy
══════════════════════════════════════════════════════════════════════════ */
function levenshtein(a,b){
  const m=a.length,n=b.length;
  const dp=Array.from({length:m+1},(_,i)=>Array.from({length:n+1},(_,j)=>i||j));
  for(let i=1;i<=m;i++) for(let j=1;j<=n;j++)
    dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]:1+Math.min(dp[i-1][j],dp[i][j-1],dp[i-1][j-1]);
  return dp[m][n];
}
function wordSimilarity(a,b){ const mx=Math.max(a.length,b.length,1); return 1-levenshtein(a,b)/mx; }

function compareLyrics(ref, sung) {
  if(!ref||!sung) return null;
  const refW  = tok(normalizeLyricsText(ref));
  const sungW = tok(normalizeLyricsText(sung));
  if(!refW.length||!sungW.length) return null;

  const R=refW.length, S=sungW.length;
  const dp=Array.from({length:R+1},()=>new Array(S+1).fill(0));
  for(let i=1;i<=R;i++) for(let j=1;j<=S;j++)
    dp[i][j] = wordSimilarity(refW[i-1],sungW[j-1])>=0.75
      ? dp[i-1][j-1]+1
      : Math.max(dp[i-1][j],dp[i][j-1]);
  const lcs=dp[R][S];

  const matched=new Set();
  let i=R,j=S;
  while(i>0&&j>0){
    if(wordSimilarity(refW[i-1],sungW[j-1])>=0.75){matched.add(i-1);i--;j--;}
    else if(dp[i-1][j]>=dp[i][j-1]) i--;
    else j--;
  }

  const wordAcc   = clamp((lcs/Math.max(R,1))*100, 0,100);
  const coverage  = clamp((lcs/Math.max(S,1))*100, 0,100);
  const pronScore = clamp(wordAcc*0.65+coverage*0.35, 0,100);
  const missed    = refW.filter((_,k)=>!matched.has(k));
  const extra     = sungW.filter(w=>!refW.some(r=>wordSimilarity(r,w)>=0.75));
  const wordDiff  = refW.map((w,k)=>({ word:w, status:matched.has(k)?"ok":"miss" }));

  return { wordAcc, coverage, pronScore, missed:missed.slice(0,20), extra:extra.slice(0,12),
           wordDiff, totalRef:R, totalSung:S, matched:lcs };
}

/* ══════════════════════════════════════════════════════════════════════════
   AUDIO ANALYSIS ENGINE
══════════════════════════════════════════════════════════════════════════ */
async function analyseBlob(blob) {
  const ab  = await blob.arrayBuffer();
  const ctx = new (window.AudioContext||window.webkitAudioContext)();
  let buf;
  try {
    // Modern promise-based API
    buf = await ctx.decodeAudioData(ab);
  } catch (e) {
    // Fallback for older implementations that expect callbacks
    try {
      buf = await new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej));
    } catch (e2) {
      await ctx.close();
      throw new Error("Cannot decode audio — your browser may not support the recorded format. Try Chrome or Edge, or upload an MP3/WAV file instead.");
    }
  }

  const data = buf.getChannelData(0);
  const sr   = buf.sampleRate;
  const dur  = buf.duration;
  if(dur<1){ await ctx.close(); throw new Error("Recording too short — sing at least 2 seconds."); }

  const fSz  = Math.floor(sr*0.04);
  const frames=[];
  for(let i=0;i+fSz<data.length;i+=fSz){
    let s=0; for(let j=i;j<i+fSz;j++) s+=data[j]*data[j];
    frames.push(Math.sqrt(s/fSz));
  }
  const maxRMS = Math.max(...frames,0.001);
  const avgRMS = frames.reduce((a,b)=>a+b,0)/frames.length;
  const noiseFloor = maxRMS*0.06;

  const voicedFrames = frames.filter(f=>f>noiseFloor);
  const voiceRatio   = voicedFrames.length/frames.length;
  const silenceRatio = 1-voiceRatio;

  const sorted=[...frames].sort((a,b)=>a-b);
  const dynRange = (sorted[Math.floor(sorted.length*0.9)]-sorted[Math.floor(sorted.length*0.1)])/maxRMS;

  let zc=0;
  for(let i=1;i<data.length;i++) if((data[i]>=0)!==(data[i-1]>=0)) zc++;
  const zcr=zc/data.length;

  const vfMean = voicedFrames.length ? voicedFrames.reduce((a,b)=>a+b,0)/voicedFrames.length : avgRMS;
  const vfVar  = voicedFrames.length ? voicedFrames.reduce((a,f)=>a+(f-vfMean)**2,0)/voicedFrames.length : 0;
  const consistency = 1-Math.min(Math.sqrt(vfVar)/(maxRMS+0.001),1);

  const pitchChunk = Math.floor(sr*0.08);
  const pitchHz=[], pitchConf=[], noteCount=new Array(12).fill(0);
  const pitchTimeline=[];
  for(let i=0;i+pitchChunk<data.length;i+=pitchChunk){
    const chunk = data.slice(i,i+pitchChunk);
    const {hz,confidence} = detectPitch(chunk,sr);
    if(hz>60&&hz<1100&&confidence>20){
      pitchHz.push(hz); pitchConf.push(confidence);
      const n=hzToNote(hz); if(n) noteCount[n.idx]++;
    }
    pitchTimeline.push({ t:`${Math.round(i/sr)}s`, hz:hz>0?Math.round(hz):0, conf:confidence, voiced:hz>60&&hz<1100&&confidence>20?1:0 });
  }

  let pitchStability=50;
  if(pitchHz.length>=3){
    const pm = pitchHz.reduce((a,b)=>a+b,0)/pitchHz.length;
    const pv = pitchHz.reduce((a,f)=>a+(f-pm)**2,0)/pitchHz.length;
    const cv = Math.sqrt(pv)/pm;
    pitchStability = clamp((1-Math.min(cv*3,1))*100,20,98);
  }

  const segSz = Math.floor(data.length/16);
  const voiceTimeline = Array.from({length:16},(_,i)=>{
    let s=0; const st=i*segSz;
    for(let j=st;j<st+segSz&&j<data.length;j++) s+=data[j]*data[j];
    return { t:`${Math.round(i*dur/16)}s`, v:clamp((Math.sqrt(s/segSz)/maxRMS)*100,0,100) };
  });

  const maxNote=Math.max(...noteCount,1);
  const noteAccuracy=NOTE_NAMES.map((n,i)=>({ n, v:clamp((noteCount[i]/maxNote)*100,5,100) }));

  const pitchScore = clamp(
    pitchStability * 0.55 +
    voiceRatio     * 55  +
    (pitchHz.length>5?10:0),
    20, 98
  );
  const toneScore    = clamp((1 - Math.min(zcr*40, 1)) * 100, 20, 98);
  const rhythmScore  = clamp(consistency*100 + voiceRatio*15, 20, 98);
  const breathScore  = clamp(voiceRatio*85 + (dynRange>0.1?10:0) + 5, 15, 97);
  const emotionScore = clamp(dynRange*140 + voiceRatio*30, 15, 98);

  await ctx.close();
  return {
    pitchScore, toneScore, rhythmScore, breathScore, emotionScore,
    pitchStability, voiceRatio, silenceRatio, pitchHz, pitchConf,
    pitchTimeline, voiceTimeline, noteAccuracy, noteCount, dur
  };
}

/* ══════════════════════════════════════════════════════════════════════════
   BUILD FINAL RESULTS
══════════════════════════════════════════════════════════════════════════ */
function buildResults(audio, lyricsRef, sungText) {
  const { pitchScore, toneScore, rhythmScore, breathScore, emotionScore,
          pitchStability, voiceRatio, pitchTimeline, voiceTimeline, noteAccuracy, silenceRatio } = audio;

  const lr = compareLyrics(lyricsRef, sungText);

  let acousticOverall = clamp(
    pitchScore   * 0.30 +
    toneScore    * 0.18 +
    rhythmScore  * 0.20 +
    breathScore  * 0.17 +
    emotionScore * 0.15,
    15, 98
  );

  let finalOverall = acousticOverall;
  let wordAcc=null, pronScore=null;
  if(lr){
    wordAcc   = lr.wordAcc;
    pronScore = lr.pronScore;
    const lyricsFactor = wordAcc>=60 ? 1.0 + (wordAcc-60)/200 : 1.0 - (60-wordAcc)/300;
    finalOverall = clamp(acousticOverall * lyricsFactor, 15, 98);
  }

  const grade = finalOverall>=90?"S":finalOverall>=80?"A":finalOverall>=70?"B":finalOverall>=55?"C":"D";
  const problemNotes = noteAccuracy.filter(n=>n.v<30).map(n=>n.n);
  const warnNotes    = noteAccuracy.filter(n=>n.v>=30&&n.v<60).map(n=>n.n);
  const goodNotes    = noteAccuracy.filter(n=>n.v>=80).map(n=>n.n).slice(0,4);

  return {
    score:finalOverall,
    pitch:pitchScore, tone:toneScore, rhythm:rhythmScore, breath:breathScore, emotion:emotionScore,
    pitchStability, voiceRatio:Math.round(voiceRatio*100), silenceRatio:Math.round(silenceRatio*100),
    grade, pitchTimeline, voiceTimeline, noteAccuracy, problemNotes, warnNotes, goodNotes,
    lyricsResult:lr, wordAcc, pronScore,
  };
}

/* ══════════════════════════════════════════════════════════════════════════
   ROOT APP
══════════════════════════════════════════════════════════════════════════ */
export default function App() {
  const [screen, setScreen]   = useState("search");
  const [songs,  setSongs]    = useState([]);
  const [song,   setSong]     = useState(null);
  const [q,      setQ]        = useState("");
  const [busy,   setBusy]     = useState(false);
  const [slabel, setSlabel]   = useState("🔥 Trending Now");
  const [serr,   setSerr]     = useState("");
  const [results,setResults]  = useState(null);
  const [aErr,   setAErr]     = useState("");
  const [prefillUpload, setPrefillUpload] = useState(null);
  const [lyrics, setLyrics]   = useState(null);
  const [lStatus,setLStatus]  = useState("idle");
  const debRef = useRef(null);

  useEffect(()=>{ doLoad(TRENDING[Math.floor(Math.random()*TRENDING.length)],"🔥 Trending Now"); },[]);

  const doLoad = async(query,label)=>{
    setBusy(true);setSerr("");setSlabel(label);
    try{setSongs(await searchItunes(query));}
    catch{setSerr("Cannot reach music database. Check internet.");setSongs([]);}
    finally{setBusy(false);}
  };

  const handleQ = v=>{
    setQ(v); clearTimeout(debRef.current);
    if(!v.trim()){doLoad(TRENDING[0],"🔥 Trending Now");return;}
    debRef.current=setTimeout(()=>doLoad(v.trim(),`Results for "${v.trim()}"`),420);
  };

  const pickSong = async s=>{
    setSong(s); setLyrics(null); setLStatus("loading"); setScreen("record");
    try{
      const l=await getLyrics(s.artist,s.title);
      if(l){setLyrics(l);setLStatus("found");}
      else setLStatus("notfound");
    }catch{setLStatus("notfound");}
  };

  const evaluate = async(blob, sungText)=>{
    setAErr(""); setScreen("loading");
    try{ window.__VQ_start = { blobInfo: blob ? { size: blob.size, type: blob.type } : null, sungText }; }catch{}
    console.log('[VocalIQ] evaluate() called', { blobInfo: blob?{size:blob.size,type:blob.type}:null, sungText });
    try{
      const audio = await analyseBlob(blob);
      const res = buildResults(audio, lyrics, sungText);
      // expose for easy copying in DevTools
      try{ window.__VQ_audio = audio; window.__VQ_res = res; }catch{}
      console.log("[VocalIQ DEBUG] audio:", audio);
      console.log("[VocalIQ DEBUG] results:", res);
      setResults(res);
      setScreen("results");
    }catch(e){
      const msg = e.message||"Analysis failed — please try again.";
      setAErr(msg);
      try{ window.__VQ_error = { message: msg, stack: e.stack||null, blobInfo: blob?{size:blob.size,type:blob.type}:null }; }catch{}
      // If decoding failed, offer the recorded blob as an upload fallback
      if(msg.includes("Cannot decode audio") && blob){
        setPrefillUpload({blob});
      }
      setScreen("record");
    }
  };

  return(
    <div style={S.wrap}>
      <div style={{position:"fixed",top:-180,right:-80,width:520,height:520,borderRadius:"50%",background:G.accent,filter:"blur(100px)",opacity:0.1,pointerEvents:"none",zIndex:0}}/>
      <div style={{position:"fixed",bottom:-160,left:-80,width:440,height:440,borderRadius:"50%",background:G.accent2,filter:"blur(100px)",opacity:0.09,pointerEvents:"none",zIndex:0}}/>

      <nav style={S.nav}>
        <div style={S.logo}>Vocal<span style={{color:G.accent}}>IQ</span></div>
        <div style={{display:"flex",gap:6}}>
          {["Evaluate","History","Rankings"].map(t=>(
            <button key={t} onClick={()=>t==="Evaluate"&&setScreen("search")}
              style={{padding:"6px 15px",borderRadius:30,fontSize:13,fontWeight:500,cursor:"pointer",border:`1px solid ${t==="Evaluate"?G.pillB:"transparent"}`,background:t==="Evaluate"?G.pill:"transparent",color:t==="Evaluate"?G.accent:G.muted,fontFamily:"inherit"}}>
              {t}
            </button>
          ))}
        </div>
        <div style={{width:34,height:34,borderRadius:"50%",background:`linear-gradient(135deg,${G.accent},${G.accent2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:13,fontWeight:700,cursor:"pointer"}}>YO</div>
      </nav>

      {screen==="search"  && <SearchScreen songs={songs} busy={busy} err={serr} label={slabel} q={q} onQ={handleQ} onPick={pickSong} activeSong={song}/>}
      {screen==="record"  && <RecordScreen song={song} lyrics={lyrics} lStatus={lStatus} onBack={()=>setScreen("search")} onEval={evaluate} aErr={aErr} prefillUpload={prefillUpload} clearPrefill={()=>setPrefillUpload(null)}/>}
      {screen==="loading" && <LoadingScreen/>}
      {screen==="results" && results && <ResultsScreen song={song} R={results} onNew={()=>setScreen("search")} onRetry={()=>setScreen("record")}/>}
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   SEARCH SCREEN
══════════════════════════════════════════════════════════════════════════ */
function SearchScreen({songs,busy,err,label,q,onQ,onPick,activeSong}){
  return(
    <div style={S.page}>
      <div style={{textAlign:"center",padding:"48px 0 32px"}}>
        <h1 style={{fontFamily:"'Syne',sans-serif",fontWeight:800,fontSize:"clamp(32px,5vw,56px)",lineHeight:1.05,letterSpacing:-2,marginBottom:12}}>
          Sing it.<br/><span style={{color:G.accent}}>Own it.</span>
        </h1>
        <p style={{color:G.muted,fontSize:15,maxWidth:520,margin:"0 auto 28px",lineHeight:1.7,fontWeight:300}}>
          Search any song · Record or upload your singing · Get <strong style={{color:G.text}}>real pitch detection, lyrics comparison &amp; full vocal analysis</strong>
        </p>

        <div style={{maxWidth:620,margin:"0 auto",background:G.card,border:`1px solid ${G.border2}`,borderRadius:50,display:"flex",alignItems:"center",padding:"5px 5px 5px 20px",gap:10,boxShadow:"0 0 40px rgba(168,85,247,0.08)"}}>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={G.muted} strokeWidth="2"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input style={S.input} placeholder="Search any song, artist, language… (e.g. Tum Hi Ho, Shape of You, Kesariya)" value={q}
            onChange={e=>onQ(e.target.value)} onKeyDown={e=>e.key==="Enter"&&onQ(e.target.value)}/>
          {busy&&<div style={{width:16,height:16,border:`2px solid ${G.accent}`,borderTop:"2px solid transparent",borderRadius:"50%",animation:"spin .7s linear infinite",flexShrink:0}}/>}
          <button style={{...S.btn,padding:"10px 22px",fontSize:14,flexShrink:0}}>Search</button>
        </div>

        <div style={{display:"flex",justifyContent:"center",flexWrap:"wrap",gap:10,marginTop:16}}>
          {[["🎤","Live Speech Recognition"],["📝","Word-by-Word Lyrics Comparison"],["🎵","Real Pitch Detection"],["📊","Full Vocal Analysis"]].map(([ic,lb])=>(
            <span key={lb} style={{fontSize:12,color:G.green,background:"rgba(16,185,129,0.08)",border:"1px solid rgba(16,185,129,0.2)",borderRadius:20,padding:"4px 12px"}}>✓ {ic} {lb}</span>
          ))}
        </div>
      </div>

      <p style={{fontSize:12,color:G.muted,marginBottom:14,textTransform:"uppercase",letterSpacing:"1.5px",fontWeight:600}}>{label}</p>
      {err&&<div style={{textAlign:"center",padding:40,color:G.red,fontSize:14}}>{err}</div>}
      {!err&&busy&&!songs.length&&<div style={{textAlign:"center",padding:50,color:G.muted}}><div style={{fontSize:40,marginBottom:12,animation:"bounce 1s ease-in-out infinite"}}>🎵</div><p>Searching millions of songs…</p></div>}
      {!err&&songs.map((s,i)=><SongRow key={s.id} s={s} i={i} active={activeSong&&activeSong.id===s.id} onPick={()=>onPick(s)}/>)}
      <style>{`@keyframes spin{to{transform:rotate(360deg)}}@keyframes bounce{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}`}</style>
    </div>
  );
}

function SongRow({s,i,active,onPick}){
  const [hov,setHov]=useState(false);
  return(
    <div onClick={onPick} onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{display:"flex",alignItems:"center",gap:14,padding:"12px 18px",marginBottom:8,borderRadius:12,cursor:"pointer",border:`1px solid ${active?G.accent:hov?G.border2:G.border}`,background:active?"rgba(168,85,247,0.06)":hov?G.bg3:G.card,transition:"all .18s",transform:hov?"translateX(4px)":"none"}}>
      <span style={{fontSize:12,color:G.muted2,width:20,textAlign:"right",flexShrink:0}}>{i+1}</span>
      {s.art60?<img src={s.art60} alt="" style={{width:46,height:46,borderRadius:8,objectFit:"cover",flexShrink:0}} onError={e=>e.target.style.display="none"}/>:
        <div style={{width:46,height:46,borderRadius:8,background:genBg(i),display:"flex",alignItems:"center",justifyContent:"center",fontSize:20,flexShrink:0}}>🎵</div>}
      <div style={{flex:1,minWidth:0}}>
        <div style={{fontWeight:500,fontSize:15,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{s.title}</div>
        <div style={{fontSize:13,color:G.muted,marginTop:2}}>{s.artist}{s.year?` · ${s.year}`:""}</div>
      </div>
      <span style={S.tag}>{s.genre}</span>
      <span style={{fontSize:13,color:G.muted,flexShrink:0}}>{s.duration}</span>
      <button onClick={e=>{e.stopPropagation();onPick();}}
        style={{padding:"6px 16px",borderRadius:20,fontSize:13,fontWeight:500,cursor:"pointer",fontFamily:"inherit",border:`1px solid ${active?G.accent:G.border2}`,background:active?G.accent:"transparent",color:active?"#fff":G.accent,flexShrink:0,transition:"all .18s"}}>
        {active?"✓ Selected":"Select"}
      </button>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   RECORD SCREEN
══════════════════════════════════════════════════════════════════════════ */
function RecordScreen({song:s,lyrics,lStatus,onBack,onEval,aErr,prefillUpload,clearPrefill}){
  const [blob, setBlob] = useState(null);
  const [file, setFile] = useState(null);
  const [drag, setDrag] = useState(false);
  const [sungText, setSung] = useState("");
  // UI mode: 'record' or 'upload'
  const [mode, setMode] = useState(null);
  // recorder state: 'idle' | 'rec' | 'done'
  const [recSt, setRecSt] = useState("idle");
  // recording timer (seconds)
  const [timer, setTimer] = useState(0);

  // If App provides a recorded blob after a decode failure, switch to upload mode and prefill it
  useEffect(()=>{
    if(prefillUpload && prefillUpload.blob){
      setMode("upload");
      setBlob(prefillUpload.blob);
      setFile(null);
      clearPrefill && clearPrefill();
    }
  },[prefillUpload, clearPrefill]);

  const mrRef = useRef(null);
  const chunksRef = useRef([]);
  const timerRef = useRef(null);
  const canvRef = useRef(null);
  const animRef = useRef(null);
  const srRef = useRef(null);

  const [interim, setInterim] = useState("");
  const [showLyr, setShowLyr] = useState(false);

  const startSR=()=>{
    const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
    if(!SR) return;
    const sr=new SR(); sr.continuous=true; sr.interimResults=true; sr.lang="en-US";
    let final="";
    sr.onresult=e=>{
      let itr="";
      for(let i=e.resultIndex;i<e.results.length;i++){
        if(e.results[i].isFinal){ final+=e.results[i][0].transcript+" "; }
        else itr+=e.results[i][0].transcript;
      }
      setSung(final.trim()); setInterim(itr);
    };
    sr.onerror=()=>{};
    sr.start(); srRef.current=sr;
  };
  const stopSR=()=>{try{srRef.current?.stop();}catch{} setInterim("");};

  const startRec=async()=>{
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:true,video:false});
      const actx=new(window.AudioContext||window.webkitAudioContext)();
      const analyser=actx.createAnalyser(); analyser.fftSize=512;
      actx.createMediaStreamSource(stream).connect(analyser);
      drawWave(analyser);
      const mr=new MediaRecorder(stream,{mimeType:MediaRecorder.isTypeSupported("audio/webm;codecs=opus")?"audio/webm;codecs=opus":"audio/webm"});
      chunksRef.current=[];
      mr.ondataavailable=e=>e.data.size>0&&chunksRef.current.push(e.data);
      mr.onstop=()=>{ setBlob(new Blob(chunksRef.current,{type:"audio/webm"})); stream.getTracks().forEach(t=>t.stop()); actx.close(); };
      mr.start(100); mrRef.current=mr;
      setSung(""); setInterim(""); setRecSt("rec"); setTimer(0);
      timerRef.current=setInterval(()=>setTimer(p=>p+1),1000);
      startSR();
    }catch(e){ alert("Mic access denied — please allow microphone in browser settings."); }
  };

  const stopRec=()=>{
    mrRef.current?.stop(); clearInterval(timerRef.current);
    cancelAnimationFrame(animRef.current); stopSR(); setRecSt("done");
  };

  const drawWave=analyser=>{
    const cv=canvRef.current; if(!cv) return;
    const ctx=cv.getContext("2d"); cv.width=cv.offsetWidth; cv.height=cv.offsetHeight;
    const buf=new Uint8Array(analyser.frequencyBinCount);
    const draw=()=>{
      animRef.current=requestAnimationFrame(draw);
      analyser.getByteTimeDomainData(buf);
      ctx.clearRect(0,0,cv.width,cv.height);
      const grad=ctx.createLinearGradient(0,0,cv.width,0);
      grad.addColorStop(0,G.accent); grad.addColorStop(1,G.accent2);
      ctx.beginPath(); ctx.strokeStyle=grad; ctx.lineWidth=2.5;
      buf.forEach((v,i)=>{ const y=(v/128)*cv.height/2; i===0?ctx.moveTo(0,y):ctx.lineTo(i*(cv.width/buf.length),y); });
      ctx.stroke();
      const freqBuf=new Uint8Array(analyser.frequencyBinCount);
      analyser.getByteFrequencyData(freqBuf);
      const bw=cv.width/32;
      for(let i=0;i<32;i++){
        const h=(freqBuf[i*2]/255)*cv.height*0.4;
        ctx.fillStyle=`rgba(168,85,247,${0.3+freqBuf[i*2]/500})`;
        ctx.fillRect(i*bw,cv.height-h,bw-2,h);
      }
    }; draw();
  };

  const handleFile=f=>{ if(!f) return; setFile(f); setBlob(new Blob([f],{type:f.type})); };
  const fmt=t=>`${Math.floor(t/60)}:${(t%60<10?"0":"")+(t%60)}`;

  return(
    <div style={S.page}>
      <div onClick={onBack} style={{display:"flex",alignItems:"center",gap:8,color:G.muted,cursor:"pointer",fontSize:14,marginBottom:22,width:"fit-content",transition:"color .2s"}}
        onMouseEnter={e=>e.currentTarget.style.color=G.text} onMouseLeave={e=>e.currentTarget.style.color=G.muted}>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        Back to search
      </div>

      {/* Song card */}
      <div style={{...S.card,padding:"16px 20px",display:"flex",alignItems:"center",gap:16,marginBottom:14}}>
        {s.artwork?<img src={s.artwork} alt="" style={{width:60,height:60,borderRadius:12,objectFit:"cover",flexShrink:0}}/>:
          <div style={{width:60,height:60,borderRadius:12,background:genBg(0),display:"flex",alignItems:"center",justifyContent:"center",fontSize:24,flexShrink:0}}>🎵</div>}
        <div style={{flex:1,minWidth:0}}>
          <div style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:18,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{s.title}</div>
          <div style={{color:G.muted,fontSize:13,marginTop:3}}>{s.artist}{s.album?` · ${s.album}`:""}</div>
        </div>
        <span style={{...S.tag,padding:"5px 14px"}}>{s.difficulty}</span>
      </div>

      {/* Lyrics status banner */}
      <div style={{...S.card,padding:"11px 18px",marginBottom:16,display:"flex",alignItems:"center",justifyContent:"space-between",gap:12,borderLeft:`3px solid ${lStatus==="found"?G.green:lStatus==="notfound"?G.gold:G.accent}`}}>
        <div style={{display:"flex",alignItems:"center",gap:10,fontSize:14}}>
          {lStatus==="loading"&&<><Spin/>Fetching lyrics for word-by-word comparison…</>}
          {lStatus==="found"&&<><span style={{color:G.green}}>✓</span><span style={{color:G.green,fontWeight:500}}>Lyrics loaded!</span><span style={{color:G.muted}}> Your singing will be compared word-for-word</span></>}
          {lStatus==="notfound"&&<>
            <span style={{color:G.gold}}>⚠</span>
            <span style={{color:G.gold}}>Lyrics not found</span>
            <span style={{color:G.muted}}> — paste them manually below to enable comparison</span>
            <button onClick={()=>openLyricsSearch(s.artist,s.title)}
              style={{...S.ghost,marginLeft:12,padding:"6px 12px",fontSize:12}}>Search web</button>
          </>}
          {lStatus==="idle"&&<span style={{color:G.muted}}>Loading lyrics…</span>}
        </div>
        {lStatus==="found"&&<button onClick={()=>setShowLyr(p=>!p)} style={{...S.ghost,padding:"4px 12px",fontSize:12}}>{showLyr?"Hide":"View Lyrics"}</button>}
      </div>

      {/* Lyrics panel */}
      {showLyr&&lyrics&&(
        <div style={{...S.card,padding:"16px 20px",marginBottom:16,maxHeight:220,overflowY:"auto"}}>
          <p style={{fontSize:11,color:G.muted,textTransform:"uppercase",letterSpacing:"1px",marginBottom:10}}>Song Lyrics — Reference</p>
          <pre style={{fontSize:13,lineHeight:1.9,color:G.text,fontFamily:"inherit",whiteSpace:"pre-wrap",margin:0}}>{lyrics}</pre>
        </div>
      )}

      {aErr&&<div style={{background:"rgba(239,68,68,0.08)",border:"1px solid rgba(239,68,68,0.25)",borderRadius:12,padding:"13px 18px",marginBottom:16,color:G.red,fontSize:14}}>⚠ {aErr}</div>}

      {/* Mode picker */}
      {!mode&&(
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:16,marginBottom:24}}>
          {[
            {id:"record",icon:"🎙️",title:"Record Live",badge:"Recommended",desc:"Sing into your mic. Speech recognition transcribes every word in real time for full lyrics comparison & pitch detection."},
            {id:"upload",icon:"📁",title:"Upload File",badge:"Paste lyrics to compare",desc:"Upload MP3/WAV/M4A. Full acoustic analysis runs on your file. Paste the lyrics you sang to enable word-by-word comparison."}
          ].map(opt=>(
            <div key={opt.id} onClick={()=>setMode(opt.id)}
              style={{...S.card,padding:26,textAlign:"center",cursor:"pointer",border:`2px solid ${G.border}`,transition:"all .22s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=G.accent;e.currentTarget.style.transform="translateY(-3px)";}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=G.border;e.currentTarget.style.transform="none";}}>
              <div style={{fontSize:36,marginBottom:10}}>{opt.icon}</div>
              <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:8,marginBottom:8}}>
                <span style={{fontFamily:"'Syne',sans-serif",fontWeight:700,fontSize:16}}>{opt.title}</span>
                <span style={{fontSize:10,padding:"2px 8px",borderRadius:10,background:opt.id==="record"?G.pill:"rgba(245,158,11,0.1)",color:opt.id==="record"?G.accent:G.gold,border:`1px solid ${opt.id==="record"?G.pillB:"rgba(245,158,11,0.2)"}`}}>{opt.badge}</span>
              </div>
              <p style={{fontSize:13,color:G.muted,lineHeight:1.65}}>{opt.desc}</p>
            </div>
          ))}
        </div>
      )}

      {/* ── RECORDER ── */}
      {mode==="record"&&(
        <div style={{maxWidth:580,margin:"0 auto"}}>
          <div style={{textAlign:"center",marginBottom:4}}>
            <span style={{fontFamily:"'Syne',sans-serif",fontSize:54,fontWeight:800,letterSpacing:-2,color:recSt==="rec"?G.accent:G.text}}>{fmt(timer)}</span>
          </div>
          <div style={{textAlign:"center",marginBottom:16,fontSize:14,display:"flex",alignItems:"center",justifyContent:"center",gap:8,color:recSt==="rec"?G.red:recSt==="done"?G.green:G.muted}}>
            {recSt==="rec"&&<span style={{width:8,height:8,borderRadius:"50%",background:G.red,display:"inline-block",animation:"pulse 1s infinite"}}/>}
            {recSt==="idle"&&"🎙 Sing the song's lyrics — speech recognition will transcribe them"}
            {recSt==="rec" &&"Recording & transcribing your voice…"}
            {recSt==="done"&&"✓ Recording complete — ready to analyze"}
          </div>

          <div style={{background:G.bg3,border:`1px solid ${G.border}`,borderRadius:14,height:110,overflow:"hidden",marginBottom:14,position:"relative"}}>
            <canvas ref={canvRef} style={{width:"100%",height:"100%"}}/>
            {recSt==="idle"&&<div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",color:G.muted2,fontSize:13}}>Waveform appears when recording starts</div>}
          </div>

          {(recSt==="rec"||recSt==="done")&&(
            <div style={{...S.card,padding:"12px 16px",marginBottom:14,border:`1px solid ${recSt==="rec"?G.accent:G.border}`,minHeight:64}}>
              <p style={{fontSize:10,color:G.muted,textTransform:"uppercase",letterSpacing:"1px",marginBottom:6}}>{recSt==="rec"?"🎙 Live Transcription":"📝 Transcribed Text"}</p>
              <p style={{fontSize:14,color:G.text,lineHeight:1.7,minHeight:20}}>
                {sungText||""}<span style={{color:G.muted2,fontStyle:"italic"}}>{interim||(!sungText&&recSt==="rec"?" listening…":"")}</span>
              </p>
            </div>
          )}

          <div style={{display:"flex",justifyContent:"center",gap:14,marginBottom:20}}>
            {recSt==="idle"&&<CBtn bg={G.red} onClick={startRec} label="Record"><svg width="20" height="20" viewBox="0 0 24 24" fill="white"><circle cx="12" cy="12" r="7"/></svg></CBtn>}
            {recSt==="rec" &&<CBtn bg="#374151" onClick={stopRec} label="Stop"><svg width="18" height="18" viewBox="0 0 24 24" fill="white"><rect x="4" y="4" width="16" height="16" rx="2"/></svg></CBtn>}
            {recSt==="done"&&<>
              <CBtn bg={G.green} onClick={()=>blob&&new Audio(URL.createObjectURL(blob)).play()} label="Playback">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="white"><polygon points="5 3 19 12 5 21 5 3"/></svg>
              </CBtn>
              <CBtn bg="#374151" onClick={()=>{setRecSt("idle");setTimer(0);setBlob(null);setSung("");setInterim("");}} label="Re-record">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5"><polyline points="1 4 1 10 7 10"/><path d="M3.51 15a9 9 0 1 0 .49-3.11"/></svg>
              </CBtn>
            </>}
          </div>

          <button onClick={()=>onEval(blob,sungText)} disabled={!blob}
            style={{...S.btn,width:"100%",padding:16,fontSize:16,opacity:blob?1:0.38,cursor:blob?"pointer":"not-allowed",letterSpacing:.3}}>
            ✦ &nbsp;Analyze My Singing
          </button>
          <button onClick={()=>setMode(null)} style={{...S.ghost,width:"100%",padding:12,fontSize:14,marginTop:10}}>← Change option</button>
          <style>{`@keyframes pulse{0%,100%{opacity:1}50%{opacity:0.25}}`}</style>
        </div>
      )}

      {/* ── UPLOADER ── */}
      {mode==="upload"&&(
        <div style={{maxWidth:560,margin:"0 auto"}}>
          {/* Drop zone */}
          <div onDragOver={e=>{e.preventDefault();setDrag(true);}} onDragLeave={()=>setDrag(false)}
            onDrop={e=>{e.preventDefault();setDrag(false);handleFile(e.dataTransfer.files[0]);}}
            onClick={()=>document.getElementById("_fi").click()}
            style={{border:`2px dashed ${drag?G.accent:G.border2}`,borderRadius:14,padding:"42px 28px",textAlign:"center",cursor:"pointer",background:drag?"rgba(168,85,247,0.04)":"transparent",transition:"all .2s"}}>
            <input id="_fi" type="file" accept="audio/*" style={{display:"none"}} onChange={e=>handleFile(e.target.files[0])}/>
            <div style={{fontSize:40,marginBottom:12}}>⬆️</div>
            <p style={{fontSize:15,marginBottom:5}}><strong style={{color:G.text}}>Drop your audio file here</strong></p>
            <p style={{fontSize:13,color:G.muted}}>or click to browse</p>
            <p style={{fontSize:12,color:G.muted2,marginTop:8}}>MP3 · WAV · M4A · OGG · max 50MB</p>
          </div>

          {/* File info */}
          {file&&(
            <div style={{...S.card,padding:"13px 18px",display:"flex",alignItems:"center",gap:14,marginTop:12}}>
              <span style={{fontSize:26}}>🎵</span>
              <div style={{flex:1,minWidth:0}}>
                <p style={{fontWeight:500,fontSize:14,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{file.name}</p>
                <p style={{fontSize:12,color:G.muted}}>{(file.size/1024/1024).toFixed(2)} MB</p>
              </div>
              <div style={{width:22,height:22,borderRadius:"50%",background:"rgba(16,185,129,0.15)",display:"flex",alignItems:"center",justifyContent:"center"}}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke={G.green} strokeWidth="3"><polyline points="20 6 9 17 4 12"/></svg>
              </div>
            </div>
          )}

          {/* ── FIX: Manual lyrics textarea ── */}
          <div style={{...S.card,padding:"16px 18px",marginTop:18,border:`1px solid ${sungText?G.accent:G.border}`}}>
            <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:10}}>
              <p style={{fontSize:11,color:sungText?G.accent:G.muted,textTransform:"uppercase",letterSpacing:"1px",fontWeight:600,margin:0}}>
                📝 Paste the lyrics you sang
                <span style={{color:G.muted2,fontSize:10,textTransform:"none",letterSpacing:0,fontWeight:400}}> — enables lyrics comparison</span>
              </p>
              {sungText&&<span style={{fontSize:11,color:G.green,flexShrink:0}}>{sungText.trim().split(/\s+/).filter(Boolean).length} words</span>}
            </div>
            <textarea
              value={sungText}
              onChange={e=>setSung(e.target.value)}
              placeholder={"Paste the lyrics you sang here…\n\nTip: copy from Google, Genius, or any lyrics site.\nEven partial lyrics will improve your score accuracy."}
              style={{width:"100%",minHeight:130,background:G.bg3,border:`1px solid ${G.border}`,borderRadius:10,color:G.text,fontFamily:"inherit",fontSize:13,lineHeight:1.8,padding:"10px 14px",resize:"vertical",outline:"none",boxSizing:"border-box"}}
            />
              <div style={{display:"flex",gap:8,marginTop:8}}>
                {navigator.clipboard && <button onClick={async()=>{
                  try{ const txt = await navigator.clipboard.readText(); if(txt) setSung(txt); else alert('Clipboard is empty or does not contain text.'); }
                  catch(e){ alert('Cannot read clipboard: please allow clipboard access or paste manually.'); }
                }} style={{...S.ghost,padding:"6px 12px",fontSize:12,borderRadius:8}}>Paste from clipboard</button>}
                <button onClick={()=>openLyricsSearch(s.artist,s.title)} style={{...S.ghost,padding:"6px 12px",fontSize:12,borderRadius:8}}>Search web</button>
              </div>
            {/* Contextual hints */}
            {lStatus==="notfound"&&(
              <p style={{fontSize:12,color:G.gold,marginTop:8,lineHeight:1.6}}>
                ⚠ Auto-fetch couldn't find lyrics for this song (common for regional &amp; Indian tracks like this one). Paste them above to unlock word-by-word comparison.
              </p>
            )}
            {lStatus==="found"&&lyrics&&!sungText&&(
              <button onClick={()=>setSung(lyrics)}
                style={{...S.ghost,padding:"6px 14px",fontSize:12,marginTop:10,borderRadius:8}}>
                ↙ Pre-fill with fetched reference lyrics
              </button>
            )}
            {!sungText&&(
              <p style={{fontSize:11,color:G.muted2,marginTop:8}}>
                Without lyrics, only acoustic analysis (pitch, rhythm, breath, tone) will run.
              </p>
            )}
          </div>

          {/* Analyze button */}
          <button onClick={()=>onEval(blob, sungText)} disabled={!blob}
            style={{...S.btn,width:"100%",padding:16,fontSize:16,marginTop:18,opacity:blob?1:0.38,cursor:blob?"pointer":"not-allowed"}}>
            ✦ &nbsp;{sungText ? "Analyze Singing + Lyrics" : "Analyze Singing (acoustic only)"}
          </button>
          <button onClick={()=>setMode(null)} style={{...S.ghost,width:"100%",padding:12,fontSize:14,marginTop:10}}>← Change option</button>
        </div>
      )}
    </div>
  );
}

// tiny helpers
let chunksRef={current:[]};
function Spin(){ return <div style={{width:14,height:14,border:`2px solid ${G.accent}`,borderTop:"2px solid transparent",borderRadius:"50%",animation:"spin .7s linear infinite",flexShrink:0}}/>; }
function CBtn({bg,onClick,label,children}){
  return(
    <button onClick={onClick} title={label}
      style={{width:64,height:64,borderRadius:"50%",background:bg,border:"none",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",transition:"transform .18s,box-shadow .18s"}}
      onMouseEnter={e=>{e.currentTarget.style.transform="scale(1.12)";e.currentTarget.style.boxShadow=`0 0 24px ${bg}66`;}}
      onMouseLeave={e=>{e.currentTarget.style.transform="scale(1)";e.currentTarget.style.boxShadow="none";}}>
      {children}
    </button>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   LOADING SCREEN
══════════════════════════════════════════════════════════════════════════ */
function LoadingScreen(){
  const steps=["Decoding audio waveform","Running YIN pitch detection","Measuring RMS energy & breath","Analysing tone clarity (ZCR)","Comparing lyrics word-by-word","Computing pronunciation score","Generating full vocal report"];
  const [act,setAct]=useState(0);
  useEffect(()=>{ const id=setInterval(()=>setAct(p=>Math.min(p+1,steps.length-1)),550); return()=>clearInterval(id); },[]);
  return(
    <div style={{display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",minHeight:"72vh",textAlign:"center",padding:32}}>
      <div style={{width:80,height:80,borderRadius:"50%",background:`linear-gradient(135deg,${G.accent},${G.accent2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:36,marginBottom:24,animation:"pulse2 1.5s ease-in-out infinite",boxShadow:`0 0 40px ${G.accent}44`}}>🎤</div>
      <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,marginBottom:8,letterSpacing:-0.5}}>Analyzing Your Voice</h2>
      <p style={{color:G.muted,fontSize:15,marginBottom:28,fontWeight:300}}>Running real acoustic + lyrics analysis…</p>
      <div style={{width:320,height:5,background:G.border,borderRadius:3,overflow:"hidden",marginBottom:28}}>
        <div style={{height:"100%",background:`linear-gradient(90deg,${G.accent},${G.green})`,borderRadius:3,transition:"width .55s ease",width:`${((act+1)/steps.length)*100}%`}}/>
      </div>
      <div style={{display:"flex",flexDirection:"column",gap:9,textAlign:"left"}}>
        {steps.map((s,i)=>(
          <div key={s} style={{fontSize:13,color:i<act?G.green:i===act?G.text:G.muted2,display:"flex",alignItems:"center",gap:10,transition:"color .3s"}}>
            <span style={{width:16,textAlign:"center"}}>{i<act?"✓":i===act?"⟳":"◌"}</span>{s}
          </div>
        ))}
      </div>
      <style>{`@keyframes pulse2{0%,100%{transform:scale(1)}50%{transform:scale(1.08)}}`}</style>
    </div>
  );
}

/* ══════════════════════════════════════════════════════════════════════════
   RESULTS SCREEN
══════════════════════════════════════════════════════════════════════════ */
function ResultsScreen({song:s,R,onNew,onRetry}){
  const lr  = R.lyricsResult;
  const sc  = v => v>=78?G.green:v>=58?G.gold:G.red;
  const circ= 2*Math.PI*72;
  const gradeStyle={
    S:[G.gold,"rgba(245,158,11,0.15)","rgba(245,158,11,0.4)"],
    A:[G.green,"rgba(16,185,129,0.1)","rgba(16,185,129,0.3)"],
    B:[G.accent,"rgba(168,85,247,0.1)","rgba(168,85,247,0.3)"],
    C:[G.gold,"rgba(245,158,11,0.08)","rgba(245,158,11,0.2)"],
    D:[G.red,"rgba(239,68,68,0.08)","rgba(239,68,68,0.2)"],
  };
  const [gc,gbg,gbrd]=gradeStyle[R.grade]||gradeStyle.C;

  const radarData=[
    {m:"Pitch",    v:R.pitch},
    {m:"Tone",     v:R.tone},
    {m:"Rhythm",   v:R.rhythm},
    {m:"Breath",   v:R.breath},
    {m:"Emotion",  v:R.emotion},
    ...(R.wordAcc!=null?[{m:"Lyrics",v:R.wordAcc}]:[]),
  ];

  const statCards=[
    ["Pitch",    R.pitch,   "Accuracy"],
    ["Tone",     R.tone,    "Clarity"],
    ["Rhythm",   R.rhythm,  "Consistency"],
    ["Breath",   R.breath,  "Control"],
    ["Emotion",  R.emotion, "Expression"],
    ["Overall",  R.score,   "Score"],
    ...(R.wordAcc!=null?[["Words",R.wordAcc,"Accuracy"]]:[]),
    ...(R.pronScore!=null?[["Pronunciation",R.pronScore,"Score"]]:[]),
  ];

  const tips=[
    {h:"Sing the Correct Lyrics",   p:"Word accuracy is the single biggest factor. Read through the lyrics once before recording. Even partial lyrics knowledge jumps your score 10–20%."},
    {h:"Match Pitch to the Track",  p:"Play the song quietly in headphones while recording. Pitch-matching a familiar melody dramatically improves your pitch stability score."},
    {h:"Breathe Diaphragmatically", p:"Breathe from the belly, not the chest. Deeper breath support keeps your voice steady and reduces the silence gaps that hurt your score."},
    {h:"Enunciate Clearly",         p:"Speech recognition needs clear consonants. Mumbling or over-sustaining vowels causes words to be missed in the transcription."},
    {h:"Warm Up First",             p:"5 minutes of lip trills and humming before recording reduces pitch drift and makes your tone measurably cleaner."},
  ];

  const feedbackText=()=>{
    const ps = R.score;
    let base = ps>=80 ? `Outstanding performance of "${s.title}"! Your acoustic profile is strong across all measured dimensions.`
      : ps>=65 ? `Good effort on "${s.title}". Your performance shows clear strengths in some areas and targeted areas to improve.`
      : `Your recording of "${s.title}" gives you a clear baseline to improve from. Focus on the specific areas below.`;
    if(lr){
      base += ` Lyrics accuracy: you matched ${lr.matched} of ${lr.totalRef} reference words (${lr.wordAcc}%). `;
      base += lr.wordAcc>=75 ? "Excellent lyric recall — you clearly know this song well!"
        : lr.wordAcc>=45 ? "Practice the missed words listed below until they feel natural before your next recording."
        : "Focus on memorising the lyrics first — this will have the biggest impact on your overall score.";
    } else {
      base += " Tip: paste the lyrics you sang in upload mode (or use Record Live) to unlock word accuracy and pronunciation metrics.";
    }
    if(R.voiceRatio<40) base += " Important: the analysis detected many silent gaps — make sure you sing continuously rather than pausing between phrases.";
    return base;
  };

  return(
    <div style={{...S.page,maxWidth:980}}>
      <div onClick={onNew} style={{display:"flex",alignItems:"center",gap:8,color:G.muted,cursor:"pointer",fontSize:14,marginBottom:26,width:"fit-content",transition:"color .2s"}}
        onMouseEnter={e=>e.currentTarget.style.color=G.text} onMouseLeave={e=>e.currentTarget.style.color=G.muted}>
        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></svg>
        New evaluation
      </div>

      {/* Score hero */}
      <div style={{...S.card,padding:"28px 28px",display:"flex",alignItems:"center",gap:32,marginBottom:24,flexWrap:"wrap",background:`linear-gradient(135deg,${G.card},rgba(168,85,247,0.05))`,border:`1px solid rgba(168,85,247,0.15)`}}>
        <svg width="164" height="164" style={{flexShrink:0}}>
          <circle cx="82" cy="82" r="72" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="13"/>
          <circle cx="82" cy="82" r="72" fill="none" stroke="url(#sg)" strokeWidth="13" strokeLinecap="round"
            strokeDasharray={circ} strokeDashoffset={circ*(1-R.score/100)} transform="rotate(-90 82 82)"
            style={{transition:"stroke-dashoffset 1.6s cubic-bezier(.4,0,.2,1)"}}/>
          <defs>
            <linearGradient id="sg" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor={G.accent}/><stop offset="100%" stopColor={G.green}/>
            </linearGradient>
          </defs>
          <text x="82" y="78" textAnchor="middle" fill={G.text} fontFamily="'Syne',sans-serif" fontSize="40" fontWeight="800">{R.score}</text>
          <text x="82" y="98" textAnchor="middle" fill={G.muted} fontFamily="'DM Sans',sans-serif" fontSize="12">out of 100</text>
        </svg>

        <div style={{flex:1,minWidth:220}}>
          <div style={{display:"inline-flex",alignItems:"center",justifyContent:"center",fontFamily:"'Syne',sans-serif",fontSize:36,fontWeight:800,width:68,height:68,borderRadius:14,background:gbg,color:gc,border:`2px solid ${gbrd}`,marginBottom:14}}>{R.grade}</div>
          <h2 style={{fontFamily:"'Syne',sans-serif",fontSize:24,fontWeight:800,letterSpacing:-0.8,marginBottom:6}}>
            {R.score>=85?"Impressive Performance!":R.score>=70?"Solid Performance":R.score>=55?"Keep Practicing":"Needs Improvement"}
          </h2>
          <p style={{color:G.muted,fontSize:14,marginBottom:14}}>{s.title} — {s.artist}</p>
          <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
            {lr&&<span style={{fontSize:12,padding:"4px 12px",borderRadius:20,background:"rgba(16,185,129,0.1)",border:"1px solid rgba(16,185,129,0.25)",color:G.green}}>✓ Lyrics compared · {lr.matched}/{lr.totalRef} words</span>}
            {!lr&&<span style={{fontSize:12,padding:"4px 12px",borderRadius:20,background:"rgba(245,158,11,0.08)",border:"1px solid rgba(245,158,11,0.2)",color:G.gold}}>⚠ No lyrics comparison (lyrics unavailable or upload mode)</span>}
            <span style={{fontSize:12,padding:"4px 12px",borderRadius:20,background:G.pill,border:`1px solid ${G.pillB}`,color:G.accent}}>🎵 {R.voiceRatio}% voice activity</span>
            <span style={{fontSize:12,padding:"4px 12px",borderRadius:20,background:G.pill,border:`1px solid ${G.pillB}`,color:G.accent}}>🎼 Pitch stability {R.pitchStability}%</span>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(118px,1fr))",gap:10,marginBottom:26}}>
        {statCards.map(([l,v,sub])=>(
          <div key={l} style={{...S.card,padding:"14px 16px"}}>
            <p style={{fontSize:10,textTransform:"uppercase",letterSpacing:"1.5px",color:G.muted,marginBottom:5}}>{l}</p>
            <p style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,color:sc(v)}}>{v}%</p>
            <p style={{fontSize:11,color:G.muted2,marginTop:2}}>{sub}</p>
          </div>
        ))}
      </div>

      {/* Lyrics comparison */}
      {lr&&(
        <>
          <p style={S.h3}>📝 Lyrics Comparison</p>
          <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fit,minmax(160px,1fr))",gap:12,marginBottom:18}}>
            {[
              {l:"Words Sung",      v:`${lr.totalSung}`,  sub:"detected",                         c:G.accent},
              {l:"Words Matched",   v:`${lr.matched}`,    sub:`out of ${lr.totalRef} in reference`,c:G.green},
              {l:"Word Accuracy",   v:`${lr.wordAcc}%`,   sub:"lyrics match percentage",          c:sc(lr.wordAcc)},
              {l:"Pronunciation",   v:`${lr.pronScore}%`, sub:"clarity & coverage",               c:sc(lr.pronScore)},
            ].map(c=>(
              <div key={c.l} style={{...S.card,padding:"14px 18px"}}>
                <p style={{fontSize:10,textTransform:"uppercase",letterSpacing:"1px",color:G.muted,marginBottom:6}}>{c.l}</p>
                <p style={{fontFamily:"'Syne',sans-serif",fontSize:26,fontWeight:800,color:c.c}}>{c.v}</p>
                <p style={{fontSize:11,color:G.muted2,marginTop:3}}>{c.sub}</p>
              </div>
            ))}
          </div>

          <div style={{...S.card,padding:"16px 20px",marginBottom:14}}>
            <div style={{display:"flex",justifyContent:"space-between",fontSize:12,color:G.muted,marginBottom:8}}>
              <span>Word match accuracy</span><span style={{color:sc(lr.wordAcc),fontWeight:600}}>{lr.wordAcc}%</span>
            </div>
            <div style={{height:10,background:G.bg3,borderRadius:5,overflow:"hidden"}}>
              <div style={{height:"100%",width:`${lr.wordAcc}%`,background:`linear-gradient(90deg,${G.accent},${G.green})`,borderRadius:5,transition:"width 1.3s ease"}}/>
            </div>
          </div>

          {lr.wordDiff&&lr.wordDiff.length>0&&(
            <div style={{...S.card,padding:"16px 20px",marginBottom:14}}>
              <p style={{fontSize:11,color:G.muted,textTransform:"uppercase",letterSpacing:"1px",marginBottom:12}}>Word-by-Word Comparison <span style={{color:G.muted2,fontSize:10}}>(green=matched · red=missed)</span></p>
              <div style={{display:"flex",flexWrap:"wrap",gap:6}}>
                {lr.wordDiff.slice(0,60).map((w,i)=>(
                  <span key={i} style={{padding:"4px 10px",borderRadius:6,fontSize:13,
                    background:w.status==="ok"?"rgba(16,185,129,0.12)":"rgba(239,68,68,0.1)",
                    border:`1px solid ${w.status==="ok"?"rgba(16,185,129,0.28)":"rgba(239,68,68,0.22)"}`,
                    color:w.status==="ok"?G.green:G.red}}>
                    {w.word}
                  </span>
                ))}
                {lr.wordDiff.length>60&&<span style={{color:G.muted2,fontSize:12,alignSelf:"center"}}>+{lr.wordDiff.length-60} more</span>}
              </div>
            </div>
          )}

          {lr.missed.length>0&&(
            <div style={{...S.card,padding:"16px 20px",marginBottom:14}}>
              <p style={{fontSize:11,color:G.red,textTransform:"uppercase",letterSpacing:"1px",marginBottom:10}}>✗ Missed Words — Practice These ({lr.missed.length})</p>
              <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                {lr.missed.map((w,i)=>(
                  <span key={i} style={{padding:"5px 13px",borderRadius:8,fontSize:13,background:"rgba(239,68,68,0.1)",border:"1px solid rgba(239,68,68,0.25)",color:G.red}}>{w}</span>
                ))}
              </div>
            </div>
          )}

          {lr.extra.length>0&&(
            <div style={{...S.card,padding:"16px 20px",marginBottom:20}}>
              <p style={{fontSize:11,color:G.gold,textTransform:"uppercase",letterSpacing:"1px",marginBottom:10}}>⚠ Extra / Wrong Words ({lr.extra.length})</p>
              <div style={{display:"flex",flexWrap:"wrap",gap:8}}>
                {lr.extra.map((w,i)=>(
                  <span key={i} style={{padding:"5px 13px",borderRadius:8,fontSize:13,background:"rgba(245,158,11,0.08)",border:"1px solid rgba(245,158,11,0.2)",color:G.gold}}>{w}</span>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {/* Radar */}
      <p style={S.h3}>📊 Performance Radar</p>
      <div style={{...S.card,padding:"20px 10px",marginBottom:22,display:"flex",justifyContent:"center"}}>
        <ResponsiveContainer width="100%" height={250}>
          <RadarChart data={radarData} margin={{top:10,right:30,bottom:10,left:30}}>
            <PolarGrid stroke={G.border2}/>
            <PolarAngleAxis dataKey="m" tick={{fill:G.muted,fontSize:12}}/>
            <PolarRadiusAxis angle={90} domain={[0,100]} tick={false} axisLine={false}/>
            <Radar dataKey="v" stroke={G.accent} fill={G.accent} fillOpacity={0.18} strokeWidth={2.5}/>
            <Tooltip contentStyle={{background:G.card,border:`1px solid ${G.border2}`,borderRadius:10,color:G.text,fontSize:12}} formatter={v=>[`${v}%`]}/>
          </RadarChart>
        </ResponsiveContainer>
      </div>

      {/* Voice activity */}
      <p style={S.h3}>🎵 Voice Activity Timeline</p>
      <div style={{...S.card,padding:"20px 18px",marginBottom:22}}>
        <p style={{fontSize:11,color:G.muted,textTransform:"uppercase",letterSpacing:"1.5px",marginBottom:14}}>Vocal energy measured across 16 equal segments of your recording</p>
        <ResponsiveContainer width="100%" height={180}>
          <LineChart data={R.voiceTimeline}>
            <XAxis dataKey="t" tick={{fill:G.muted,fontSize:10}} axisLine={false} tickLine={false}/>
            <YAxis domain={[0,100]} tick={{fill:G.muted,fontSize:10}} axisLine={false} tickLine={false} width={26}/>
            <Tooltip contentStyle={{background:G.card,border:`1px solid ${G.border2}`,borderRadius:10,color:G.text,fontSize:12}} formatter={v=>[`${v}%`,"Energy"]}/>
            <ReferenceLine y={75} stroke="rgba(16,185,129,0.22)" strokeDasharray="5 4" label={{value:"Target",fill:G.muted2,fontSize:10,position:"right"}}/>
            <Line type="monotone" dataKey="v" stroke="url(#lg2)" strokeWidth={2.5} dot={{r:3,fill:G.accent}} activeDot={{r:5}}/>
            <defs><linearGradient id="lg2" x1="0%" y1="0%" x2="100%" y2="0%"><stop offset="0%" stopColor={G.accent}/><stop offset="100%" stopColor={G.green}/></linearGradient></defs>
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Note frequency */}
      <p style={S.h3}>🎼 Note Frequency Analysis</p>
      <div style={{...S.card,padding:"20px 18px",marginBottom:22}}>
        <p style={{fontSize:11,color:G.muted,textTransform:"uppercase",letterSpacing:"1.5px",marginBottom:14}}>Notes detected in your singing via YIN autocorrelation pitch analysis</p>
        <ResponsiveContainer width="100%" height={160}>
          <BarChart data={R.noteAccuracy}>
            <XAxis dataKey="n" tick={{fill:G.muted,fontSize:11}} axisLine={false} tickLine={false}/>
            <YAxis domain={[0,100]} tick={{fill:G.muted,fontSize:10}} axisLine={false} tickLine={false} width={26}/>
            <Tooltip contentStyle={{background:G.card,border:`1px solid ${G.border2}`,borderRadius:10,color:G.text,fontSize:12}} formatter={v=>[`${v}%`,"Frequency"]}/>
            <Bar dataKey="v" radius={[5,5,0,0]}>
              {R.noteAccuracy.map((_,i)=>(
                <rect key={i} fill={i%2===0?G.accent:G.accent2}/>
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Pitch notes */}
      <p style={S.h3}>🎹 Dominant Pitch Notes</p>
      <div style={{display:"flex",flexWrap:"wrap",gap:10,marginBottom:24}}>
        {R.goodNotes.length===0&&R.problemNotes.length===0&&R.warnNotes.length===0&&<span style={{color:G.muted,fontSize:14}}>Not enough pitched audio detected — try singing more continuously.</span>}
        {R.goodNotes.map(n=><Tag key={n} color={G.green} bg="rgba(16,185,129,0.1)" border="rgba(16,185,129,0.28)">✓ {n} — strong</Tag>)}
        {R.warnNotes.map(n=><Tag key={n} color={G.gold} bg="rgba(245,158,11,0.08)" border="rgba(245,158,11,0.2)">⚠ {n} — rare</Tag>)}
        {R.problemNotes.map(n=><Tag key={n} color={G.red} bg="rgba(239,68,68,0.1)" border="rgba(239,68,68,0.25)">✗ {n} — missing</Tag>)}
      </div>

      {/* Improvement plan */}
      <p style={S.h3}>🚀 Personalised Improvement Plan</p>
      <div style={{display:"flex",flexDirection:"column",gap:11,marginBottom:26}}>
        {tips.map((t,i)=>(
          <div key={i} style={{...S.card,padding:"14px 18px",display:"flex",alignItems:"flex-start",gap:14}}>
            <div style={{width:26,height:26,borderRadius:8,background:G.pill,border:`1px solid ${G.pillB}`,color:G.accent,fontSize:12,fontWeight:700,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,marginTop:1}}>{i+1}</div>
            <div><p style={{fontWeight:600,fontSize:14,marginBottom:4}}>{t.h}</p><p style={{fontSize:13,color:G.muted,lineHeight:1.7}}>{t.p}</p></div>
          </div>
        ))}
      </div>

      {/* AI feedback */}
      <p style={S.h3}>🤖 AI Coach Feedback</p>
      <div style={{background:`linear-gradient(135deg,rgba(168,85,247,0.07),rgba(99,102,241,0.04))`,border:"1px solid rgba(168,85,247,0.18)",borderRadius:16,padding:"24px 26px",marginBottom:22}}>
        <div style={{display:"flex",alignItems:"center",gap:8,fontSize:11,textTransform:"uppercase",letterSpacing:"2px",color:G.accent,marginBottom:14,fontWeight:600}}>
          <span style={{width:7,height:7,borderRadius:"50%",background:G.accent,display:"inline-block",animation:"pulse3 1.8s infinite"}}/>
          VocalIQ AI Coach
        </div>
        <p style={{fontSize:15,lineHeight:1.9,color:G.text,fontWeight:300}}>{feedbackText()}</p>
        <style>{`@keyframes pulse3{0%,100%{opacity:1;transform:scale(1)}50%{opacity:.4;transform:scale(1.3)}}`}</style>
      </div>

      <button onClick={onRetry} style={{...S.ghost,width:"100%",padding:14,fontSize:15,marginBottom:10}}>↺ &nbsp;Try Again with Same Song</button>
      <button onClick={onNew}   style={{...S.ghost,width:"100%",padding:14,fontSize:15}}>🎵 &nbsp;Choose a New Song</button>
    </div>
  );
}

function Tag({color,bg,border,children}){
  return <span style={{padding:"7px 14px",borderRadius:10,fontSize:13,fontWeight:500,background:bg,border:`1px solid ${border}`,color}}>{children}</span>;
}


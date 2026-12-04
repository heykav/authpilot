"use client";
import { useEffect, useMemo, useState } from "react";
import { Blocks, Check, ChevronRight, CircleAlert, Clock3, ExternalLink, FileCheck2, Github, Link2, LoaderCircle, Search, ShieldCheck, Sparkles, Waypoints } from "lucide-react";
import { Guide, guides } from "@/lib/guides";

type Run = {id:string;target:string;title:string;investigatedAt:string;durationMs:number;status:string;signals:string[];links:string[];claims:{claim:string;source:string;status:string}[];next:string;error?:string};
const cn=(...v:(string|false|undefined)[])=>v.filter(Boolean).join(" ");

export default function AuthPilot({ initialSlug }: { initialSlug?: string }) {
  const [selected,setSelected]=useState<Guide|undefined>(()=>guides.find(g=>g.slug===initialSlug));
  const [query,setQuery]=useState("");
  const [target,setTarget]=useState("");
  const [running,setRunning]=useState(false);
  const [run,setRun]=useState<Run|null>(null);
  const [completed,setCompleted]=useState<Record<string,boolean>>({});
  const filtered=useMemo(()=>guides.filter(g=>`${g.name} ${g.domain}`.toLowerCase().includes(query.toLowerCase())),[query]);
  useEffect(()=>{queueMicrotask(()=>{try{setCompleted(JSON.parse(localStorage.getItem("authpilot-progress")||"{}"));const saved=localStorage.getItem("authpilot-last-run");if(saved)setRun(JSON.parse(saved));}catch{}})},[]);
  const toggle=(key:string)=>{const next={...completed,[key]:!completed[key]};setCompleted(next);localStorage.setItem("authpilot-progress",JSON.stringify(next));};
  async function investigate(override?:string){const value=override||target;setRunning(true);setRun(null);try{const res=await fetch("/api/research",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({target:value})});const data=await res.json();if(!res.ok)throw new Error(data.error||"Investigation failed");setRun(data);localStorage.setItem("authpilot-last-run",JSON.stringify(data));}catch(e){setRun({error:e instanceof Error?e.message:"Investigation failed"} as Run);}finally{setRunning(false)}}
  const runDemo=()=>{const demo="docs.composio.dev/docs/authentication";setTarget(demo);void investigate(demo)};
  const share=async()=>{await navigator.clipboard.writeText(`${location.origin}/guides/${selected?.slug}`)};
  const openGuide=(guide:Guide)=>{history.pushState({},"",`/guides/${guide.slug}`);setSelected(guide)};
  const closeGuide=()=>{history.pushState({},"","/");setSelected(undefined)};
  if(selected) return <GuideView guide={selected} onBack={closeGuide} completed={completed} toggle={toggle} share={share}/>;
  return <div className="shell">
    <aside className="sidebar">
      <div className="brand"><div className="mark"><Waypoints size={19}/></div><span>AuthPilot</span><span className="beta">BETA</span></div>
      <nav><a className="active"><Blocks/>Guides</a><a href="#research"><Sparkles/>Research an app</a><a href="#methodology"><FileCheck2/>How evidence works</a></nav>
      <div className="side-foot"><div className="composio">Built as a product extension for<br/><b>Composio</b></div><span className="repo-pending"><Github/>Repository ready locally</span></div>
    </aside>
    <main className="main">
      <div className="product-topbar"><span>AuthPilot</span><div><span className="top-status"><i/>Live</span></div></div>
      <header><div><span className="eyebrow">OAUTH SETUP, MADE CLEAR</span><h1>What app are you<br/>trying to connect?</h1><p>Get the right setup path, likely blockers, and verified next steps.</p></div></header>
      <DecisionEngine/>
      <section><div className="section-head"><div><h2>Choose an app</h2><p>Open a ready-to-use guide or investigate a different provider below.</p></div><label className="search"><Search/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search apps"/></label></div>
        <div className="cards">{filtered.map(g=><button className="guide-card" key={g.slug} onClick={()=>openGuide(g)}><div className="card-top"><span className="app-icon" style={{background:g.accent}}>{g.initials}</span><span className={cn("difficulty",g.difficulty.toLowerCase())}>{g.difficulty}</span></div><h3>{g.name}</h3><p>{g.summary}</p><div className="stats"><span><Clock3/> {g.effort} active</span><span><ShieldCheck/> {g.evidence.filter(e=>e.status==="verified").length} verified claims</span></div><div className="open">Open readiness guide <ChevronRight/></div></button>)}</div>
      </section>
      <section id="research" className="research"><div className="research-copy"><span className="eyebrow">LIVE, KEYLESS INVESTIGATION</span><h2>Investigate an unfamiliar provider.</h2><p>AuthPilot fetches the public provider website, detects authorization and developer-documentation signals, and records exactly what was tested. It does not invent approval requirements.</p><button className="demo-button" disabled={running} onClick={runDemo}><Sparkles/> Run reviewer demo</button><div className="limitations"><CircleAlert/><span><b>Honest boundary</b> — this preview does not have a web-search or LLM API key. Give it a provider domain or direct documentation URL; deeper claims remain explicitly unverified.</span></div></div><div className="research-panel"><label>Provider website</label><div className="target-input"><input value={target} onChange={e=>setTarget(e.target.value)} onKeyDown={e=>e.key==="Enter"&&investigate()} placeholder="example.com or docs.example.com/oauth"/><button disabled={running||target.length<3} onClick={()=>void investigate()}>{running?<LoaderCircle className="spin"/>:<Sparkles/>}{running?"Investigating…":"Investigate"}</button></div>{run&&<ResearchResult run={run}/>}</div></section>
      <section id="methodology" className="method"><div><span className="eyebrow">EVIDENCE METHOD</span><h2>A guide is only as useful as its uncertainty is visible.</h2></div><div className="method-grid"><div><b className="dot verified"/> <strong>Verified</strong><p>Claim is backed by a linked first-party source.</p></div><div><b className="dot tested"/> <strong>Tested</strong><p>AuthPilot actually fetched or observed the stated surface.</p></div><div><b className="dot estimated"/> <strong>Estimated</strong><p>Product judgment, never presented as a provider SLA.</p></div><div><b className="dot unknown"/> <strong>Unverified</strong><p>Unknown stays unknown until a human or source resolves it.</p></div></div></section>
      <footer><span>AuthPilot · focused take-home vertical slice</span><span>No secrets stored · No approvals claimed · Updated Dec 2026</span></footer>
    </main>
  </div>
}

function DecisionEngine(){
  const [needs,setNeeds]=useState({branding:false,scopes:false,scale:false,unsupported:false});
  const reasons=[needs.branding&&"your own consent-screen brand",needs.scopes&&"custom permission scopes",needs.scale&&"dedicated provider quota",needs.unsupported&&"a toolkit without managed auth"].filter(Boolean) as string[];
  const custom=reasons.length>0;
  const toggle=(key:keyof typeof needs)=>setNeeds(current=>({...current,[key]:!current[key]}));
  return <section className="decision-engine"><div className="decision-intro"><span className="eyebrow">30-SECOND DECISION</span><h2>Managed or custom OAuth?</h2><p>Toggle what your production integration actually needs.</p></div><div className="decision-options">
    <button className={needs.branding?"on":""} onClick={()=>toggle("branding")}><span>{needs.branding?<Check/>:"01"}</span><b>My branding</b></button>
    <button className={needs.scopes?"on":""} onClick={()=>toggle("scopes")}><span>{needs.scopes?<Check/>:"02"}</span><b>Custom scopes</b></button>
    <button className={needs.scale?"on":""} onClick={()=>toggle("scale")}><span>{needs.scale?<Check/>:"03"}</span><b>Dedicated quota</b></button>
    <button className={needs.unsupported?"on":""} onClick={()=>toggle("unsupported")}><span>{needs.unsupported?<Check/>:"04"}</span><b>No managed auth</b></button>
  </div><div className={cn("decision-result",custom&&"custom")}><div>{custom?<Waypoints/>:<ShieldCheck/>}<span><small>RECOMMENDED START</small><b>{custom?"Custom OAuth":"Composio managed auth"}</b></span></div><p>{custom?`Because you need ${reasons.join(", ")}.`:"No custom requirement selected. Start managed, validate demand, and avoid premature provider approval work."}</p></div></section>
}

function ResearchResult({run}:{run:Run}){if(run.error)return <div className="run error"><CircleAlert/><div><b>Investigation blocked</b><p>{run.error}</p></div></div>;return <div className="run"><div className="run-head"><span className="pulse"/><div><b>{run.title}</b><small>{run.durationMs} ms · saved in this browser</small></div><span className="run-status">{run.status.replaceAll("-"," ")}</span></div><div className="timeline"><div><Check/><span><b>Website fetched</b><small>{run.target}</small></span></div><div><Check/><span><b>{run.signals.length} authorization signals detected</b><small>{run.signals.join(", ")||"No explicit terms found"}</small></span></div><div className={run.links.length?"":"muted"}><Link2/><span><b>{run.links.length} candidate evidence links</b><small>{run.links[0]||"Direct docs URL needed"}</small></span></div></div><p className="next"><b>Next:</b> {run.next}</p>{run.links.slice(0,3).map(link=><a className="source-link" key={link} href={link} target="_blank">{new URL(link).pathname}<ExternalLink/></a>)}</div>}

function GuideView({guide,onBack,completed,toggle,share}:{guide:Guide;onBack:()=>void;completed:Record<string,boolean>;toggle:(k:string)=>void;share:()=>void}){
 const [path,setPath]=useState(0); const evidenceCount=guide.evidence.filter(e=>e.status==="verified").length;
 return <div className="guide-page"><div className="guide-nav"><button onClick={onBack}>← All integrations</button><div className="brand"><div className="mark"><Waypoints size={18}/></div>AuthPilot</div><button onClick={share}><Link2/> Copy share link</button></div><main className="guide-main"><section className="guide-hero"><div className="app-icon large" style={{background:guide.accent}}>{guide.initials}</div><div><span className="eyebrow">PRODUCTION READINESS GUIDE</span><h1>{guide.name} OAuth</h1><p>{guide.summary}</p></div><div className="audit-badge"><ShieldCheck/><b>{evidenceCount} verified claims</b><small>{guide.evidence.length} claims audited</small></div></section><div className="metric-row"><div><small>DIFFICULTY</small><b>{guide.difficulty}</b></div><div><small>ACTIVE EFFORT</small><b>{guide.effort}</b></div><div><small>EXTERNAL WAIT</small><b>{guide.wait}</b></div><div><small>COMPOSIO MANAGED</small><b>{guide.managed?"Available":"Check catalog"}</b></div></div><section className="recommend"><div><Sparkles/><span><small>AUTH STRATEGY</small><b>{guide.decision}</b></span></div></section><section className="scope"><h2>The branch that changes the answer</h2><p>{guide.scopeNote}</p><div className="path-tabs">{guide.paths.map((p,i)=><button className={i===path?"active":""} onClick={()=>setPath(i)} key={p.label}>{p.label}<small>{p.when}</small></button>)}</div><div className="checklist">{guide.paths[path].steps.map((step,i)=>{const key=`${guide.slug}-${path}-${i}`;return <button className={completed[key]?"done":""} onClick={()=>toggle(key)} key={step}><span>{completed[key]?<Check/>:i+1}</span><b>{step}</b><small>{i===guide.paths[path].steps.length-1?"Human review point":"Agent can prepare or verify"}</small></button>})}</div></section><section><div className="section-head"><div><h2>Likely blockers</h2><p>Resolve these before promising a launch date.</p></div></div><div className="blockers">{guide.blockers.map(b=><div key={b.title}><CircleAlert/><span><b>{b.title}</b><p>{b.detail}</p><small>→ {b.action}</small></span></div>)}</div></section><section className="evidence"><div className="section-head"><div><h2>Claim-level evidence</h2><p>Provider facts are separated from AuthPilot estimates.</p></div><span>{evidenceCount}/{guide.evidence.length} first-party verified</span></div>{guide.evidence.map((e,i)=><div className="evidence-row" key={e.claim}><span>{String(i+1).padStart(2,"0")}</span><div><p>{e.claim}</p><a href={e.url} target={e.url.startsWith("http")?"_blank":undefined}>{e.source} {e.url.startsWith("http")&&<ExternalLink/>}</a></div><b className={e.status}>{e.status}</b></div>)}</section></main></div>
}

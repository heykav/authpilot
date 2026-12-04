import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getCloudflareContext } from "@opennextjs/cloudflare";

const Input = z.object({ target: z.string().min(3).max(300) });
const oauthTerms = /oauth|openid|authorization|developer|api|integration/i;
const safeSentence = z.string().min(20).max(400).refine(value=>/^[\p{L}\p{N}]/u.test(value)&&!/[{}<>]/.test(value));
const AiAnalysis = z.object({summary:safeSentence,authPath:z.enum(["managed-first","custom-likely","unknown"]),activeEffort:z.enum(["under 1 hour","1–3 hours","half day","one day+","unknown"]),blocker:safeSentence.max(220),confidence:z.number().int().min(0).max(100)});
type AiBinding = {run:(model:string,input:Record<string,unknown>)=>Promise<unknown>};

async function analyzeWithAi(title:string,url:string,text:string,links:string[]){
  try{
    const {env}=getCloudflareContext() as unknown as {env:{AI?:AiBinding}};
    if(!env.AI)return null;
    const schema={type:"object",additionalProperties:false,properties:{summary:{type:"string",minLength:20,maxLength:400},authPath:{type:"string",enum:["managed-first","custom-likely","unknown"]},activeEffort:{type:"string",enum:["under 1 hour","1–3 hours","half day","one day+","unknown"]},blocker:{type:"string",minLength:20,maxLength:220},confidence:{type:"integer",minimum:0,maximum:100}},required:["summary","authPath","activeEffort","blocker","confidence"]};
    const result=await env.AI.run("@cf/meta/llama-3.3-70b-instruct-fp8-fast",{messages:[{role:"system",content:"You are AuthPilot's evidence analyst. Use only supplied evidence. Never invent scopes, approval requirements, review durations, or provider policy. If evidence is insufficient, say unknown. Return only requested JSON."},{role:"user",content:`Provider: ${title}\nURL: ${url}\nCandidate links: ${links.join("\n")}\nPublic page text:\n${text.slice(0,12000)}`}],response_format:{type:"json_schema",json_schema:{name:"authpilot_analysis",strict:true,schema}},max_tokens:450,temperature:0}) as {response?:unknown};
    const candidate=typeof result.response==="string"?JSON.parse(result.response):result.response;
    const parsed=AiAnalysis.parse(candidate);
    if(parsed.confidence<20)return null;
    return parsed;
  }catch{return null;}
}

function normalizeTarget(value: string) {
  const candidate = /^https?:\/\//i.test(value) ? value : `https://${value}`;
  const url = new URL(candidate);
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("Only HTTP(S) websites can be investigated.");
  if (/^(localhost|127\.|0\.|10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/i.test(url.hostname)) throw new Error("Private network targets are not allowed.");
  return url;
}

export async function POST(request: NextRequest) {
  try {
    const { target } = Input.parse(await request.json());
    const url = normalizeTarget(target);
    const started = Date.now();
    const response = await fetch(url, { redirect:"follow", headers:{"user-agent":"AuthPilot/0.1 evidence researcher"}, signal:AbortSignal.timeout(8000) });
    const contentType = response.headers.get("content-type") || "";
    if (!response.ok || !contentType.includes("text/html")) throw new Error(`The provider website returned ${response.status || "an unsupported response"}.`);
    const html = (await response.text()).slice(0, 500_000);
    const title = html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1]?.trim() || url.hostname;
    const links = [...html.matchAll(/href=["']([^"'#]+)["']/gi)]
      .map((match) => { try { return new URL(match[1], response.url).toString(); } catch { return null; } })
      .filter((link): link is string => Boolean(link && oauthTerms.test(link)))
      .filter((link, index, all) => all.indexOf(link) === index)
      .slice(0, 8);
    const text = html.replace(/<script[\s\S]*?<\/script>/gi," ").replace(/<style[\s\S]*?<\/style>/gi," ").replace(/<[^>]+>/g," ").replace(/\s+/g," ");
    const signals = ["OAuth", "OpenID", "developer", "API", "authorization"].filter((term) => new RegExp(term,"i").test(text));
    const ai = await analyzeWithAi(title, response.url, text, links);
    return NextResponse.json({
      id: crypto.randomUUID(), target: url.toString(), finalUrl: response.url, title,
      investigatedAt: new Date().toISOString(), durationMs: Date.now() - started,
      status: links.length ? "evidence-found" : "needs-human-review", signals, links, ai,
      model: ai ? "Workers AI · Llama 3.3 70B" : "Deterministic evidence scan",
      claims: [
        {claim:`The public website was reachable and identified itself as “${title}”.`,source:response.url,status:"tested"},
        ...(links.length ? [{claim:`Found ${links.length} public link${links.length === 1 ? "" : "s"} whose URL suggests developer or authorization documentation.`,source:response.url,status:"tested"}] : []),
        {claim:"Approval requirements, exact scopes and review timelines remain unverified until the linked official documentation is reviewed.",source:response.url,status:"unverified"}
      ],
      next: ai?.blocker || (links.length ? "Review the discovered official-looking pages, then turn verified claims into a scoped guide." : "Provide a direct developer-documentation URL or take over the provider console investigation.")
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Investigation failed.";
    return NextResponse.json({error: message}, {status:400});
  }
}

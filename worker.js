// Secure Gemini gateway for YOU AI Studio. Store GEMINI_API_KEY as a Worker secret.
const cors = (origin, allowed) => ({
  "Access-Control-Allow-Origin": allowed === "*" ? "*" : (origin === allowed ? origin : allowed),
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Vary": "Origin"
});
export default {
  async fetch(request, env) {
    const origin=request.headers.get("Origin")||"";
    const allowed=env.ALLOWED_ORIGIN||"*";
    const headers=cors(origin,allowed);
    const json=(data,status=200)=>new Response(JSON.stringify(data),{status,headers:{...headers,"Content-Type":"application/json"}});
    if(request.method==="OPTIONS")return new Response(null,{headers});
    if(request.method!=="POST")return json({error:"Use POST"},405);
    if(allowed!=="*"&&origin!==allowed)return json({error:"Origin not allowed"},403);
    if(!env.GEMINI_API_KEY)return json({error:"Worker secret GEMINI_API_KEY is missing"},503);
    let body;try{body=await request.json()}catch{return json({error:"Invalid JSON"},400)}
    const prompt=typeof body.prompt==="string"?body.prompt.trim():"";
    if(!prompt||prompt.length>24000)return json({error:"Prompt required (maximum 24000 characters)"},400);
    const model=env.GEMINI_MODEL||"gemini-3.5-flash-lite";
    try{
      const upstream=await fetch("https://generativelanguage.googleapis.com/v1beta/models/"+encodeURIComponent(model)+":generateContent?key="+encodeURIComponent(env.GEMINI_API_KEY),{
        method:"POST",headers:{"Content-Type":"application/json"},
        body:JSON.stringify({contents:[{role:"user",parts:[{text:prompt}]}],generationConfig:{maxOutputTokens:2200}})
      });
      const data=await upstream.json().catch(()=>({}));
      if(!upstream.ok)return json({error:data.error?.message||"Gemini request failed",status:upstream.status},upstream.status);
      const text=data.candidates?.[0]?.content?.parts?.map(p=>p.text||"").join("").trim();
      if(!text)return json({error:"Gemini returned no text"},502);
      return json({text,model});
    }catch(e){return json({error:e.message||"Gateway request failed"},502)}
  }
};
import "jsr:@supabase/functions-js/edge-runtime.d.ts";
const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return new Response(JSON.stringify({ error: "Método não permitido." }), {
    status: 405, headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
  try {
    const apiKey = Deno.env.get("ANTHROPIC_API_KEY");
    if (!apiKey) throw new Error("O segredo ANTHROPIC_API_KEY não está configurado no Supabase.");
    const body = await req.json();
    const prompt = typeof body?.prompt === "string" ? body.prompt.trim() : "";
    const images = Array.isArray(body?.images) ? body.images : [{
      base64: body?.imageBase64, mediaType: body?.mediaType || "image/webp",
    }];
    if (!images.length || images.length > 2) {
      return new Response(JSON.stringify({ error: "Envie uma ou duas imagens da questão." }), {
        status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    for (const image of images) {
      if (typeof image?.base64 !== "string" || !image.base64 ||
          !/^image\/(jpeg|png|gif|webp)$/.test(String(image.mediaType || "")) ||
          !/^[A-Za-z0-9+/=\r\n]+$/.test(image.base64)) {
        return new Response(JSON.stringify({ error: "Uma das imagens enviadas é inválida." }), {
          status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
      if (image.base64.length > 5_500_000) {
        return new Response(JSON.stringify({ error: "Imagem muito grande para classificação." }), {
          status: 413, headers: { ...corsHeaders, "Content-Type": "application/json" },
        });
      }
    }
    const content = images.map((image: any) => ({
      type: "image",
      source: {
        type: "base64",
        media_type: image.mediaType,
        data: image.base64.replace(/\s/g, ""),
      },
    }));
    content.push({ type: "text", text: prompt || "Classifique esta questão de concurso e responda somente em JSON válido." });
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
        "content-type": "application/json",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-5-20250929",
        max_tokens: 1400,
        messages: [{ role: "user", content }],
      }),
    });
    const data = await response.json();
    if (!response.ok) {
      const message = data?.error?.message || "A API do Claude recusou a solicitação.";
      console.error("Anthropic API error", response.status, message);
      return new Response(JSON.stringify({ error: message }), {
        status: response.status, headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }
    const text = (data?.content || []).filter((part: any) => part.type === "text").map((part: any) => part.text).join("\n");
    return new Response(JSON.stringify({ text, usage: data?.usage || null, model: data?.model || null }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Erro interno ao classificar a questão.";
    return new Response(JSON.stringify({ error: message }), {
      status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
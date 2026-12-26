import "@supabase/functions-js/edge-runtime.d.ts";

Deno.serve(async (req) => {
  const corsHeaders = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers":
      "authorization, x-client-info, apikey, content-type",
  };

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return Response.json(
      { error: "Method not allowed" },
      { status: 405, headers: corsHeaders }
    );
  }

  try {
    const apiKey = Deno.env.get("RESEND_API_KEY");
    const recipient = Deno.env.get("ALLOWED_REPORT_EMAIL");

    if (!apiKey || !recipient) {
      throw new Error("Missing email configuration");
    }

    const authorization = req.headers.get("Authorization");
    const supabaseUrl = Deno.env.get("SUPABASE_URL");
    const supabaseKey = Deno.env.get("SUPABASE_ANON_KEY");

    if (!authorization || !supabaseUrl || !supabaseKey) {
      return Response.json(
        { error: "Authentication required" },
        { status: 401, headers: corsHeaders }
      );
    }

    const authResponse = await fetch(`${supabaseUrl}/auth/v1/user`, {
      headers: {
        Authorization: authorization,
        apikey: supabaseKey,
      },
    });

    if (!authResponse.ok) {
      return Response.json(
        { error: "Authentication required" },
        { status: 401, headers: corsHeaders }
      );
    }

    const user = await authResponse.json();

    if (user.email?.toLowerCase() !== recipient.toLowerCase()) {
      return Response.json(
        { error: "Not authorized" },
        { status: 403, headers: corsHeaders }
      );
    }

    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: "RetinaGuard <onboarding@resend.dev>",
        to: [recipient],
        subject: "RetinaGuard - Demo Screening Report",
        html: `
          <h2>RetinaGuard Screening Report</h2>
          <p>This is a test email from RetinaGuard.</p>
          <p>Your email integration is working successfully!</p>
          <p>No real patient information is included.</p>
        `,
      }),
    });

    if (!response.ok) {
      return Response.json(
        { error: "Email delivery failed" },
        { status: 502, headers: corsHeaders }
      );
    }

    return Response.json(
      { success: true },
      { headers: corsHeaders }
    );
  } catch (error) {
    console.error(error);

    return Response.json(
      { error: "Unable to send email" },
      { status: 500, headers: corsHeaders }
    );
  }
});

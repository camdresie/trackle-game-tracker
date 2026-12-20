
import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";
import { createClient } from "npm:@supabase/supabase-js@2";

// Initialize Resend with API key from environment variables
const resendApiKey = Deno.env.get("RESEND_API_KEY");
if (!resendApiKey) {
  console.error("RESEND_API_KEY environment variable is not set");
}

const resend = new Resend(resendApiKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface SupportEmailRequest {
  name: string;
  email?: string;
  subject: string;
  message: string;
}

const MAX_LENGTHS = { name: 100, contactEmail: 320, subject: 200, message: 5000 };

// User-supplied text goes into HTML emails, so it must be escaped
const escapeHtml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

const jsonResponse = (body: unknown, status: number) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    // Only signed-in users can send support email, and the confirmation goes
    // to their verified account address rather than one supplied in the
    // request. Otherwise anyone could use this function to send mail to
    // arbitrary addresses.
    const token = req.headers.get("Authorization")?.replace(/^Bearer\s+/i, "");
    const supabase = createClient(
      Deno.env.get("SUPABASE_URL")!,
      Deno.env.get("SUPABASE_ANON_KEY")!,
      { auth: { persistSession: false, autoRefreshToken: false } },
    );
    const { data: { user } } = token
      ? await supabase.auth.getUser(token)
      : { data: { user: null } };
    if (!user?.email) {
      return jsonResponse({ error: "Please sign in to contact support." }, 401);
    }
    const email = user.email;

    const body: SupportEmailRequest = await req.json();
    const fields = {
      name: String(body.name ?? "").trim(),
      // Shown to support as text only; never used as a recipient
      contactEmail: String(body.email ?? "").trim(),
      subject: String(body.subject ?? "").trim(),
      message: String(body.message ?? "").trim(),
    };

    // Input validation
    if (!fields.name || !fields.subject || !fields.message) {
      return jsonResponse(
        { error: "Missing required fields. Please provide name, subject and message." },
        400,
      );
    }
    for (const key of Object.keys(MAX_LENGTHS) as (keyof typeof MAX_LENGTHS)[]) {
      if (fields[key].length > MAX_LENGTHS[key]) {
        return jsonResponse({ error: `The ${key} is too long.` }, 400);
      }
    }

    const name = escapeHtml(fields.name);
    const contactEmail = escapeHtml(fields.contactEmail);
    const subject = escapeHtml(fields.subject);
    const message = escapeHtml(fields.message).replace(/\n/g, "<br/>");
    // Email subjects are plain text, but must stay on one line
    const subjectLine = fields.subject.replace(/[\r\n]+/g, " ");

    // Send email to support
    const emailResponse = await resend.emails.send({
      from: "Trackle Support <support@ontrackle.com>",
      to: ["support@ontrackle.com"],
      subject: `[Support Request] ${subjectLine}`,
      reply_to: email,
      html: `
        <h1>New Support Request</h1>
        <p><strong>From:</strong> ${name} (${escapeHtml(email)})</p>
        ${contactEmail && contactEmail !== escapeHtml(email) ? `<p><strong>Preferred contact email:</strong> ${contactEmail}</p>` : ""}
        <p><strong>Subject:</strong> ${subject}</p>
        <h2>Message:</h2>
        <p>${message}</p>
      `,
    });

    // Send confirmation email to user
    await resend.emails.send({
      from: "Trackle Support <support@ontrackle.com>",
      to: [email],
      subject: "We've received your message - Trackle Support",
      html: `
        <h1>Thank you for contacting us, ${name}!</h1>
        <p>We have received your message regarding: <strong>${subject}</strong></p>
        <p>Our support team will review your request and get back to you as soon as possible.</p>
        <p>For reference, here's a copy of your message:</p>
        <blockquote style="border-left: 4px solid #ccc; padding-left: 16px; margin: 16px 0;">
          ${message}
        </blockquote>
        <p>Best regards,<br>The Trackle Support Team</p>
      `,
    });

    return jsonResponse({ success: true, id: emailResponse.id }, 200);
  } catch (error) {
    console.error("Error in send-support-email function:", error);
    return jsonResponse({ error: "Failed to send message. Please try again later." }, 500);
  }
};

serve(handler);

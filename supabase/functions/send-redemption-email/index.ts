import { serve } from "https://deno.land/std@0.190.0/http/server.ts";
import { Resend } from "npm:resend@2.0.0";

const resend = new Resend(Deno.env.get("RESEND_API_KEY"));

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
};

interface RedemptionRequest {
  recipientName: string;
  drinksRemaining: number;
}

const handler = async (req: Request): Promise<Response> => {
  // Handle CORS preflight requests
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { recipientName, drinksRemaining }: RedemptionRequest = await req.json();

    console.log(`Processing redemption for ${recipientName}, ${drinksRemaining} drinks remaining`);

    const emailResponse = await resend.emails.send({
      from: "Gift Card App <onboarding@resend.dev>",
      to: ["nectherlouie@gmail.com"],
      subject: `🎉 Drink Redeemed - ${recipientName}`,
      html: `
        <!DOCTYPE html>
        <html>
        <head>
          <style>
            body { font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #272822; margin: 0; padding: 20px; }
            .container { max-width: 500px; margin: 0 auto; background: #3e3d32; border-radius: 12px; overflow: hidden; }
            .header { background: linear-gradient(135deg, #a6e22e 0%, #66d9ef 100%); padding: 30px; text-align: center; }
            .header h1 { color: #272822; margin: 0; font-size: 24px; }
            .content { padding: 30px; color: #f8f8f2; }
            .highlight { color: #a6e22e; font-weight: bold; font-size: 1.2em; }
            .drinks-left { background: #272822; padding: 20px; border-radius: 8px; text-align: center; margin: 20px 0; }
            .drinks-count { font-size: 48px; color: #a6e22e; font-weight: bold; }
            .footer { padding: 20px 30px; border-top: 1px solid #75715e; color: #75715e; font-size: 12px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>☕ Drink Redeemed!</h1>
            </div>
            <div class="content">
              <p>Hey there!</p>
              <p><span class="highlight">${recipientName}</span> just redeemed a drink from their gift card.</p>
              <div class="drinks-left">
                <div class="drinks-count">${drinksRemaining}</div>
                <p style="margin: 5px 0 0 0; color: #75715e;">${drinksRemaining === 1 ? 'drink' : 'drinks'} remaining</p>
              </div>
              <p>Time: ${new Date().toLocaleString()}</p>
            </div>
            <div class="footer">
              <p>Sent from your Coffee Gift Card App</p>
            </div>
          </div>
        </body>
        </html>
      `,
    });

    console.log("Email sent successfully:", emailResponse);

    return new Response(JSON.stringify({ success: true, emailResponse }), {
      status: 200,
      headers: { "Content-Type": "application/json", ...corsHeaders },
    });
  } catch (error: any) {
    console.error("Error in send-redemption-email function:", error);
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        status: 500,
        headers: { "Content-Type": "application/json", ...corsHeaders },
      }
    );
  }
};

serve(handler);

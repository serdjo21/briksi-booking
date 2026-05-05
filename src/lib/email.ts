import "server-only";
import { Resend } from "resend";

const resend = new Resend(process.env.RESEND_API_KEY);

const FROM = process.env.RESEND_FROM ?? "Briksi <noreply@briksi.rs>";
const DRY_RUN = process.env.EMAIL_DRY_RUN === "true";

type SendEmailParams = {
  to: string | string[];
  subject: string;
  react: React.ReactElement;
  attachments?: {
    filename: string;
    content: string; // base64 or plain text
  }[];
  replyTo?: string;
};

export async function sendEmail(params: SendEmailParams) {
  if (DRY_RUN) {
    console.log("📧 [DRY RUN] Email bi bio poslat:", {
      to: params.to,
      subject: params.subject,
      hasAttachments: Boolean(params.attachments?.length),
    });
    return { success: true, dryRun: true };
  }

  try {
    const { data, error } = await resend.emails.send({
      from: FROM,
      to: params.to,
      subject: params.subject,
      react: params.react,
      attachments: params.attachments,
      replyTo: params.replyTo ?? "office@briksi.rs",
    });

    if (error) {
      console.error("Email error:", error);
      return { success: false, error: error.message };
    }

    return { success: true, id: data?.id };
  } catch (err) {
    console.error("Email send exception:", err);
    return { success: false, error: "Email server error" };
  }
}
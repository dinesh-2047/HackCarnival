import { NextResponse } from "next/server";
import dbConnect from "@/lib/db";
import Team from "@/models/Team";
import nodemailer from "nodemailer";

type RecipientType = "all" | "accepted" | "rejected" | "pending" | "specific";

type AttachmentPayload = {
  name: string;
  content: string;
  type?: string;
};

type Recipient = {
  email: string;
  memberName: string;
  teamName: string;
  teamId: string;
  status: string;
};

function applyTemplate(template: string, recipient: Recipient) {
  return template
    .replace(/\{\{\s*memberName\s*\}\}/g, recipient.memberName)
    .replace(/\{\{\s*teamName\s*\}\}/g, recipient.teamName)
    .replace(/\{\{\s*teamId\s*\}\}/g, recipient.teamId)
    .replace(/\{\{\s*status\s*\}\}/g, recipient.status);
}

export async function POST(req: Request) {
  try {
    await dbConnect();
    const body = await req.json();
    const {
      subject,
      text,
      html,
      recipientType,
      specificEmail,
      attachments,
    }: {
      subject?: string;
      text?: string;
      html?: string;
      recipientType?: RecipientType;
      specificEmail?: string;
      attachments?: AttachmentPayload[];
    } = body || {};

    if (!subject || (!text && !html)) {
      return NextResponse.json({ error: "Subject and message are required" }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    const recipients: Recipient[] = [];

    if (recipientType === "specific") {
      if (!specificEmail) {
        return NextResponse.json({ error: "Specific email is required" }, { status: 400 });
      }

      recipients.push({
        email: specificEmail.toLowerCase().trim(),
        memberName: "Participant",
        teamName: "Hack Carnival",
        teamId: "N/A",
        status: "specific"
      });
    } else {
      const query: any = {};
      if (recipientType && recipientType !== "all") {
        query.status = recipientType;
      }

      const teams = await Team.find(query);

      teams.forEach((team: any) => {
        team.members.forEach((member: any) => {
          if (member?.email) {
            recipients.push({
              email: member.email.toLowerCase().trim(),
              memberName: member.name || "Participant",
              teamName: team.teamName || "Unknown Team",
              teamId: team._id.toString(),
              status: team.status || "pending"
            });
          }
        });
      });
    }

    const uniqueRecipients = Array.from(
      new Map(recipients.map((recipient) => [recipient.email, recipient])).values()
    );

    if (uniqueRecipients.length === 0) {
      return NextResponse.json({ error: "No recipients found" }, { status: 400 });
    }

    const normalizedAttachments = Array.isArray(attachments)
      ? attachments
          .filter((attachment) => attachment?.content && attachment?.name)
          .map((attachment) => ({
            filename: attachment.name,
            content: attachment.content.includes("base64,")
              ? attachment.content.split("base64,")[1]
              : attachment.content,
            encoding: "base64" as const,
            contentType: attachment.type || "application/octet-stream"
          }))
      : [];

    await Promise.all(
      uniqueRecipients.map(async (recipient) => {
        const finalText = applyTemplate(text || "", recipient);
        const finalHtml = html
          ? applyTemplate(html, recipient)
          : `<div style="font-family: Arial, sans-serif; white-space: pre-line;">${finalText.replace(/\n/g, "<br/>")}</div>`;

        await transporter.sendMail({
          from: `"Hack Carnival" <${process.env.EMAIL_USER}>`,
          to: recipient.email,
          subject,
          text: finalText,
          html: finalHtml,
          attachments: normalizedAttachments
        });
      })
    );

    return NextResponse.json({
      message: "Emails sent successfully",
      sentCount: uniqueRecipients.length,
      recipients: uniqueRecipients.map((recipient) => recipient.email)
    }, { status: 200 });

  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });        
  }
}

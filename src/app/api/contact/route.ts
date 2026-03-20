import { NextResponse } from "next/server";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const { name, email, location, message } = await req.json();

    if (!name || !email || !message) {
      return NextResponse.json(
        { error: "Missing required fields" },
        { status: 400 }
      );
    }

    const safeMessage = message
      .replace(/</g, "&lt;")
      .replace(/\n/g, "<br/>");

    const transporter = nodemailer.createTransport({
      host: "smtp.hostinger.com",
      port: 465,
      secure: true,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
      tls: {
        rejectUnauthorized: false,
      },
    });

    await transporter.verify();
    console.log("SMTP connected");

    // 📩 Email to you
    await transporter.sendMail({
      from: `"Website Enquiry" <${process.env.SMTP_USER}>`,
      to: process.env.CONTACT_RECEIVER,
      bcc: "suprabhaele@gmail.com",
      replyTo: email,
      subject: "New Project Enquiry – Suprabha Electricals",
      html: `
        <h2>New Project Enquiry</h2>
        <p><strong>Name / Organization:</strong> ${name}</p>
        <p><strong>Email:</strong> ${email}</p>
        <p><strong>Project Location:</strong> ${location || "Not provided"}</p>
        <hr />
        <p><strong>Project Details:</strong></p>
        <p>${safeMessage}</p>
      `,
    });

    // 📤 Auto-reply to user
    const autoReplyTemplate = `
<div>
  <div><br></div>

  <table align="center" width="600" style="background:#ffffff; border-radius:8px; overflow:hidden; border:1px solid #e5e5e5;">
    <tbody>

      <tr>
        <td style="background:#111111; color:#ffffff; padding:20px; text-align:center;">
          <h2 style="margin:0; color:#e11d48;"><b>Suprabha Electricals</b></h2>
          <p style="margin:5px 0 0; color:#cccccc;">Reliable Electrical Contractor</p>
        </td>
      </tr>

      <tr>
        <td style="padding:20px; color:#333333;">

          <p>Dear ${name},</p>

          <p>
            Thank you for reaching out to 
            <b style="color:#e11d48;">Suprabha Electricals</b>.
            We have received your request and our team will get back to you shortly.
          </p>

          <div style="background:#f5f5f5; padding:15px; border-radius:6px; margin:20px 0;">
            <p><strong>Submitted Details:</strong></p>
            <p><strong>Name:</strong> ${name}</p>
            <p><strong>Email:</strong> ${email}</p>
            <p><strong>Location:</strong> ${location || "Not provided"}</p>
            <p><strong>Project Details:</strong><br/>${safeMessage}</p>
          </div>

          <p>If your requirement is urgent, feel free to contact us directly using the details below.</p>

          <div style="background:#111111; color:#ffffff; padding:15px; border-radius:6px; text-align:center; margin:20px 0;">
            <b style="color:#e11d48;">Quality Work • Trusted Service • Timely Delivery</b>
          </div>

          <p>We appreciate your trust in our services.</p>

          <p>
            Regards,<br/>
            <b>Suprabha Electricals Team</b>
          </p>

        </td>
      </tr>

      <tr>
        <td style="background:#111111; padding:15px; font-size:12px; color:#cccccc; text-align:center;">
          <span style="color:#e11d48;">📞</span>
          <a href="tel:+919448075362" style="color:#cccccc; text-decoration:none;">+91-9448075362</a>
          <br>
          <span style="color:#e11d48;">📧</span>
          <a href="mailto:contact@suprabha-electricals.in" style="color:#cccccc; text-decoration:none;">contact@suprabha-electricals.in</a>
          <br>
          <span style="color:#e11d48;">🌐</span>
          <a href="https://suprabha-electricals.in" style="color:#cccccc; text-decoration:none;">suprabha-electricals.in</a>
          <br>
          <span style="color:#e11d48;">📍</span>
          Bangalore, Karnataka
          <br><br>
          <span style="color:#777777;">© 2026 Suprabha Electricals. All rights reserved.</span>
        </td>
      </tr>

    </tbody>
  </table>

  <div><br></div>
</div>
`;

    await transporter.sendMail({
      from: `"Suprabha Electricals" <${process.env.SMTP_USER}>`,
      to: email,
      bcc: "suprabhaele@gmail.com",
      subject: "We’ve received your enquiry",
      html: autoReplyTemplate,
    });

    return NextResponse.json({ success: true });

  } catch (error: any) {
    console.error("❌ Email error:", error);

    return NextResponse.json(
      { error: "Failed to send email", details: error.message },
      { status: 500 }
    );
  }
}
import { Resend } from 'resend';

const resend = new Resend(process.env.RESEND_API_KEY);

async function sendReminderEmail(
  to: string,
  subject: string,
  message: string
) {
  // Send the email using resend.emails.send()
return await resend.emails.send({
    from: 'Eventful <onboarding@resend.dev>',
    to: to,
    subject: subject,
    html: message
  });
}

export default sendReminderEmail;
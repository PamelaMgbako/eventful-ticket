import cron from 'node-cron';
import Event from '../models/Event';
import Application from '../models/application';
import sendReminderEmail from './emailService';

function startReminderScheduler() {
  cron.schedule('* * * * *', async () => {
    // Find due creator reminders and populate creator details
    const dueCreatorReminders = await Event.find({
      creatorReminderAt: { $lte: new Date() },
      creatorReminderSent: false
    }).populate('creator');

    // Find due eventee reminders and populate applicant/event details
    const dueEventeeReminders = await Application.find({
      customReminderAt: { $lte: new Date() },
      reminderSent: false
    }).populate('applicant event');

    // Send the emails
    const emailPromises = [];
    for (const event of dueCreatorReminders) {
      const creator = event.creator as unknown as { email: string; full_name: string };
      emailPromises.push(sendReminderEmail(
        creator.email,
        'Creator Reminder',
        `<p>Hello ${creator.full_name},</p><p>This is a reminder about your event "${event.title}".</p>`
      ));
    }

    for (const application of dueEventeeReminders) {
      const applicant = application.applicant as unknown as { email: string; full_name: string };
      const event = application.event as unknown as { title: string };
      emailPromises.push(sendReminderEmail(
        applicant.email,
        'Eventee Reminder',
        `<p>Hello ${applicant.full_name},</p><p>This is a reminder about your application for the event "${event.title}".</p>`
      ));
    }

    
const emailResults = await Promise.all(emailPromises);

// Check whether any result contains an error.
const hasError = emailResults.some(result => !!result.error);

// If an error exists, do not mark reminders as sent;
if (hasError) {
  console.error('Error sending some reminder emails:', emailResults);
  return; // Exit early without marking reminders as sent
}

    // Mark successfully sent reminders as sent
    const creatorUpdatePromises = dueCreatorReminders.map(event => {
      return Event.updateOne({ _id: event._id }, { $set: { creatorReminderSent: true } });
    });

    const eventeeUpdatePromises = dueEventeeReminders.map(application => {
      return Application.updateOne({ _id: application._id }, { $set: { reminderSent: true } });
    });

    await Promise.all([...creatorUpdatePromises, ...eventeeUpdatePromises]);
  });
}

export default startReminderScheduler;
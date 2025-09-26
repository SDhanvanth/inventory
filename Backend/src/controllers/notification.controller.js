import emailService from '../services/email.service.js';

export const getEmailLogs = async (req, res, next) => {
  try {
    const logs = await emailService.getEmailLogs(req.query);
    res.json(logs);
  } catch (error) {
    next(error);
  }
};

export const sendTestEmail = async (req, res, next) => {
  try {
    const { to, template } = req.body;
    
    await emailService.sendEmail({
      to,
      subject: 'Test Email',
      html: '<h1>This is a test email</h1>',
      text: 'This is a test email'
    });
    
    res.json({ message: 'Test email sent successfully' });
  } catch (error) {
    next(error);
  }
};

export default {
  getEmailLogs,
  sendTestEmail
};
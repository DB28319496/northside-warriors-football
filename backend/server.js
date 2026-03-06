const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { initDB } = require('./db');
const authRoutes = require('./routes/auth');
const playerRoutes = require('./routes/players');
const coachRoutes = require('./routes/coaches');
const scheduleRoutes = require('./routes/schedule');
const settingsRoutes = require('./routes/settings');
const uploadRoutes = require('./routes/upload');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '10mb' }));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/players', playerRoutes);
app.use('/api/coaches', coachRoutes);
app.use('/api/schedule', scheduleRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/upload', uploadRoutes);

// Contact form endpoint
app.post('/api/contact', async (req, res) => {
  const { name, title, school, division, email, phone, playerInterest, message } = req.body;

  if (!name || !email || !message || !school) {
    return res.status(400).json({ error: 'Name, email, school, and message are required.' });
  }

  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    try {
      const nodemailer = require('nodemailer');
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: parseInt(process.env.SMTP_PORT || '587'),
        secure: process.env.SMTP_SECURE === 'true',
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
      });

      await transporter.sendMail({
        from: process.env.SMTP_FROM || process.env.SMTP_USER,
        to: process.env.COACH_EMAIL || 'coach@northsidewarriors.com',
        replyTo: email,
        subject: `Recruiting Inquiry from ${name} - ${school}`,
        html: `
          <h2>New Recruiting Inquiry</h2>
          <p><strong>From:</strong> ${name}</p>
          <p><strong>Title:</strong> ${title || 'N/A'}</p>
          <p><strong>School:</strong> ${school}</p>
          <p><strong>Division:</strong> ${division || 'N/A'}</p>
          <p><strong>Email:</strong> ${email}</p>
          <p><strong>Phone:</strong> ${phone || 'N/A'}</p>
          <p><strong>Player(s) of Interest:</strong> ${playerInterest || 'N/A'}</p>
          <hr/>
          <p><strong>Message:</strong></p>
          <p>${message}</p>
        `,
      });
      return res.json({ success: true, message: 'Email sent successfully.' });
    } catch (err) {
      console.error('Email send error:', err);
      return res.status(500).json({ error: 'Failed to send email. Please try again.' });
    }
  }

  console.log('--- New Contact Submission ---');
  console.log({ name, title, school, division, email, phone, playerInterest, message });
  res.json({ success: true, message: 'Message received. Our coaching staff will respond within 24-48 hours.' });
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Initialize database then start server
initDB()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to initialize database:', err);
    process.exit(1);
  });

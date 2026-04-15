const http = require('http');
const fs = require('fs');
const path = require('path');

const PORT = process.env.PORT || 3003;
const publicDir = path.join(__dirname);

const mimeTypes = {
  '.html': 'text/html',
  '.css': 'text/css',
  '.js': 'application/javascript',
  '.json': 'application/json',
};

function getContentType(filePath) {
  return mimeTypes[path.extname(filePath).toLowerCase()] || 'application/octet-stream';
}

function createDraft({ emailType, tone, recipient, details, subject }) {
  const normalizedType = emailType.trim().toLowerCase();
  const normalizedTone = tone.trim().toLowerCase();

  const subjectMap = {
    'thank you': `Thank you, ${recipient}`,
    'thank-you': `Thank you, ${recipient}`,
    'follow up': `Following up on our recent conversation`,
    'follow-up': `Following up on our recent conversation`,
    pitch: `A new idea for ${recipient} to explore`,
    networking: `Would love to connect with you`,
    invitation: `You're invited: let's collaborate`
  };

  const generatedSubject = subjectMap[normalizedType] || `Email about ${emailType}`;
  const finalSubject = subject.trim() || generatedSubject;

  // Tone-based language variations
  const toneVariations = {
    friendly: {
      greeting: `Hi ${recipient},`,
      closing: `Best regards,`,
      style: `warm and approachable`
    },
    professional: {
      greeting: `Dear ${recipient},`,
      closing: `Sincerely,`,
      style: `polished and respectful`
    },
    confident: {
      greeting: `Hello ${recipient},`,
      closing: `Regards,`,
      style: `direct and assertive`
    },
    warm: {
      greeting: `Dear ${recipient},`,
      closing: `Warm regards,`,
      style: `kind and gracious`
    },
    creative: {
      greeting: `Hey ${recipient},`,
      closing: `Cheers,`,
      style: `playful and memorable`
    }
  };

  const toneStyle = toneVariations[normalizedTone] || {
    greeting: `Hi ${recipient},`,
    closing: `Best,`,
    style: tone
  };

  const opening = `${toneStyle.greeting}\n\nI hope this email finds you well.`;
  const bodyLines = [];

  if (normalizedType === 'thank-you' || normalizedType === 'thank you') {
    bodyLines.push(`I wanted to take a moment to express my sincere gratitude for ${details}. Your time, expertise, and support have been invaluable to me.`);
    bodyLines.push(`Working with you has been a truly positive experience, and I've learned so much from our collaboration. The insights you've shared have helped me grow both personally and professionally.`);
    bodyLines.push(`I'm excited about the opportunity to continue working together and look forward to what we can achieve in the future. Please don't hesitate to reach out if there's anything I can do to support you in return.`);
  } else if (normalizedType === 'follow-up' || normalizedType === 'follow up') {
    bodyLines.push(`I'm writing to follow up on our recent conversation about ${details}. I wanted to check in and see if you had any updates or additional thoughts on the matter.`);
    bodyLines.push(`Since our last discussion, I've been reflecting on what we talked about and I'm even more convinced that this is the right direction. I've also done some additional research and found some interesting developments that might be relevant.`);
    bodyLines.push(`I'd love to schedule a quick call to discuss this further and hear your perspective. When would be a good time for you? I'm flexible and can work around your schedule.`);
  } else if (normalizedType === 'pitch') {
    bodyLines.push(`I'm reaching out because I believe I have a compelling opportunity that aligns perfectly with ${details}. After careful consideration of your goals and current challenges, I think this could be exactly what you're looking for.`);
    bodyLines.push(`What makes this particularly exciting is the potential for immediate impact combined with long-term value. I've seen similar initiatives deliver impressive results, and I believe we can achieve even better outcomes together.`);
    bodyLines.push(`I'd love to share more details about how this could work for you. Would you be open to a brief conversation where I can walk you through the specifics and answer any questions you might have?`);
  } else if (normalizedType === 'networking') {
    bodyLines.push(`I came across your work and was genuinely impressed by ${details}. Your approach and achievements in this area really caught my attention, and I believe we share some common interests and goals.`);
    bodyLines.push(`I've been following your career with great interest, and I admire how you've navigated the challenges and opportunities in our field. Your perspective would be incredibly valuable to me as I work on similar initiatives.`);
    bodyLines.push(`I'd love the opportunity to connect and learn more about your experiences. Perhaps we could grab a coffee or have a quick virtual chat? I'm happy to travel to your location or meet online at your convenience.`);
  } else if (normalizedType === 'invitation') {
    bodyLines.push(`I'm excited to invite you to ${details}. This promises to be an engaging and valuable experience that I believe will be of great interest to you.`);
    bodyLines.push(`We've put together a comprehensive program that includes expert speakers, interactive sessions, and plenty of networking opportunities. Based on your background and interests, I think you'll find several sessions particularly relevant to your current work.`);
    bodyLines.push(`Your participation would add tremendous value to the event, and we'd be honored to have you join us. Please let me know if you'd like more details about the agenda or if there's anything specific I can help arrange for your attendance.`);
  } else {
    bodyLines.push(`I'm writing to share some important information about ${details}. This is something I believe will be of significant interest to you based on your background and current initiatives.`);
    bodyLines.push(`After careful consideration, I wanted to bring this to your attention because I see strong alignment with your goals and objectives. The timing seems particularly right for exploring this further.`);
    bodyLines.push(`I'd be happy to provide more details and discuss how this might fit into your current plans. Please let me know when would be a good time to connect and explore this opportunity together.`);
  }

  bodyLines.push(`\nThank you for your time and consideration. I look forward to hearing from you soon.`);
  bodyLines.push(`\n${toneStyle.closing}\n[Your Name]`);

  return {
    subject: finalSubject,
    body: `${opening}\n\n${bodyLines.join('\n\n')}`
  };
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(data));
}

function serveStaticFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { 'Content-Type': 'text/plain' });
      res.end('Not found');
      return;
    }

    res.writeHead(200, { 'Content-Type': getContentType(filePath) });
    res.end(data);
  });
}

const server = http.createServer((req, res) => {
  const parsedUrl = new URL(req.url, `http://${req.headers.host}`);
  const pathname = parsedUrl.pathname;

  // Add CORS headers for better compatibility
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    res.writeHead(200);
    res.end();
    return;
  }

  if (req.method === 'GET') {
    const filePath = pathname === '/' ? path.join(publicDir, 'index.html') : path.join(publicDir, pathname);

    // Security check - only serve files from public directory
    const resolvedPath = path.resolve(filePath);
    if (!resolvedPath.startsWith(publicDir)) {
      res.writeHead(403, { 'Content-Type': 'text/plain' });
      res.end('Forbidden');
      return;
    }

    serveStaticFile(res, filePath);
    return;
  }

  if (req.method === 'POST' && pathname === '/generate-email') {
    let body = '';
    req.on('data', (chunk) => {
      body += chunk;
      // Prevent too large payloads
      if (body.length > 1e6) {
        res.writeHead(413, { 'Content-Type': 'text/plain' });
        res.end('Payload too large');
        req.destroy();
        return;
      }
    });

    req.on('end', () => {
      try {
        const data = JSON.parse(body);

        // Validate required fields
        if (!data.emailType || !data.tone || !data.recipient || !data.details) {
          sendJson(res, 400, { error: 'Missing required fields: emailType, tone, recipient, details' });
          return;
        }

        const email = createDraft(data);
        console.log(`Generated email for ${data.recipient} - Type: ${data.emailType}, Tone: ${data.tone}`);
        sendJson(res, 200, email);
      } catch (error) {
        console.error('Error processing request:', error);
        sendJson(res, 400, { error: 'Invalid request body or processing error' });
      }
    });

    req.on('error', (error) => {
      console.error('Request error:', error);
      sendJson(res, 500, { error: 'Internal server error' });
    });

    return;
  }

  res.writeHead(404, { 'Content-Type': 'text/plain' });
  res.end('Not found');
});

server.listen(PORT, () => {
  console.log(`🚀 Smart Email Generator Server running at http://localhost:${PORT}`);
  console.log(`📧 Ready to generate professional emails with AI-inspired content`);
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use. Please try a different port or kill the existing process.`);
  } else {
    console.error('❌ Server error:', error);
  }
  process.exit(1);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down server gracefully...');
  server.close(() => {
    console.log('✅ Server closed');
    process.exit(0);
  });
});

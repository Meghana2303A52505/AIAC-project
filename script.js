const emailForm = document.getElementById('emailForm');
const subjectText = document.getElementById('subjectText');
const bodyText = document.getElementById('bodyText');
const copyButton = document.getElementById('copyButton');

// Capitalize months
function formatText(text) {
  return text.replace(
    /\b(january|february|march|april|may|june|july|august|september|october|november|december)\b/gi,
    m => m.charAt(0).toUpperCase() + m.slice(1)
  );
}

// Clean "leave"
function cleanLeave(details) {
  return details.replace(/\bleave\b/i, '').trim();
}

function createDraft({ emailType, tone, recipient, details, subject }) {

  details = formatText(details);

  const subjectMap = {
    leave: "Leave Request",
    "thank-you": "Thank you",
    "follow-up": "Follow up",
    invitation: "Invitation"
  };

  const finalSubject = subject || subjectMap[emailType] || "Email";

  const toneMap = {
    professional: { greet: `Dear ${recipient},`, close: "Sincerely," },
    friendly: { greet: `Hi ${recipient},`, close: "Best," }
  };

  const toneStyle = toneMap[tone] || toneMap.professional;

  let body = `${toneStyle.greet}\n\n`;

  if (emailType === "leave") {
    let clean = cleanLeave(details);

    // ✅ FIX: avoid "for for"
    if (clean.toLowerCase().startsWith("for")) {
      body += `I am writing to inform you that I will not be able to attend ${clean}.\n\n`;
    } else if (clean.toLowerCase().includes("day")) {
      body += `I am writing to inform you that I will not be able to attend for ${clean}.\n\n`;
    } else {
      body += `I am writing to inform you that I will not be able to attend ${clean}.\n\n`;
    }

    body += `Kindly grant me leave for this period. I will catch up on all missed work.\n\n`;
  }

  else if (emailType === "thank-you") {
    body += `Thank you for ${details}.\n\n`;
  }

  else if (emailType === "follow-up") {
    body += `I am writing to follow up regarding ${details}.\n\n`;
  }

  else if (emailType === "invitation") {
    body += `You are invited for ${details}.\n\n`;
  }

  body += `Thank you.\n\n${toneStyle.close}\n[Your Name]`;

  return { subject: finalSubject, body };
}

// Generate
emailForm.addEventListener('submit', (e) => {
  e.preventDefault();

  const data = {
    emailType: document.getElementById('emailType').value,
    tone: document.getElementById('tone').value,
    subject: document.getElementById('subject').value,
    recipient: document.getElementById('recipient').value,
    details: document.getElementById('details').value
  };

  const draft = createDraft(data);

  subjectText.textContent = draft.subject;
  bodyText.textContent = draft.body;
});

// Copy
copyButton.addEventListener('click', () => {
  const text = `Subject: ${subjectText.textContent}\n\n${bodyText.textContent}`;
  navigator.clipboard.writeText(text);
  alert("Copied!");
});
/**
 * Contact form endpoint for Vercel (Node.js serverless function).
 *
 * The static site is hosted on Vercel, which does not execute PHP, so the
 * browser form posts here instead. It mirrors api/send-email.php and delivers
 * notifications through Resend's HTTP API.
 *
 * Required environment variables (Vercel → Project → Settings → Environment Variables):
 *   RESEND_API_KEY
 *   RESEND_FROM_EMAIL
 *   CONTACT_TO_EMAIL   (comma-separated for multiple inboxes)
 *   SITE_NAME          (optional)
 */

const RESEND_ENDPOINT = 'https://api.resend.com/emails';

function sendJson(res, status, payload) {
    res.statusCode = status;
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.end(JSON.stringify(payload));
}

function clean(value) {
    return typeof value === 'string' ? value.trim() : '';
}

function escapeHtml(value) {
    return value
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
}

function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

module.exports = async function handler(req, res) {
    if (req.method !== 'POST') {
        res.setHeader('Allow', 'POST');
        return sendJson(res, 405, { ok: false, error: 'Method not allowed.' });
    }

    let data = req.body;
    if (typeof data === 'string') {
        try {
            data = JSON.parse(data);
        } catch {
            data = {};
        }
    }
    if (!data || typeof data !== 'object') {
        data = {};
    }

    // Keep newlines out of headers and subjects.
    const name = clean(data.name).replace(/[\r\n]+/g, ' ');
    const email = clean(data.email).replace(/[\r\n]+/g, '');
    const message = clean(data.message);
    const honeypot = clean(data.website);

    // Bots fill hidden fields — pretend everything worked.
    if (honeypot !== '') {
        return sendJson(res, 200, { ok: true, message: 'Thanks! Your message has been sent.' });
    }

    if (name === '' || name.length > 100) {
        return sendJson(res, 422, { ok: false, error: 'Please enter your name (100 characters max).' });
    }

    if (!isValidEmail(email) || email.length > 190) {
        return sendJson(res, 422, { ok: false, error: 'Please enter a valid email address.' });
    }

    if (message.length < 10 || message.length > 5000) {
        return sendJson(res, 422, { ok: false, error: 'Your message should be between 10 and 5000 characters.' });
    }

    const apiKey = process.env.RESEND_API_KEY || '';
    const from = process.env.RESEND_FROM_EMAIL || '';
    const recipients = (process.env.CONTACT_TO_EMAIL || '')
        .split(',')
        .map((address) => address.trim())
        .filter(Boolean);

    if (!apiKey || !from || recipients.length === 0) {
        console.error('Contact form is missing RESEND_API_KEY, RESEND_FROM_EMAIL or CONTACT_TO_EMAIL.');
        return sendJson(res, 500, { ok: false, error: 'Email service is not configured yet.' });
    }

    const siteName = process.env.SITE_NAME || 'Portfolio';
    const safeName = escapeHtml(name);
    const safeEmail = escapeHtml(email);
    const safeMessage = escapeHtml(message).replace(/\n/g, '<br>');

    const html = `<div style="font-family:Arial,Helvetica,sans-serif;line-height:1.6;color:#111827;max-width:600px;margin:0 auto;">
    <h2 style="margin:0 0 16px;">New message from ${escapeHtml(siteName)}</h2>
    <p style="margin:0 0 8px;"><strong>Name:</strong> ${safeName}</p>
    <p style="margin:0 0 8px;"><strong>Email:</strong> ${safeEmail}</p>
    <hr style="border:none;border-top:1px solid #e5e7eb;margin:16px 0;">
    <p style="margin:0;white-space:pre-wrap;">${safeMessage}</p>
</div>`;

    const text = `New message from ${siteName}\n\nName: ${name}\nEmail: ${email}\n\n${message}`;

    try {
        const response = await fetch(RESEND_ENDPOINT, {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${apiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                from,
                to: recipients,
                reply_to: email,
                subject: `New portfolio message from ${name}`,
                html,
                text,
            }),
        });

        if (!response.ok) {
            const details = await response.text().catch(() => '');
            console.error(`Resend send failed (${response.status}): ${details}`);
            return sendJson(res, 502, {
                ok: false,
                error: 'The email service rejected the request. Please try again later.',
            });
        }

        return sendJson(res, 200, { ok: true, message: 'Thanks! Your message has been sent.' });
    } catch (error) {
        console.error('Could not reach Resend:', error);
        return sendJson(res, 502, {
            ok: false,
            error: 'Could not reach the email service. Please try again later.',
        });
    }
};

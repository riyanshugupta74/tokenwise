import { createClient } from '@supabase/supabase-js';
import { Resend } from 'resend';
import { LeadCaptureSchema } from '../src/utils/leadSchema.ts';

const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 10;
const DUPLICATE_WINDOW_MS = 5 * 60_000;

const ipRequests = new Map<string, { count: number; resetAt: number }>();
const recentSubmissions = new Map<string, number>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = ipRequests.get(ip);
  if (!entry || now > entry.resetAt) {
    ipRequests.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_LIMIT_MAX) return false;
  entry.count += 1;
  return true;
}

function isDuplicateSubmission(email: string, reportId?: string): boolean {
  const key = `${email}::${reportId || 'none'}`;
  const now = Date.now();
  const prev = recentSubmissions.get(key);
  if (prev && now - prev < DUPLICATE_WINDOW_MS) {
    return true;
  }
  recentSubmissions.set(key, now);
  return false;
}

export interface ApiRequest {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

export interface ApiResponse {
  status: (code: number) => ApiResponse;
  json: (body: unknown) => void;
}

export default async function handler(req: ApiRequest, res: ApiResponse) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const clientIp =
    (typeof req.headers?.['x-forwarded-for'] === 'string'
      ? req.headers['x-forwarded-for'].split(',')[0].trim()
      : 'unknown') || 'unknown';

  if (!checkRateLimit(clientIp)) {
    return res.status(429).json({
      error: 'Too many requests. Please wait a minute and try again.',
    });
  }

  const contentLength = Number(req.headers?.['content-length'] ?? 0);
  if (contentLength > 16_384) {
    return res.status(413).json({ error: 'Request body too large.' });
  }

  const parsed = LeadCaptureSchema.safeParse(req.body);
  if (!parsed.success) {
    return res.status(400).json({
      error: parsed.error.issues[0]?.message || 'Invalid lead submission.',
    });
  }

  const { email, phone, companyName, jobRole, monthlySpendRange, reportId, origin, reportCsv } =
    parsed.data;

  if (isDuplicateSubmission(email, reportId)) {
    return res.status(409).json({
      error: 'A request for this email was already submitted recently.',
    });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseServiceKey) {
    return res.status(503).json({
      error: 'Database is not configured on the server.',
    });
  }

  const supabase = createClient(supabaseUrl, supabaseServiceKey);

  const isUuid =
    typeof reportId === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reportId);

  // Store lead in Supabase (insert-only; no .select() needed since leads has no public SELECT)
  const { error: dbError } = await supabase.from('leads').insert({
    email,
    phone: phone || null,
    company_name: companyName || null,
    role: jobRole || null,
    monthly_spend_range: monthlySpendRange || null,
    report_id: isUuid ? reportId : null,
  });

  if (dbError) {
    console.error('Supabase leads insert error:', dbError.message);
    return res.status(500).json({
      error: 'Failed to save your request. Please try again.',
    });
  }

  // Send confirmation email via Resend ONLY after lead is stored
  const resendKey = process.env.RESEND_API_KEY;
  const emailFrom = process.env.EMAIL_FROM || 'TokenWise <noreply@tokenwise.example>';
  let emailSent = false;

  if (resendKey) {
    try {
      const resend = new Resend(resendKey);
      const reportUrl = origin
        ? `${origin}/report/${isUuid ? reportId : 'demo-report'}`
        : null;

      const { error: emailError } = await resend.emails.send({
        from: emailFrom,
        to: email,
        subject: 'Your TokenWise AI Cost Optimization Report',
        attachments: reportCsv
          ? [
              {
                filename: 'tokenwise-optimization-report.csv',
                content: Buffer.from(reportCsv, 'utf8'),
              },
            ]
          : undefined,
        html: `
          <div style="font-family: Inter, -apple-system, sans-serif; color: #111827; max-width: 560px; margin: 0 auto; padding: 24px;">
            <h2 style="margin: 0 0 12px; font-size: 20px;">TokenWise — AI Cost Optimization Report</h2>
            <p style="font-size: 14px; line-height: 1.6; color: #374151;">
              Thank you for using TokenWise. We have received your request for a tailored AI cost optimization plan.
            </p>
            ${
              reportUrl
                ? `<p style="margin: 20px 0;"><a href="${reportUrl}" style="background: #059669; color: #ffffff; padding: 10px 18px; border-radius: 8px; text-decoration: none; font-size: 14px; font-weight: 600;">View Your Public Report</a></p>`
                : ''
            }
            <p style="font-size: 12px; line-height: 1.5; color: #6B7280;">
              Note: This report contains estimated savings based on your workload configuration and current provider pricing assumptions.
            </p>
          </div>
        `,
      });
      if (emailError) {
        console.error('Resend email error:', emailError);
        emailSent = false;
      } else {
        emailSent = true;
      }
    } catch (emailErr) {
      console.error('Resend email error:', emailErr);
      // Preserve saved lead; report emailSent: false so client can inform user safely
      emailSent = false;
    }
  }

  return res.status(201).json({
    id: 'saved',
    emailSent,
    message: emailSent
      ? 'Your optimization plan request was received and a confirmation email has been sent.'
      : 'Your request was saved, but confirmation email delivery is pending.',
  });
}

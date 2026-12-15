import { NextResponse } from 'next/server';
import { createClient, ApiKeyStrategy } from '@wix/sdk';
import { contacts } from '@wix/crm';
import { emailSubscriptions } from '@wix/email-subscriptions';

/* Newsletter sign-up -> Wix contacts + Wix Email Marketing.
   Needs two Vercel env vars (server-only, never in the code):
   WIX_API_KEY  - Wix API key with Contacts and Email Subscriptions permissions
   WIX_SITE_ID  - the Blessed Brazilians site ID */

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: Request) {
  const apiKey = process.env.WIX_API_KEY;
  const siteId = process.env.WIX_SITE_ID;
  if (!apiKey || !siteId) return NextResponse.json({ ok: false, error: 'not_configured' }, { status: 503 });

  let email = '';
  let source = 'site';
  try {
    const body = await req.json();
    email = String(body?.email ?? '').trim().toLowerCase();
    source = String(body?.source ?? 'site').slice(0, 40);
  } catch {}
  if (!EMAIL.test(email) || email.length > 254) return NextResponse.json({ ok: false, error: 'invalid_email' }, { status: 400 });

  const wix = createClient({ modules: { contacts, emailSubscriptions }, auth: ApiKeyStrategy({ apiKey, siteId }) });
  try {
    try {
      await wix.contacts.createContact({ emails: { items: [{ email, tag: 'MAIN' as never }] } }, { allowDuplicates: false });
    } catch (err) {
      // An existing contact with this email is fine; we still subscribe them below.
      const code = (err as { details?: { applicationError?: { code?: string } } })?.details?.applicationError?.code;
      if (code !== 'DUPLICATE_CONTACT_EXISTS') console.warn('[subscribe] contact', code ?? err);
    }
    await wix.emailSubscriptions.upsertEmailSubscription({ subscription: { email, subscriptionStatus: 'SUBSCRIBED' as never } });
    console.log('[subscribe] ok from', source);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error('[subscribe] failed', err);
    return NextResponse.json({ ok: false, error: 'wix_error' }, { status: 502 });
  }
}

import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  sendInvitationEmail,
  sendOtpEmail,
  sendTicketReply,
  sendWebhookFailureEmail,
} from '../utils/email.js';
import { renderTicketReply } from '../routes/workspace/ticket-settings.js';

test('transactional email templates include text and safe HTML with tracking disabled', async (t) => {
  process.env.SENDBYTE_API_KEY = 'test-placeholder';
  process.env.EMAIL_FROM = 'Autchat <team@example.test>';
  const requests: Record<string, unknown>[] = [];
  t.mock.method(globalThis, 'fetch', async (url: string, options: RequestInit) => {
    assert.equal(url, 'https://api.sendbyte.africa/v1/emails');
    requests.push(JSON.parse(String(options.body)));
    return Response.json({ id: 'email-test' }, { status: 201 });
  });
  await sendOtpEmail('ada@example.test', '123456', 'sign-in');
  await sendOtpEmail(
    'ada@example.test',
    '123456',
    'sign-in',
    'https://app.example.test/auth/verify?token=test'
  );
  await sendInvitationEmail({
    id: 'invite',
    to: 'ada@example.test',
    inviter: 'Team',
    inviterEmail: 'team@example.test',
    workspace: 'Workspace <Example>',
    link: 'https://app.example.test/login',
  });
  await sendTicketReply('ada@example.test', 'Workspace', {
    id: 'ticket',
    number: 1,
    message: renderTicketReply('Hi {{ name }}, case #{{ ticketId }}.', 'Ada', 1),
  });
  await sendWebhookFailureEmail('ada@example.test', 'Workspace', 'delivery', 'user');
  assert.equal(requests.length, 5);
  for (const message of requests) {
    assert.equal(typeof message.text, 'string');
    assert.equal(typeof message.html, 'string');
    assert.doesNotMatch(`${message.text} ${message.html}`, /{{.*?}}/);
    assert.match(String(message.reply_to), /@/);
    assert.deepEqual(message.tracking, { opens: false, clicks: false });
    for (const match of String(message.html).matchAll(/href="([^"]+)"/g)) {
      assert.equal(new URL(match[1]).protocol, 'https:');
    }
  }
  assert.match(String(requests[2].html), /Workspace &lt;Example&gt;/);
  assert.match(String(requests[3].text), /Hi Ada, case #1/);
});

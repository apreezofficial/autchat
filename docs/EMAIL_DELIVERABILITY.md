# Email deliverability

Autchat sends sign-in codes, magic links and team invitations through SendByte from `EMAIL_FROM`.
To keep these out of spam, the sending domain needs these DNS records. Set them in your DNS host and
confirm them in the SendByte dashboard before going live.

| Record | Purpose | Example |
| --- | --- | --- |
| SPF (TXT on the domain) | Says which servers may send for the domain | `v=spf1 include:<sendbyte-spf-host> ~all` |
| DKIM (TXT on a selector) | Signs each message | Copy the exact name and value SendByte shows |
| DMARC (TXT on `_dmarc`) | Tells receivers what to do with failures | `v=DMARC1; p=none; rua=mailto:<reports address>` |

Start DMARC at `p=none`, watch reports for a week, then move to `p=quarantine`, then `p=reject`.

## Message rules the code already follows

- Every email has a plain-text part and an HTML part.
- Subjects are short and neutral (`Invitation to join <workspace>`, `Your Autchat sign-in code`).
- No all-caps, no pressure words such as "urgent" or "act now", no money claims.
- Every message says why it was sent and who to reply to.
- Links use HTTPS and point at the app domain.
- Sign-in codes expire in 5 minutes and invitations in 7 days.
- Transactional mail only: no marketing content in these templates.

## Before launch

1. Verify the domain in SendByte and check the three records above.
2. Send a test to Gmail, Outlook and iCloud, and open "Show original" to confirm SPF, DKIM and DMARC pass.
3. Keep the sender name consistent (`Autchat`) and reply-to addresses real.

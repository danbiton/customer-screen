export function phoneCallCreatedEmail({
  subject,
  phoneNumber,
  direction,
  accountId,
  contactId,
}: {
  subject: string;
  phoneNumber: string;
  direction: string;
  accountId: string;
  contactId: string;
}) {
  return {
    subject: 'Phone Call Created',

    htmlBody: `
      <h2>Phone call created</h2>
      <p><b>Subject:</b> ${subject}</p>
      <p><b>Phone:</b> ${phoneNumber}</p>
      <p><b>Direction:</b> ${direction}</p>
      <p><b>Account:</b> ${accountId}</p>
      <p><b>Contact:</b> ${contactId}</p>
    `,

    textBody: `
      Phone call created

      Subject: ${subject}
      Phone: ${phoneNumber}
      Direction: ${direction}
      Account: ${accountId}
      Contact: ${contactId}
    `,
  };
}
export class NotificationService {
  /**
   * Mock sending an email.
   * In production, this would integrate with SendGrid, Resend, or AWS SES.
   */
  async sendEmail(to: string, subject: string, body: string): Promise<void> {
    console.log(`
      [MOCK EMAIL SERVER]
      To: ${to}
      Subject: ${subject}
      Body: 
      -------------------
      ${body}
      -------------------
    `);
  }

  async notifyPRCreated(prId: string, requesterId: string) {
    // In valid app, fetch user email. For mock, just log.
    await this.sendEmail(
      "approvers@company.com",
      `New Purchase Request: ${prId}`,
      `A new PR has been submitted by user ${requesterId}. Please review it.`
    );
  }

  async notifyPRApproved(prId: string, approverId: string) {
    await this.sendEmail(
      "requester@company.com",
      `PR Approved: ${prId}`,
      `Your purchase request has been approved by ${approverId}.`
    );
  }

  async notifyPRRejected(prId: string, approverId: string) {
    await this.sendEmail(
      "requester@company.com",
      `PR Rejected: ${prId}`,
      `Your purchase request has been rejected by ${approverId}.`
    );
  }

  async notifyPOIssued(poNumber: string, vendorName: string) {
    await this.sendEmail(
      "vendor@external.com",
      `Purchase Order Issued: ${poNumber}`,
      `We have issued a new PO #${poNumber} for ${vendorName}. Please find it attached.`
    );
  }
}

import { AutomationService } from '../services/automationService';
import { GmailService } from '../services/gmailService';
import { WhatsAppService } from '../services/whatsappService';
import { prisma } from '../services/database';

async function testAutomation() {
  console.log('🧪 Testing Complete Automation System...');
  console.log('');

  try {
    // 1. Check Configuration
    console.log('🔧 Configuration Check:');
    console.log(`  📧 Gmail User: ${process.env.GMAIL_USER ? '✅ Set' : '❌ Missing'}`);
    console.log(`  📧 Gmail Password: ${process.env.GMAIL_APP_PASSWORD ? '✅ Set' : '❌ Missing'}`);
    console.log(`  💬 MSG91 Auth Key: ${process.env.MSG91_AUTH_KEY ? '✅ Set' : '❌ Missing'}`);
    console.log(`  💬 MSG91 Number: ${process.env.MSG91_INTEGRATED_NUMBER || '918208691655'}`);
    console.log('');

    // 2. Check Test Data
    console.log('📊 Checking Test Data:');
    
    const today = new Date();
    const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const todayEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);

    // Check clients with today's birthday
    const birthdayClients = await prisma.client.findMany({
      where: {
        dateOfBirth: {
          gte: todayStart,
          lt: todayEnd
        }
      },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        whatsappNumber: true,
        dateOfBirth: true
      }
    });

    // Check leads with today's birthday
    const birthdayLeads = await prisma.lead.findMany({
      where: {
        dateOfBirth: {
          gte: todayStart,
          lt: todayEnd
        }
      },
      select: {
        id: true,
        name: true,
        email: true,
        whatsappNumber: true,
        dateOfBirth: true
      }
    });

    // Check expiring policies (next 30 days)
    const futureDate = new Date();
    futureDate.setDate(today.getDate() + 30);
    
    const expiringPolicies = await prisma.policyInstance.findMany({
      where: {
        status: 'Active',
        expiryDate: {
          lte: futureDate,
          gte: today
        }
      },
      include: {
        client: {
          select: {
            firstName: true,
            lastName: true,
            email: true,
            whatsappNumber: true
          }
        },
        policyTemplate: {
          select: {
            policyNumber: true,
            policyType: true,
            provider: true
          }
        }
      }
    });

    console.log(`  🎂 Clients with today's birthday: ${birthdayClients.length}`);
    console.log(`  🎯 Leads with today's birthday: ${birthdayLeads.length}`);
    console.log(`  📋 Policies expiring in 30 days: ${expiringPolicies.length}`);
    console.log('');

    if (birthdayClients.length === 0 && birthdayLeads.length === 0) {
      console.log('⚠️  No birthday data found for today. Run: npm run setup-test-data');
      return;
    }

    // 3. Test Birthday Automation
    console.log('🎂 Testing Birthday Automation...');
    const birthdayResults = await AutomationService.processBirthdayWishes();
    
    console.log('Birthday Results:');
    console.log(`  📧 Email: ${birthdayResults.email.sent} sent, ${birthdayResults.email.failed} failed`);
    console.log(`  💬 WhatsApp: ${birthdayResults.whatsapp.sent} sent, ${birthdayResults.whatsapp.failed} failed`);
    console.log('');

    // 4. Test Policy Renewal Automation
    console.log('📋 Testing Policy Renewal Automation...');
    const renewalResults = await AutomationService.processPolicyRenewals(30);
    
    console.log('Renewal Results:');
    console.log(`  📧 Email: ${renewalResults.email.sent} sent, ${renewalResults.email.failed} failed`);
    console.log(`  💬 WhatsApp: ${renewalResults.whatsapp.sent} sent, ${renewalResults.whatsapp.failed} failed`);
    console.log('');

    // 5. Check Email Logs
    console.log('📧 Recent Email Logs:');
    const emailLogs = await prisma.emailLog.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        recipientEmail: true,
        recipientName: true,
        emailType: true,
        status: true,
        sentAt: true,
        errorMessage: true
      }
    });

    emailLogs.forEach(log => {
      const status = log.status === 'SENT' ? '✅' : log.status === 'FAILED' ? '❌' : '⏳';
      console.log(`  ${status} ${log.emailType} to ${log.recipientName} (${log.recipientEmail})`);
      if (log.errorMessage) {
        console.log(`    Error: ${log.errorMessage}`);
      }
    });
    console.log('');

    // 6. Check WhatsApp Logs
    console.log('💬 Recent WhatsApp Logs:');
    const whatsappLogs = await prisma.whatsAppLog.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      select: {
        recipientPhone: true,
        recipientName: true,
        messageType: true,
        status: true,
        sentAt: true,
        errorMessage: true
      }
    });

    if (whatsappLogs.length === 0) {
      console.log('  📝 No WhatsApp logs found (check MSG91 configuration)');
    } else {
      whatsappLogs.forEach(log => {
        const status = log.status === 'SENT' ? '✅' : log.status === 'FAILED' ? '❌' : '⏳';
        console.log(`  ${status} ${log.messageType} to ${log.recipientName} (${log.recipientPhone})`);
        if (log.errorMessage) {
          console.log(`    Error: ${log.errorMessage}`);
        }
      });
    }
    console.log('');

    // 7. Get Statistics
    console.log('📊 Automation Statistics:');
    const [emailStats, whatsappStats] = await Promise.all([
      GmailService.getEmailStats(1), // Last 1 day
      WhatsAppService.getWhatsAppStats(1) // Last 1 day
    ]);

    console.log('Email Stats (Last 24 hours):');
    console.log(`  📤 Total Sent: ${emailStats.totalSent}`);
    console.log(`  ❌ Total Failed: ${emailStats.totalFailed}`);
    console.log(`  🎂 Birthday Wishes: ${emailStats.birthdayWishes}`);
    console.log(`  📋 Policy Renewals: ${emailStats.policyRenewals}`);
    console.log(`  📈 Success Rate: ${emailStats.successRate}%`);
    console.log('');

    console.log('WhatsApp Stats (Last 24 hours):');
    console.log(`  📤 Total Sent: ${whatsappStats.totalSent}`);
    console.log(`  ❌ Total Failed: ${whatsappStats.totalFailed}`);
    console.log(`  🎂 Birthday Wishes: ${whatsappStats.birthdayWishes}`);
    console.log(`  📋 Policy Renewals: ${whatsappStats.policyRenewals}`);
    console.log(`  📈 Success Rate: ${whatsappStats.successRate}%`);
    console.log('');

    // 8. Test Summary
    const totalEmailSent = birthdayResults.email.sent + renewalResults.email.sent;
    const totalWhatsAppSent = birthdayResults.whatsapp.sent + renewalResults.whatsapp.sent;
    const totalEmailFailed = birthdayResults.email.failed + renewalResults.email.failed;
    const totalWhatsAppFailed = birthdayResults.whatsapp.failed + renewalResults.whatsapp.failed;

    console.log('🎉 Test Summary:');
    console.log(`  📧 Email Messages: ${totalEmailSent} sent, ${totalEmailFailed} failed`);
    console.log(`  💬 WhatsApp Messages: ${totalWhatsAppSent} sent, ${totalWhatsAppFailed} failed`);
    console.log(`  🎯 Total Messages: ${totalEmailSent + totalWhatsAppSent} sent`);
    console.log('');

    if (totalEmailSent > 0 || totalWhatsAppSent > 0) {
      console.log('✅ Automation Test PASSED!');
      console.log('');
      console.log('📱 Check your messages:');
      console.log('  📧 Email: yatharthaurangpure27@gmail.com, vaishaliaurangpure777@gmail.com');
      console.log('  💬 WhatsApp: +918600777024');
    } else {
      console.log('⚠️  No messages were sent. Check:');
      console.log('  1. Email configuration (GMAIL_USER, GMAIL_APP_PASSWORD)');
      console.log('  2. WhatsApp configuration (MSG91_AUTH_KEY)');
      console.log('  3. Test data exists (npm run setup-test-data)');
    }

    console.log('');
    console.log('🔍 Next Steps:');
    console.log('  1. Check your email inbox and WhatsApp');
    console.log('  2. Visit /dashboard/automation to see the dashboard');
    console.log('  3. Check logs for any errors');

  } catch (error) {
    console.error('❌ Automation Test Failed:', error);
    
    if (error instanceof Error) {
      if (error.message.includes('GMAIL')) {
        console.log('💡 Email configuration issue - check GMAIL_USER and GMAIL_APP_PASSWORD');
      } else if (error.message.includes('MSG91')) {
        console.log('💡 WhatsApp configuration issue - check MSG91_AUTH_KEY');
      } else if (error.message.includes('template')) {
        console.log('💡 Template issue - run npm run setup-whatsapp-templates');
      }
    }
    
    throw error;
  }
}

// Run the test if this file is executed directly
if (require.main === module) {
  testAutomation()
    .then(() => {
      console.log('✅ Automation test completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Automation test failed:', error);
      process.exit(1);
    });
}

export { testAutomation };
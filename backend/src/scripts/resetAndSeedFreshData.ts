#!/usr/bin/env node

/**
 * Reset and Seed Fresh Data
 * 
 * This script deletes ALL current data from the database and adds comprehensive dummy data
 * based on the schema.prisma structure.
 */

import { prisma } from '../services/database';
import bcrypt from 'bcrypt';

async function resetAndSeedFreshData() {
  console.log('🗑️  Deleting all current data from database...');
  
  try {
    // Delete all data in correct order (respecting foreign key constraints)
    console.log('Deleting logs and automation data...');
    await prisma.emailLog.deleteMany();
    await prisma.whatsAppLog.deleteMany();
    await prisma.emailAutomation.deleteMany();
    await prisma.messageAutomation.deleteMany();
    
    console.log('Deleting templates...');
    await prisma.emailTemplate.deleteMany();
    await prisma.whatsAppTemplate.deleteMany();
    
    console.log('Deleting policy instances and policies...');
    await prisma.policyInstance.deleteMany();
    await prisma.policy.deleteMany();
    await prisma.policyTemplate.deleteMany();
    
    console.log('Deleting client-related data...');
    await prisma.document.deleteMany();
    await prisma.auditLog.deleteMany();
    
    console.log('Deleting clients and leads...');
    await prisma.client.deleteMany();
    await prisma.lead.deleteMany();
    
    console.log('Deleting activities and settings...');
    await prisma.activity.deleteMany();
    await prisma.settings.deleteMany();
    
    console.log('✅ All data deleted successfully!');
    console.log('');
    
    // Now seed fresh data
    console.log('🌱 Seeding fresh dummy data...');
    
    // 1. Create Settings
    console.log('Creating settings...');
    const hashedPassword = await bcrypt.hash('Amit@123', 10);
    await prisma.settings.create({
      data: {
        passwordHash: hashedPassword,
        agentName: 'Amit Ulhe',
        agentEmail: 'amitulhe@gmail.com'
      }
    });
    
    // 2. Create Policy Templates
    console.log('Creating policy templates...');
    const policyTemplates = await Promise.all([
      prisma.policyTemplate.create({
        data: {
          policyNumber: 'LIFE-001',
          policyType: 'Life Insurance',
          provider: 'LIC of India',
          description: 'Term Life Insurance Policy'
        }
      }),
      prisma.policyTemplate.create({
        data: {
          policyNumber: 'HEALTH-001',
          policyType: 'Health Insurance',
          provider: 'Star Health',
          description: 'Family Health Insurance Policy'
        }
      }),
      prisma.policyTemplate.create({
        data: {
          policyNumber: 'MOTOR-001',
          policyType: 'Motor Insurance',
          provider: 'HDFC ERGO',
          description: 'Comprehensive Motor Insurance'
        }
      }),
      prisma.policyTemplate.create({
        data: {
          policyNumber: 'TRAVEL-001',
          policyType: 'Travel Insurance',
          provider: 'ICICI Lombard',
          description: 'International Travel Insurance'
        }
      })
    ]);
    
    // 3. Create Clients with today's birthdays and expiring policies
    console.log('Creating clients...');
    const today = new Date();
    const birthdayDate = new Date(1990, today.getMonth(), today.getDate()); // Same day, different year
    const expiryDate = new Date();
    expiryDate.setDate(today.getDate() + 30); // Expires in 30 days
    
    const clients = await Promise.all([
      prisma.client.create({
        data: {
          firstName: 'Yatharth',
          lastName: 'Aurangpure',
          dateOfBirth: birthdayDate,
          phoneNumber: '+918600777024',
          whatsappNumber: '+918600777024',
          email: 'yatharthaurangpure27@gmail.com',
          state: 'Maharashtra',
          city: 'Nagpur',
          address: '123 Main Street, Nagpur',
          age: today.getFullYear() - birthdayDate.getFullYear(),
          gender: 'MALE',
          maritalStatus: 'SINGLE',
          businessJob: 'Software Engineer',
          annualIncome: 800000,
          panNumber: 'ABCDE1234F'
        }
      }),
      prisma.client.create({
        data: {
          firstName: 'Vaishali',
          lastName: 'Aurangpure',
          dateOfBirth: birthdayDate,
          phoneNumber: '+918600777025',
          whatsappNumber: '+918600777025',
          email: 'vaishaliaurangpure777@gmail.com',
          state: 'Maharashtra',
          city: 'Nagpur',
          address: '456 Park Avenue, Nagpur',
          age: today.getFullYear() - birthdayDate.getFullYear(),
          gender: 'FEMALE',
          maritalStatus: 'MARRIED',
          businessJob: 'Teacher',
          annualIncome: 600000,
          panNumber: 'FGHIJ5678K'
        }
      }),
      prisma.client.create({
        data: {
          firstName: 'Amit',
          lastName: 'Sharma',
          dateOfBirth: new Date(1985, 5, 15),
          phoneNumber: '+919876543210',
          whatsappNumber: '+919876543210',
          email: 'amit.sharma@example.com',
          state: 'Delhi',
          city: 'New Delhi',
          address: '789 Business District, Delhi',
          age: today.getFullYear() - 1985,
          gender: 'MALE',
          maritalStatus: 'MARRIED',
          businessJob: 'Business Owner',
          nameOfBusiness: 'Sharma Enterprises',
          annualIncome: 1200000,
          panNumber: 'KLMNO9012P'
        }
      }),
      prisma.client.create({
        data: {
          firstName: 'Priya',
          lastName: 'Patel',
          dateOfBirth: new Date(1992, 8, 22),
          phoneNumber: '+918765432109',
          whatsappNumber: '+918765432109',
          email: 'priya.patel@example.com',
          state: 'Gujarat',
          city: 'Ahmedabad',
          address: '321 Garden View, Ahmedabad',
          age: today.getFullYear() - 1992,
          gender: 'FEMALE',
          maritalStatus: 'SINGLE',
          businessJob: 'Doctor',
          annualIncome: 1500000,
          panNumber: 'QRSTU3456V'
        }
      }),
      prisma.client.create({
        data: {
          firstName: 'Rajesh',
          lastName: 'Kumar',
          dateOfBirth: new Date(1988, 11, 10),
          phoneNumber: '+917654321098',
          whatsappNumber: '+917654321098',
          email: 'rajesh.kumar@example.com',
          state: 'Karnataka',
          city: 'Bangalore',
          address: '654 Tech Park, Bangalore',
          age: today.getFullYear() - 1988,
          gender: 'MALE',
          maritalStatus: 'MARRIED',
          businessJob: 'IT Manager',
          annualIncome: 1800000,
          panNumber: 'WXYZ7890A'
        }
      })
    ]);
    
    // 4. Create Leads with today's birthdays
    console.log('Creating leads...');
    await Promise.all([
      prisma.lead.create({
        data: {
          name: 'Sneha Joshi',
          email: 'sneha.joshi@example.com',
          phone: '+916543210987',
          whatsappNumber: '+916543210987',
          dateOfBirth: birthdayDate,
          age: today.getFullYear() - birthdayDate.getFullYear(),
          insuranceInterest: 'Health Insurance',
          status: 'New',
          priority: 'Hot',
          notes: 'Interested in family health insurance'
        }
      }),
      prisma.lead.create({
        data: {
          name: 'Vikram Singh',
          email: 'vikram.singh@example.com',
          phone: '+915432109876',
          whatsappNumber: '+915432109876',
          dateOfBirth: new Date(1995, 3, 8),
          age: today.getFullYear() - 1995,
          insuranceInterest: 'Life Insurance',
          status: 'Contacted',
          priority: 'Warm',
          notes: 'Looking for term life insurance'
        }
      }),
      prisma.lead.create({
        data: {
          name: 'Anita Desai',
          email: 'anita.desai@example.com',
          phone: '+914321098765',
          whatsappNumber: '+914321098765',
          dateOfBirth: new Date(1987, 7, 25),
          age: today.getFullYear() - 1987,
          insuranceInterest: 'Motor Insurance',
          status: 'Qualified',
          priority: 'Hot',
          notes: 'Needs comprehensive motor insurance for new car'
        }
      })
    ]);
    
    // 5. Create Policy Instances (some expiring soon)
    console.log('Creating policy instances...');
    await Promise.all([
      // Policy expiring in 30 days for Yatharth
      prisma.policyInstance.create({
        data: {
          policyTemplateId: policyTemplates[0].id, // Life Insurance
          clientId: clients[0].id, // Yatharth
          premiumAmount: 25000,
          status: 'Active',
          startDate: new Date(2024, 0, 1),
          expiryDate: expiryDate,
          commissionAmount: 2500
        }
      }),
      // Policy expiring in 30 days for Vaishali
      prisma.policyInstance.create({
        data: {
          policyTemplateId: policyTemplates[1].id, // Health Insurance
          clientId: clients[1].id, // Vaishali
          premiumAmount: 15000,
          status: 'Active',
          startDate: new Date(2024, 0, 1),
          expiryDate: expiryDate,
          commissionAmount: 1500
        }
      }),
      // Active policy for Amit
      prisma.policyInstance.create({
        data: {
          policyTemplateId: policyTemplates[2].id, // Motor Insurance
          clientId: clients[2].id, // Amit
          premiumAmount: 12000,
          status: 'Active',
          startDate: new Date(2024, 6, 1),
          expiryDate: new Date(2025, 6, 1),
          commissionAmount: 1200
        }
      }),
      // Active policy for Priya
      prisma.policyInstance.create({
        data: {
          policyTemplateId: policyTemplates[3].id, // Travel Insurance
          clientId: clients[3].id, // Priya
          premiumAmount: 8000,
          status: 'Active',
          startDate: new Date(2024, 8, 1),
          expiryDate: new Date(2025, 8, 1),
          commissionAmount: 800
        }
      })
    ]);
    
    // 6. Create Email Templates
    console.log('Creating email templates...');
    await Promise.all([
      prisma.emailTemplate.create({
        data: {
          name: 'Birthday Wish Template',
          subject: '🎉 Happy Birthday {{name}}!',
          htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #2563eb;">🎉 Happy Birthday {{name}}! 🎂</h2>
              <p>Wishing you a wonderful year filled with good health, happiness, peace of mind, and financial success.</p>
              <p>May the coming year bring stability, growth, and confidence in achieving all your personal and financial goals.</p>
              <p>Thank you for trusting us with your financial planning. We look forward to continuing our association and supporting you in building a secure and prosperous future.</p>
              <p style="margin-top: 30px;">
                <strong>Warm regards,</strong><br>
                Amit Ulhe<br>
                Authorized Financial Planner
              </p>
            </div>
          `,
          textContent: 'Happy Birthday {{name}}! Wishing you a wonderful year ahead. - Amit Ulhe',
          type: 'BIRTHDAY_WISH'
        }
      }),
      prisma.emailTemplate.create({
        data: {
          name: 'Policy Renewal Template',
          subject: '⏰ Policy Renewal Reminder - {{policyNumber}}',
          htmlContent: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
              <h2 style="color: #dc2626;">⏰ Policy Renewal Reminder</h2>
              <p>Hello {{name}},</p>
              <p>This is a gentle reminder that your <strong>{{policyType}}</strong> policy is due for renewal.</p>
              <div style="background: #f3f4f6; padding: 15px; border-radius: 5px; margin: 20px 0;">
                <p><strong>Policy Number:</strong> {{policyNumber}}</p>
                <p><strong>Policy Type:</strong> {{policyType}}</p>
                <p><strong>Expiry Date:</strong> {{expiryDate}}</p>
              </div>
              <p>To ensure uninterrupted coverage and continued benefits, please complete the renewal before the expiry date.</p>
              <p>If you need any assistance or clarification, feel free to reach out.</p>
              <p style="margin-top: 30px;">
                <strong>Warm regards,</strong><br>
                Amit Ulhe<br>
                Authorized Financial Planner
              </p>
            </div>
          `,
          textContent: 'Policy Renewal Reminder for {{policyNumber}}. Please renew before {{expiryDate}}. - Amit Ulhe',
          type: 'POLICY_RENEWAL'
        }
      })
    ]);
    
    // 7. Create WhatsApp Templates
    console.log('Creating WhatsApp templates...');
    await Promise.all([
      prisma.whatsAppTemplate.create({
        data: {
          name: 'Birthday Wish WhatsApp',
          templateName: 'birthday_wish',
          namespace: '2be3d7b5_0eea_40c4_bea6_4ea50f3dee92',
          language: 'en',
          messageType: 'BIRTHDAY_WISH'
        }
      }),
      prisma.whatsAppTemplate.create({
        data: {
          name: 'Policy Renewal WhatsApp',
          templateName: 'policy_renewal',
          namespace: '2be3d7b5_0eea_40c4_bea6_4ea50f3dee92',
          language: 'en',
          messageType: 'POLICY_RENEWAL'
        }
      })
    ]);
    
    // 8. Create Email Automation Rules
    console.log('Creating email automation rules...');
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0); // 9 AM tomorrow
    
    await Promise.all([
      prisma.emailAutomation.create({
        data: {
          name: 'Birthday Wishes',
          emailType: 'BIRTHDAY_WISH',
          triggerCondition: 'BIRTHDAY',
          isActive: true,
          nextRunAt: tomorrow
        }
      }),
      prisma.emailAutomation.create({
        data: {
          name: 'Policy Renewal Reminders',
          emailType: 'POLICY_RENEWAL',
          triggerCondition: 'POLICY_EXPIRY',
          daysBefore: 30,
          isActive: true,
          nextRunAt: tomorrow
        }
      })
    ]);
    
    // 9. Create WhatsApp Automation Rules
    console.log('Creating WhatsApp automation rules...');
    await Promise.all([
      prisma.messageAutomation.create({
        data: {
          name: 'WhatsApp Birthday Wishes',
          messageType: 'BIRTHDAY_WISH',
          channel: 'WHATSAPP',
          triggerCondition: 'BIRTHDAY',
          isActive: true,
          nextRunAt: tomorrow
        }
      }),
      prisma.messageAutomation.create({
        data: {
          name: 'WhatsApp Policy Renewal Reminders',
          messageType: 'POLICY_RENEWAL',
          channel: 'WHATSAPP',
          triggerCondition: 'POLICY_EXPIRY',
          daysBefore: 30,
          isActive: true,
          nextRunAt: tomorrow
        }
      })
    ]);
    
    // 10. Create some Activities
    console.log('Creating activities...');
    await Promise.all([
      prisma.activity.create({
        data: {
          action: 'CLIENT_CREATED',
          description: 'New client Yatharth Aurangpure added to system'
        }
      }),
      prisma.activity.create({
        data: {
          action: 'POLICY_CREATED',
          description: 'Life Insurance policy created for Yatharth Aurangpure'
        }
      }),
      prisma.activity.create({
        data: {
          action: 'LEAD_CREATED',
          description: 'New lead Sneha Joshi added - interested in Health Insurance'
        }
      }),
      prisma.activity.create({
        data: {
          action: 'SYSTEM_SETUP',
          description: 'Database reset and fresh dummy data seeded successfully'
        }
      })
    ]);
    
    console.log('');
    console.log('🎉 Fresh dummy data seeded successfully!');
    console.log('');
    console.log('📊 Data Summary:');
    console.log('  👤 Clients: 5 (2 with today\'s birthday)');
    console.log('  🎯 Leads: 3 (1 with today\'s birthday)');
    console.log('  📋 Policy Templates: 4');
    console.log('  📄 Policy Instances: 4 (2 expiring in 30 days)');
    console.log('  📧 Email Templates: 2');
    console.log('  💬 WhatsApp Templates: 2');
    console.log('  ⚙️  Automation Rules: 4 (2 Email + 2 WhatsApp)');
    console.log('  📝 Activities: 4');
    console.log('');
    console.log('🔐 Login Credentials:');
    console.log('  📧 Email: amitulhe@gmail.com');
    console.log('  🔑 Password: Amit@123');
    console.log('');
    console.log('🎂 Birthday Test Data:');
    console.log('  📧 yatharthaurangpure27@gmail.com (today\'s birthday)');
    console.log('  📧 vaishaliaurangpure777@gmail.com (today\'s birthday)');
    console.log('  💬 +918600777024 (WhatsApp - today\'s birthday)');
    console.log('');
    console.log('📋 Policy Renewal Test Data:');
    console.log('  📄 Life Insurance - expires in 30 days');
    console.log('  📄 Health Insurance - expires in 30 days');
    console.log('');
    console.log('✅ Ready for automation testing!');
    
  } catch (error) {
    console.error('❌ Error resetting and seeding data:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the reset and seed if this file is executed directly
if (require.main === module) {
  resetAndSeedFreshData()
    .then(() => {
      console.log('✅ Database reset and seed completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Database reset and seed failed:', error);
      process.exit(1);
    });
}

export { resetAndSeedFreshData };
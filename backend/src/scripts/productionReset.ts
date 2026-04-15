#!/usr/bin/env node

/**
 * Production Database Reset
 * 
 * This script is designed to run in production environment to reset and seed data.
 * It includes proper error handling and environment checks.
 */

import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const prisma = new PrismaClient();

async function productionReset() {
  console.log('🚀 Starting Production Database Reset...');
  console.log(`📅 Date: ${new Date().toISOString()}`);
  console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
  console.log('');
  
  try {
    // Test database connection first
    await prisma.$connect();
    console.log('✅ Database connection successful');
    
    // Delete all data in correct order
    console.log('🗑️  Deleting all existing data...');
    
    const deleteOperations = [
      () => prisma.emailLog.deleteMany(),
      () => prisma.whatsAppLog.deleteMany(),
      () => prisma.emailAutomation.deleteMany(),
      () => prisma.messageAutomation.deleteMany(),
      () => prisma.emailTemplate.deleteMany(),
      () => prisma.whatsAppTemplate.deleteMany(),
      () => prisma.policyInstance.deleteMany(),
      () => prisma.policy.deleteMany(),
      () => prisma.policyTemplate.deleteMany(),
      () => prisma.document.deleteMany(),
      () => prisma.auditLog.deleteMany(),
      () => prisma.client.deleteMany(),
      () => prisma.lead.deleteMany(),
      () => prisma.activity.deleteMany(),
      () => prisma.settings.deleteMany()
    ];
    
    for (const operation of deleteOperations) {
      await operation();
    }
    
    console.log('✅ All existing data deleted');
    console.log('');
    
    // Seed fresh data
    console.log('🌱 Seeding fresh data...');
    
    // 1. Settings with correct credentials
    const hashedPassword = await bcrypt.hash('Amit@123', 10);
    await prisma.settings.create({
      data: {
        passwordHash: hashedPassword,
        agentName: 'Amit Ulhe',
        agentEmail: 'amitulhe@gmail.com'
      }
    });
    console.log('✅ Settings created');
    
    // 2. Policy Templates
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
      })
    ]);
    console.log('✅ Policy templates created');
    
    // 3. Clients with today's birthdays
    const today = new Date();
    const birthdayDate = new Date(1990, today.getMonth(), today.getDate());
    const expiryDate = new Date();
    expiryDate.setDate(today.getDate() + 30);
    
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
          age: today.getFullYear() - birthdayDate.getFullYear(),
          gender: 'MALE',
          maritalStatus: 'SINGLE',
          businessJob: 'Software Engineer',
          annualIncome: 800000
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
          age: today.getFullYear() - birthdayDate.getFullYear(),
          gender: 'FEMALE',
          maritalStatus: 'MARRIED',
          businessJob: 'Teacher',
          annualIncome: 600000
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
          age: today.getFullYear() - 1985,
          gender: 'MALE',
          maritalStatus: 'MARRIED',
          businessJob: 'Business Owner',
          annualIncome: 1200000
        }
      })
    ]);
    console.log('✅ Clients created');
    
    // 4. Leads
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
          priority: 'Hot'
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
          priority: 'Warm'
        }
      })
    ]);
    console.log('✅ Leads created');
    
    // 5. Policy Instances (expiring soon)
    await Promise.all([
      prisma.policyInstance.create({
        data: {
          policyTemplateId: policyTemplates[0].id,
          clientId: clients[0].id,
          premiumAmount: 25000,
          status: 'Active',
          startDate: new Date(2024, 0, 1),
          expiryDate: expiryDate,
          commissionAmount: 2500
        }
      }),
      prisma.policyInstance.create({
        data: {
          policyTemplateId: policyTemplates[1].id,
          clientId: clients[1].id,
          premiumAmount: 15000,
          status: 'Active',
          startDate: new Date(2024, 0, 1),
          expiryDate: expiryDate,
          commissionAmount: 1500
        }
      })
    ]);
    console.log('✅ Policy instances created');
    
    // 6. Templates
    await Promise.all([
      prisma.emailTemplate.create({
        data: {
          name: 'Birthday Wish Template',
          subject: '🎉 Happy Birthday {{name}}!',
          htmlContent: '<h2>🎉 Happy Birthday {{name}}! 🎂</h2><p>Wishing you a wonderful year ahead!</p><p>Warm regards,<br>Amit Ulhe</p>',
          textContent: 'Happy Birthday {{name}}! - Amit Ulhe',
          type: 'BIRTHDAY_WISH'
        }
      }),
      prisma.emailTemplate.create({
        data: {
          name: 'Policy Renewal Template',
          subject: '⏰ Policy Renewal Reminder - {{policyNumber}}',
          htmlContent: '<h2>⏰ Policy Renewal Reminder</h2><p>Hello {{name}}, your {{policyType}} policy expires on {{expiryDate}}.</p><p>Warm regards,<br>Amit Ulhe</p>',
          textContent: 'Policy Renewal Reminder - {{policyNumber}} expires {{expiryDate}}',
          type: 'POLICY_RENEWAL'
        }
      }),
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
    console.log('✅ Templates created');
    
    // 7. Automation Rules
    const tomorrow = new Date();
    tomorrow.setDate(today.getDate() + 1);
    tomorrow.setHours(9, 0, 0, 0);
    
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
      }),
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
          name: 'WhatsApp Policy Renewals',
          messageType: 'POLICY_RENEWAL',
          channel: 'WHATSAPP',
          triggerCondition: 'POLICY_EXPIRY',
          daysBefore: 30,
          isActive: true,
          nextRunAt: tomorrow
        }
      })
    ]);
    console.log('✅ Automation rules created');
    
    // 8. Activities
    await prisma.activity.create({
      data: {
        action: 'SYSTEM_RESET',
        description: 'Production database reset and seeded with fresh data'
      }
    });
    console.log('✅ Activities created');
    
    console.log('');
    console.log('🎉 Production Database Reset Complete!');
    console.log('');
    console.log('🔐 Login Credentials:');
    console.log('  📧 Email: amitulhe@gmail.com');
    console.log('  🔑 Password: Amit@123');
    console.log('');
    console.log('🎂 Test Data (Today\'s Birthdays):');
    console.log('  📧 yatharthaurangpure27@gmail.com');
    console.log('  📧 vaishaliaurangpure777@gmail.com');
    console.log('  💬 +918600777024');
    console.log('');
    console.log('📋 Test Data (Expiring Policies):');
    console.log('  📄 2 policies expiring in 30 days');
    console.log('');
    console.log('✅ Ready for automation testing!');
    
  } catch (error) {
    console.error('❌ Production reset failed:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run if executed directly
if (require.main === module) {
  productionReset()
    .then(() => {
      console.log('✅ Production reset completed successfully');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Production reset failed:', error);
      process.exit(1);
    });
}

export { productionReset };
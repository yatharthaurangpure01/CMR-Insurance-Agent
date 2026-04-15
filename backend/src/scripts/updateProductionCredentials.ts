#!/usr/bin/env node

/**
 * Update Production Credentials
 * 
 * This script updates the login credentials in the production database.
 * Run this on the deployed server to ensure credentials are properly set.
 */

import { prisma } from '../services/database';
import bcrypt from 'bcrypt';

async function updateProductionCredentials() {
  console.log('🔐 Updating Production Credentials...');
  
  try {
    // Hash the new password
    const hashedPassword = await bcrypt.hash('Amit@123', 10);
    
    // Check if settings exist
    const existingSettings = await prisma.settings.findFirst();
    
    if (existingSettings) {
      // Update existing settings
      await prisma.settings.update({
        where: { id: existingSettings.id },
        data: {
          loginEmail: 'amitulhe@gmail.com',
          loginPassword: hashedPassword,
          updatedAt: new Date()
        }
      });
      console.log('✅ Updated existing settings');
    } else {
      // Create new settings
      await prisma.settings.create({
        data: {
          loginEmail: 'amitulhe@gmail.com',
          loginPassword: hashedPassword,
          gmailUser: process.env.GMAIL_USER || 'amitulhe@gmail.com',
          gmailAppPassword: process.env.GMAIL_APP_PASSWORD || '',
          senderName: 'Amit Ulhe - Insurance Agent',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      });
      console.log('✅ Created new settings');
    }
    
    // Verify the credentials
    const settings = await prisma.settings.findFirst();
    if (settings) {
      console.log('📧 Login Email:', settings.loginEmail);
      console.log('🔑 Password Hash:', settings.loginPassword.substring(0, 20) + '...');
      
      // Test password verification
      const isValid = await bcrypt.compare('Amit@123', settings.loginPassword);
      console.log('✅ Password verification test:', isValid ? 'PASSED' : 'FAILED');
    }
    
    console.log('');
    console.log('🎉 Production credentials updated successfully!');
    console.log('');
    console.log('Login with:');
    console.log('📧 Email: amitulhe@gmail.com');
    console.log('🔑 Password: Amit@123');
    
  } catch (error) {
    console.error('❌ Error updating production credentials:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the update if this file is executed directly
if (require.main === module) {
  updateProductionCredentials()
    .then(() => {
      console.log('✅ Production credentials update completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Production credentials update failed:', error);
      process.exit(1);
    });
}

export { updateProductionCredentials };
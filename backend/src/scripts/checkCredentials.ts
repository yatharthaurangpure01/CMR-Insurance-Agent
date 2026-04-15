#!/usr/bin/env node

/**
 * Check Current Credentials
 * 
 * This script checks the current login credentials in the database.
 */

import { prisma } from '../services/database';
import bcrypt from 'bcrypt';

async function checkCredentials() {
  console.log('🔍 Checking Current Credentials...');
  
  try {
    const settings = await prisma.settings.findFirst();
    
    if (!settings) {
      console.log('❌ No settings found in database');
      return;
    }
    
    console.log('📧 Current Login Email:', settings.loginEmail);
    console.log('🔑 Password Hash:', settings.loginPassword.substring(0, 30) + '...');
    console.log('📅 Last Updated:', settings.updatedAt);
    
    // Test common passwords
    const testPasswords = ['Amit@123', 'admin', 'password', 'demo123'];
    
    console.log('\n🧪 Testing passwords:');
    for (const testPassword of testPasswords) {
      const isValid = await bcrypt.compare(testPassword, settings.loginPassword);
      console.log(`  ${testPassword}: ${isValid ? '✅ MATCH' : '❌ No match'}`);
    }
    
  } catch (error) {
    console.error('❌ Error checking credentials:', error);
    throw error;
  } finally {
    await prisma.$disconnect();
  }
}

// Run the check if this file is executed directly
if (require.main === module) {
  checkCredentials()
    .then(() => {
      console.log('✅ Credential check completed');
      process.exit(0);
    })
    .catch((error) => {
      console.error('❌ Credential check failed:', error);
      process.exit(1);
    });
}

export { checkCredentials };
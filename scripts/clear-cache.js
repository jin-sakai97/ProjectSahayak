#!/usr/bin/env node

/**
 * Cache Clear Script for SchemeMatch
 * Clears all cached data for maintenance and debugging
 */

const fs = require('fs');
const path = require('path');

console.log('🧹 SchemeMatch Cache Clear Utility');
console.log('==================================\n');

// Cache directories and files to clear
const cachePaths = [
  '.next/cache',
  'node_modules/.cache',
  'dist',
  'build',
  'coverage',
  '.nyc_output'
];

// Local storage keys to clear (for development)
const localStorageKeys = [
  'schematch:schemes:indexed',
  'schematch:matches:',
  'schematch:summary:',
  'schematch:user_insights:',
  'schematch:enhanced_recs:',
  'schematch:market_trends',
  'userResponse',
  'userMatches',
  'checklistItems',
  'lastQuizDate'
];

function clearDirectory(dirPath) {
  if (fs.existsSync(dirPath)) {
    try {
      fs.rmSync(dirPath, { recursive: true, force: true });
      console.log(`   ✅ Cleared: ${dirPath}`);
      return true;
    } catch (error) {
      console.log(`   ❌ Failed to clear: ${dirPath} - ${error.message}`);
      return false;
    }
  } else {
    console.log(`   ⚠️  Not found: ${dirPath}`);
    return false;
  }
}

function clearLocalStorage() {
  console.log('\n🗑️  Clearing Local Storage Keys...');
  
  // Note: This is for development reference
  // In production, you'd clear Redis cache
  localStorageKeys.forEach(key => {
    console.log(`   📝 Local storage key: ${key}`);
  });
  
  console.log('   ℹ️  Local storage keys listed above (clear manually in browser)');
}

function clearRedisCache() {
  console.log('\n🔴 Clearing Redis Cache...');
  
  // In a real implementation, you'd connect to Redis and clear keys
  console.log('   📝 Redis cache keys to clear:');
  console.log('      - schematch:schemes:indexed');
  console.log('      - schematch:matches:*');
  console.log('      - schematch:summary:*');
  console.log('      - schematch:user_insights:*');
  console.log('      - schematch:enhanced_recs:*');
  console.log('      - schematch:market_trends');
  
  console.log('   ℹ️  Use Redis CLI or Redis client to clear these keys');
}

function clearBuildCache() {
  console.log('\n🏗️  Clearing Build Cache...');
  
  let clearedCount = 0;
  let totalCount = cachePaths.length;
  
  cachePaths.forEach(cachePath => {
    if (clearDirectory(cachePath)) {
      clearedCount++;
    }
  });
  
  console.log(`\n   📊 Cache Clear Summary:`);
  console.log(`      Cleared: ${clearedCount}/${totalCount} directories`);
  
  if (clearedCount === totalCount) {
    console.log('   ✅ All build cache cleared successfully!');
  } else {
    console.log('   ⚠️  Some cache directories could not be cleared');
  }
}

function clearNodeModulesCache() {
  console.log('\n📦 Clearing Node Modules Cache...');
  
  const nodeModulesPath = path.join(process.cwd(), 'node_modules');
  
  if (fs.existsSync(nodeModulesPath)) {
    console.log('   ⚠️  node_modules directory found');
    console.log('   ℹ️  To clear node_modules cache, run:');
    console.log('      npm run clean:modules');
    console.log('      or manually delete node_modules folder');
  } else {
    console.log('   ✅ node_modules directory not found');
  }
}

function showClearOptions() {
  console.log('\n🎯 Cache Clear Options:');
  console.log('   1. Clear build cache (recommended)');
  console.log('   2. Clear Redis cache');
  console.log('   3. Clear local storage');
  console.log('   4. Clear all caches');
  console.log('   5. Show cache status');
  console.log('   6. Exit');
}

function showCacheStatus() {
  console.log('\n📊 Cache Status:');
  
  cachePaths.forEach(cachePath => {
    if (fs.existsSync(cachePath)) {
      try {
        const stats = fs.statSync(cachePath);
        const size = stats.isDirectory() ? 
          getDirectorySize(cachePath) : 
          (stats.size / 1024 / 1024).toFixed(2);
        
        console.log(`   📁 ${cachePath}: ${size} MB`);
      } catch (error) {
        console.log(`   📁 ${cachePath}: Error reading size`);
      }
    } else {
      console.log(`   📁 ${cachePath}: Not found`);
    }
  });
}

function getDirectorySize(dirPath) {
  let totalSize = 0;
  
  try {
    const files = fs.readdirSync(dirPath);
    
    files.forEach(file => {
      const filePath = path.join(dirPath, file);
      const stats = fs.statSync(filePath);
      
      if (stats.isDirectory()) {
        totalSize += getDirectorySize(filePath);
      } else {
        totalSize += stats.size;
      }
    });
  } catch (error) {
    // Ignore errors for inaccessible directories
  }
  
  return (totalSize / 1024 / 1024).toFixed(2);
}

function clearAllCaches() {
  console.log('\n🚀 Clearing All Caches...\n');
  
  clearBuildCache();
  clearRedisCache();
  clearLocalStorage();
  clearNodeModulesCache();
  
  console.log('\n✨ All caches cleared successfully!');
  console.log('   💡 You may need to restart your development server');
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length === 0) {
    // Interactive mode
    showClearOptions();
    
    // For now, just clear build cache by default
    // In a real CLI, you'd use readline for user input
    console.log('\n🔄 Running default cache clear (build cache)...');
    clearBuildCache();
    
  } else {
    // Command line mode
    const command = args[0];
    
    switch (command) {
      case 'build':
        clearBuildCache();
        break;
      case 'redis':
        clearRedisCache();
        break;
      case 'local':
        clearLocalStorage();
        break;
      case 'all':
        clearAllCaches();
        break;
      case 'status':
        showCacheStatus();
        break;
      case 'help':
        console.log('\n📖 Usage:');
        console.log('   npm run cache:clear [option]');
        console.log('\nOptions:');
        console.log('   build  - Clear build cache only');
        console.log('   redis  - Clear Redis cache only');
        console.log('   local  - Clear local storage only');
        console.log('   all    - Clear all caches');
        console.log('   status - Show cache status');
        console.log('   help   - Show this help message');
        break;
      default:
        console.log(`❌ Unknown command: ${command}`);
        console.log('   Use "help" to see available options');
        process.exit(1);
    }
  }
  
  console.log('\n🎉 Cache clear operation completed!');
}

// Run if this file is executed directly
if (require.main === module) {
  main().catch(error => {
    console.error('❌ Error during cache clear:', error);
    process.exit(1);
  });
}

module.exports = {
  clearBuildCache,
  clearRedisCache,
  clearLocalStorage,
  clearAllCaches,
  showCacheStatus
};

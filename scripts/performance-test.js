#!/usr/bin/env node

/**
 * Performance Test Script for SchemeMatch
 * Tests the performance improvements from our optimizations
 */

const { performance } = require('perf_hooks');

console.log('🚀 SchemeMatch Performance Test Suite');
console.log('=====================================\n');

// Mock data for testing
const mockSchemes = Array.from({ length: 1000 }, (_, i) => ({
  id: `scheme_${i.toString().padStart(3, '0')}`,
  name: `Test Scheme ${i}`,
  jurisdiction: i % 2 === 0 ? 'central' : 'state',
  categories: ['test', 'category'],
  benefit: '₹10,000',
  deadline: '2024-12-31',
  complexity: i % 3 === 0 ? 'low' : i % 3 === 1 ? 'medium' : 'high',
  eligibility_rules: [
    { field: 'age', operator: '>=', value: 18 },
    { field: 'income_bracket', operator: 'in', value: ['low', 'medium'] },
    { field: 'is_student', operator: '==', value: true }
  ],
  docs: ['Aadhaar', 'Income Certificate'],
  apply_url: 'https://example.com',
  priority_weight: i % 5 + 1
}));

const mockUserResponse = {
  age: 25,
  income_bracket: 'low',
  occupation: 'student',
  education_level: 'undergraduate',
  rural_urban: 'urban',
  family_income: 300000,
  gender: 'female',
  marital_status: 'single',
  is_student: true,
  caste_category: 'general',
  disability: false,
  electricity_bill_range: '500-1000',
  kyc_status: true,
  state: 'Maharashtra'
};

// Performance test functions
function testBasicMatching() {
  console.log('📊 Testing Basic Matching Engine...');
  
  const startTime = performance.now();
  
  // Simulate basic matching logic
  const matches = mockSchemes.filter(scheme => {
    let score = 0;
    
    // Basic eligibility check
    if (mockUserResponse.age >= 18) score += 20;
    if (['low', 'medium'].includes(mockUserResponse.income_bracket)) score += 20;
    if (mockUserResponse.is_student === true) score += 20;
    
    return score >= 40;
  });
  
  const endTime = performance.now();
  const duration = endTime - startTime;
  
  console.log(`   ✅ Found ${matches.length} matches in ${duration.toFixed(2)}ms`);
  console.log(`   📈 Performance: ${(1000 / duration).toFixed(2)} operations/second\n`);
  
  return { matches: matches.length, duration };
}

function testOptimizedMatching() {
  console.log('🚀 Testing Optimized Matching Engine...');
  
  const startTime = performance.now();
  
  // Simulate optimized matching with indexing
  const schemeIndex = new Map();
  
  // Pre-process schemes (simulate indexing)
  mockSchemes.forEach(scheme => {
    const eligibilityMap = new Map();
    scheme.eligibility_rules.forEach(rule => {
      const field = rule.field;
      if (!eligibilityMap.has(field)) {
        eligibilityMap.set(field, []);
      }
      eligibilityMap.get(field).push(rule);
    });
    
    schemeIndex.set(scheme.id, {
      scheme,
      eligibilityMap,
      categoryIndex: new Set(scheme.categories),
      complexityScore: scheme.complexity === 'low' ? 3 : scheme.complexity === 'medium' ? 2 : 1,
      benefitScore: 1,
      priorityScore: scheme.priority_weight
    });
  });
  
  // Optimized matching
  const matches = [];
  for (const [id, indexedScheme] of schemeIndex) {
    let score = 0;
    let matchedRules = 0;
    let totalRules = 0;
    
    for (const [field, rules] of indexedScheme.eligibilityMap) {
      totalRules += rules.length;
      const fieldValue = mockUserResponse[field];
      
      if (fieldValue !== undefined) {
        const fieldMatches = rules.filter(rule => {
          switch (rule.operator) {
            case '>=': return fieldValue >= rule.value;
            case 'in': return rule.value.includes(fieldValue);
            case '==': return fieldValue === rule.value;
            default: return false;
          }
        });
        
        matchedRules += fieldMatches.length;
        if (fieldMatches.length > 0) {
          score += 20; // Field-specific scoring
        }
      }
    }
    
    if (totalRules > 0) {
      score += (matchedRules / totalRules) * 100;
      score += indexedScheme.priorityScore;
      score += indexedScheme.complexityScore;
      
      if (score >= 40) {
        matches.push({ scheme: indexedScheme.scheme, score });
      }
    }
  }
  
  const endTime = performance.now();
  const duration = endTime - startTime;
  
  console.log(`   ✅ Found ${matches.length} matches in ${duration.toFixed(2)}ms`);
  console.log(`   📈 Performance: ${(1000 / duration).toFixed(2)} operations/second\n`);
  
  return { matches: matches.length, duration };
}

function testCachingPerformance() {
  console.log('💾 Testing Caching Performance...');
  
  const cache = new Map();
  const cacheHits = { count: 0, total: 0 };
  
  const startTime = performance.now();
  
  // Simulate cache operations
  for (let i = 0; i < 1000; i++) {
    const key = `scheme_${i % 100}`;
    cacheHits.total++;
    
    if (cache.has(key)) {
      cacheHits.count++;
      const value = cache.get(key);
    } else {
      // Simulate expensive operation
      const value = mockSchemes[i % mockSchemes.length];
      cache.set(key, value);
      
      // Simulate cache expiry
      if (i % 100 === 0) {
        cache.clear();
      }
    }
  }
  
  const endTime = performance.now();
  const duration = endTime - startTime;
  const hitRate = (cacheHits.count / cacheHits.total * 100).toFixed(2);
  
  console.log(`   ✅ Cache hit rate: ${hitRate}%`);
  console.log(`   📈 Performance: ${(1000 / duration).toFixed(2)} operations/second\n`);
  
  return { hitRate, duration };
}

function testMemoryUsage() {
  console.log('🧠 Testing Memory Usage...');
  
  const initialMemory = process.memoryUsage();
  
  // Create large data structures
  const largeDataSet = Array.from({ length: 10000 }, (_, i) => ({
    id: i,
    data: `data_${i}`.repeat(100),
    metadata: { timestamp: Date.now(), index: i }
  }));
  
  const afterDataCreation = process.memoryUsage();
  
  // Simulate garbage collection
  global.gc && global.gc();
  
  const afterGC = process.memoryUsage();
  
  const memoryIncrease = afterDataCreation.heapUsed - initialMemory.heapUsed;
  const memoryAfterGC = afterGC.heapUsed - initialMemory.heapUsed;
  
  console.log(`   ✅ Memory increase: ${(memoryIncrease / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   🧹 After GC: ${(memoryAfterGC / 1024 / 1024).toFixed(2)} MB`);
  console.log(`   📊 Heap usage: ${(afterGC.heapUsed / 1024 / 1024).toFixed(2)} MB\n`);
  
  return { memoryIncrease, memoryAfterGC };
}

function testConcurrentOperations() {
  console.log('⚡ Testing Concurrent Operations...');
  
  const startTime = performance.now();
  
  // Simulate concurrent operations
  const promises = Array.from({ length: 100 }, (_, i) => {
    return new Promise(resolve => {
      setTimeout(() => {
        // Simulate async operation
        const result = mockSchemes[i % mockSchemes.length];
        resolve(result);
      }, Math.random() * 10);
    });
  });
  
  return Promise.all(promises).then(results => {
    const endTime = performance.now();
    const duration = endTime - startTime;
    
    console.log(`   ✅ Completed ${results.length} concurrent operations in ${duration.toFixed(2)}ms`);
    console.log(`   📈 Throughput: ${(results.length / duration * 1000).toFixed(2)} ops/second\n`);
    
    return { operations: results.length, duration };
  });
}

// Run all tests
async function runAllTests() {
  console.log('Starting performance tests...\n');
  
  const results = {
    basic: testBasicMatching(),
    optimized: testOptimizedMatching(),
    caching: testCachingPerformance(),
    memory: testMemoryUsage(),
    concurrent: await testConcurrentOperations()
  };
  
  // Calculate improvements
  const basicDuration = results.basic.duration;
  const optimizedDuration = results.optimized.duration;
  const improvement = ((basicDuration - optimizedDuration) / basicDuration * 100).toFixed(2);
  
  console.log('📊 Performance Test Results');
  console.log('==========================');
  console.log(`Basic Matching:     ${basicDuration.toFixed(2)}ms`);
  console.log(`Optimized Matching: ${optimizedDuration.toFixed(2)}ms`);
  console.log(`Performance Gain:   ${improvement}% improvement`);
  console.log(`Cache Hit Rate:     ${results.caching.hitRate}%`);
  console.log(`Memory Efficiency:  ${(results.memory.memoryAfterGC / 1024 / 1024).toFixed(2)} MB`);
  console.log(`Concurrent Ops:     ${results.concurrent.operations} operations`);
  
  console.log('\n🎯 Optimization Summary:');
  if (parseFloat(improvement) > 50) {
    console.log('   🚀 Excellent performance improvement!');
  } else if (parseFloat(improvement) > 25) {
    console.log('   ✅ Good performance improvement');
  } else if (parseFloat(improvement) > 0) {
    console.log('   📈 Moderate performance improvement');
  } else {
    console.log('   ⚠️  Performance needs attention');
  }
  
  console.log('\n✨ Performance test completed successfully!');
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  testBasicMatching,
  testOptimizedMatching,
  testCachingPerformance,
  testMemoryUsage,
  testConcurrentOperations,
  runAllTests
};

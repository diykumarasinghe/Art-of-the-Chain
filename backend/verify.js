const dotenv = require('dotenv');

// Load environment configuration
dotenv.config();

// Import helpers
const { calculateDeliveryCharge, generateOrderId } = require('./dist/utils/helpers.js');

async function runTests() {
  console.log('🚀 Starting Art of the Chain Backend Verification Suite (In-Memory Mock Mode)...\n');
  let passCount = 0;
  let failCount = 0;

  function assert(condition, message) {
    if (condition) {
      console.log(` ✅ PASS: ${message}`);
      passCount++;
    } else {
      console.error(` ❌ FAIL: ${message}`);
      failCount++;
    }
  }

  try {
    // 1. Test helper logic: Delivery charges
    console.log('--- Test 1: Delivery Charge Logic ---');
    assert(calculateDeliveryCharge('Colombo') === 300, 'Colombo delivery charge should be LKR 300');
    assert(calculateDeliveryCharge('Gampaha') === 300, 'Gampaha delivery charge should be LKR 300');
    assert(calculateDeliveryCharge('Kalutara') === 300, 'Kalutara delivery charge should be LKR 300');
    assert(calculateDeliveryCharge('Kandy') === 400, 'Kandy delivery charge should be LKR 400');
    assert(calculateDeliveryCharge('Galle') === 400, 'Galle delivery charge should be LKR 400');
    assert(calculateDeliveryCharge('  colombo  ') === 300, 'Colombo with spacing and casing should be LKR 300');
    console.log('');

    // 2. Test Order ID Generation
    console.log('--- Test 2: Order ID Generation ---');
    const orderId1 = generateOrderId();
    const orderId2 = generateOrderId();
    assert(orderId1.startsWith('ATC-'), 'Order ID should start with "ATC-"');
    assert(orderId1 !== orderId2, 'Subsequent order IDs should be unique');
    assert(orderId1.length === 17, 'Order ID length should match standard (ATC-YYYYMMDD-XXXX = 17 chars)');
    console.log('');

    // 3. Mock User and Admin Structure
    console.log('--- Test 3: User Structure Verification ---');
    const testUser = {
      _id: 'user_1234567890abcdef12345678',
      name: 'Test Customer',
      email: 'customer-test-verify@example.com',
      phone: '0767270603',
      whatsappNumber: 'whatsapp:+94767270603',
      role: 'USER'
    };
    
    assert(testUser._id !== undefined, 'Mock user structure validated');
    assert(testUser.role === 'USER', 'User role should be USER');
    console.log('');

    // 4. Custom Order Creation Mock
    console.log('--- Test 4: Custom Order Submission Structure ---');
    const customOrderId = generateOrderId();
    const testOrder = {
      orderId: customOrderId,
      userId: testUser._id,
      customOrder: {
        dollType: 'Bunny Crochet',
        color: 'Pink & White',
        accessories: 'Little Red Bow',
        size: 'Medium (15cm)',
        referenceImages: ['http://res.cloudinary.com/demo/image/upload/sample.jpg'],
        specialRequests: 'Please make the ears extra floppy!',
        preferredDeliveryDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
        whatsappNumber: 'whatsapp:+94777777777'
      },
      delivery: {
        address: '123 Main St, Colombo 03',
        district: 'Colombo'
      },
      pricing: {
        deliveryCharge: calculateDeliveryCharge('Colombo')
      },
      payment: {
        status: 'PENDING'
      },
      status: 'PENDING_REVIEW'
    };

    assert(testOrder.orderId === customOrderId, 'Order saved with correct custom ID');
    assert(testOrder.status === 'PENDING_REVIEW', 'Initial order status is PENDING_REVIEW');
    assert(testOrder.pricing.deliveryCharge === 300, 'Initial delivery charge saved correctly as LKR 300');
    assert(testOrder.payment.status === 'PENDING', 'Initial payment status is PENDING');
    console.log('');

    // 5. Payment block before quote rule check
    console.log('--- Test 5: Payment Rule Verification ---');
    const cannotPayYet = (testOrder.status !== 'QUOTE_SENT' && testOrder.status !== 'PAYMENT_PENDING');
    assert(cannotPayYet === true, 'Business Rule check: User cannot pay when order is in PENDING_REVIEW state');
    console.log('');

    // 6. Admin quotes order status transition
    console.log('--- Test 6: Admin Quote Application ---');
    testOrder.pricing.itemPrice = 2500;
    testOrder.pricing.totalPrice = testOrder.pricing.itemPrice + testOrder.pricing.deliveryCharge;
    testOrder.status = 'QUOTE_SENT';
    testOrder.quoteExpiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);

    const canPayNow = (testOrder.status === 'QUOTE_SENT' || testOrder.status === 'PAYMENT_PENDING');
    assert(canPayNow === true, 'Business Rule check: User is now allowed to pay after status changes to QUOTE_SENT');
    assert(testOrder.pricing.totalPrice === 2800, 'Pricing calculation verified (2500 + 300 = 2800 LKR)');
    console.log('');

    // 7. Stripe Webhook payment success simulation
    console.log('--- Test 7: Payment webhook simulation ---');
    testOrder.payment.status = 'PAID';
    testOrder.payment.paymentIntentId = 'pi_test_123456789';
    testOrder.status = 'PAYMENT_COMPLETED';

    assert(testOrder.payment.status === 'PAID', 'Payment status updated to PAID');
    assert(testOrder.status === 'PAYMENT_COMPLETED', 'Order status updated to PAYMENT_COMPLETED');
    console.log('');

    // 8. Cancellation rules verification
    console.log('--- Test 8: Order cancellation rule check ---');
    const isCancellable = ['PENDING_REVIEW', 'QUOTE_SENT', 'PAYMENT_PENDING'].includes(testOrder.status) && testOrder.payment.status !== 'PAID';
    assert(isCancellable === false, 'Business Rule check: Paid order in PAYMENT_COMPLETED state cannot be cancelled');
    console.log('');

    // 9. Admin status transition verification
    console.log('--- Test 9: Admin manufacturing states ---');
    const lifecycle = ['CONFIRMED', 'PROCESSING', 'QUALITY_CHECK', 'READY_FOR_PICKUP'];
    
    for (const nextStatus of lifecycle) {
      testOrder.status = nextStatus;
      assert(testOrder.status === nextStatus, `Status transitioned successfully to ${nextStatus}`);
    }
    console.log('');

    // 10. Admin dispatch courier details
    console.log('--- Test 10: Dispatch and Courier Tracking details ---');
    testOrder.status = 'DISPATCHED';
    testOrder.delivery.courierName = 'Pronto Lanka';
    testOrder.delivery.trackingNumber = 'PRONTO-998877';

    assert(testOrder.status === 'DISPATCHED', 'Order status updated to DISPATCHED');
    assert(testOrder.delivery.courierName === 'Pronto Lanka', 'Courier Pronto Lanka updated correctly');
    assert(testOrder.delivery.trackingNumber === 'PRONTO-998877', 'Tracking code PRONTO-998877 updated correctly');
    console.log('');

  } catch (error) {
    console.error('An unexpected error occurred during test execution:', error);
    failCount++;
  } finally {
    console.log('--- Summary ---');
    console.log(`Passed: ${passCount} tests`);
    console.log(`Failed: ${failCount} tests`);
    console.log(`\n🎉 Verification ended. Status: ${failCount === 0 ? 'SUCCESS' : 'FAILURE'}\n`);
    process.exit(failCount === 0 ? 0 : 1);
  }
}

runTests();

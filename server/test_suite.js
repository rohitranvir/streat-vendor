const fs = require('fs');

async function runTests() {
  const BASE_URL = 'http://localhost:5000';
  let token = '';
  let vendorId = '';
  
  console.log("\n==========================================");
  console.log("🧪 VENDORCONNECT API TEST SUITE STARTING");
  console.log("==========================================\n");

  // STEP 1: Health Check
  let res = await fetch(`${BASE_URL}/api/health`);
  let data = await res.json();
  console.log(`STEP 1 [Health]: ${res.status === 200 ? '✅ PASS' : '❌ FAIL'} (${res.status})`);

  // STEP 2: Register User
  const registerPayload = {
    name: "Rohit Vendor",
    ownerName: "Rohit",
    phone: "9123456789",
    password: "test1234",
    category: "food",
    city: "Mumbai"
  };
  res = await fetch(`${BASE_URL}/api/auth/register`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(registerPayload)
  });
  data = await res.json();
  if (res.status === 201) {
    console.log(`STEP 2 [Register]: ✅ PASS (Created vendor)`);
    token = data.data.token;
    vendorId = data.data.vendor._id;
  } else if (res.status === 409) {
    console.log(`STEP 2 [Register]: ⚠️ PHONE ALREADY EXISTS (Continuing...)`);
  } else {
    console.log(`STEP 2 [Register]: ❌ FAIL (${res.status}) -`, data.error);
  }

  // STEP 3: Login User
  res = await fetch(`${BASE_URL}/api/auth/login`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: "9123456789", password: "test1234" })
  });
  data = await res.json();
  if (res.status === 200) {
    token = data.data.token;
    vendorId = data.data.vendor._id;
    console.log(`STEP 3 [Login]: ✅ PASS`);
  } else {
    console.log(`STEP 3 [Login]: ❌ FAIL (${res.status}) -`, data.error);
    return; // Cannot proceed without token
  }

  // STEP 4: Token Validation (Update Profile)
  res = await fetch(`${BASE_URL}/api/vendors/profile`, {
    method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` }, body: JSON.stringify({ city: "Pune", isOpen: true })
  });
  data = await res.json();
  console.log(`STEP 4 [Token Update Profile]: ${res.status === 200 && data.data.vendor.city === 'Pune' ? '✅ PASS' : '❌ FAIL'} (${res.status})`);

  // STEP 5: Negative Auth
  res = await fetch(`${BASE_URL}/api/vendors/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ city: "Pune" }) });
  let dataNoAuth = await res.json();
  console.log(`STEP 5a [Auth Missing]: ${res.status === 401 ? '✅ PASS' : '❌ FAIL'} (${res.status} - ${dataNoAuth.error})`);

  res = await fetch(`${BASE_URL}/api/vendors/profile`, { method: 'PUT', headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer invalid.token.fake` }, body: JSON.stringify({ city: "Pune" }) });
  let dataFakeAuth = await res.json();
  console.log(`STEP 5b [Auth Invalid]: ${res.status === 403 ? '✅ PASS' : '❌ FAIL'} (${res.status} - ${dataFakeAuth.error})`);

  // STEP 6: File Upload Check (Cloudinary)
  const pngBase64 = "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
  const buffer = Buffer.from(pngBase64, 'base64');
  const blob = new Blob([buffer], { type: 'image/png' });
  const fd1 = new FormData();
  fd1.append('photo', blob, 'test.png');
  
  res = await fetch(`${BASE_URL}/api/vendors/profile/photo`, {
    method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: fd1
  });
  data = await res.json();
  console.log(`STEP 6 [Shop Photo Upload]: ${res.status === 200 ? '✅ PASS' : '❌ FAIL'} (${res.status} - ${data.error || data.data.photoUrl})`);

  // STEP 7: Add Menu Item
  const fd2 = new FormData();
  fd2.append('name', 'Masala Chai');
  fd2.append('price', '20');
  fd2.append('isAvailable', 'true');
  fd2.append('photo', blob, 'chai.png');

  res = await fetch(`${BASE_URL}/api/menu`, {
    method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: fd2
  });
  data = await res.json();
  let itemId = '';
  if (res.status === 201) {
    itemId = data.data.menuItem._id;
    console.log(`STEP 7 [Add Menu Item]: ✅ PASS (Item ID: ${itemId})`);
  } else {
    console.log(`STEP 7 [Add Menu Item]: ❌ FAIL (${res.status} - ${data.error})`);
  }

  // STEP 8: Get Vendors Public
  res = await fetch(`${BASE_URL}/api/vendors`);
  data = await res.json();
  const foundRohit = data.data.vendors.some(v => v._id === vendorId);
  console.log(`STEP 8 [Get All Vendors]: ${res.status === 200 && foundRohit ? '✅ PASS' : '❌ FAIL'} (${res.status} - Found Rohit: ${foundRohit})`);

  // STEP 9: Get Vendor By ID
  res = await fetch(`${BASE_URL}/api/vendors/${vendorId}`);
  data = await res.json();
  console.log(`STEP 9 [Get Vendor By ID]: ${res.status === 200 && data.data.vendor.name === 'Rohit Vendor' ? '✅ PASS' : '❌ FAIL'} (${res.status})`);

  // STEP 10: Submit Review
  res = await fetch(`${BASE_URL}/api/vendors/${vendorId}/reviews`, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ customerName: "Test User", rating: 5, comment: "Great service" })
  });
  data = await res.json();
  console.log(`STEP 10 [Submit Review]: ${res.status === 201 ? '✅ PASS' : '❌ FAIL'} (${res.status})`);

  // STEP 11: Get Reviews
  res = await fetch(`${BASE_URL}/api/vendors/${vendorId}/reviews`);
  data = await res.json();
  console.log(`STEP 11 [Get Reviews]: ${res.status === 200 && data.data.reviewCount > 0 ? '✅ PASS' : '❌ FAIL'} (${res.status} - avgRating: ${data.data.avgRating})`);

  // STEP 12: Edge Cases
  console.log("\n--- Edge Cases ---");
  // 12.1 Bad Object ID
  res = await fetch(`${BASE_URL}/api/vendors/badid123`);
  data = await res.json();
  console.log(`STEP 12.1 [Bad ID]: ${res.status === 400 ? '✅ PASS' : '❌ FAIL'} (${res.status})`);

  // 12.2 Empty Request Body on Register
  res = await fetch(`${BASE_URL}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({}) });
  data = await res.json();
  console.log(`STEP 12.2 [Empty Body]: ${res.status === 400 ? '✅ PASS' : '❌ FAIL'} (${res.status} - ${data.error})`);

  // 12.3 Duplicate Phone
  res = await fetch(`${BASE_URL}/api/auth/register`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(registerPayload) });
  data = await res.json();
  console.log(`STEP 12.3 [Duplicate Phone]: ${res.status === 409 ? '✅ PASS' : '❌ FAIL'} (${res.status} - ${data.error})`);
  
  // 12.4 Fake Image Format (To trigger multer error)
  const fdBad = new FormData();
  const txtBuffer = Buffer.from('hello world');
  const txtBlob = new Blob([txtBuffer], { type: 'text/plain' });
  fdBad.append('photo', txtBlob, 'script.js');
  res = await fetch(`${BASE_URL}/api/vendors/profile/photo`, { method: 'POST', headers: { 'Authorization': `Bearer ${token}` }, body: fdBad });
  data = await res.json();
  console.log(`STEP 12.4 [Bad Upload Format]: ${res.status === 400 ? '✅ PASS' : '❌ FAIL'} (${res.status} - ${data.error})`);

  console.log("\n==========================================");
  console.log("🏁 TESTS COMPLETE");
  console.log("==========================================\n");
}

runTests().catch(e => console.error("Test script crashed:", e));

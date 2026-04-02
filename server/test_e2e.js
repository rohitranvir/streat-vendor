const registerUrl = 'http://localhost:5000/api/auth/register';
const loginUrl = 'http://localhost:5000/api/auth/login';
const profileUrl = 'http://localhost:5000/api/vendors/profile';
const menuUrl = 'http://localhost:5000/api/menu';

async function runTest() {
  console.log('--- STARTING E2E API TEST ---');
  
  const dummyPhone = '9999911111';
  const dummyPassword = 'Password123!';
  
  // 1. REGISTER
  console.log('\\n[TEST 1] Registering vendor...');
  const regRes = await fetch(registerUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'E2E Test Shop',
      ownerName: 'Test Owner',
      phone: dummyPhone,
      password: dummyPassword,
      category: 'Food & Beverages'
    })
  });
  
  const regData = await regRes.json();
  if (!regRes.ok) {
    if (regData.error === 'Phone number already registered.') {
      console.log('Vendor already registered, skipping to login...');
    } else {
      console.error('Registration failed:', regData);
      return;
    }
  } else {
    console.log('Registration successful:', regData.success);
  }

  // 2. LOGIN
  console.log('\\n[TEST 2] Logging in vendor...');
  const loginRes = await fetch(loginUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ phone: dummyPhone, password: dummyPassword })
  });
  const loginData = await loginRes.json();
  if (!loginRes.ok) {
    console.error('Login failed:', loginData);
    return;
  }
  console.log('Login successful. Token:', loginData.data?.token?.substring(0, 10) + '...');
  const token = loginData.data.token;

  // 3. GET ME
  console.log('\\n[TEST 3] Fetching profile...');
  const meRes = await fetch('http://localhost:5000/api/auth/me', {
    headers: { 'Authorization': `Bearer ${token}` }
  });
  const meData = await meRes.json();
  if (!meRes.ok) { console.error('Get Me failed:', meData); return; }
  console.log('Get Me successful for:', meData.data.vendor.name);

  // 4. UPDATE LOCATION
  console.log('\\n[TEST 4] Updating location...');
  const updateRes = await fetch(profileUrl, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ latitude: 19.0760, longitude: 72.8777, city: 'Mumbai' })
  });
  const updateData = await updateRes.json();
  if (!updateRes.ok) { console.error('Location update failed:', updateData); return; }
  console.log('Location update successful:', updateData.data.vendor.city);

  // 5. ADD MENU ITEM
  console.log('\\n[TEST 5] Adding menu item...');
  const addMenuRes = await fetch(menuUrl, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
    body: JSON.stringify({ name: 'Vada Pav', price: 20, type: 'veg', isAvailable: true })
  });
  const addMenuData = await addMenuRes.json();
  if (!addMenuRes.ok) { console.error('Add menu failed:', addMenuData); return; }
  console.log('Menu add successful:', addMenuData.data.item.name);

  console.log('\\n--- ALL TESTS PASSED SUCCESSFULLY! ---');
}

runTest().catch(console.error);

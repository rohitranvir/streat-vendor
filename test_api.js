const http = require('http');

async function makeRequest(path, method = 'GET', data = null, token = null) {
  return new Promise((resolve) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json',
      }
    };
    
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(options, (res) => {
      let body = '';
      res.on('data', chunk => body += chunk.toString());
      res.on('end', () => {
        try {
          resolve({ status: res.statusCode, data: JSON.parse(body || '{}') });
        } catch(e) {
          resolve({ status: res.statusCode, data: body });
        }
      });
    });

    req.on('error', (e) => resolve({ status: 500, error: e.message }));

    if (data && (method === 'POST' || method === 'PUT')) {
      req.write(JSON.stringify(data));
    }
    req.end();
  });
}

async function runTests() {
  console.log("Starting API Tests...\n");
  
  // 1. Health
  let res = await makeRequest('/api/health');
  console.log(res.status === 200 ? "PASS: GET /api/health" : "FAIL: GET /api/health");

  // 2. Auth - Missing fields
  res = await makeRequest('/api/auth/register', 'POST', { name: "Test" });
  console.log(res.status === 400 ? "PASS: POST /api/auth/register (Missing fields)" : `FAIL: POST /api/auth/register (Missing fields) expected 400 got ${res.status}`);

  const uniquePhone = "999" + Math.floor(Math.random() * 10000000);
  
  // 3. Auth - Register Valid
  res = await makeRequest('/api/auth/register', 'POST', {
    name: "Audit Test Shop",
    ownerName: "Auditor",
    phone: uniquePhone,
    password: "Password123",
    category: "Food"
  });
  const token = res.data?.token;
  const vendorId = res.data?.data?._id;
  console.log(res.status === 201 && token ? "PASS: POST /api/auth/register (Valid)" : `FAIL: POST /api/auth/register (Valid) - ${JSON.stringify(res.data)}`);

  // 4. Auth - Login Valid
  res = await makeRequest('/api/auth/login', 'POST', { phone: uniquePhone, password: "Password123" });
  console.log(res.status === 200 && res.data?.token ? "PASS: POST /api/auth/login (Valid)" : "FAIL: POST /api/auth/login (Valid)");

  // 5. Auth - Me
  res = await makeRequest('/api/auth/me', 'GET', null, token);
  console.log(res.status === 200 ? "PASS: GET /api/auth/me" : "FAIL: GET /api/auth/me");

  // 6. Vendors - List
  res = await makeRequest('/api/vendors', 'GET');
  console.log(res.status === 200 ? "PASS: GET /api/vendors" : "FAIL: GET /api/vendors");

  // 7. Vendors - Nearby
  res = await makeRequest('/api/vendors/nearby?lat=19.076&lng=72.877', 'GET');
  console.log(res.status === 200 ? "PASS: GET /api/vendors/nearby" : "FAIL: GET /api/vendors/nearby");

  // 8. Vendors - Profile Update
  res = await makeRequest('/api/vendors/profile', 'PUT', { name: "Audit Test Shop Updated" }, token);
  console.log(res.status === 200 ? "PASS: PUT /api/vendors/profile" : "FAIL: PUT /api/vendors/profile");

  // 9. Menu - Add Item
  res = await makeRequest('/api/menu/add', 'POST', { name: "Audit Item", price: 50 }, token);
  console.log(res.status === 201 || res.status === 200 ? "PASS: POST /api/menu/add" : `FAIL: POST /api/menu/add - ${JSON.stringify(res.data)}`);

  console.log("\nFinished basic tests.");
}

runTests();

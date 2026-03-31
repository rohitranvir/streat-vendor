# PHASE 2: Frontend Form Submission Testing

## Objective: Verify frontend forms submit to backend correctly

Since we've verified the backend auth endpoints work (Phase 1), now we need to test that the frontend forms can:
1. Accept user input
2. Validate input
3. Submit to backend
4. Store token in localStorage
5. Redirect to dashboard

## Test Instructions

Visit: http://localhost:5173/register

### Test Case 1: Valid Registration
1. **Shop Name:** TestVendor123
2. **Owner Name:** John Doe
3. **Phone:** 9876543210
4. **Password:** SecurePass@123
5. **Category:** Food

**Expected Results:**
- ✅ Form accepts input
- ✅ Password strength meter shows
- ✅ No validation errors
- ✅ Submit button is enabled
- ✅ Click submit → Loading state shows "Creating Shop..."
- ✅ Success → Redirects to /dashboard
- ✅ localStorage has 'token' and 'vendorId'

### Test Case 2: Invalid Phone (too short)
1. **Phone:** 123
2. **Expected:** Red error "Phone number must be at least 10 digits"
3. **Submit button:** Should be disabled

### Test Case 3: Invalid Password (too short)
1. **Password:** abc
2. **Expected:** Red error "Password must be at least 6 characters"
3. **Submit button:** Should be disabled

---

## Login Testing

Visit: http://localhost:5173/login

### Test Case 4: Valid Login
1. **Phone:** 9876543210 (from registration above)
2. **Password:** SecurePass@123
3. **Click Submit**

**Expected Results:**
- ✅ No validation errors
- ✅ Form submits
- ✅ Loading state shows "Logging in..."
- ✅ Success → Redirects to /dashboard
- ✅ localStorage has 'token' and 'vendorId'

### Test Case 5: Invalid Password
1. **Phone:** 9876543210
2. **Password:** wrongpassword
3. **Click Submit**

**Expected Results:**
- ✅ Error message appears: "Incorrect password" or "No account found"
- ✅ User stays on login page (not redirected)

---

## localStorage Verification

Open Browser DevTools (F12) → Application → Local Storage → http://localhost:5173

**After successful login/register, should see:**
```
token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." 
vendorId: "69c8ffa048b4d339d07e152d"
```

---

## Page Refresh Test

1. Login successfully
2. You should be on /dashboard (if it exists)  
3. Note the URL
4. Refresh page (F5)

**Expected:**
- ✅ Dashboard still loads (not redirected to login)
- ✅ Token persists from localStorage
- ✅ User info shows on dashboard

---

## Error Handling Test

### Test Case 6: Duplicate Phone Registration
1. Register with phone: 9876543210
2. Try to register again with same phone
3. **Expected:** Error message "Phone number already registered"

### Test Case 7: Wrong Phone Format in Login
1. Phone: 98765 (too short)
2. **Expected:** Red validation error before submit

### Test Case 8: Network Error Simulation
1. Stop backend server (kill terminal)
2. Try to register
3. **Expected:** Error message "Failed to connect to server" or similar

---


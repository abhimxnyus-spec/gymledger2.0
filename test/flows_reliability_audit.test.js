import test from 'node:test';
import assert from 'node:assert/strict';

const BASE_URL = (process.env.TEST_BASE_URL || 'http://127.0.0.1:8787').trim();

class TestClient {
  constructor(baseUrl = BASE_URL) {
    this.baseUrl = baseUrl;
    this.cookie = null;
  }

  async request(path, options = {}) {
    const headers = {
      'Content-Type': 'application/json',
      'Origin': this.baseUrl,
      ...(options.headers || {})
    };
    if (this.cookie) {
      headers['Cookie'] = this.cookie;
    }
    const res = await fetch(`${this.baseUrl}${path}`, {
      ...options,
      headers
    });
    const setCookie = res.headers.get('set-cookie');
    if (setCookie) {
      const match = setCookie.match(/fl_session=[^;]+/);
      if (match) {
        this.cookie = match[0];
      }
    }
    let data = null;
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      data = await res.json().catch(() => null);
    } else {
      data = await res.text().catch(() => null);
    }
    return { status: res.status, ok: res.ok, headers: res.headers, data };
  }

  async signup(gymName, ownerName, email, password = 'Password123456!') {
    return this.request('/api/auth/signup', {
      method: 'POST',
      headers: { 'x-test-harness': 'fixture' },
      body: JSON.stringify({ gymName, ownerName, email, password })
    });
  }
}

test('Reliability & Operations End-to-End Audit Suite', async (t) => {
  const suffix = Date.now().toString().slice(-6);
  const clientA = new TestClient();
  const clientB = new TestClient();

  const regA = await clientA.signup(`Audit Gym A ${suffix}`, `Owner A ${suffix}`, `owner_a_${suffix}@audit.in`);
  assert.equal(regA.status, 201, `Gym A signup failed: ${JSON.stringify(regA.data)}`);

  const regB = await clientB.signup(`Audit Gym B ${suffix}`, `Owner B ${suffix}`, `owner_b_${suffix}@audit.in`);
  assert.equal(regB.status, 201, `Gym B signup failed: ${JSON.stringify(regB.data)}`);

  let planId;
  let trainerId;
  let memberId;
  let memberCode;
  let trialId;
  let paymentId;
  let attendanceId;

  await t.test('1. Plan Operations: Add, Edit, Multi-Tenant Scoping, and Delete Plan', async () => {
    // 1a. Add Plan
    const addPlan = await clientA.request('/api/plans', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Gold Annual Plan',
        duration_days: 365,
        price_paise: 1200000
      })
    });
    assert.equal(addPlan.status, 201, 'Failed to add plan');
    planId = addPlan.data.id;
    assert.ok(planId, 'Plan ID should be returned');

    // 1b. Edit Plan
    const editPlan = await clientA.request(`/api/plans/${planId}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: 'Platinum Annual Plan',
        duration_days: 365,
        price_paise: 1500000
      })
    });
    assert.equal(editPlan.status, 200, 'Failed to edit plan');

    // 1c. Gym B cannot modify Gym A plan (Multi-tenant scoping)
    const unauthorizedEdit = await clientB.request(`/api/plans/${planId}`, {
      method: 'PUT',
      body: JSON.stringify({ name: 'Hacked Plan' })
    });
    assert.equal(unauthorizedEdit.status, 404, 'Gym B must not be able to edit Gym A plan');

    // 1d. Create a temporary plan and delete it
    const tempPlan = await clientA.request('/api/plans', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Temp Plan to Delete',
        duration_days: 30,
        price_paise: 100000
      })
    });
    assert.equal(tempPlan.status, 201);
    
    const delPlan = await clientA.request(`/api/plans/${tempPlan.data.id}`, {
      method: 'DELETE'
    });
    assert.equal(delPlan.status, 200, 'Failed to delete temporary plan');
  });

  await t.test('2. Trainer Operations: Add, Edit, Scoping, and Delete Trainer', async () => {
    // 2a. Add Trainer
    const addTrainer = await clientA.request('/api/trainers', {
      method: 'POST',
      body: JSON.stringify({
        name: 'Vikram Singh',
        instagram: 'coach_vikram',
        specialty: 'Powerlifting & Strength',
        showPublicly: true,
        showOnWebsite: true
      })
    });
    assert.equal(addTrainer.status, 201, 'Failed to add trainer');
    trainerId = addTrainer.data.id;
    assert.ok(trainerId);

    // 2b. Edit Trainer
    const editTrainer = await clientA.request(`/api/trainers/${trainerId}`, {
      method: 'PUT',
      body: JSON.stringify({
        name: 'Vikram S. Rathore',
        instagram: 'coach_vikram_official',
        specialty: 'Strength & Conditioning',
        showPublicly: true,
        showOnWebsite: true
      })
    });
    assert.equal(editTrainer.status, 200, 'Failed to update trainer');

    // 2c. Gym B cannot delete Gym A trainer
    const unauthorizedDel = await clientB.request(`/api/trainers/${trainerId}`, {
      method: 'DELETE'
    });
    assert.equal(unauthorizedDel.status, 404, 'Gym B must not be able to delete Gym A trainer');
  });

  await t.test('3. Member Operations: Add Member, Validation, and ID Scoping', async () => {
    // 3a. Add Member with plan and trainer
    const addMem = await clientA.request('/api/members', {
      method: 'POST',
      body: JSON.stringify({
        full_name: 'Harpreet Singh',
        phone: '9876543211',
        email: 'harpreet@example.in',
        plan_id: planId,
        trainer_id: trainerId,
        status: 'active',
        start_date: '2026-10-01',
        end_date: '2027-10-01',
        fee_status: 'paid',
        amount_paise: 1500000,
        paid_on: '2026-10-01',
        payment_method: 'upi'
      })
    });
    assert.equal(addMem.status, 201, `Failed to add member: ${JSON.stringify(addMem.data)}`);
    memberId = addMem.data.id;
    assert.ok(memberId);

    // Fetch member details
    const getMem = await clientA.request(`/api/members/${memberId}`);
    assert.equal(getMem.status, 200);
    memberCode = getMem.data.member_code || getMem.data.member_number;
    assert.ok(memberCode, 'Member should have a member code/number');

    // 3b. Server Validation: invalid phone rejected with clear error message
    const invalidPhone = await clientA.request('/api/members', {
      method: 'POST',
      body: JSON.stringify({
        full_name: 'Invalid Test',
        phone: '123', // invalid phone
        start_date: '2026-10-01',
        end_date: '2027-10-01'
      })
    });
    assert.equal(invalidPhone.status, 400);
    assert.ok(invalidPhone.data.error, 'Should return error message for invalid phone');

    // 3c. Cross-workspace check: Gym B cannot view Gym A member
    const gymBAccess = await clientB.request(`/api/members/${memberId}`);
    assert.equal(gymBAccess.status, 404, 'Gym B must receive 404 for Gym A member');
  });

  await t.test('4. Member Operations: Edit Member & Address', async () => {
    const editMem = await clientA.request(`/api/members/${memberId}`, {
      method: 'PUT',
      body: JSON.stringify({
        full_name: 'Harpreet Singh Updated',
        phone: '9876543211',
        city: 'Mohali',
        state: 'Punjab',
        pincode: '160055',
        notes: 'VIP Client'
      })
    });
    assert.equal(editMem.status, 200, 'Failed to edit member');

    const getUpdated = await clientA.request(`/api/members/${memberId}`);
    assert.equal(getUpdated.data.full_name, 'Harpreet Singh Updated');
    assert.equal(getUpdated.data.city, 'Mohali');
  });

  await t.test('5. Pause & Resume Membership Flow', async () => {
    // 5a. Pause member
    const pauseMem = await clientA.request(`/api/members/${memberId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'paused' })
    });
    assert.equal(pauseMem.status, 200, 'Failed to pause member');

    const getPaused = await clientA.request(`/api/members/${memberId}`);
    assert.equal(getPaused.data.status, 'paused');

    // 5b. Resume member
    const resumeMem = await clientA.request(`/api/members/${memberId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status: 'active' })
    });
    assert.equal(resumeMem.status, 200, 'Failed to resume member');

    const getResumed = await clientA.request(`/api/members/${memberId}`);
    assert.equal(getResumed.data.status, 'active');
  });

  await t.test('6. Renew Member Flow', async () => {
    const renewMem = await clientA.request(`/api/members/${memberId}/renew`, {
      method: 'POST',
      body: JSON.stringify({
        amount_paise: 1500000,
        paid_on: '2026-10-29',
        method: 'upi',
        note: 'Annual renewal payment',
        idempotency_key: `renew_${Date.now()}`
      })
    });
    assert.equal(renewMem.status, 200, `Failed to renew member: ${JSON.stringify(renewMem.data)}`);
    assert.ok(renewMem.data.ok, 'Renewal should succeed');
    assert.ok(renewMem.data.endDate, 'Should return updated end date');
  });

  await t.test('7. Attendance Check-In & Check-Out Flow', async () => {
    // 7a. Check-in via identifier
    const checkin = await clientA.request('/api/check-in/confirm', {
      method: 'POST',
      body: JSON.stringify({ identifier: memberCode })
    });
    assert.equal(checkin.status, 201, `Failed to check in: ${JSON.stringify(checkin.data)}`);
    assert.equal(checkin.data.fullName, 'Harpreet Singh Updated');
    assert.ok(checkin.data.checkInsToday >= 1);
    attendanceId = checkin.data.openAttendanceId || checkin.data.attendanceId;

    // 7b. Duplicate check-in while open visit exists is rejected
    const dupCheckin = await clientA.request('/api/check-in/confirm', {
      method: 'POST',
      body: JSON.stringify({ identifier: memberCode })
    });
    assert.equal(dupCheckin.status, 409, 'Duplicate check-in should be rejected with 409 Conflict');

    // 7c. Check-out
    const checkout = await clientA.request('/api/checkout', {
      method: 'POST',
      body: JSON.stringify({ identifier: memberCode })
    });
    assert.equal(checkout.status, 200, `Failed to check out: ${JSON.stringify(checkout.data)}`);
    assert.equal(checkout.data.ok, true);

    // 7d. Checking out again returns 404 (already checked out)
    const secondCheckout = await clientA.request('/api/checkout', {
      method: 'POST',
      body: JSON.stringify({ identifier: memberCode })
    });
    assert.equal(secondCheckout.status, 404, 'Repeated check-out should return 404');
  });

  await t.test('8. Record Payment & Duplicate Guard', async () => {
    // 8a. Record payment
    const pay = await clientA.request('/api/payments', {
      method: 'POST',
      body: JSON.stringify({
        member_id: memberId,
        amount_paise: 500000,
        paid_on: '2026-10-29',
        method: 'upi',
        note: 'Personal training fee',
        idempotency_key: `pay_${Date.now()}`
      })
    });
    assert.equal(pay.status, 201, `Failed to record payment: ${JSON.stringify(pay.data)}`);
    paymentId = pay.data.id;
    assert.ok(paymentId);

    // 8b. Immediate duplicate payment is guarded with 409
    const dupPay = await clientA.request('/api/payments', {
      method: 'POST',
      body: JSON.stringify({
        member_id: memberId,
        amount_paise: 500000,
        paid_on: '2026-10-29',
        method: 'upi',
        note: 'Personal training fee'
      })
    });
    assert.equal(dupPay.status, 409, 'Duplicate payment without flag must be 409');
  });

  await t.test('9. Trial Customer: Registration, Check-In, and Convert to Regular Member', async () => {
    // 9a. Register trial customer
    const regTrial = await clientA.request('/api/trials', {
      method: 'POST',
      body: JSON.stringify({
        fullName: 'Simran Kaur',
        phone: '9876500099',
        trial_type: 'multi_day',
        startDate: '2026-10-29',
        duration_days: 7,
        notes: 'Walk-in referral'
      })
    });
    assert.equal(regTrial.status, 201, `Failed to register trial: ${JSON.stringify(regTrial.data)}`);
    trialId = regTrial.data.id;
    const trialCode = regTrial.data.trialCode || regTrial.data.trial_code;
    assert.ok(trialId && trialCode, `Trial registration response: ${JSON.stringify(regTrial.data)}`);

    // 9b. Check-in trial customer
    const trialCheckin = await clientA.request(`/api/trials/${trialId}/check-in`, {
      method: 'POST',
      body: '{}'
    });
    assert.equal(trialCheckin.status, 201, 'Failed to check in trial customer');

    // 9c. Convert trial customer to full regular member
    const convert = await clientA.request(`/api/trials/${trialId}/convert`, {
      method: 'POST',
      body: JSON.stringify({
        plan_id: planId,
        start_date: '2026-10-29',
        amount_paise: 1500000,
        paid_on: '2026-10-29',
        method: 'upi',
        note: `Converted from trial ${trialCode}`,
        idempotency_key: `convert_${Date.now()}`
      })
    });
    assert.equal(convert.status, 200, `Failed to convert trial: ${JSON.stringify(convert.data)}`);
    assert.ok(convert.data.memberId, 'Converted regular member ID must be returned');
    assert.ok(convert.data.memberCode, 'Permanent member number must be allocated');
  });

  await t.test('10. Delete Trainer & Member Clean-up Verification', async () => {
    // Delete the member created in step 3
    const delMem = await clientA.request(`/api/members/${memberId}`, {
      method: 'DELETE'
    });
    assert.equal(delMem.status, 200, 'Member deletion failed');

    // Member must no longer be found
    const getDeletedMem = await clientA.request(`/api/members/${memberId}`);
    assert.equal(getDeletedMem.status, 404, 'Deleted member should return 404');

    // Delete trainer
    const delTrainer = await clientA.request(`/api/trainers/${trainerId}`, {
      method: 'DELETE'
    });
    assert.equal(delTrainer.status, 200, 'Trainer deletion failed');

    // Verify trainer is gone from trainer list
    const getTrainers = await clientA.request('/api/trainers');
    assert.equal(getTrainers.status, 200);
    const found = (getTrainers.data.items || []).find(t => t.id === trainerId);
    assert.equal(found, undefined, 'Deleted trainer must not appear in trainer list');
  });
});

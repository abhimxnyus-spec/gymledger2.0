import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import worker from '../src/index.js';

describe('GymLedger — Request an Account Workflow', () => {
  it('1. public/request-account.html exists with required fields and dark aesthetic', () => {
    assert.ok(fs.existsSync('public/request-account.html'), 'public/request-account.html must exist');
    const html = fs.readFileSync('public/request-account.html', 'utf8');
    assert.ok(html.includes('req-gym-name') && html.includes('name="gymName"'), 'Has gym name input');
    assert.ok(html.includes('req-real-name') && html.includes('name="realName"'), 'Has real name input');
    assert.ok(html.includes('req-contact-number') && html.includes('name="contactNumber"'), 'Has contact number input');
    assert.ok(html.includes('req-email') && html.includes('name="email"'), 'Has email input');
    assert.ok(html.includes('Submit Account Request'), 'Has submit button');
    assert.ok(html.includes('req-success-view'), 'Has success confirmation card');
  });

  it('2. public/app.js links "Request an account" to /request-account', () => {
    const appJs = fs.readFileSync('public/app.js', 'utf8');
    assert.ok(appJs.includes('href="/request-account" data-page="request-account" class="wm-link-request">Request an account</a>'),
      'Request an account link points to /request-account');
    assert.ok(appJs.includes('function requestAccountPage()'), 'Contains requestAccountPage component');
    assert.ok(appJs.includes('f.id === "request-account-form"'), 'Contains request-account-form submit handler');
  });

  it('3. POST /api/request-account validates missing fields', async () => {
    const mockEnv = {
      DB: {
        prepare: () => ({
          bind: () => ({ run: async () => ({ success: true }) }),
          run: async () => ({ success: true })
        })
      }
    };

    const req = new Request('http://localhost/api/request-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gymName: '', realName: 'John', contactNumber: '9876543210', email: 'john@example.com' })
    });

    const res = await worker.fetch(req, mockEnv);
    assert.equal(res.status, 400);
    const data = await res.json();
    assert.ok(data.error.includes('gym name'), 'Requires gym name');
  });

  it('4. POST /api/request-account saves details and returns success', async () => {
    let inserted = false;
    const mockEnv = {
      DB: {
        prepare: (sql) => ({
          bind: (...args) => ({
            run: async () => {
              if (sql.includes('INSERT INTO account_requests')) {
                inserted = true;
                assert.equal(args[1], 'Olympus Fitness');
                assert.equal(args[2], 'Abhimanyu Sharma');
                assert.equal(args[3], '+91 98765 43210');
                assert.equal(args[4], 'owner@olympus.com');
              }
              return { success: true };
            }
          }),
          run: async () => ({ success: true })
        })
      }
    };

    const req = new Request('http://localhost/api/request-account', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gymName: 'Olympus Fitness',
        realName: 'Abhimanyu Sharma',
        contactNumber: '+91 98765 43210',
        email: 'owner@olympus.com'
      })
    });

    const res = await worker.fetch(req, mockEnv);
    assert.equal(res.status, 200);
    const data = await res.json();
    assert.equal(data.ok, true);
    assert.ok(data.message.includes('successfully'), 'Returns success confirmation');
    assert.equal(inserted, true, 'Row inserted into database');
  });

  it('5. Super Admin API lists and updates account requests', async () => {
    let patched = false;
    const mockUser = {
      id: 'admin_1',
      gym_id: 'gym_platform_system',
      email: 'admin@gymledger.online',
      owner_name: 'Super Admin',
      role: 'super_admin',
      mfa_enabled: 1,
      gym_name: 'Platform',
      gym_status: 'active',
      last_active_at: Math.floor(Date.now() / 1000)
    };

    const mockEnv = {
      DB: {
        prepare: (sql) => ({
          bind: (...args) => ({
            first: async () => {
              if (sql.includes("role = 'demo'")) return null;
              if (sql.includes('FROM sessions s')) return mockUser;
              return null;
            },
            run: async () => {
              if (sql.includes('UPDATE account_requests')) {
                patched = true;
                assert.equal(args[0], 'approved');
                assert.equal(args[2], 'req_123');
              }
              return { success: true };
            },
            all: async () => ({
              results: [
                {
                  id: 'req_123',
                  gym_name: 'Iron Forge',
                  real_name: 'Alex Mercer',
                  contact_number: '9876543210',
                  email: 'alex@ironforge.com',
                  status: 'pending',
                  created_at: '2026-10-30T03:00:00.000Z'
                }
              ]
            })
          }),
          first: async () => null,
          run: async () => ({ success: true }),
          all: async () => ({
            results: [
              {
                id: 'req_123',
                gym_name: 'Iron Forge',
                real_name: 'Alex Mercer',
                contact_number: '9876543210',
                email: 'alex@ironforge.com',
                status: 'pending',
                created_at: '2026-10-30T03:00:00.000Z'
              }
            ]
          })
        })
      }
    };

    // GET /api/super-admin/account-requests
    const getReq = new Request('http://localhost/api/super-admin/account-requests', {
      method: 'GET',
      headers: { Cookie: 'fl_session=valid_test_token' }
    });
    const getRes = await worker.fetch(getReq, mockEnv);
    assert.equal(getRes.status, 200);
    const getData = await getRes.json();
    assert.equal(getData.ok, true);
    assert.equal(getData.items.length, 1);
    assert.equal(getData.items[0].gym_name, 'Iron Forge');

    // PATCH /api/super-admin/account-requests/req_123
    const patchReq = new Request('http://localhost/api/super-admin/account-requests/req_123', {
      method: 'PATCH',
      headers: {
        'Content-Type': 'application/json',
        Origin: 'http://localhost',
        Cookie: 'fl_session=valid_test_token'
      },
      body: JSON.stringify({ status: 'approved', admin_notes: 'Verified phone' })
    });
    const patchRes = await worker.fetch(patchReq, mockEnv);
    assert.equal(patchRes.status, 200);
    const patchData = await patchRes.json();
    assert.equal(patchData.ok, true);
    assert.equal(patched, true, 'Account request status was updated to approved');
  });

  it('6. Super Admin dashboard contains Account Requests panel and Review Modal', () => {
    const appJs = fs.readFileSync('public/app.js', 'utf8');
    assert.ok(appJs.includes('Account Requests'), 'Contains Account Requests metric/tab');
    assert.ok(appJs.includes('adminReviewAccountRequestModal'), 'Contains adminReviewAccountRequestModal function');
    assert.ok(appJs.includes('data-action="admin-quick-approve-request"'), 'Contains quick approve button');
    assert.ok(appJs.includes('data-action="admin-review-request"'), 'Contains review request button');
    assert.ok(appJs.includes('/api/super-admin/account-requests'), 'Calls super-admin account-requests API');
  });
});

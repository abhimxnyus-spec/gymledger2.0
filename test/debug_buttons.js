import assert from "node:assert/strict";

const BASE_URL = "http://127.0.0.1:8787";

async function main() {
  console.log("Starting test against", BASE_URL);
  
  // 1. Create a gym owner account
  const email = `test_owner_${Date.now()}@example.com`;
  const password = "StrongPassword123!";
  const signupRes = await fetch(`${BASE_URL}/api/auth/signup`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Origin": BASE_URL, "x-test-harness": "fixture" },
    body: JSON.stringify({
      gymName: "Debug Gym",
      ownerName: "Debug Owner",
      email,
      password
    })
  });
  console.log("Signup status:", signupRes.status);
  const cookie = signupRes.headers.get("set-cookie")?.split(";")[0];
  console.log("Session cookie:", cookie ? "present" : "missing");

  // Fetch /api/auth/me
  const meRes = await fetch(`${BASE_URL}/api/auth/me`, {
    headers: { "Cookie": cookie, "Origin": BASE_URL }
  });
  const meData = await meRes.json();
  console.log("Logged in user:", meData.user ? { email: meData.user.email, role: meData.user.role, gymId: meData.user.gymId } : meData);

  // Check GET /api/plans
  const plansRes = await fetch(`${BASE_URL}/api/plans`, {
    headers: { "Cookie": cookie, "Origin": BASE_URL }
  });
  const plansData = await plansRes.json();
  console.log("Plans data:", plansData);

  // Check GET /api/trainers
  const trainersRes = await fetch(`${BASE_URL}/api/trainers`, {
    headers: { "Cookie": cookie, "Origin": BASE_URL }
  });
  const trainersData = await trainersRes.json();
  console.log("Trainers data:", trainersData);

  // Check GET /api/members
  const membersRes = await fetch(`${BASE_URL}/api/members`, {
    headers: { "Cookie": cookie, "Origin": BASE_URL }
  });
  const membersData = await membersRes.json();
  console.log("Members data:", membersData.items ? `count: ${membersData.items.length}` : membersData);

  // 1. Create a plan first so member can reference it
  const planRes = await fetch(`${BASE_URL}/api/plans`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Cookie": cookie, "Origin": BASE_URL },
    body: JSON.stringify({
      name: "Gold Monthly",
      duration_days: 30,
      price_paise: 250000
    })
  });
  console.log("Create plan status:", planRes.status);
  const planData = await planRes.json();
  console.log("Created plan:", planData);

  // 2. Add Member
  const addMemRes = await fetch(`${BASE_URL}/api/members`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Cookie": cookie, "Origin": BASE_URL },
    body: JSON.stringify({
      full_name: "John Doe",
      phone: "9876543210",
      plan_id: planData.id,
      status: "active",
      start_date: "2026-10-01",
      end_date: "2026-10-31"
    })
  });
  console.log("Add member status:", addMemRes.status);
  const addMemData = await addMemRes.json();
  console.log("Add member response:", addMemData);

  // 3. Edit Member
  if (addMemData.id) {
    const editMemRes = await fetch(`${BASE_URL}/api/members/${addMemData.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Cookie": cookie, "Origin": BASE_URL },
      body: JSON.stringify({
        full_name: "John Doe Updated",
        phone: "9876543210",
        plan_id: planData.id,
        status: "active",
        start_date: "2026-10-01",
        end_date: "2026-10-31"
      })
    });
    console.log("Edit member status:", editMemRes.status);
    const editMemData = await editMemRes.json();
    console.log("Edit member response:", editMemData);

    // Delete Member
    const delMemRes = await fetch(`${BASE_URL}/api/members/${addMemData.id}`, {
      method: "DELETE",
      headers: { "Cookie": cookie, "Origin": BASE_URL }
    });
    console.log("Delete member status:", delMemRes.status);
    const delMemData = await delMemRes.json();
    console.log("Delete member response:", delMemData);
  }

  // 4. Add Trainer
  const addTrainerRes = await fetch(`${BASE_URL}/api/trainers`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "Cookie": cookie, "Origin": BASE_URL },
    body: JSON.stringify({
      name: "Marcus Aurelius",
      instagram: "marcus_fit",
      showPublicly: true,
      specialty: "Strength & Conditioning"
    })
  });
  console.log("Add trainer status:", addTrainerRes.status);
  const addTrainerData = await addTrainerRes.json();
  console.log("Add trainer response:", addTrainerData);

  // 5. Edit Trainer
  if (addTrainerData.id) {
    const editTrainerRes = await fetch(`${BASE_URL}/api/trainers/${addTrainerData.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", "Cookie": cookie, "Origin": BASE_URL },
      body: JSON.stringify({
        name: "Marcus Aurelius Updated",
        instagram: "marcus_pro",
        showPublicly: true,
        specialty: "Powerlifting Coach"
      })
    });
    console.log("Edit trainer status:", editTrainerRes.status);
    const editTrainerData = await editTrainerRes.json();
    console.log("Edit trainer response:", editTrainerData);

    // Delete Trainer
    const delTrainerRes = await fetch(`${BASE_URL}/api/trainers/${addTrainerData.id}`, {
      method: "DELETE",
      headers: { "Cookie": cookie, "Origin": BASE_URL }
    });
    console.log("Delete trainer status:", delTrainerRes.status);
    const delTrainerData = await delTrainerRes.json();
    console.log("Delete trainer response:", delTrainerData);
  }
}

main().catch(err => {
  console.error("Error:", err);
  process.exit(1);
});

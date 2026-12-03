// End-to-end smoke test for the API.
// Starts the server as a child process, exercises every endpoint and
// prints PASS/FAIL for each check. Run with:  npm run smoke
const { spawn } = require("child_process");
const path = require("path");

const BASE = "http://127.0.0.1:3001";
let failures = 0;

function check(name, condition, detail = "") {
  console.log(`${condition ? "PASS" : "FAIL"}  ${name}${detail ? ` -> ${detail}` : ""}`);
  if (!condition) failures++;
}

async function request(method, url, { body, token } = {}) {
  const headers = { "Content-Type": "application/json" };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(BASE + url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  let data = null;
  try {
    data = await res.json();
  } catch {
    data = null;
  }
  return { status: res.status, data };
}

function startServer() {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, [path.join(__dirname, "server.js")], {
      cwd: __dirname,
      stdio: ["ignore", "pipe", "pipe"],
    });

    let output = "";
    const timer = setTimeout(() => reject(new Error(`Server did not start:\n${output}`)), 15000);

    const onData = (chunk) => {
      output += chunk.toString();
      if (output.includes("Server running on port")) {
        clearTimeout(timer);
        resolve(child);
      }
    };
    child.stdout.on("data", onData);
    child.stderr.on("data", onData);
    child.on("error", reject);
  });
}

async function run() {
  const server = await startServer();

  try {
    // Health -----------------------------------------------------------
    const health = await request("GET", "/api/health");
    check("GET /api/health returns 200", health.status === 200 && health.data.status === "ok");

    // Meta -------------------------------------------------------------
    const meta = await request("GET", "/api/meta");
    check("GET /api/meta returns option lists", meta.status === 200 && meta.data.categories.length > 0);

    // Protected route without a token ----------------------------------
    const noToken = await request("GET", "/api/registrations");
    check("GET /api/registrations without token -> 401", noToken.status === 401);

    // Bad signup payload ----------------------------------------------
    const badSignup = await request("POST", "/api/auth/signup", {
      body: { name: "A", email: "not-an-email", password: "123" },
    });
    check("Invalid signup -> 422 with field errors", badSignup.status === 422 && !!badSignup.data.errors);

    // Signup (fresh email) --------------------------------------------
    const email = `smoke${Date.now()}@campus.edu`;
    const signup = await request("POST", "/api/auth/signup", {
      body: { name: "Smoke Tester", email, password: "password123" },
    });
    check("Valid signup -> 201 + token", signup.status === 201 && !!signup.data.token);
    const token = signup.data.token;

    // Duplicate signup -------------------------------------------------
    const dupe = await request("POST", "/api/auth/signup", {
      body: { name: "Smoke Tester", email, password: "password123" },
    });
    check("Duplicate email -> 409", dupe.status === 409);

    // Login ------------------------------------------------------------
    const badLogin = await request("POST", "/api/auth/login", {
      body: { email, password: "wrongpassword" },
    });
    check("Wrong password -> 401", badLogin.status === 401);

    const login = await request("POST", "/api/auth/login", {
      body: { email, password: "password123" },
    });
    check("Valid login -> 200 + token", login.status === 200 && !!login.data.token);
    const userToken = login.data.token;

    const me = await request("GET", "/api/auth/me", { token: userToken });
    check("GET /api/auth/me returns the user", me.status === 200 && me.data.user.email === email);

    // Events -----------------------------------------------------------
    const events = await request("GET", "/api/events?search=&page=1&limit=5");
    check("GET /api/events returns paginated list", events.status === 200 && events.data.items.length > 0);
    const eventId = events.data.items[0]._id;

    const searched = await request("GET", "/api/events?search=Tech");
    check("GET /api/events?search works", searched.status === 200 && searched.data.items.every((e) => /tech/i.test(e.title + e.venue + e.description)));

    const created = await request("POST", "/api/events", {
      token: userToken,
      body: {
        title: "Smoke Test Event",
        description: "An event created by the automated smoke test.",
        category: "Technology",
        date: new Date(Date.now() + 86400000).toISOString(),
        venue: "Testing Lab",
        capacity: 2,
      },
    });
    check("POST /api/events -> 201", created.status === 201 && !!created.data.event._id);
    const newEventId = created.data.event._id;

    const unauthEvent = await request("POST", "/api/events", {
      body: { title: "Nope", description: "Should not be allowed here", category: "Technology", date: new Date().toISOString(), venue: "X", capacity: 5 },
    });
    check("POST /api/events without token -> 401", unauthEvent.status === 401);

    // Registrations ----------------------------------------------------
    const badReg = await request("POST", "/api/registrations", {
      token: userToken,
      body: { fullName: "", email: "bad", department: "", event: eventId },
    });
    check("Invalid registration -> 422", badReg.status === 422 && !!badReg.data.errors);

    const reg1 = await request("POST", "/api/registrations", {
      token: userToken,
      body: { fullName: "Smoke Attendee", email: "attendee1@campus.edu", department: "Computer Science", event: newEventId, ticketType: "VIP", status: "active", notes: "created by smoke test" },
    });
    check("POST /api/registrations -> 201", reg1.status === 201 && !!reg1.data.registration._id);
    const regId = reg1.data.registration._id;

    // Capacity: event capacity is 2, add 1 more then a 3rd must fail
    const reg2 = await request("POST", "/api/registrations", {
      token: userToken,
      body: { fullName: "Second Attendee", email: "attendee2@campus.edu", department: "Business Administration", event: newEventId },
    });
    check("Second seat accepted (capacity 2)", reg2.status === 201);

    const reg3 = await request("POST", "/api/registrations", {
      token: userToken,
      body: { fullName: "Third Attendee", email: "attendee3@campus.edu", department: "Psychology", event: newEventId },
    });
    check("Over-capacity registration -> 409", reg3.status === 409);

    const list = await request("GET", "/api/registrations?search=Smoke&limit=50", { token: userToken });
    check("GET /api/registrations with token + search", list.status === 200 && list.data.items.length > 0);

    const filtered = await request("GET", "/api/registrations?department=Computer%20Science&status=active", { token: userToken });
    check("Filter by department + status", filtered.status === 200 && filtered.data.items.every((r) => r.department === "Computer Science" && r.status === "active"));

    const sorted = await request("GET", "/api/registrations?sort=fullName", { token: userToken });
    const names = sorted.data.items.map((r) => r.fullName);
    check("Sorting by fullName ascending", sorted.status === 200 && names.join(",") === [...names].sort().join(","));

    // Edit --------------------------------------------------------------
    const edited = await request("PUT", `/api/registrations/${regId}`, {
      token: userToken,
      body: { fullName: "Smoke Attendee (edited)", email: "attendee1@campus.edu", department: "Engineering", event: newEventId, ticketType: "Student", status: "waitlist", notes: "updated" },
    });
    check("PUT /api/registrations/:id saves changes", edited.status === 200 && edited.data.registration.fullName === "Smoke Attendee (edited)" && edited.data.registration.status === "waitlist");

    const editedEvent = await request("PUT", `/api/events/${newEventId}`, {
      token: userToken,
      body: { title: "Smoke Test Event (edited)", description: "An event updated by the automated smoke test.", category: "Technology", date: new Date(Date.now() + 86400000).toISOString(), venue: "Testing Lab B", capacity: 5 },
    });
    check("PUT /api/events/:id saves changes", editedEvent.status === 200 && editedEvent.data.event.title.includes("(edited)"));

    // Stats -------------------------------------------------------------
    const stats = await request("GET", "/api/stats/summary", { token: userToken });
    check("GET /api/stats/summary returns cards + charts", stats.status === 200 && stats.data.cards.totalRegistrations > 0 && stats.data.byDepartment.length > 0 && stats.data.byMonth.length > 0);

    const unauthStats = await request("GET", "/api/stats/summary");
    check("GET /api/stats/summary without token -> 401", unauthStats.status === 401);

    // Delete ------------------------------------------------------------
    const delReg = await request("DELETE", `/api/registrations/${regId}`, { token: userToken });
    check("DELETE /api/registrations/:id", delReg.status === 200);

    const delEvent = await request("DELETE", `/api/events/${newEventId}`, { token: userToken });
    check("DELETE /api/events/:id", delEvent.status === 200);

    const gone = await request("GET", `/api/events/${newEventId}`);
    check("Deleted event -> 404", gone.status === 404);

    // Error handling ----------------------------------------------------
    const badRoute = await request("GET", "/api/does-not-exist");
    check("Unknown route -> JSON 404", badRoute.status === 404 && !!badRoute.data.message);

    const badId = await request("GET", "/api/events/not-an-id");
    check("Invalid ObjectId -> 400", badId.status === 400);
  } catch (err) {
    check("Server ran to completion", false, err.message);
  } finally {
    server.kill();
  }

  console.log(failures === 0 ? "\nAll checks passed." : `\n${failures} check(s) failed.`);
  process.exit(failures === 0 ? 0 : 1);
}

run();

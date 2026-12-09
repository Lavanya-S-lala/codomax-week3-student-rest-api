import test from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/app.js";

function createInMemoryStudentRepository() {
  let nextId = 1;
  const rows = [];

  return {
    async ping() {
      return true;
    },
    async findAll({ search = "", department = "" } = {}) {
      const q = search.toLowerCase();
      return rows
        .filter((r) => {
          const deptMatch = !department || department === "ALL" || r.department === department;
          const qMatch =
            !q ||
            r.fullName.toLowerCase().includes(q) ||
            r.rollNumber.toLowerCase().includes(q) ||
            r.email.toLowerCase().includes(q) ||
            r.department.toLowerCase().includes(q);
          return deptMatch && qMatch;
        })
        .sort((a, b) => b.id - a.id);
    },
    async findById(id) {
      return rows.find((r) => r.id === id) || null;
    },
    async create(student) {
      const duplicate = rows.some(
        (r) => r.rollNumber === student.rollNumber || r.email === student.email
      );
      if (duplicate) {
        const err = new Error("Duplicate entry");
        err.statusCode = 409;
        throw err;
      }
      const created = { id: nextId++, ...student };
      rows.push(created);
      return created;
    },
    async update(id, student) {
      const index = rows.findIndex((r) => r.id === id);
      if (index === -1) return null;
      const duplicate = rows.some(
        (r) => r.id !== id && (r.rollNumber === student.rollNumber || r.email === student.email)
      );
      if (duplicate) {
        const err = new Error("Duplicate entry");
        err.statusCode = 409;
        throw err;
      }
      rows[index] = { id, ...student };
      return rows[index];
    },
    async remove(id) {
      const index = rows.findIndex((r) => r.id === id);
      if (index === -1) return false;
      rows.splice(index, 1);
      return true;
    },
  };
}

test("Student Management REST API full CRUD + search + validation lifecycle", async () => {
  const app = createApp(createInMemoryStudentRepository());
  const server = await new Promise((resolve) => {
    const s = app.listen(0, "127.0.0.1", () => resolve(s));
  });

  try {
    const { port } = server.address();
    const baseUrl = `http://127.0.0.1:${port}`;

    // Health check
    const healthRes = await fetch(`${baseUrl}/api/health`);
    assert.equal(healthRes.status, 200);
    const healthBody = await healthRes.json();
    assert.equal(healthBody.status, "ok");

    // Validation rejection on invalid POST
    const badRes = await fetch(`${baseUrl}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ fullName: "A" }),
    });
    assert.equal(badRes.status, 400);

    // Register student (POST)
    const createRes = await fetch(`${baseUrl}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Lavanya S",
        rollNumber: "CS2026-10",
        email: "lavanya@example.edu",
        phone: "9876543210",
        department: "Computer Science",
        semester: 6,
        cgpa: 9.15,
      }),
    });
    assert.equal(createRes.status, 201);
    const createdBody = await createRes.json();
    const studentId = createdBody.data.id;
    assert.equal(createdBody.data.rollNumber, "CS2026-10");

    // Duplicate roll/email rejected with 409
    const dupRes = await fetch(`${baseUrl}/api/students`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Another Student",
        rollNumber: "CS2026-10",
        email: "other@example.edu",
        phone: "9876543211",
        department: "Computer Science",
        semester: 5,
        cgpa: 8.5,
      }),
    });
    assert.equal(dupRes.status, 409);

    // Retrieve list + search
    const listRes = await fetch(`${baseUrl}/api/students?search=Lavanya`);
    assert.equal(listRes.status, 200);
    const listBody = await listRes.json();
    assert.equal(listBody.count, 1);

    // Retrieve single student
    const getRes = await fetch(`${baseUrl}/api/students/${studentId}`);
    assert.equal(getRes.status, 200);

    // Update student (PUT)
    const updateRes = await fetch(`${baseUrl}/api/students/${studentId}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName: "Lavanya S",
        rollNumber: "CS2026-10",
        email: "lavanya@example.edu",
        phone: "9876543210",
        department: "Computer Science",
        semester: 7,
        cgpa: 9.3,
      }),
    });
    assert.equal(updateRes.status, 200);
    const updatedBody = await updateRes.json();
    assert.equal(updatedBody.data.semester, 7);

    // Delete student (DELETE)
    const delRes = await fetch(`${baseUrl}/api/students/${studentId}`, {
      method: "DELETE",
    });
    assert.equal(delRes.status, 200);

    // Confirm deleted
    const afterDelRes = await fetch(`${baseUrl}/api/students/${studentId}`);
    assert.equal(afterDelRes.status, 404);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});

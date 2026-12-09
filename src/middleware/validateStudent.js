/**
 * Validate and sanitize student payload for POST and PUT endpoints.
 */
export function validateStudentPayload(body) {
  const errors = [];
  const fullName = String(body?.fullName || "").trim();
  const rollNumber = String(body?.rollNumber || "").trim().toUpperCase();
  const email = String(body?.email || "").trim().toLowerCase();
  const phone = String(body?.phone || "").trim();
  const department = String(body?.department || "").trim();
  const semester = Number(body?.semester);
  const cgpa = Number(body?.cgpa);

  if (fullName.length < 3) {
    errors.push("fullName must be at least 3 characters.");
  }
  if (!/^[A-Z0-9-]{4,32}$/.test(rollNumber)) {
    errors.push("rollNumber must be 4-32 alphanumeric/hyphen characters.");
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    errors.push("email must be a valid email address.");
  }
  if (!/^\d{10}$/.test(phone)) {
    errors.push("phone must be exactly 10 digits.");
  }
  if (department.length < 2) {
    errors.push("department is required.");
  }
  if (!Number.isInteger(semester) || semester < 1 || semester > 8) {
    errors.push("semester must be an integer between 1 and 8.");
  }
  if (body?.cgpa === undefined || body?.cgpa === "" || Number.isNaN(cgpa) || cgpa < 0 || cgpa > 10) {
    errors.push("cgpa must be a number between 0 and 10.");
  }

  return {
    isValid: errors.length === 0,
    errors,
    data: {
      fullName,
      rollNumber,
      email,
      phone,
      department,
      semester,
      cgpa: Number.isNaN(cgpa) ? 0 : Number(cgpa.toFixed(2)),
    },
  };
}

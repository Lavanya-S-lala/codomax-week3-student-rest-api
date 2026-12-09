/**
 * Data access layer for student records backed by MySQL.
 */
export function createMySqlStudentRepository(pool) {
  return {
    async ping() {
      await pool.query("SELECT 1");
      return true;
    },

    async findAll({ search = "", department = "" } = {}) {
      const conditions = [];
      const params = [];

      if (search) {
        const like = `%${search}%`;
        conditions.push(
          "(full_name LIKE ? OR roll_number LIKE ? OR email LIKE ? OR department LIKE ?)"
        );
        params.push(like, like, like, like);
      }

      if (department && department !== "ALL") {
        conditions.push("department = ?");
        params.push(department);
      }

      const whereClause =
        conditions.length > 0 ? `WHERE ${conditions.join(" AND ")}` : "";

      const [rows] = await pool.query(
        `SELECT id, full_name AS fullName, roll_number AS rollNumber, email, phone, department, semester, CAST(cgpa AS DOUBLE) AS cgpa, created_at AS createdAt, updated_at AS updatedAt
         FROM students
         ${whereClause}
         ORDER BY id DESC`,
        params
      );
      return rows;
    },

    async findById(id) {
      const [rows] = await pool.query(
        `SELECT id, full_name AS fullName, roll_number AS rollNumber, email, phone, department, semester, CAST(cgpa AS DOUBLE) AS cgpa, created_at AS createdAt, updated_at AS updatedAt
         FROM students
         WHERE id = ?`,
        [id]
      );
      return rows[0] || null;
    },

    async create(student) {
      const [result] = await pool.query(
        `INSERT INTO students (full_name, roll_number, email, phone, department, semester, cgpa)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          student.fullName,
          student.rollNumber,
          student.email,
          student.phone,
          student.department,
          student.semester,
          student.cgpa,
        ]
      );
      return this.findById(result.insertId);
    },

    async update(id, student) {
      const [result] = await pool.query(
        `UPDATE students
         SET full_name = ?, roll_number = ?, email = ?, phone = ?, department = ?, semester = ?, cgpa = ?
         WHERE id = ?`,
        [
          student.fullName,
          student.rollNumber,
          student.email,
          student.phone,
          student.department,
          student.semester,
          student.cgpa,
          id,
        ]
      );
      if (result.affectedRows === 0) return null;
      return this.findById(id);
    },

    async remove(id) {
      const [result] = await pool.query("DELETE FROM students WHERE id = ?", [id]);
      return result.affectedRows > 0;
    },
  };
}

import { validateStudentPayload } from "../middleware/validateStudent.js";

/**
 * Create HTTP request handlers for student CRUD endpoints.
 */
export function createStudentController(repository) {
  return {
    async list(req, res, next) {
      try {
        const search = String(req.query.search || "").trim();
        const department = String(req.query.department || "").trim();
        const students = await repository.findAll({ search, department });
        res.status(200).json({ count: students.length, data: students });
      } catch (err) {
        next(err);
      }
    },

    async getOne(req, res, next) {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: "Invalid student ID." });
        }
        const student = await repository.findById(id);
        if (!student) {
          return res.status(404).json({ error: "Student not found." });
        }
        return res.status(200).json({ data: student });
      } catch (err) {
        return next(err);
      }
    },

    async create(req, res, next) {
      try {
        const validation = validateStudentPayload(req.body);
        if (!validation.isValid) {
          return res.status(400).json({
            error: "Validation failed.",
            details: validation.errors,
          });
        }
        const created = await repository.create(validation.data);
        return res.status(201).json({
          message: "Student registered successfully.",
          data: created,
        });
      } catch (err) {
        if (err?.code === "ER_DUP_ENTRY" || err?.statusCode === 409) {
          return res.status(409).json({
            error: "A student with that rollNumber or email already exists.",
          });
        }
        return next(err);
      }
    },

    async update(req, res, next) {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: "Invalid student ID." });
        }
        const validation = validateStudentPayload(req.body);
        if (!validation.isValid) {
          return res.status(400).json({
            error: "Validation failed.",
            details: validation.errors,
          });
        }
        const updated = await repository.update(id, validation.data);
        if (!updated) {
          return res.status(404).json({ error: "Student not found." });
        }
        return res.status(200).json({
          message: "Student updated successfully.",
          data: updated,
        });
      } catch (err) {
        if (err?.code === "ER_DUP_ENTRY" || err?.statusCode === 409) {
          return res.status(409).json({
            error: "A student with that rollNumber or email already exists.",
          });
        }
        return next(err);
      }
    },

    async remove(req, res, next) {
      try {
        const id = Number(req.params.id);
        if (!Number.isInteger(id) || id <= 0) {
          return res.status(400).json({ error: "Invalid student ID." });
        }
        const deleted = await repository.remove(id);
        if (!deleted) {
          return res.status(404).json({ error: "Student not found." });
        }
        return res.status(200).json({ message: "Student deleted successfully." });
      } catch (err) {
        return next(err);
      }
    },
  };
}

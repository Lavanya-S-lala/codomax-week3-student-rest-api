import { Router } from "express";
import { createStudentController } from "../controllers/studentController.js";

/**
 * Mount REST routes for /api/students.
 */
export function createStudentRouter(repository) {
  const router = Router();
  const controller = createStudentController(repository);

  router.get("/", controller.list);
  router.get("/:id", controller.getOne);
  router.post("/", controller.create);
  router.put("/:id", controller.update);
  router.delete("/:id", controller.remove);

  return router;
}

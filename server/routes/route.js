import { Router } from "express";
import { list, predictRange } from "../controllers/CalculateController.js";

const route = Router();

route.get("/points-table", list);
route.post("/predict", predictRange);

export default route;

import { Router } from "express";
import controller from "../controllers/controller.js";
export const router = new Router();
router.get("/", controller.homePageGET);
router.post("/", controller.addProduct);
router.post('/product', controller.productDeletePOST);
router.post("/products/:id/edit", controller.productUpdatePOST);
router.get("/orders", controller.ordersGET);

import express from "express";
import { createCode, getAttendance, getAttendanceSheet } from "../controllers/teacherController.js";
import { middleauth, teacherAuth } from "../middlewares/authmiddleware.js";

const teacherRouter= express.Router();


teacherRouter.post("/generateCode", middleauth,teacherAuth,createCode )   

teacherRouter.post("/getAttendance", middleauth,teacherAuth,getAttendance )
teacherRouter.post("/getattendancesheet", middleauth,teacherAuth,getAttendanceSheet )



export default teacherRouter;

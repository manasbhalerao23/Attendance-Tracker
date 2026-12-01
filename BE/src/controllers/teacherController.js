import { genCode } from "../utilities/genCode.js";
import redisClient from "../config/cacheDb.js";

import { createCodeService, dateAdd, getAttendanceService, getAttendanceSheetService } from "../models/teacherModel.js";
import pool from "../config/db.js";

const GenDate = (date) => {
  const isoString = date.toISOString();
  const formattedDate = isoString.split("T")[0];
  return formattedDate;
};

export const getSecID = (sec) => {
  if (sec == "CSA") {
    return 1;
  }
  if (sec == "CSB") {
    return 2;
  }
  if (sec == "ITA") {
    return 3;
  }
  if (sec == "ITB") {
    return 4;
  }
  if (sec == "ETCA") {
    return 5;
  }
  if (sec == "ETCB") {
    return 6;
  }
  if (sec == "EI") {
    return 7;
  }
  if (sec == "MECH") {
    return 8;
  }
  if (sec == "CIVIL") {
    return 9;
  }
};

const pipeline = redisClient.multi();

export const createCode = async (req, res, next) => {
  try {

    console.log("recieved data",req.body); // Debugging
    const { year, sec, num,subject } = req.body;

    let arr = genCode(num);

    for (const e of arr) {
      const key = `${year}:${sec}:${e}`;

      pipeline.setEx(key, 600, e);
    }
    await pipeline.exec();

    for (const e of arr) {
      await createCodeService(e, year, sec);
    }
    //    arr.map( async (e)=>{
    //         // const key = `attendance_code:${studentId}`;

    //         // await redisClient.setEx(key, 600, num);
    //         createCodeService(e);
    //     })
    const sec_id = getSecID(sec);
    if (!sec_id) return res.status(400).json({ error: "Invalid section" });
    console.log(sec);
    
    console.log(sec_id);
    const result1= await pool.query(
      `select subject_id from subject where section_id=$1 and subject_name=$2;`,
      [sec_id, subject]
    );
    if (result1.rows.length === 0) {
      return res.status(404).json({ error: "Subject not found" });
    }
  const sub = result1.rows[0].subject_id;
    
    const date = GenDate(new Date());

    await dateAdd(date, sec_id,sub);
    res.send({ message: "Success", code:arr[0] });
  } catch (err) {
    console.log(err);

    next(err);
  }
};


export const getAttendance= async ( req, res,next)=>{
  try{
    const {sec,subject,year} = req.body;
    const sec_id = getSecID(sec);

    console.log(req.body);
    

    const result1= await pool.query(
      `select subject_id from subject where section_id=$1 and subject_name=$2;`,
      [sec_id, subject]
    );
  const sub = result1.rows[0].subject_id;
console.log(sec_id+ " "+ sub + " "+ year);

    const result= await getAttendanceService(sec_id,sub,year);
    res.send(result)
  }catch(err){
    console.log(err);

    next(err);
  }
}

const csvCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;

export const getAttendanceSheet = async (req, res, next) => {
  try {
    const { from, to, sec, subject, year } = req.body;
    const datePattern = /^\d{4}-\d{2}-\d{2}$/;
    if (!datePattern.test(from || '') || !datePattern.test(to || '') || Number.isNaN(Date.parse(from)) || Number.isNaN(Date.parse(to))) {
      return res.status(400).json({ message: 'Provide valid from and to dates in YYYY-MM-DD format.' });
    }
    if (from > to) return res.status(400).json({ message: 'The from date must be on or before the to date.' });
    const start = new Date(`${from}T00:00:00Z`);
    const end = new Date(`${to}T00:00:00Z`);
    if ((end - start) / 86400000 > 366) return res.status(400).json({ message: 'Choose a date range of 367 days or less.' });
    const secId = getSecID(sec);
    if (!secId) return res.status(400).json({ message: 'Select a valid section.' });
    const subjectResult = await pool.query(
      'SELECT subject_id FROM subject WHERE section_id = $1 AND subject_name = $2',
      [secId, String(subject || '').trim()]
    );
    if (!subjectResult.rows.length) return res.status(404).json({ message: 'Subject not found for the selected section.' });
    const rows = await getAttendanceSheetService(from, to, secId, subjectResult.rows[0].subject_id, Number(year));
    const dateHeaders = [];
    for (let day = start; day <= end; day = new Date(day.getTime() + 86400000)) {
      dateHeaders.push(day.toISOString().slice(0, 10));
    }
    const students = new Map();
    for (const row of rows) {
      if (!students.has(row.student_id)) students.set(row.student_id, { name: row.student_name, statuses: new Map() });
      students.get(row.student_id).statuses.set(String(row.attendance_date).slice(0, 10), row.status);
    }
    const csv = [
      ['Student', ...dateHeaders.map((date) => new Date(`${date}T00:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' }))].map(csvCell).join(','),
      ...Array.from(students.values(), (student) => [student.name, ...dateHeaders.map((date) => student.statuses.get(date) || 'A')].map(csvCell).join(',')),
    ].join('\r\n');
    const filename = `attendance-${sec}-${String(year)}-${from}-to-${to}.csv`;
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(`\uFEFF${csv}`);
  } catch (err) {
    next(err);
  }
};

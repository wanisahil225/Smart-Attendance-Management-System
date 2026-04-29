import { markAttendance } from './src/Controller/Attendancecontroller';
import sequelize from './src/db/connection';
import { Request, Response } from 'express';
import StudentModel from './src/Models/studentModel';
import TimetableModel from './src/Models/TimetableModel';
import AttendanceModel from './src/Models/AttendanceModel';
import { Op } from 'sequelize';

// Mocks
const mockRequest = (body: any) => ({ body } as Request);
const mockResponse = () => {
    const res: any = {};
    res.status = (code: number) => { res.statusCode = code; return res; };
    res.json = (data: any) => { res.data = data; return res; };
    return res as Response & { statusCode?: number, data?: any };
};

async function runTests() {
    try {
        await sequelize.authenticate();
        console.log("🟢 Connected to DB for Testing.\n");

        // Sync schema to fix any missing columns (like isoTemplate) causing BAD_FIELD exceptions
        await sequelize.sync({ alter: true });
        console.log("🔄 Database schema authenticated and synchronized.");

        // 1. Get a random Student ID from past attendances to ensure they exist
        const pastAttendance: any = await AttendanceModel.findOne({
            order: [['createdAt', 'DESC']]
        });
        if (!pastAttendance) {
            console.log("🔴 No past attendances found. Cannot run test reliably without a valid Student ID.");
            return;
        }
        const testStudentId = pastAttendance.studentId;
        console.log(`Using Student ID: ${testStudentId} for testing`);

        // 2. Ensure a timetable exists for TODAY so the test doesn't fail at Step 2
        const today = new Date().toLocaleString("en-US", { weekday: "long" });
        let timetable: any = await TimetableModel.findOne({ where: { day: today } });
        
        if (!timetable) {
            console.log(`⚠️ No timetable found for ${today}. Creating a temporary one for testing...`);
            timetable = await TimetableModel.create({
                day: today,
                subjectId: "TEST_SUBJ",
                period: 1, 
                teacherId: testStudentId // just dummy
            });
        }

        // Clean up previous attendances for this student today so test is fresh
        const startOfDay = new Date(); startOfDay.setHours(0, 0, 0, 0);
        const endOfDay = new Date(); endOfDay.setHours(23, 59, 59, 999);
        await AttendanceModel.destroy({
            where: {
                studentId: testStudentId,
                period: timetable.period,
                InTime: { [Op.between]: [startOfDay, endOfDay] }
            }
        });


        // --- RUN TESTS --- //

        console.log(`\n--- TEST 1: First Scan (Should Check-In) ---`);
        const req1 = mockRequest({ studentId: testStudentId });
        const res1 = mockResponse();
        await markAttendance(req1, res1);
        console.log("Status:", res1.statusCode || 200);
        console.log("Response:", res1.data);

        console.log(`\n--- TEST 2: Immediate Second Scan (Scanner Bounce - Should Ignore Checkout) ---`);
        const req2 = mockRequest({ studentId: testStudentId });
        const res2 = mockResponse();
        await markAttendance(req2, res2);
        console.log("Status:", res2.statusCode || 200);
        console.log("Response:", res2.data);

        console.log(`\n--- TEST 3: Wait 65 seconds and Scan Again (Should Check-Out) ---`);
        console.log("Simulating time passing by editing the DB Check-in time to 2 minutes ago...");
        
        // Manually move inTime to 2 minutes ago
        const existingAttendance: any = await AttendanceModel.findOne({
            where: { studentId: testStudentId, period: timetable.period }
        });
        if (existingAttendance) {
            existingAttendance.InTime = new Date(Date.now() - 120000); // 2 mins ago
            await existingAttendance.save();
        }

        const req3 = mockRequest({ studentId: testStudentId });
        const res3 = mockResponse();
        await markAttendance(req3, res3);
        console.log("Status:", res3.statusCode || 200);
        console.log("Response:", res3.data);


        console.log(`\n--- TEST 4: Final Scan (Should show already completed) ---`);
        const req4 = mockRequest({ studentId: testStudentId });
        const res4 = mockResponse();
        await markAttendance(req4, res4);
        console.log("Status:", res4.statusCode || 200);
        console.log("Response:", res4.data);

    } catch (error) {
        console.error("Test Error:", error);
    } finally {
        await sequelize.close();
        console.log("\n🔴 DB Connection Closed.");
    }
}

runTests();

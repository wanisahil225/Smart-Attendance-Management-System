"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const studentModel_1 = __importDefault(require("../Models/studentModel"));
async function checkAdhaarExists(aadhaarNumber) {
    try {
        const response = await studentModel_1.default.findOne({
            where: { aadhaarNumber: aadhaarNumber },
        });
        if (response)
            return true;
        return false;
    }
    catch (error) {
        console.log(error);
        return false;
    }
}
exports.default = checkAdhaarExists;
//# sourceMappingURL=CheckAdhaarExits.js.map
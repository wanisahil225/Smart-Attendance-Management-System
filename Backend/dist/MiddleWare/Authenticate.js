"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authenticateAttendance = exports.authenticateAdmin = void 0;
const UserLoginModel_1 = __importDefault(require("../Models/UserLoginModel"));
const jsonwebtoken_1 = __importStar(require("jsonwebtoken"));
const authenticateAdmin = async (req, res, next) => {
    try {
        const token = req.headers.token;
        if (!token) {
            return res.status(401).json({ message: 'Token not found' });
        }
        const decoded = jsonwebtoken_1.default.verify(token, "secret");
        const record = await UserLoginModel_1.default.findByPk(decoded.id);
        if (record && (record.getDataValue('role') == 'admin' || record.getDataValue('role') == 'sub-admin')) {
            res.locals.user = record;
            next();
        }
        else {
            return res.status(401).json({ message: 'User doesn"s Exit' });
        }
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.JsonWebTokenError) {
            return res.status(401).json({ message: 'Token error' });
        }
        next(error);
    }
};
exports.authenticateAdmin = authenticateAdmin;
const authenticateAttendance = async (req, res, next) => {
    try {
        const token = req.headers.token;
        console.log(token, " is token");
        if (!token) {
            return res.status(401).json({ message: "Token not found" });
        }
        console.log(token, " is token");
        const decoded = jsonwebtoken_1.default.verify(token, "secret");
        const record = await UserLoginModel_1.default.findByPk(decoded.id);
        if (record && decoded.role == "Attendance") {
            res.locals.user = record;
            next();
        }
        else {
            return res.status(401).json({ message: 'User doesn"s Exit' });
        }
    }
    catch (error) {
        if (error instanceof jsonwebtoken_1.JsonWebTokenError) {
            return res.status(401).json({ message: "Token error" });
        }
        next(error);
    }
};
exports.authenticateAttendance = authenticateAttendance;
//# sourceMappingURL=Authenticate.js.map
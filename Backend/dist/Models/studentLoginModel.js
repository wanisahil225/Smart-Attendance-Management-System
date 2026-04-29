"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const connection_1 = __importDefault(require("../db/connection"));
const sequelize_1 = require("sequelize");
const studentLoginModel = connection_1.default.define("studentlogin", {
    id: {
        type: sequelize_1.DataTypes.UUID,
        defaultValue: sequelize_1.UUIDV4,
        primaryKey: true,
    },
    name: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    password: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    loginID: {
        type: sequelize_1.DataTypes.TEXT,
        allowNull: false,
    },
    adminId: {
        type: sequelize_1.DataTypes.UUID,
        references: {
            model: 'userLogins', // must match the tableName in UserLogin
            key: 'id'
        }
    }
});
exports.default = studentLoginModel;
//# sourceMappingURL=studentLoginModel.js.map
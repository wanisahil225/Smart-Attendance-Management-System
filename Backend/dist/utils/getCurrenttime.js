"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = sendTimeSms;
const axios_1 = __importDefault(require("axios"));
function getCurrentTime() {
    const now = new Date();
    const hours = now.getHours().toString().padStart(2, "0");
    const minutes = now.getMinutes().toString().padStart(2, "0");
    return `${hours}:${minutes}`;
}
const messageInTime = `Dear Parent,

Your child has successfully marked in-time attendance at ${getCurrentTime()}.

Best regards,
School Management`;
const messageOutTime = `Dear Parent,

Your child has successfully marked Out-time attendance at ${getCurrentTime()}.

Best regards,
School Management`;
const apiKey = "IwRLWCkwXfn1rPu11uXYMxw1haSL9AtSF4H4X1OVEnPKMMemuIcNIr0lXzdz";
const url = "https://www.fast2sms.com/dev/bulkV2";
function sendTimeSms(phoneNumber, inTime = true) {
    const data = {
        message: inTime ? messageInTime : messageOutTime,
        language: "english", // Default language is "english"
        route: "q", // For Quick SMS
        numbers: phoneNumber,
        flash: "0", // Optional, default value is "0"
    };
    const headers = {
        authorization: apiKey,
        "Content-Type": "application/x-www-form-urlencoded",
    };
    axios_1.default
        .post(url, new URLSearchParams(data).toString(), { headers })
        .then((response) => {
        // Handle the successful response
        console.log("Response:", response.data);
    })
        .catch((error) => {
        // Handle errors
        console.error("Error:", error.message);
    });
}
//# sourceMappingURL=getCurrenttime.js.map
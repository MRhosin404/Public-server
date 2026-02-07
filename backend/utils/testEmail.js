require("dotenv").config();
const sendEmail = require("./sendEmail");

sendEmail("juyelcomputer3@gmail.com", "Test Email", "This is a test verification code: 123456")
    .then(() => console.log("Test email sent"))
    .catch(err => console.log(err));

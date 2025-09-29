import nodemailer from 'nodemailer';

async function sendOtpEmail(email, otp) {
    // Configure your SMTP transporter
    const transporter = nodemailer.createTransport({
        service: 'gmail', 
        secure: true,
        host: 'smtp.gmail.com',
        port: 465,
        auth: {
            user: process.env.EMAIL, 
            pass: process.env.EMAIL_APP_PASSWORD
        },
    });

    const mailOptions = {
        from: process.env.EMAIL,
        to: email,
        subject: 'Your OTP Code',
        text: `Your OTP code is: ${otp}`,
    };

    await transporter.sendMail(mailOptions);
}

export default sendOtpEmail;

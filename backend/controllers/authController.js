
const Student = require("../models/Student");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const registerStudent = async (req, res) => {
  try {
    const { name, enrollmentNumber, email, password } = req.body;

    if (!name || !enrollmentNumber || !email || !password) {
      return res.status(400).json({
        message: "Please provide all required fields.",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters.",
      });
    }

    const normalizedEnrollment = enrollmentNumber.trim();
    const normalizedEmail = email.trim().toLowerCase();

    const existingStudent = await Student.findOne({
      $or: [
        { enrollmentNumber: normalizedEnrollment },
        { email: normalizedEmail },
      ],
    });

    if (existingStudent) {
      return res.status(409).json({
        message: "Enrollment number or email already registered.",
      });
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const student = await Student.create({
      name: name.trim(),
      enrollmentNumber: normalizedEnrollment,
      email: normalizedEmail,
      password: hashedPassword,
    });

    return res.status(201).json({
      message: "Student registered successfully.",
      student: {
        name: student.name,
        enrollmentNumber: student.enrollmentNumber,
        email: student.email,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed.",
    });
  }
};

const loginStudent = async (req, res) => {
  try {
    const { enrollmentNumber, password } = req.body;

    if (!enrollmentNumber || !password) {
      return res.status(400).json({
        message: "Enrollment number and password are required.",
      });
    }

    const normalizedEnrollment = enrollmentNumber.trim();

    const student = await Student.findOne({
      enrollmentNumber: normalizedEnrollment,
    });

    if (!student) {
      return res.status(401).json({
        message: "Invalid enrollment number or password.",
      });
    }

    const passwordMatches = await bcrypt.compare(
      password,
      student.password
    );

    if (!passwordMatches) {
      return res.status(401).json({
        message: "Invalid enrollment number or password.",
      });
    }

    if (!process.env.JWT_SECRET) {
      throw new Error("JWT_SECRET is missing in backend .env");
    }

    const token = jwt.sign(
      {
        studentId: student._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1d",
      }
    );

    return res.status(200).json({
      message: "Login successful.",
      token,
      student: {
        name: student.name,
        enrollmentNumber: student.enrollmentNumber,
        email: student.email,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed due to a server error.",
    });
  }
};

module.exports = {
  registerStudent,
  loginStudent,
};

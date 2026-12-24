import { body } from "express-validator";

// Validate user registration fields
export const registerValidation = [
  // First name is required
  body("fname").trim().notEmpty().withMessage("First name is required"),

  // Last name is required
  body("lname").trim().notEmpty().withMessage("Last name is required"),

  // Validate email
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email"),

  // Validate password strength
  body("password")
    .isLength({ min: 8, max: 20 })
    .withMessage("Password must be between 8 and 20 characters")
    .matches(/[a-z]/)
    .withMessage("Password must contain at least one lowercase letter")
    .matches(/[A-Z]/)
    .withMessage("Password must contain at least one uppercase letter")
    .matches(/[0-9]/)
    .withMessage("Password must contain at least one number")
    .matches(/[^A-Za-z0-9]/)
    .withMessage("Password must contain at least one special character")
    .not()
    .matches(/\s/)
    .withMessage("Password must not contain spaces"),
];

// Validate user login fields
export const loginValidation = [
  // Validate email
  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email"),

  // Password is required
  body("password").notEmpty().withMessage("Password is required"),
];

// Validate refresh token
export const refreshTokenValidation = [
  body("refreshToken")
    .notEmpty()
    .withMessage("Refresh token is required")
    .isString()
    .withMessage("Invalid refresh token"),
];

// Validate profile update fields
export const profileValidation = [
  body("fname").trim().notEmpty().withMessage("First name is required"),

  body("lname").trim().notEmpty().withMessage("Last name is required"),

  body("email")
    .trim()
    .notEmpty()
    .withMessage("Email is required")
    .isEmail()
    .withMessage("Please provide a valid email")
];

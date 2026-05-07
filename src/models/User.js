import mongoose from "mongoose";

const addressSchema = new mongoose.Schema(
  {
    street: {
      type: String,
      trim: true,
    },
    number: {
      type: String,
      trim: true,
    },
    postal: {
      type: String,
      trim: true,
    },
    city: {
      type: String,
      trim: true,
    },
    province: {
      type: String,
      trim: true,
    },
  },
  {
    _id: false,
  }
);

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      default: "",
    },
    lastName: {
      type: String,
      trim: true,
      default: "",
    },
    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
    },
    password: {
      type: String,
      required: true,
      trim: true,
    },
    phone: {
      type: String,
      trim: true,
      default: "",
    },
    nif: {
      type: String,
      trim: true,
      uppercase: true,
      default: "",
    },
    birthDate: {
      type: Date,
      default: null,
    },
    address: {
      type: addressSchema,
      default: {},
    },
    role: {
      type: String,
      enum: ["admin", "guest"],
      default: "admin",
    },
    status: {
      type: String,
      enum: ["pending", "verified"],
      default: "pending",
    },
    verificationCode: {
      type: String,
      trim: true,
      default: null,
    },
    verificationAttempts: {
      type: Number,
      default: 3,
    },
    refreshToken: {
      type: String,
      trim: true,
      default: null,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      default: null,
    },
    deleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    versionKey: false,
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

userSchema.virtual("fullName").get(function () {
  return `${this.name || ""} ${this.lastName || ""}`.trim();
});

userSchema.index({ company: 1 });
userSchema.index({ status: 1 });
userSchema.index({ role: 1 });

export const User = mongoose.model("User", userSchema);

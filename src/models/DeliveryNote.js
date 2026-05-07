import mongoose from "mongoose";

const workerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      trim: true,
      required: true,
    },
    hours: {
      type: Number,
      min: 0,
      required: true,
    },
  },
  {
    _id: false,
  }
);

const materialItemSchema = new mongoose.Schema(
  {
    material: {
      type: String,
      trim: true,
      required: true,
    },
    quantity: {
      type: Number,
      min: 0,
      required: true,
    },
    unit: {
      type: String,
      trim: true,
      required: true,
    },
  },
  {
    _id: false,
  }
);

const deliveryNoteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    company: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Company",
      required: true,
    },
    client: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Client",
      required: true,
    },
    project: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    format: {
      type: String,
      enum: ["material", "hours"],
      required: true,
    },
    description: {
      type: String,
      trim: true,
      required: true,
    },
    workDate: {
      type: Date,
      required: true,
    },
    material: {
      type: String,
      trim: true,
      default: "",
    },
    quantity: {
      type: Number,
      min: 0,
      default: null,
    },
    unit: {
      type: String,
      trim: true,
      default: "",
    },
    materials: {
      type: [materialItemSchema],
      default: [],
    },
    hours: {
      type: Number,
      min: 0,
      default: null,
    },
    workers: {
      type: [workerSchema],
      default: [],
    },
    signed: {
      type: Boolean,
      default: false,
    },
    signedAt: {
      type: Date,
      default: null,
    },
    signatureData: {
      type: String,
      trim: true,
      default: "",
    },
    pdfPath: {
      type: String,
      trim: true,
      default: "",
    },
    deleted: {
      type: Boolean,
      default: false,
    },
  },
  {
    versionKey: false,
    timestamps: true,
  }
);

deliveryNoteSchema.index({ company: 1, deleted: 1 });
deliveryNoteSchema.index({ company: 1, project: 1 });
deliveryNoteSchema.index({ company: 1, client: 1 });
deliveryNoteSchema.index({ company: 1, format: 1 });
deliveryNoteSchema.index({ company: 1, signed: 1 });
deliveryNoteSchema.index({ company: 1, workDate: -1 });
deliveryNoteSchema.index({ user: 1 });

export const DeliveryNote = mongoose.model("DeliveryNote", deliveryNoteSchema);

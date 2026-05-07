import mongoose from "mongoose";
import { DeliveryNote } from "../models/DeliveryNote.js";
import { Project } from "../models/Project.js";
import { AppError } from "../utils/AppError.js";
import {
  generateDeliveryNotePdfFile,
  pipeDeliveryNotePdf,
} from "../services/pdf.service.js";
import { notificationService } from "../services/notification.service.js";

const getCompanyId = (user) => {
  if (!user.company) {
    throw AppError.badRequest("User has no company assigned");
  }

  return user.company;
};

const ensureValidObjectId = (id, label = "id") => {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    throw AppError.badRequest(`Invalid ${label}`);
  }
};

const parsePositiveInteger = (value, defaultValue, maxValue) => {
  const parsed = Number.parseInt(value, 10);

  if (!Number.isInteger(parsed) || parsed < 1) {
    return defaultValue;
  }

  return Math.min(parsed, maxValue);
};

const parseBoolean = (value) => {
  if (value === "true") {
    return true;
  }

  if (value === "false") {
    return false;
  }

  return null;
};

const parseDateFilter = (value, label) => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw AppError.badRequest(`Invalid ${label} date`);
  }

  return date;
};

const buildDeliveryNoteFilter = (query, company) => {
  const filter = {
    company,
    deleted: false,
  };

  if (query.project) {
    ensureValidObjectId(query.project, "project id");
    filter.project = query.project;
  }

  if (query.client) {
    ensureValidObjectId(query.client, "client id");
    filter.client = query.client;
  }

  if (query.format) {
    if (!["material", "hours"].includes(query.format)) {
      throw AppError.badRequest("Invalid format filter");
    }

    filter.format = query.format;
  }

  if (query.signed !== undefined) {
    const signed = parseBoolean(query.signed);

    if (signed === null) {
      throw AppError.badRequest("Invalid signed filter");
    }

    filter.signed = signed;
  }

  if (query.from || query.to) {
    filter.workDate = {};

    if (query.from) {
      filter.workDate.$gte = parseDateFilter(query.from, "from");
    }

    if (query.to) {
      filter.workDate.$lte = parseDateFilter(query.to, "to");
    }
  }

  return filter;
};

const buildSort = (sort = "-workDate") => {
  const allowedSorts = [
    "createdAt",
    "-createdAt",
    "workDate",
    "-workDate",
    "format",
    "-format",
    "signed",
    "-signed",
  ];

  return allowedSorts.includes(sort) ? sort : "-workDate";
};

const populateDeliveryNote = (query) => {
  return query
    .populate("user", "email name lastName role")
    .populate("client")
    .populate("project");
};

const paginateDeliveryNotes = async (filter, query) => {
  const page = parsePositiveInteger(query.page, 1, 1000);
  const limit = parsePositiveInteger(query.limit, 10, 100);
  const skip = (page - 1) * limit;
  const sort = buildSort(query.sort);

  const [items, totalItems] = await Promise.all([
    populateDeliveryNote(DeliveryNote.find(filter))
      .sort(sort)
      .skip(skip)
      .limit(limit),
    DeliveryNote.countDocuments(filter),
  ]);

  return {
    items,
    pagination: {
      totalItems,
      totalPages: Math.ceil(totalItems / limit),
      currentPage: page,
      limit,
    },
  };
};

const findDeliveryNoteById = async (id, company) => {
  ensureValidObjectId(id, "delivery note id");

  const deliveryNote = await populateDeliveryNote(
    DeliveryNote.findOne({
      _id: id,
      company,
      deleted: false,
    })
  );

  if (!deliveryNote) {
    throw AppError.notFound("Delivery note not found");
  }

  return deliveryNote;
};

const ensureProjectBelongsToCompany = async (projectId, company) => {
  ensureValidObjectId(projectId, "project id");

  const project = await Project.findOne({
    _id: projectId,
    company,
    deleted: false,
    active: true,
  }).populate({
    path: "client",
    match: {
      deleted: false,
    },
  });

  if (!project) {
    throw AppError.notFound("Project not found");
  }

  if (!project.client) {
    throw AppError.notFound("Client not found");
  }

  return project;
};

const sumWorkerHours = (workers = []) => {
  return workers.reduce((total, worker) => total + worker.hours, 0);
};

const canDownloadPdf = (deliveryNote, user) => {
  const ownerId = deliveryNote.user?._id || deliveryNote.user;
  const isOwner = ownerId?.toString() === user._id.toString();
  const isCompanyGuest = user.role === "guest";

  return isOwner || isCompanyGuest;
};

export const createDeliveryNote = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const project = await ensureProjectBelongsToCompany(req.body.project, company);
    const workers = req.body.format === "hours" ? req.body.workers || [] : [];
    const materials = req.body.format === "material" ? req.body.materials || [] : [];
    const firstMaterial = materials[0] || {};

    const deliveryNote = await DeliveryNote.create({
      user: req.user._id,
      company,
      client: project.client._id,
      project: project._id,
      format: req.body.format,
      description: req.body.description,
      workDate: req.body.workDate,
      material: req.body.format === "material" ? req.body.material || firstMaterial.material || "" : "",
      quantity: req.body.format === "material" ? req.body.quantity || firstMaterial.quantity || null : null,
      unit: req.body.format === "material" ? req.body.unit || firstMaterial.unit || "" : "",
      materials,
      hours: req.body.format === "hours" ? req.body.hours || sumWorkerHours(workers) : null,
      workers,
    });

    await deliveryNote.populate([
      { path: "user", select: "email name lastName role" },
      { path: "client" },
      { path: "project" },
    ]);
    notificationService.emit("deliverynote:new", deliveryNote);

    res.status(201).json({
      success: true,
      message: "Delivery note created successfully",
      data: deliveryNote,
    });
  } catch (error) {
    next(error);
  }
};

export const listDeliveryNotes = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const filter = buildDeliveryNoteFilter(req.query, company);
    const { items, pagination } = await paginateDeliveryNotes(filter, req.query);

    res.json({
      success: true,
      data: items,
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getDeliveryNote = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const deliveryNote = await findDeliveryNoteById(req.params.id, company);

    res.json({
      success: true,
      data: deliveryNote,
    });
  } catch (error) {
    next(error);
  }
};

export const downloadDeliveryNotePdf = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const deliveryNote = await findDeliveryNoteById(req.params.id, company);

    if (!canDownloadPdf(deliveryNote, req.user)) {
      return next(AppError.forbidden("Only the note owner or a company guest can download this PDF"));
    }

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="delivery-note-${deliveryNote._id}.pdf"`
    );

    pipeDeliveryNotePdf(deliveryNote, res);
  } catch (error) {
    next(error);
  }
};

export const signDeliveryNote = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const deliveryNote = await findDeliveryNoteById(req.params.id, company);

    if (deliveryNote.signed) {
      return next(AppError.badRequest("Delivery note is already signed"));
    }

    deliveryNote.signed = true;
    deliveryNote.signedAt = new Date();
    deliveryNote.signatureData = req.body.signatureData;
    deliveryNote.pdfPath = await generateDeliveryNotePdfFile(deliveryNote);
    await deliveryNote.save();
    notificationService.emit("deliverynote:signed", deliveryNote);

    res.json({
      success: true,
      message: "Delivery note signed successfully",
      data: deliveryNote,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteDeliveryNote = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const soft = req.query.soft === "true";
    const deliveryNote = await findDeliveryNoteById(req.params.id, company);

    if (deliveryNote.signed) {
      return next(AppError.badRequest("Signed delivery notes cannot be deleted"));
    }

    if (soft) {
      deliveryNote.deleted = true;
      await deliveryNote.save();

      return res.json({
        success: true,
        message: "Delivery note archived successfully",
      });
    }

    await DeliveryNote.findByIdAndDelete(deliveryNote._id);

    res.json({
      success: true,
      message: "Delivery note deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

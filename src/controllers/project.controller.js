import mongoose from "mongoose";
import { Client } from "../models/Client.js";
import { Project } from "../models/Project.js";
import { AppError } from "../utils/AppError.js";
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

const escapeRegex = (value) => {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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

const buildProjectFilter = (query, company, deleted = false) => {
  const filter = {
    company,
    deleted,
  };

  if (query.client) {
    ensureValidObjectId(query.client, "client id");
    filter.client = query.client;
  }

  if (query.name) {
    filter.name = { $regex: escapeRegex(query.name), $options: "i" };
  }

  if (query.active !== undefined) {
    const active = parseBoolean(query.active);

    if (active === null) {
      throw AppError.badRequest("Invalid active filter");
    }

    filter.active = active;
  }

  return filter;
};

const buildSort = (sort = "-createdAt") => {
  const allowedSorts = [
    "createdAt",
    "-createdAt",
    "updatedAt",
    "-updatedAt",
    "name",
    "-name",
    "projectCode",
    "-projectCode",
  ];

  return allowedSorts.includes(sort) ? sort : "-createdAt";
};

const paginateProjects = async (filter, query) => {
  const page = parsePositiveInteger(query.page, 1, 1000);
  const limit = parsePositiveInteger(query.limit, 10, 100);
  const skip = (page - 1) * limit;
  const sort = buildSort(query.sort);

  const [items, totalItems] = await Promise.all([
    Project.find(filter).populate("client").sort(sort).skip(skip).limit(limit),
    Project.countDocuments(filter),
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

const findProjectById = async (id, company, deleted = false) => {
  ensureValidObjectId(id, "project id");

  const filter = {
    _id: id,
    company,
  };

  if (typeof deleted === "boolean") {
    filter.deleted = deleted;
  }

  const project = await Project.findOne(filter).populate("client");

  if (!project) {
    throw AppError.notFound("Project not found");
  }

  return project;
};

const ensureClientBelongsToCompany = async (clientId, company) => {
  ensureValidObjectId(clientId, "client id");

  const client = await Client.findOne({
    _id: clientId,
    company,
    deleted: false,
  });

  if (!client) {
    throw AppError.notFound("Client not found");
  }

  return client;
};

const ensureUniqueProjectCode = async (projectCode, company, currentProjectId = null) => {
  const filter = {
    projectCode,
    company,
  };

  if (currentProjectId) {
    filter._id = { $ne: currentProjectId };
  }

  const existingProject = await Project.findOne(filter);

  if (existingProject) {
    throw AppError.conflict("Project with this code already exists");
  }
};

export const createProject = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const { client, name, projectCode, address, email, notes, active } = req.body;

    await ensureClientBelongsToCompany(client, company);
    await ensureUniqueProjectCode(projectCode, company);

    const project = await Project.create({
      user: req.user._id,
      company,
      client,
      name,
      projectCode,
      address,
      email,
      notes,
      active,
    });

    await project.populate("client");
    notificationService.emit("project:new", project);

    res.status(201).json({
      success: true,
      message: "Project created successfully",
      data: project,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(AppError.conflict("Project with this code already exists"));
    }

    next(error);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const project = await findProjectById(req.params.id, company);

    if (req.body.client) {
      await ensureClientBelongsToCompany(req.body.client, company);
    }

    if (req.body.projectCode && req.body.projectCode !== project.projectCode) {
      await ensureUniqueProjectCode(req.body.projectCode, company, project._id);
    }

    Object.assign(project, req.body);
    await project.save();
    await project.populate("client");

    res.json({
      success: true,
      message: "Project updated successfully",
      data: project,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(AppError.conflict("Project with this code already exists"));
    }

    next(error);
  }
};

export const listProjects = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const filter = buildProjectFilter(req.query, company);
    const { items, pagination } = await paginateProjects(filter, req.query);

    res.json({
      success: true,
      data: items,
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getProject = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const project = await findProjectById(req.params.id, company);

    res.json({
      success: true,
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const soft = req.query.soft === "true";
    const project = await findProjectById(req.params.id, company, soft ? false : null);

    if (soft) {
      project.deleted = true;
      await project.save();

      return res.json({
        success: true,
        message: "Project archived successfully",
      });
    }

    await Project.findByIdAndDelete(project._id);

    res.json({
      success: true,
      message: "Project deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const listArchivedProjects = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const filter = buildProjectFilter(req.query, company, true);
    const { items, pagination } = await paginateProjects(filter, req.query);

    res.json({
      success: true,
      data: items,
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const restoreProject = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const project = await findProjectById(req.params.id, company, true);

    project.deleted = false;
    await project.save();

    res.json({
      success: true,
      message: "Project restored successfully",
      data: project,
    });
  } catch (error) {
    next(error);
  }
};

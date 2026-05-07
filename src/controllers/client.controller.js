import mongoose from "mongoose";
import { Client } from "../models/Client.js";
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

const buildClientFilter = (query, company, deleted = false) => {
  const filter = {
    company,
    deleted,
  };

  if (query.name) {
    filter.name = { $regex: escapeRegex(query.name), $options: "i" };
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
    "cif",
    "-cif",
  ];

  return allowedSorts.includes(sort) ? sort : "-createdAt";
};

const paginateClients = async (filter, query) => {
  const page = parsePositiveInteger(query.page, 1, 1000);
  const limit = parsePositiveInteger(query.limit, 10, 100);
  const skip = (page - 1) * limit;
  const sort = buildSort(query.sort);

  const [items, totalItems] = await Promise.all([
    Client.find(filter).sort(sort).skip(skip).limit(limit),
    Client.countDocuments(filter),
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

const findClientById = async (id, company, deleted = false) => {
  ensureValidObjectId(id, "client id");

  const filter = {
    _id: id,
    company,
  };

  if (typeof deleted === "boolean") {
    filter.deleted = deleted;
  }

  const client = await Client.findOne(filter);

  if (!client) {
    throw AppError.notFound("Client not found");
  }

  return client;
};

const ensureUniqueCif = async (cif, company, currentClientId = null) => {
  const filter = {
    cif,
    company,
  };

  if (currentClientId) {
    filter._id = { $ne: currentClientId };
  }

  const existingClient = await Client.findOne(filter);

  if (existingClient) {
    throw AppError.conflict("Client with this CIF already exists");
  }
};

export const createClient = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const { name, cif, email, phone, address } = req.body;

    await ensureUniqueCif(cif, company);

    const client = await Client.create({
      user: req.user._id,
      company,
      name,
      cif,
      email,
      phone,
      address,
    });

    notificationService.emit("client:new", client);

    res.status(201).json({
      success: true,
      message: "Client created successfully",
      data: client,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(AppError.conflict("Client with this CIF already exists"));
    }

    next(error);
  }
};

export const updateClient = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const client = await findClientById(req.params.id, company);

    if (req.body.cif && req.body.cif !== client.cif) {
      await ensureUniqueCif(req.body.cif, company, client._id);
    }

    Object.assign(client, req.body);
    await client.save();

    res.json({
      success: true,
      message: "Client updated successfully",
      data: client,
    });
  } catch (error) {
    if (error.code === 11000) {
      return next(AppError.conflict("Client with this CIF already exists"));
    }

    next(error);
  }
};

export const listClients = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const filter = buildClientFilter(req.query, company);
    const { items, pagination } = await paginateClients(filter, req.query);

    res.json({
      success: true,
      data: items,
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const getClient = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const client = await findClientById(req.params.id, company);

    res.json({
      success: true,
      data: client,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteClient = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const soft = req.query.soft === "true";
    const client = await findClientById(req.params.id, company, soft ? false : null);

    if (soft) {
      client.deleted = true;
      await client.save();

      return res.json({
        success: true,
        message: "Client archived successfully",
      });
    }

    await Client.findByIdAndDelete(client._id);

    res.json({
      success: true,
      message: "Client deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

export const listArchivedClients = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const filter = buildClientFilter(req.query, company, true);
    const { items, pagination } = await paginateClients(filter, req.query);

    res.json({
      success: true,
      data: items,
      pagination,
    });
  } catch (error) {
    next(error);
  }
};

export const restoreClient = async (req, res, next) => {
  try {
    const company = getCompanyId(req.user);
    const client = await findClientById(req.params.id, company, true);

    client.deleted = false;
    await client.save();

    res.json({
      success: true,
      message: "Client restored successfully",
      data: client,
    });
  } catch (error) {
    next(error);
  }
};

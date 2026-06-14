
import Banner from "../models/Banner.js";
import cloudinary from "../config/cloudinary.js";
import { sendSuccess, sendError } from "../utils/response.js";


// ======================================
// GET ACTIVE BANNERS
// ======================================

export const getBanners = async (req, res) => {

  try {

    const now = new Date();

    const banners = await Banner.find({
      isActive: true,
    })
      .sort({
        order: 1,
        createdAt: -1,
      })
      .limit(10);

    const active = banners.filter(
      (b) =>
        !b.endDate ||
        new Date(b.endDate) >= now
    );

    return sendSuccess(
      res,
      200,
      "Banners fetched",
      {
        banners: active,
      }
    );

  } catch (err) {

    return sendError(
      res,
      500,
      err.message || "Failed to fetch banners"
    );

  }

};


// ======================================
// GET ALL BANNERS
// ======================================

export const getAllBanners = async (req, res) => {

  try {

    const banners = await Banner.find()
      .sort({
        order: 1,
        createdAt: -1,
      });

    return sendSuccess(
      res,
      200,
      "All banners fetched",
      {
        banners,
      }
    );

  } catch (err) {

    return sendError(
      res,
      500,
      err.message || "Failed to fetch banners"
    );

  }

};


// ======================================
// CREATE BANNER
// ======================================

export const createBanner = async (req, res) => {

  try {

    if (!req.file) {

      return sendError(
        res,
        400,
        "Banner image is required"
      );

    }

    const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

    const uploaded = await cloudinary.uploader.upload(
      base64,
      {
        folder: "technosavvys/banners",
        resource_type: "image",
        timeout: 120000,
      }
    );

    const banner = await Banner.create({

      ...req.body,

      imageUrl: uploaded.secure_url,

    });

    return sendSuccess(
      res,
      201,
      "Banner created successfully",
      {
        banner,
      }
    );

  } catch (err) {

    return sendError(
      res,
      500,
      err.message || "Banner create failed"
    );

  }

};


// ======================================
// UPDATE BANNER
// ======================================

export const updateBanner = async (req, res) => {

  try {

    const updates = {
      ...req.body,
    };

    if (req.file) {

      const base64 = `data:${req.file.mimetype};base64,${req.file.buffer.toString("base64")}`;

      const uploaded =
        await cloudinary.uploader.upload(
          base64,
          {
            folder: "technosavvys/banners",
            resource_type: "image",
            timeout: 120000,
          }
        );

      updates.imageUrl =
        uploaded.secure_url;

    }

    const banner =
      await Banner.findByIdAndUpdate(
        req.params.id,
        updates,
        {
          new: true,
        }
      );

    if (!banner) {

      return sendError(
        res,
        404,
        "Banner not found"
      );

    }

    return sendSuccess(
      res,
      200,
      "Banner updated",
      {
        banner,
      }
    );

  } catch (err) {

    return sendError(
      res,
      500,
      err.message || "Update failed"
    );

  }

};


// ======================================
// DELETE BANNER
// ======================================

export const deleteBanner = async (req, res) => {

  try {

    await Banner.findByIdAndDelete(
      req.params.id
    );

    return sendSuccess(
      res,
      200,
      "Banner deleted"
    );

  } catch (err) {

    return sendError(
      res,
      500,
      err.message || "Delete failed"
    );

  }

};


// ======================================
// TRACK CLICK
// ======================================

export const trackClick = async (req, res) => {

  try {

    await Banner.findByIdAndUpdate(
      req.params.id,
      {
        $inc: {
          clickCount: 1,
        },
      }
    );

    return sendSuccess(
      res,
     200,
      "Click tracked"
    );

  } catch (err) {

    return sendError(
      res,
      500,
      err.message || "Click track failed"
    );

  }

};


const mongoose = require('mongoose');
const Bike = require('../models/Bike');

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/**
 * Build MongoDB filter and sort options from query parameters.
 */
const buildBikeQuery = (query) => {
  const filter = {};
  const searchTerm = (query.q || query.search || '').trim();

  if (searchTerm) {
    const regex = new RegExp(escapeRegex(searchTerm), 'i');
    filter.$or = [
      { name: regex },
      { brand: regex },
      { model: regex },
      { category: regex }
    ];
  }

  if (query.brand && query.brand !== 'all') {
    filter.brand = new RegExp(`^${escapeRegex(query.brand.trim())}$`, 'i');
  }

  if (query.category && query.category !== 'all') {
    filter.category = new RegExp(`^${escapeRegex(query.category.trim())}$`, 'i');
  }

  if (query.minCC || query.maxCC) {
    filter.engineCC = {};
    if (query.minCC && !Number.isNaN(Number(query.minCC))) {
      filter.engineCC.$gte = Number(query.minCC);
    }
    if (query.maxCC && !Number.isNaN(Number(query.maxCC))) {
      filter.engineCC.$lte = Number(query.maxCC);
    }
  }

  if (query.minPrice || query.maxPrice) {
    filter.price = {};
    if (query.minPrice && !Number.isNaN(Number(query.minPrice))) {
      filter.price.$gte = Number(query.minPrice);
    }
    if (query.maxPrice && !Number.isNaN(Number(query.maxPrice))) {
      filter.price.$lte = Number(query.maxPrice);
    }
  }

  if (query.featured === 'true') {
    filter.isFeatured = true;
  }

  if (query.latest === 'true') {
    filter.isLatest = true;
  }

  let sortOption = { createdAt: -1 };
  switch (query.sort) {
    case 'price_asc':
      sortOption = { price: 1 };
      break;
    case 'price_desc':
      sortOption = { price: -1 };
      break;
    case 'cc_desc':
      sortOption = { engineCC: -1 };
      break;
    case 'cc_asc':
      sortOption = { engineCC: 1 };
      break;
    case 'name_asc':
      sortOption = { name: 1 };
      break;
    case 'newest':
      sortOption = { year: -1, createdAt: -1 };
      break;
    default:
      sortOption = { isFeatured: -1, price: 1 };
  }

  return { filter, sortOption };
};

/**
 * @desc    Get all bikes with optional filtering and sorting
 * @route   GET /api/bikes
 * @access  Public
 */
const getBikes = async (req, res, next) => {
  try {
    const { filter, sortOption } = buildBikeQuery(req.query);
    const bikes = await Bike.find(filter).sort(sortOption);

    return res.status(200).json({
      success: true,
      count: bikes.length,
      data: bikes
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Search bikes by keyword and optional filters
 * @route   GET /api/bikes/search
 * @access  Public
 */
const searchBikes = async (req, res, next) => {
  try {
    const { filter, sortOption } = buildBikeQuery(req.query);
    const bikes = await Bike.find(filter).sort(sortOption);

    return res.status(200).json({
      success: true,
      query: (req.query.q || req.query.search || '').trim(),
      count: bikes.length,
      data: bikes
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Get single motorcycle details by MongoDB ID + similar bikes
 * @route   GET /api/bikes/:id
 * @access  Public
 */
const getBikeById = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid motorcycle ID format.'
      });
    }

    const bike = await Bike.findById(id);
    if (!bike) {
      return res.status(404).json({
        success: false,
        message: 'Motorcycle not found.'
      });
    }

    const similarBikes = await Bike.find({
      _id: { $ne: bike._id },
      $or: [{ category: bike.category }, { brand: bike.brand }]
    })
      .sort({ isFeatured: -1, price: 1 })
      .limit(3);

    return res.status(200).json({
      success: true,
      data: bike,
      similarBikes
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Add a new motorcycle (Admin only)
 * @route   POST /api/bikes
 * @access  Private/Admin
 */
const createBike = async (req, res, next) => {
  try {
    const payload = { ...req.body };
    if ((!payload.images || payload.images.length === 0) && payload.image) {
      payload.images = [payload.image];
    }

    const bike = await Bike.create(payload);

    return res.status(201).json({
      success: true,
      message: `${bike.name} added successfully.`,
      data: bike
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Update motorcycle details by ID (Admin only)
 * @route   PUT /api/bikes/:id
 * @access  Private/Admin
 */
const updateBike = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid motorcycle ID format.'
      });
    }

    const updatedBike = await Bike.findByIdAndUpdate(id, req.body, {
      new: true,
      runValidators: true
    });

    if (!updatedBike) {
      return res.status(404).json({
        success: false,
        message: 'Motorcycle not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: `${updatedBike.name} updated successfully.`,
      data: updatedBike
    });
  } catch (error) {
    next(error);
  }
};

/**
 * @desc    Delete a motorcycle by ID (Admin only)
 * @route   DELETE /api/bikes/:id
 * @access  Private/Admin
 */
const deleteBike = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid motorcycle ID format.'
      });
    }

    const deletedBike = await Bike.findByIdAndDelete(id);
    if (!deletedBike) {
      return res.status(404).json({
        success: false,
        message: 'Motorcycle not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: `${deletedBike.name} deleted successfully.`
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getBikes,
  searchBikes,
  getBikeById,
  createBike,
  updateBike,
  deleteBike
};

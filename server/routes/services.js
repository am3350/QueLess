const express = require('express');
const router = express.Router();
const Service = require('../models/Service');
const auth = require('../middleware/auth');
const adminOnly = require('../middleware/adminOnly');

// @route   GET /api/services
// @desc    Get all active services
// @access  Public (or Private)
router.get('/', async (req, res) => {
  try {
    const services = await Service.find({ isActive: true });
    res.status(200).json({ success: true, data: services });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/services/admin
// @desc    Get all services including inactive (Admin only)
// @access  Private/Admin
router.get('/admin', auth, adminOnly, async (req, res) => {
  try {
    const services = await Service.find();
    res.status(200).json({ success: true, data: services });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   GET /api/services/:id
// @desc    Get a single service
// @access  Public
router.get('/:id', async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    res.status(200).json({ success: true, data: service });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   POST /api/services
// @desc    Create a service
// @access  Private/Admin
router.post('/', auth, adminOnly, async (req, res) => {
  try {
    const { name, description, avgDuration, prefix, maxCapacity, counterCount, isActive } = req.body;

    const serviceExists = await Service.findOne({ prefix: prefix.toUpperCase() });
    if (serviceExists) {
      return res.status(400).json({ success: false, message: 'Service with this prefix already exists' });
    }

    const service = await Service.create({
      name,
      description,
      avgDuration,
      prefix: prefix.toUpperCase(),
      maxCapacity,
      counterCount: counterCount || 1,
      isActive: isActive !== undefined ? isActive : true
    });

    res.status(201).json({ success: true, data: service });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   PUT /api/services/:id
// @desc    Update a service
// @access  Private/Admin
router.put('/:id', auth, adminOnly, async (req, res) => {
  try {
    const { name, description, avgDuration, prefix, maxCapacity, counterCount, isActive } = req.body;

    let service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }

    // If prefix is updating, verify it is unique
    if (prefix && prefix.toUpperCase() !== service.prefix) {
      const serviceExists = await Service.findOne({ prefix: prefix.toUpperCase() });
      if (serviceExists) {
        return res.status(400).json({ success: false, message: 'Service with this prefix already exists' });
      }
      service.prefix = prefix.toUpperCase();
    }

    if (name) service.name = name;
    if (description) service.description = description;
    if (avgDuration) service.avgDuration = avgDuration;
    if (maxCapacity) service.maxCapacity = maxCapacity;
    if (counterCount) service.counterCount = counterCount;
    if (isActive !== undefined) service.isActive = isActive;

    await service.save();
    res.status(200).json({ success: true, data: service });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// @route   DELETE /api/services/:id
// @desc    Delete a service (soft delete by setting isActive to false, or hard delete if desired)
// @access  Private/Admin
router.delete('/:id', auth, adminOnly, async (req, res) => {
  try {
    const service = await Service.findById(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service not found' });
    }
    
    // Hard delete or soft delete? Let's do a hard delete but handle cascade or simply remove it.
    await Service.findByIdAndDelete(req.params.id);
    res.status(200).json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;

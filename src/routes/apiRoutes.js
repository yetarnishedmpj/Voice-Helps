const express = require('express');
const router = express.Router();
const assistController = require('../controllers/assistController');
const courseController = require('../controllers/courseController');

const moodController = require('../controllers/moodController');
const sandboxController = require('../controllers/sandboxController');
const safetyController = require('../controllers/safetyController');
const reportController = require('../controllers/reportController');

// Safe Workspace Route
router.post('/assist', assistController.assistText);

// Therapist Report Export
router.get('/report/:userId', reportController.generateTherapistReport);

// Sandbox Simulation
router.post('/sandbox/chat', sandboxController.simulateTurn);
router.get('/sandbox/session/:userId/:persona', sandboxController.getSession);
router.post('/sandbox/session', sandboxController.saveSession);

// Mood Mapping
router.post('/mood/log', moodController.logMood);
router.post('/mood/analyze-reflection', moodController.analyzeReflection);
router.get('/mood/history/:userId', moodController.getMoodHistory);

// Safety and Grounding
router.post('/safety/check', safetyController.checkDistress);
router.post('/safety/grounding', safetyController.generateGrounding);

// Adaptive Support Engine Routes
router.post('/generate-roadmap', courseController.generateRoadmap);
router.get('/roadmap/:userId', courseController.getLatestRoadmap);
router.post('/update-course', courseController.updateCourse);
router.post('/track-progress', courseController.trackProgress);
router.get('/check-ins/:userId', courseController.getCheckInHistory);

module.exports = router;

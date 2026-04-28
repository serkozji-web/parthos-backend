const express = require('express');
const router = express.Router();
const db = require('../db');

// 🔥 GLOBAL STORAGE (SHARED WITH DASHBOARD)
global.scanStore = global.scanStore || [];

router.post('/', (req, res) => {
    const { projectId, department, action, user } = req.body;

    const time = new Date().toISOString();

    const entry = {
        projectId,
        department,
        action,
        user,
        time
    };

    // store history
    db.history.push(entry);

    // store live MES
    global.scanStore.push(entry);

    res.json({ ok: true, saved: entry });
});

router.get('/', (req, res) => {
    res.json(global.scanStore);
});

module.exports = router;

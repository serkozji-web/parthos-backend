const express = require('express');
const router = express.Router();

router.get('/', (req, res) => {

    const scans = global.scanStore || [];

    let active = {};
    let workers = {};
    let deptDur = {};

    scans.forEach(s => {

        const key = `${s.projectId}_${s.department}`;

        if (!workers[s.department]) workers[s.department] = new Set();
        workers[s.department].add(s.user);

        // START
        if (s.action === 1) {
            active[key] = {
                projectId: s.projectId,
                department: s.department,
                user: s.user,
                start: s.time
            };
        }

        // STOP
        if (s.action === 2) {
            if (active[key]) {
                const start = new Date(active[key].start);
                const end = new Date(s.time);

                const duration = (end - start) / 1000;

                if (!deptDur[s.department]) deptDur[s.department] = [];
                deptDur[s.department].push(duration);

                delete active[key];
            }
        }
    });

    let avg = {};
    Object.keys(deptDur).forEach(k => {
        const arr = deptDur[k];
        avg[k] = arr.reduce((a,b)=>a+b,0) / arr.length;
    });

    res.json({
        ok: true,
        activeOrders: Object.values(active),
        workers: Object.fromEntries(
            Object.entries(workers).map(([k,v]) => [k, [...v]])
        ),
        avgTimePerDept: avg
    });
});

module.exports = router;

const express = require('express');
const path = require('path');
const fs = require('fs');
const app = express();
const PORT = 3000;

app.use(express.static(path.join(__dirname, 'public')));

const usersDB = [
    { firstname: "John", lastname: "Doe", score: 85 },
    { firstname: "Alice", lastname: "Smith", score: 92 },
    { firstname: "Bob", lastname: "Johnson", score: 78 },
    { firstname: "Emily", lastname: "Davis", score: 88 },
    { firstname: "Michael", lastname: "Brown", score: 95 },
    { firstname: "Sarah", lastname: "Wilson", score: 82 },
    { firstname: "David", lastname: "Miller", score: 70 },
    { firstname: "Laura", lastname: "Taylor", score: 91 },
    { firstname: "James", lastname: "Anderson", score: 84 },
    { firstname: "Olivia", lastname: "Thomas", score: 89 },
    { firstname: "Daniel", lastname: "Jackson", score: 76 },
    { firstname: "Sophia", lastname: "White", score: 93 }
];

app.get('/api/users', (req, res) => {
    let result = [...usersDB];

    if (req.query.sortBy) {
        const field = req.query.sortBy;
        const order = req.query.order === 'desc' ? -1 : 1;

        result.sort((a, b) => {
            if (a[field] < b[field]) return -1 * order;
            if (a[field] > b[field]) return 1 * order;
            return 0;
        });
    } else {
        result = result.sort(() => 0.5 - Math.random()).slice(0, 10);
    }

    setTimeout(() => {
        res.json(result);
    }, 1000);
});

app.get('/api/new-users', (req, res) => {
    res.json(usersDB.slice(0, 5));
});

app.get('/weather', (req, res) => {
    const temperature = Math.floor(Math.random() * 31); // 0-30
    res.json({
        city: 'Kyiv',
        temperature: temperature
    });
});

app.get('/api/gallery', (req, res) => {
    const galleryPath = path.join(__dirname, 'public', 'gallery');
    fs.readdir(galleryPath, (err, files) => {
        if (err) {
            return res.status(500).json([]);
        }
        const images = files.filter(file => /\.(jpg|jpeg|png|gif)$/i.test(file));
        res.json(images);
    });
});

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});
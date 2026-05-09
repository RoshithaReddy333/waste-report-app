const express = require('express');
const multer = require('multer');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();

app.use(cors());

app.use(express.json());

app.use(express.static('public'));

app.use('/uploads', express.static('uploads'));

// =========================
// CREATE FOLDERS
// =========================

if (!fs.existsSync('uploads')) {
  fs.mkdirSync('uploads');
}

// =========================
// CREATE DATABASE FILE
// =========================

if (!fs.existsSync('reports.json')) {

  fs.writeFileSync(
    'reports.json',
    JSON.stringify([])
  );

}

// =========================
// MULTER STORAGE
// =========================

const storage = multer.diskStorage({

  destination: function(req, file, cb){

    cb(null, 'uploads/');

  },

  filename: function(req, file, cb){

    cb(
      null,
      Date.now() +
      path.extname(file.originalname)
    );

  }

});

const upload = multer({
  storage: storage
});

// =========================
// GET REPORTS
// =========================

app.get('/api/reports', (req, res) => {

  const reports = JSON.parse(

    fs.readFileSync(
      'reports.json'
    )

  );

  res.json(reports);

});

// =========================
// POST REPORT
// =========================

app.post(

  '/api/reports',

  upload.single('photo'),

  (req, res) => {

    try{

      const reports = JSON.parse(

        fs.readFileSync(
          'reports.json'
        )

      );

      const report = {

        lat: parseFloat(req.body.lat),

        lng: parseFloat(req.body.lng),

        photo:
          '/uploads/' +
          req.file.filename,

        ts: Date.now()

      };

      reports.push(report);

      fs.writeFileSync(

        'reports.json',

        JSON.stringify(
          reports,
          null,
          2
        )

      );

      res.json({

        success:true,

        report

      });

    }

    catch(error){

      console.log(error);

      res.status(500).json({

        error:'Upload failed'

      });

    }

  }

);

// =========================
// START SERVER
// =========================

const PORT = 3000;

app.listen(PORT, () => {

  console.log(

    `Server running on http://localhost:${PORT}`

  );

});
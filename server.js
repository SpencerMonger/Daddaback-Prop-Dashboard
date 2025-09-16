import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import Datastore from 'nedb';
import { v4 as uuidv4 } from 'uuid'; // Import uuid
import { fileURLToPath } from 'url';
import { dirname } from 'path';
import cors from 'cors'; // Import cors

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const port = process.env.PORT || 3001; // Changed from 3000 to 3001

// Initialize NeDB databases
const transactionsDB = new Datastore({ filename: './data/transactions.db', autoload: true }); // For parsed QBO transactions
const propertiesDB = new Datastore({ filename: './data/properties.db', autoload: true });
const invoicesDB = new Datastore({ filename: './data/invoices.db', autoload: true }); // New database for manual invoices

// Ensure the 'uploads' and 'data' directories exist
const uploadDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir);
}
const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

// Configure Multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});
const upload = multer({ storage: storage });

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors()); // Use CORS middleware

// Add a simple health check or root endpoint if needed, but Next.js handles the root path
// app.get('/', (req, res) => {
//   res.status(200).send('Backend operational.');
// });

// File upload endpoint
app.post('/upload', upload.single('quickbooksFile'), async (req, res) => {
  if (!req.file) {
    return res.status(400).send('No file uploaded.');
  }

  const filePath = req.file.path;
  try {
    const fileContent = fs.readFileSync(filePath, 'utf8');
    const { QBOReader } = await import('@quandis/qbo4.documents'); // Keep QBO parsing
    const reader = new QBOReader();
    const qboData = reader.parse(fileContent);

    const defaultPropertyId = await getDefaultPropertyId(); // Get a default property ID

    // Store parsed QBO data in the transactionsDB
    transactionsDB.insert({ filename: req.file.filename, uploadedAt: new Date(), type: 'qbo_upload', data: qboData, defaultPropertyId }, (err, newDoc) => {
      if (err) {
        console.error('Error saving QBO data to DB:', err);
        return res.status(500).send(`Error saving QBO data: ${err.message}`);
      }
      console.log('QBO data saved to DB:', newDoc);
      res.send(`File uploaded and parsed successfully: ${req.file.filename}. Data stored with ID: ${newDoc._id}`);
    });
  } catch (error) {
    console.error('Error parsing QBO file:', error);
    res.status(500).send(`Error processing QBO file: ${error.message}`);
  } finally {
    // Optionally, delete the file after processing - uncomment if you don't need to keep original files
    // fs.unlinkSync(filePath);
  }
});

// API to get all transactions (combining QBO uploads and manual invoices)
app.get('/transactions', (req, res) => {
  transactionsDB.find({}, (err, qboDocs) => {
    if (err) {
      console.error('Error fetching QBO transactions:', err);
      return res.status(500).send(`Error fetching QBO transactions: ${err.message}`);
    }

    invoicesDB.find({}, (err, manualDocs) => {
      if (err) {
        console.error('Error fetching manual invoices:', err);
        return res.status(500).send(`Error fetching manual invoices: ${err.message}`);
      }

      const allTransactions = [];

      // Process QBO transactions
      qboDocs.forEach(qboDoc => {
        if (qboDoc.data && qboDoc.data.QBPOSXML && qboDoc.data.QBPOSXML.BANKTRANLIST && qboDoc.data.QBPOSXML.BANKTRANLIST.STMTTRN) {
          const transactionsArray = Array.isArray(qboDoc.data.QBPOSXML.BANKTRANLIST.STMTTRN) 
            ? qboDoc.data.QBPOSXML.BANKTRANLIST.STMTTRN 
            : [qboDoc.data.QBPOSXML.BANKTRANLIST.STMTTRN]; // Ensure it's an array

          transactionsArray.forEach(stmtTrn => {
            const amount = parseFloat(stmtTrn.TRNAMT);
            const propertyId = stmtTrn.PROPERTYID && typeof stmtTrn.PROPERTYID === 'string' && stmtTrn.PROPERTYID.match(/^[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/) ? stmtTrn.PROPERTYID : qboDoc.defaultPropertyId; // Use default if invalid or missing

            allTransactions.push({
              _id: `${qboDoc._id}-${stmtTrn.TRNID || Date.now()}-${Math.random()}`,
              date: new Date(stmtTrn.DTPOSTED).toISOString(),
              description: stmtTrn.MEMO || 'QBO Transaction',
              amount: amount,
              type: amount >= 0 ? 'income' : 'expense',
              category: stmtTrn.CLASSCODE || 'QBO Category', // Assuming CLASSCODE from QBO maps to category
              propertyId: propertyId, // Use propertyId consistently
            });
          });
        }
      });

      // Process manual invoices
      manualDocs.forEach(invoice => {
        allTransactions.push({
          _id: invoice._id,
          date: new Date(invoice.date).toISOString(),
          description: invoice.description,
          amount: invoice.type === 'expense' ? -invoice.amount : invoice.amount,
          type: invoice.type,
          category: invoice.classCode || 'Manual Category',
          propertyId: invoice.propertyId, // Use propertyId consistently
        });
      });

      res.json(allTransactions);
    });
  });
});

// API to add a new manual invoice
app.post('/invoices', (req, res) => {
  const { description, amount, type, date, propertyId, classCode } = req.body;
  if (!description || !amount || !type || !date || !propertyId || !classCode) {
    return res.status(400).send('Description, amount, type (income/expense), date, propertyId, and classCode are required.');
  }
  const newInvoice = { description, amount: parseFloat(amount), type, date: new Date(date), propertyId, classCode, createdAt: new Date() };
  invoicesDB.insert(newInvoice, (err, doc) => {
    if (err) {
      console.error('Error adding invoice:', err);
      return res.status(500).send(`Error adding invoice: ${err.message}`);
    }
    res.status(201).json(doc);
  });
});

// API to manage properties
// Get all properties
app.get('/properties', (req, res) => {
  propertiesDB.find({}, (err, docs) => {
    if (err) {
      console.error('Error fetching properties:', err);
      return res.status(500).send(`Error fetching properties: ${err.message}`);
    }
    res.json(docs);
  });
});

// Add a new property
app.post('/properties', (req, res) => {
  const { name, address, classCode } = req.body;
  if (!name || !address || !classCode) {
    return res.status(400).send('Name, address, and classCode are required.');
  }
  const newProperty = { id: req.body.id || uuidv4(), name, address, classCode, createdAt: new Date() }; // Allow ID to be passed or generate new
  propertiesDB.insert(newProperty, (err, doc) => {
    if (err) {
      console.error('Error adding property:', err);
      return res.status(500).send(`Error adding property: ${err.message}`);
    }
    res.status(201).json(doc);
  });
});

// (Optional) Update and Delete property endpoints could be added here later.

// Helper to get a default property, or create one if none exist
async function getDefaultPropertyId() {
  return new Promise((resolve, reject) => {
    propertiesDB.findOne({}, (err, doc) => {
      if (err) {
        return reject(err);
      }
      if (doc) {
        resolve(doc.id);
      } else {
        // If no properties exist, create a dummy one
        const newProperty = {
          id: '00000000-0000-0000-0000-000000000000', // A default UUID
          name: 'Default Property',
          address: 'N/A',
          classCode: 'N/A',
          createdAt: new Date(),
        };
        propertiesDB.insert(newProperty, (insertErr, newDoc) => {
          if (insertErr) {
            return reject(insertErr);
          }
          resolve(newDoc.id);
        });
      }
    });
  });
}

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
}); 
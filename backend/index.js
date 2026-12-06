const express = require('express');
const cors = require('cors');
require('dotenv').config();
const connectDB = require('./config/database');
const routerAPI = require('./routes/router');
const logger = require('./middlewares/logger');
const { notFound, errorHandler } = require('./middlewares/errorHandler');

const app = express();
const port = process.env.PORT || 3000;

app.set('json spaces', 2);
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }));
app.use(express.json());
app.use(logger);

connectDB()
    .then(() => {
        app.listen(port, () => console.log(`API en http://localhost:${port}`));
    })
    .catch((error) => {
        console.error('No se pudo conectar a MongoDB:', error);
        process.exit(1);
    });

routerAPI(app);

app.use(notFound);
app.use(errorHandler); // Este siempre se pone al final

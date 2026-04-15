require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Security: Añadir cabeceras HTTP de protección
app.use(helmet());

// Security: Rate Limiting para evitar abusos y SPAM
const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutos
    max: 15, // Límite de 15 encuestas por IP cada 15 min
    message: { success: false, error: 'Demasiadas peticiones. Inténtalo más tarde.' }
});
app.use('/api/', limiter);

app.use(cors());
// Security: Limitar payload a 10kb para evitar sobrecarga de memoria
app.use(express.json({ limit: '10kb' }));

// Servir archivos estáticos
app.use(express.static(path.join(__dirname)));

const AIRTABLE_URL = 'https://api.airtable.com/v0/appcg3Jm86cDvhic0/tblGlwqGJfltlHaUe';
const N8N_WEBHOOK_URL = process.env.N8N_WEBHOOK_URL;

app.post('/api/encuesta', async (req, res) => {
    try {
        const payload = req.body;
        
        // Security: Basic Payload Validation
        if (!payload || !payload.records || !payload.records[0] || !payload.records[0].fields) {
            return res.status(400).json({ success: false, error: 'Datos de formulario inválidos o maliciosos.' });
        }

        // 1. Enviar los datos a Airtable de forma segura
        const airtableResponse = await fetch(AIRTABLE_URL, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${process.env.AIRTABLE_TOKEN}`,
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!airtableResponse.ok) {
            const errBody = await airtableResponse.text();
            throw new Error(`Airtable Error: ${errBody}`);
        }

        // 2. Ejecutar el Webhook de N8N en paralelo
        const n8nResponse = await fetch(N8N_WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(payload)
        });

        if (!n8nResponse.ok) {
            const errBody = await n8nResponse.text();
            throw new Error(`N8N Error: ${errBody}`);
        }

        res.status(200).json({ success: true, message: 'Se ha procesado Airtable y N8N satisfactoriamente' });
    } catch (error) {
        console.error('ERROR EN EL SERVIDOR:', error);
        res.status(500).json({ success: false, error: error.message });
    }
});

app.listen(PORT, () => {
    console.log(`Servidor seguro corriendo en http://localhost:${PORT}`);
});

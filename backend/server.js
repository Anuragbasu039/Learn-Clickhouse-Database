import express from 'express';
import cors from 'cors';
import { createClient } from '@clickhouse/client';

const app = express();
app.use(cors());
app.use(express.json());

// 🔐 ClickHouse Cloud connection
const client = createClient({
    url: 'https://k08c51qn71.asia-southeast1.gcp.clickhouse.cloud:8443',
    username: 'default',
    password: 'QVyK9ikE25SM~',
});

// POST API to store data
app.post('/event', async (req, res) => {
    try {
        const { username, action } = req.body;

        if (!username || !action) {
            return res.status(400).json({ error: 'Missing fields' });
        }

        const now = new Date();

        await client.insert({
            table: 'demo.events',
            values: [
                {
                    event_date: now.toISOString().slice(0, 10),
                    event_time: now.toISOString().replace('T', ' ').slice(0, 19),
                    username,
                    action,
                },
            ],
            format: 'JSONEachRow',
        });

        res.json({ success: true });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Insert failed' });
    }
});
app.get('/messages', async (req, res) => {
    try {
        const result = await client.query({
            query: `
        SELECT
          username,
          action,
          event_time
        FROM demo.events
        ORDER BY event_time DESC
        LIMIT 20
      `,
            format: 'JSON'
        });

        const json = await result.json();

        // ✅ IMPORTANT
        res.json(json.data);
    } catch (err) {
        console.error('❌ /messages error:', err);
        res.status(500).json({ error: 'Failed to fetch messages' });
    }
});

// Start server
app.listen(3000, () => {
    console.log('✅ Backend running on http://localhost:3000');
});

import Express from 'express';
import { configDotenv } from 'dotenv';

configDotenv();
const app = Express();
const port = process.env.PORT || 4500;

app.get('/', (req, res) => {
    res.json({ message: `Hello from instance ${process.env.INSTANCE_ID}` });
});

app.listen(port, () => {
  console.log(`Server is running on port ${port}`);
});

// tests how many requests per second the server can handle with 30 concurrent connections for 10 seconds on http://localhost:4500
//autocannon -c30 -d10 http://localhost:4500
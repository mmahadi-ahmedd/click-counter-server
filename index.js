const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const { MongoClient, ServerApiVersion } = require('mongodb');

dotenv.config();
const app = express();
const port = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());







const uri = `mongodb+srv://${process.env.DB_USER}:${process.env.DB_PASS}@cluster0.onlhyrw.mongodb.net/?appName=Cluster0`;

// Create a MongoClient with a MongoClientOptions object to set the Stable API version
const client = new MongoClient(uri, {
    serverApi: {
        version: ServerApiVersion.v1,
        strict: true,
        deprecationErrors: true,
    }
});

async function run() {
    try {
        // Connect the client to the server	(optional starting in v4.7)
        // await client.connect();


        const db = client.db("clickTrackerDB");
        const clicksCollection = db.collection("clicks");






        app.get("/redirect/:site", async (req, res) => {
            try {
                const { site } = req.params;


                const urls = {
                    amazon: "https://www.amazon.com",
                    walmart: "https://www.walmart.com",
                };


                if (!urls[site]) {
                    return res.status(400).json({ error: "Invalid site name" });
                }


                await clicksCollection.insertOne({
                    site,
                    timestamp: new Date(),
                });


                res.json({ redirectUrl: urls[site] });
            } catch (err) {
                console.error("Error handling redirect:", err);
                res.status(500).json({ error: "Internal server error" });
            }
        });


        app.get("/stats", async (req, res) => {
            try {
                const totalClicks = await clicksCollection.aggregate([
                    { $group: { _id: "$site", count: { $sum: 1 } } },
                ]).toArray();

                const formattedStats = totalClicks.reduce((acc, item) => {
                    acc[item._id] = item.count;
                    return acc;
                }, {});

                res.json(formattedStats);
            } catch (err) {
                console.error("Error fetching stats:", err);
                res.status(500).json({ error: "Internal server error" });
            }
        });








        // Send a ping to confirm a successful connection
        // await client.db("admin").command({ ping: 1 });
        // console.log("Pinged your deployment. You successfully connected to MongoDB!");
    } finally {
        // Ensures that the client will close when you finish/error
        // await client.close();
    }
}
run().catch(console.dir);




app.get('/', (req, res) => {
    res.send('Server is running')
});

app.listen(port, () => {
    console.log(`server is running on ${port}`);
});
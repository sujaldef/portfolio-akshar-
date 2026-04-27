import express from "express";
import cors from "cors";
import bodyParser from "body-parser";
import { sendEmail } from "./api/contact.js";

const app = express();

app.use(cors());
app.use(express.json()); // IMPORTANT

app.post("/api/contact", sendEmail);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
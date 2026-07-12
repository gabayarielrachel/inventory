import express from "express";
import cors from "cors";
import router from "./router.js";
import { errorHandler } from "./middleware/error.middleware.js";
import { logger } from "./utils/logger.js";

const app = express();
const PORT: number = 3000;

app.use(logger());
app.use(express.json());
app.use(cors());
app.use("/", router);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});

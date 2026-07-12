import morgan from "morgan";
import winston from "winston";

const loggerWinston = winston.createLogger({
  level: "info",
  format: winston.format.json(),
  transports: [
    new winston.transports.File({ filename: "error.log", level: "error" }),
    new winston.transports.Console({ format: winston.format.simple() }),
  ],
});

const morganFormat = ":method :url :status :response-time ms";

export const logger = () =>
  morgan(morganFormat, {
    stream: {
      write: (message) => loggerWinston.info(message.trim()),
    },
  });

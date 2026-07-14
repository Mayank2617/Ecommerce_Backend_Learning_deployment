require("dotenv").config();
const app = require("./src/app");
const { sequelize } = require("./src/models");
const env = require("./src/config/env");

const PORT = env.PORT;

const startServer = async () => {
  try {
    await sequelize.authenticate();
    // await sequelize.sync({ alter: true });

    console.log("Database connection established successfully.");

    app.listen(PORT, () => {
      console.log(`Server started successfully.`);
      console.log(`Running on Port: ${PORT}`);
    });
  } catch (error) {
    console.error("Unable to connect to the database:", error.message);
    process.exit(1);
  }
};

startServer();

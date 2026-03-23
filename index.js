const fs = require("fs");
const path = require("path");
const express = require("express");
const { Sequelize, DataTypes } = require("sequelize");

const app = express();
app.use(express.json());

const storageDir = path.join(__dirname, "var");
if (!fs.existsSync(storageDir)) {
  fs.mkdirSync(storageDir, { recursive: true });
}

const sequelize = new Sequelize({
  dialect: "sqlite",
  storage: path.join(storageDir, "space-tracker.sqlite"),
  logging: false,
});

const Galaxy = sequelize.define("Galaxy", {
  name: { type: DataTypes.STRING, allowNull: false },
  size: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
});

const Star = sequelize.define("Star", {
  name: { type: DataTypes.STRING, allowNull: false },
  size: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
});

const Planet = sequelize.define("Planet", {
  name: { type: DataTypes.STRING, allowNull: false },
  size: { type: DataTypes.INTEGER, allowNull: false },
  description: { type: DataTypes.TEXT, allowNull: false },
});

const StarsPlanets = sequelize.define("StarsPlanets", {});

Galaxy.hasMany(Star, { foreignKey: "galaxyId", onDelete: "CASCADE" });
Star.belongsTo(Galaxy, { foreignKey: "galaxyId" });

Star.belongsToMany(Planet, { through: StarsPlanets });
Planet.belongsToMany(Star, { through: StarsPlanets });

function parseId(value) {
  const id = Number.parseInt(value, 10);
  return Number.isNaN(id) ? null : id;
}

function validateBody(body) {
  if (!body || typeof body !== "object") return "Body is required";
  if (!body.name || typeof body.name !== "string") return "name is required";
  if (typeof body.size !== "number") return "size must be an integer";
  if (!body.description || typeof body.description !== "string") {
    return "description is required";
  }
  return null;
}

// GALAXIES CRUD
app.get("/galaxies", async (req, res) => {
  const rows = await Galaxy.findAll({ include: [{ model: Star }] });
  return res.status(200).json(rows);
});

app.get("/galaxies/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const row = await Galaxy.findByPk(id, { include: [{ model: Star }] });
  if (!row) return res.status(404).json({ error: "Galaxy not found" });
  return res.status(200).json(row);
});

app.post("/galaxies", async (req, res) => {
  const err = validateBody(req.body);
  if (err) return res.status(400).json({ error: err });
  const row = await Galaxy.create(req.body);
  return res.status(201).json(row);
});

app.put("/galaxies/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const err = validateBody(req.body);
  if (err) return res.status(400).json({ error: err });
  const row = await Galaxy.findByPk(id);
  if (!row) return res.status(404).json({ error: "Galaxy not found" });
  await row.update(req.body);
  return res.status(200).json(row);
});

app.delete("/galaxies/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const row = await Galaxy.findByPk(id);
  if (!row) return res.status(404).json({ error: "Galaxy not found" });
  await row.destroy();
  return res.status(204).send();
});

// STARS CRUD
app.get("/stars", async (req, res) => {
  const rows = await Star.findAll({ include: [Galaxy, Planet] });
  return res.status(200).json(rows);
});

app.get("/stars/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const row = await Star.findByPk(id, { include: [Galaxy, Planet] });
  if (!row) return res.status(404).json({ error: "Star not found" });
  return res.status(200).json(row);
});

app.post("/stars", async (req, res) => {
  const err = validateBody(req.body);
  if (err) return res.status(400).json({ error: err });
  if (!req.body.galaxyId) return res.status(400).json({ error: "galaxyId is required" });
  const galaxy = await Galaxy.findByPk(req.body.galaxyId);
  if (!galaxy) return res.status(404).json({ error: "Galaxy not found" });
  const row = await Star.create(req.body);
  return res.status(201).json(row);
});

app.put("/stars/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const err = validateBody(req.body);
  if (err) return res.status(400).json({ error: err });
  if (!req.body.galaxyId) return res.status(400).json({ error: "galaxyId is required" });
  const galaxy = await Galaxy.findByPk(req.body.galaxyId);
  if (!galaxy) return res.status(404).json({ error: "Galaxy not found" });
  const row = await Star.findByPk(id);
  if (!row) return res.status(404).json({ error: "Star not found" });
  await row.update(req.body);
  return res.status(200).json(row);
});

app.delete("/stars/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const row = await Star.findByPk(id);
  if (!row) return res.status(404).json({ error: "Star not found" });
  await row.destroy();
  return res.status(204).send();
});

// PLANETS CRUD
app.get("/planets", async (req, res) => {
  const rows = await Planet.findAll({ include: [Star] });
  return res.status(200).json(rows);
});

app.get("/planets/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const row = await Planet.findByPk(id, { include: [Star] });
  if (!row) return res.status(404).json({ error: "Planet not found" });
  return res.status(200).json(row);
});

app.post("/planets", async (req, res) => {
  const err = validateBody(req.body);
  if (err) return res.status(400).json({ error: err });
  const row = await Planet.create(req.body);
  return res.status(201).json(row);
});

app.put("/planets/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const err = validateBody(req.body);
  if (err) return res.status(400).json({ error: err });
  const row = await Planet.findByPk(id);
  if (!row) return res.status(404).json({ error: "Planet not found" });
  await row.update(req.body);
  return res.status(200).json(row);
});

app.delete("/planets/:id", async (req, res) => {
  const id = parseId(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });
  const row = await Planet.findByPk(id);
  if (!row) return res.status(404).json({ error: "Planet not found" });
  await row.destroy();
  return res.status(204).send();
});

// Many-to-many helpers for Stars <-> Planets
app.post("/stars/:starId/planets/:planetId", async (req, res) => {
  const starId = parseId(req.params.starId);
  const planetId = parseId(req.params.planetId);
  if (!starId || !planetId) return res.status(400).json({ error: "Invalid ids" });

  const star = await Star.findByPk(starId);
  const planet = await Planet.findByPk(planetId);
  if (!star || !planet) return res.status(404).json({ error: "Star or Planet not found" });

  await star.addPlanet(planet);
  return res.status(201).json({ message: "Linked star to planet" });
});

app.delete("/stars/:starId/planets/:planetId", async (req, res) => {
  const starId = parseId(req.params.starId);
  const planetId = parseId(req.params.planetId);
  if (!starId || !planetId) return res.status(400).json({ error: "Invalid ids" });

  const star = await Star.findByPk(starId);
  const planet = await Planet.findByPk(planetId);
  if (!star || !planet) return res.status(404).json({ error: "Star or Planet not found" });

  await star.removePlanet(planet);
  return res.status(204).send();
});

const PORT = process.env.PORT || 3000;

sequelize
  .sync()
  .then(() => {
    app.listen(PORT, () => {
      console.log(`Space Tracker API running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("Failed to start app", err);
    process.exit(1);
  });


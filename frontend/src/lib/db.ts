import sql from "mssql";

const config: sql.config = {
  server: process.env.DB_SERVER || "localhost",
  database: process.env.DB_NAME || "ProjektStunden",
  user: process.env.DB_USER || "sa",
  password: process.env.DB_PASSWORD || "YourPassword123!",
  port: parseInt(process.env.DB_PORT || "1433"),
  options: {
    encrypt: false,
    trustServerCertificate: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000,
  },
};

let pool: sql.ConnectionPool | null = null;

export async function getDb(): Promise<sql.ConnectionPool> {
  if (pool) {
    return pool;
  }
  pool = await sql.connect(config);
  return pool;
}

export async function initDb(): Promise<void> {
  const db = await getDb();

  await db.query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='users' AND xtype='U')
    CREATE TABLE users (
      id INT IDENTITY(1,1) PRIMARY KEY,
      name NVARCHAR(200) NOT NULL UNIQUE,
      category NVARCHAR(200) NOT NULL,
      password NVARCHAR(200) NOT NULL DEFAULT '1234'
    )
  `);

  await db.query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='projects' AND xtype='U')
    CREATE TABLE projects (
      id INT IDENTITY(1,1) PRIMARY KEY,
      name NVARCHAR(200) NOT NULL UNIQUE
    )
  `);

  await db.query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='user_projects' AND xtype='U')
    CREATE TABLE user_projects (
      id INT IDENTITY(1,1) PRIMARY KEY,
      user_id INT NOT NULL,
      project_id INT NOT NULL,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (project_id) REFERENCES projects(id),
      UNIQUE (user_id, project_id)
    )
  `);

  await db.query(`
    IF NOT EXISTS (SELECT * FROM sysobjects WHERE name='entries' AND xtype='U')
    CREATE TABLE entries (
      id INT IDENTITY(1,1) PRIMARY KEY,
      user_id INT NOT NULL,
      project_id INT NOT NULL,
      entry_date DATE NOT NULL,
      type NVARCHAR(50) NOT NULL,
      role NVARCHAR(50) NOT NULL,
      hours DECIMAL(5,2) NOT NULL,
      created_at DATETIME DEFAULT GETDATE(),
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (project_id) REFERENCES projects(id)
    )
  `);

  // Seed default users if empty
  const userCount = await db.query("SELECT COUNT(*) as cnt FROM users");
  if (userCount.recordset[0].cnt === 0) {
    const defaultUsers = [
      { name: "Gregor M. Färber", category: "Leitung ICT" },
      { name: "Carlo Donno", category: "Assistent und Projektsupport ICT" },
      { name: "Vladimir Tamilia", category: "Technik ICT" },
      { name: "Oliver Birchler", category: "Technik ICT" },
      { name: "Yvonne Hug", category: "Technik ICT" },
      { name: "Stevan Milosevic", category: "Technik ICT" },
      { name: "Daniel Oswald", category: "Technik ICT" },
      { name: "Oliver Schleier", category: "Technik ICT" },
      { name: "Lars Vuillemin", category: "Technik ICT" },
      { name: "Raphael Werz", category: "Applikationen ICT" },
      { name: "Lucien Adam", category: "Applikationen ICT" },
      { name: "Daniel Fisler", category: "Applikationen ICT" },
      { name: "Tim Heitmann", category: "Applikationen ICT" },
      { name: "Andreas Ludwig", category: "Applikationen ICT" },
      { name: "Kevin Sprecher", category: "Applikationen ICT" },
      { name: "Andjelina Tosic", category: "Applikationen ICT" },
      { name: "Mirkan Bakir", category: "Applikationen ICT" },
      { name: "Patrick Carcaiso", category: "Applikationen ICT" },
      { name: "Sam Shahab", category: "Service und Support ICT" },
      { name: "Stefan Krinulovic", category: "Service und Support ICT" },
      { name: "Max Laubscher", category: "Service und Support ICT" },
      { name: "Silvio Odermatt", category: "Service und Support ICT" },
      { name: "Remy Baumann", category: "Personal in Ausbildung" },
      { name: "Flurin Bürer", category: "Personal in Ausbildung" },
      { name: "Alina Steiner", category: "Personal in Ausbildung" },
      { name: "Denis Tamilia", category: "Personal in Ausbildung" },
    ];

    for (const u of defaultUsers) {
      await db
        .request()
        .input("name", sql.NVarChar, u.name)
        .input("category", sql.NVarChar, u.category)
        .query(
          "INSERT INTO users (name, category, password) VALUES (@name, @category, '1234')"
        );
    }
  }

  // Seed default projects if empty
  const projCount = await db.query("SELECT COUNT(*) as cnt FROM projects");
  if (projCount.recordset[0].cnt === 0) {
    const defaultProjects = [
      "Datenklassifikation",
      "SoC",
      "Einführung SSO@ENTRA",
      "Digitalisierung Transformation",
      "Laboranbindung ZLM",
      "SSO ORBIS",
      "Einführung TarDoc",
      "BackupM365 Cloud-Infrastruktur",
    ];
    for (const p of defaultProjects) {
      await db
        .request()
        .input("name", sql.NVarChar, p)
        .query("INSERT INTO projects (name) VALUES (@name)");
    }
  }
}

export { sql };
